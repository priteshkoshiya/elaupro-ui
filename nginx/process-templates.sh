#!/bin/sh
set -e

# Replace environment variables in the template
envsubst '${SERVER_NAME}' < /etc/nginx/conf.d/https.conf.template > /etc/nginx/conf.d/https.conf

# Continue with standard entrypoint scripts
exec /docker-entrypoint.sh nginx -g 'daemon off;'