FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html /usr/share/nginx/html/index.html
COPY styles.css /usr/share/nginx/html/styles.css
COPY app.js /usr/share/nginx/html/app.js
COPY favicon.svg /usr/share/nginx/html/favicon.svg
COPY 404.html /usr/share/nginx/html/404.html
COPY legal.html /usr/share/nginx/html/legal.html
EXPOSE 80
