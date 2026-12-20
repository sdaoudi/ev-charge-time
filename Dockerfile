FROM scratch AS site

COPY index.html styles.css charge.js localization.js app.js manifest.json manifest.fr.json sw.js icon-192.png icon-512.png LICENSE /

FROM nginxinc/nginx-unprivileged:alpine

COPY --from=site / /usr/share/nginx/html/

EXPOSE 8080
