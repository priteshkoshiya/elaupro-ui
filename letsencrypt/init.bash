#!/usr/bin/env bash

# This script is used to install acme.sh, verify the domain name,
# and set the ssl certificates to the direcoty used by nginx.
# acme.sh does set up a cronjob to automate the certificate renewal.

# Sources:
# https://decovar.dev/blog/2021/04/05/acme-sh-instead-of-certbot/
# https://phoenixnap.com/kb/letsencrypt-docker
# https://github.com/acmesh-official/acme.sh

# Use SERVER_NAME from environment, with fallback
DOMAIN_NAME=${SERVER_NAME:-elaupro.com}

# Skip certificate generation for localhost
if [ "$DOMAIN_NAME" = "localhost" ]; then
  echo "Skipping Let's Encrypt for localhost"
  exit 0
fi

NOTIFY_EMAIL=nde@elausys.be
ACME_INSTALL_DIR='/root'

# isntall acme.sh in specified directory
cd $ACME_INSTALL_DIR || exit 1
curl https://get.acme.sh | sh -s email=$NOTIFY_EMAIL

# to simplify script
ACME_EXEC="$ACME_INSTALL_DIR/.acme.sh/acme.sh"

# use letsencrypt for ssl certificate
$ACME_EXEC --set-default-ca --server letsencrypt

# where ssl certs are stored
CERTS_DIR=/etc/nginx/ssl/$DOMAIN_NAME
mkdir -p $CERTS_DIR

# maybe certificates are already there thanks to the volume
CERT_FILE=$CERTS_DIR/cert.pem
KEY_FILE=$CERTS_DIR/key.pem
echo "Backing up old certs..."
OLD_CERT_CONTENT=$(cat $CERT_FILE || echo '')
OLD_KEY_CONTENT=$(cat $KEY_FILE || echo '')

# launch standalone server on port 80, and verify domain
$ACME_EXEC --issue --standalone -d $DOMAIN_NAME

# move certs to defined dir, then reload nginx server
$ACME_EXEC --install-cert -d $DOMAIN_NAME \
    --cert-file $CERT_FILE \
    --key-file $KEY_FILE \
    --reloadcmd "nginx -s reload"

# Get content of new certs
NEW_CERT_CONTENT=$(cat $CERT_FILE || echo '')
NEW_KEY_CONTENT=$(cat $KEY_FILE || echo '')

# if one file is empty - api threshold reached. Let's keep the old certificates
if [[ -z $NEW_CERT_CONTENT ]] || [[ -z $NEW_KEY_CONTENT ]]; then
    echo "API Failed to send certificates - using old ones"
    echo "$OLD_CERT_CONTENT" >$CERT_FILE
    echo "$OLD_KEY_CONTENT" >$KEY_FILE
fi

# set permissions for nginx user
chown -R nginx:nginx $CERTS_DIR
chmod 600 $CERTS_DIR/*.pem

# go back to previous dir, if needed
cd - || return

# error checking
ERROR_HELP="
This is probably not intended!
Please check the output logs.
You will probably have to wait an entire week due to letsencrypt's API throttling.
Did you delete, or empty the docker volume?
"
[[ -s $CERT_FILE ]] || echo "ERROR: $CERT_FILE is empty! $ERROR_HELP" 1>&2
[[ -s $KEY_FILE ]] || echo "ERROR: $KEY_FILE is empty! $ERROR_HELP" 1>&2
type crontab >/dev/null || echo "ERROR: crontab is not on the system.
 Automatic renewal of certificates is thus disabled" 1>&2

# no error - celebrate
if [[ -s $CERT_FILE ]] && [[ -s $KEY_FILE ]] && type crontab >/dev/null; then
    echo "
~ acme.sh initialized successfully! ~
The ssl certificate will now be automatically renewed using crontab:
$(crontab -l)
"
fi
