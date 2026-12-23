// A blog post's tables, framed: each table goes in a frame that scrolls sideways on its own on a
// narrow screen, and a row whose label is one of Rivet's is marked, so the posts' Markdown stays plain.
// Only blog posts; the docs keep Starlight's tables.

const text = (node) => (node.type === "text" ? node.value : (node.children ?? []).map(text).join(""));
const cells = (row) => (row.children ?? []).filter((n) => n.type === "element" && (n.tagName === "td" || n.tagName === "th"));

function markRows(table) {
  for (const part of table.children ?? []) {
    if (part.type !== "element" || part.tagName !== "tbody") continue;
    for (const row of part.children ?? []) {
      if (row.type !== "element" || row.tagName !== "tr") continue;
      const label = cells(row)[0];
      if (label && /^(Rivet|Softcore)\b/.test(text(label).trim())) {
        row.properties = { ...row.properties, className: [...(row.properties?.className ?? []), "is-rivet"] };
      }
    }
  }
}

// The corner of a table with labels down its side is often empty: a cell, not a header of nothing.
function nameless(node) {
  if (node.tagName === "th" && !text(node).trim()) node.tagName = "td";
  for (const child of node.children ?? []) if (child.type === "element") nameless(child);
}

function frame(node) {
  for (let i = 0; i < (node.children ?? []).length; i++) {
    const child = node.children[i];
    if (child.type !== "element") continue;
    if (child.tagName === "table") {
      markRows(child);
      nameless(child);
      node.children[i] = {
        type: "element",
        tagName: "div",
        properties: { className: ["table-frame"] },
        children: [{ type: "element", tagName: "div", properties: { className: ["table-scroll"], tabIndex: 0 }, children: [child] }],
      };
    } else frame(child);
  }
}

export default function rehypeBlogTables() {
  return (tree, file) => {
    const path = String(file.path ?? file.history?.[0] ?? "");
    if (path.includes("/content/blog/")) frame(tree);
  };
}
