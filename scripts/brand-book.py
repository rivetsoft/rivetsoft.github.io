# Brings a new edition of the brand book in: takes the book's self-contained HTML, writes each inlined
# picture and font to public/brand/book/ under a name from its contents (TrueType fonts as WOFF2), and
# leaves the book's CSS and pages in src/brand-book/ for src/pages/brand/index.astro. Pictures after the
# first page load lazily. Needs fontTools with brotli (python3 -m pip install fonttools brotli).
#   python3 scripts/brand-book.py path/to/book.html
# Then copy the book's PDF to public/brand/rivetsoft-brand-book.pdf, and delete files in
# public/brand/book/ that the new edition no longer names.
import re, base64, hashlib, sys, os, io
src = sys.argv[1]
outdir, srcdir = "public/brand/book", "src/brand-book"
os.makedirs(outdir, exist_ok=True)
s = open(src).read()
ext = {"font/ttf":"ttf","font/woff2":"woff2","image/jpeg":"jpg","image/png":"png","image/svg+xml":"svg"}
seen = {}
def put(m):
    mime, data = m.group(1), base64.b64decode(m.group(2))
    e = ext[mime]
    if e == "ttf":
        from fontTools.ttLib import TTFont
        f = TTFont(io.BytesIO(data), recalcTimestamp=False); f.flavor = "woff2"; b = io.BytesIO(); f.save(b); data = b.getvalue(); e = "woff2"
    name = hashlib.sha256(data).hexdigest()[:12] + "." + e
    if name not in seen:
        open(os.path.join(outdir, name), "wb").write(data); seen[name] = len(data)
    return "%BOOK%" + name
s = re.sub(r'data:([a-z/+0-9-]+);base64,([A-Za-z0-9+/=]+)', put, s)
s = s.replace('format("truetype")', 'format("woff2")')
css = re.search(r'<style>(.*?)</style>', s, re.S).group(1)
body = re.search(r'<body>(.*)</body>', s, re.S).group(1)
body = re.sub(r'<script>.*?</script>', '', body, flags=re.S)
secs = body.split('<section')
first = '<section'.join(secs[:2])
rest = '<section'.join([''] + secs[2:])
rest = re.sub(r'<img (?![^>]*loading=)', '<img loading="lazy" decoding="async" ', rest)
open(os.path.join(srcdir, "book.css"), "w").write(css)
open(os.path.join(srcdir, "body.html"), "w").write(first + rest)
print(len(seen), sum(seen.values()), "bytes of assets;", len(css), "css;", len(first+rest), "body")
