FROM nginxinc/nginx-unprivileged:alpine

COPY index.html styles.css charge.js app.js manifest.json sw.js icon-192.png icon-512.png /usr/share/nginx/html/

EXPOSE 8080
