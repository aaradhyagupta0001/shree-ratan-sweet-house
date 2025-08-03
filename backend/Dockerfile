FROM node:20-alpine
WORKDIR /app
ENV NODE_OPTIONS=--experimental-vm-modules
RUN apk add --no-cache postgresql-client
COPY package.json package-lock.json* ./
RUN npm install
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
