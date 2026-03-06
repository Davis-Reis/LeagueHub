FROM node:latest

WORKDIR /ui

RUN npm install

COPY . .

EXPOSE 8080

CMD ["npm", "run", "dev"]
