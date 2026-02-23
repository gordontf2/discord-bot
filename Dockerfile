FROM node:20-alpine
USER root
ENV APP /usr/src/app
COPY package.json /tmp/package.json
RUN cd /tmp && npm install --loglevel=warn \
    && mkdir -p $APP \
    && mv /tmp/node_modules $APP
COPY src $APP/src
COPY package.json tsconfig.json $APP/
WORKDIR $APP
RUN npm run build
CMD [ "node", "dist/index.js" ]