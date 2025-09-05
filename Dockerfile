FROM node:20

RUN apt-get update && apt-get install -y libaio1 unzip

WORKDIR /app

COPY package*.json yarn.lock ./

RUN yarn install

COPY . .

CMD ["yarn", "start"]
