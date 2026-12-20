# A pull request's preview: the site Checks built, served by nginx. preview.yml builds this on
# GitHub, so the Coolify server only pulls it.
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY site/ /usr/share/nginx/html/
