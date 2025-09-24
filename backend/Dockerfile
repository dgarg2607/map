FROM node:18-alpine
WORKDIR /app
COPY package.json pnpm-lock.yaml* ./
RUN corepack enable && corepack prepare pnpm@9.0.0 --activate
RUN pnpm install
COPY . .
RUN npx prisma generate
EXPOSE 4000
CMD ["pnpm", "run", "dev"]

