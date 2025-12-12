# bas eiamge with nginx server in debian (an easy image)
FROM nginx:bookworm

# where all files will be copie
WORKDIR /app

# port used by app - this line does nothing,
# but is here for documentation purposes
EXPOSE 80

# update repos
RUN apt-get update -y

# install dependencies
RUN apt-get install -y \
	npm \
	curl \
	cron \
	socat # for standalone acme.sh ssl verification

# Enable cron service to start automatically
RUN update-rc.d cron defaults

# cocy all files to WORKDIR /path/to/workdir
COPY . .

# install dependencies - it only works with this flag
RUN npm i --force

# build the react app
RUN npm run build

# move built static files to nginx public dir
RUN mv build/* /usr/share/nginx/html/

# put nginx config files in the right directory
RUN rm /etc/nginx/conf.d/* 
COPY nginx/https.conf.template /etc/nginx/conf.d/
COPY nginx/process-templates.sh /usr/local/bin/process-templates.sh
RUN chmod +x /usr/local/bin/process-templates.sh

# set letsenctypt script to execute at startup
RUN mv /app/letsencrypt/init.bash \
	/docker-entrypoint.d/ssl-certificate-init.sh \
	&& chmod 755 /docker-entrypoint.d/ssl-certificate-init.sh

# Add cron service start to the entrypoint
RUN echo "service cron start" >> /docker-entrypoint.d/01-start-cron.sh \
    && chmod 755 /docker-entrypoint.d/01-start-cron.sh
	
# Use our custom entrypoint to process the templates
ENTRYPOINT ["/usr/local/bin/process-templates.sh"]
