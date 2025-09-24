Smart Traffic Flow

Futuristic, dark‑first traffic management platform with real‑time updates, ML predictions, and cross‑platform apps (web + mobile). Containerized for local dev with Docker Compose.

Repository layout

smart-traffic-flow/
- frontend/ — React SPA (Tailwind, Framer Motion, React Router, React Query)
- mobile/ — React Native (Expo) app
- backend/ — Node + Express + Prisma + Socket.IO
- ml-service/ — Python Flask microservice for traffic prediction
- infra/ — Docker Compose and optional k8s
- scripts/ — seed scripts and helpers
- .github/workflows/ — CI pipelines

Quickstart (local dev)

1) Prereqs: Docker, Docker Compose, Node 18+, pnpm or npm, Python 3.10+
2) Copy envs:
   cp .env.example .env
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   cp mobile/.env.example mobile/.env
   cp ml-service/.env.example ml-service/.env
3) Start stack:
   docker-compose up --build
4) In another terminal (first time only):
   docker exec -it stf-backend npx prisma migrate dev --name init
   docker exec -it stf-backend pnpm run seed

Services (defaults)

- Frontend: http://localhost:5173
- Backend API: http://localhost:4000
- Socket.IO: ws://localhost:4000
- PostgreSQL: localhost:5432
- ML Service: http://localhost:5001

Tech stack

- Web: React 18, Vite, Tailwind CSS, Framer Motion, React Router, React Query, Zustand
- Mobile: React Native with Expo, Mapbox/Google Maps, Expo Notifications
- Backend: Node.js (Express), Socket.IO, Prisma ORM (PostgreSQL), JWT auth, SendGrid/nodemailer
- ML: Python, Flask, scikit-learn (baseline), NumPy, Pandas
- DevOps: Docker, Docker Compose, GitHub Actions, OpenAPI (Swagger), Postman collection

Environment variables

See .env.example and each service's .env.example. Provide Google Maps or Mapbox keys, JWT secrets, database URL, SendGrid key, FCM keys, and VAPID keys.

Core commands

- docker-compose up --build — run everything locally
- pnpm -C backend dev — run backend in watch mode (non-docker)
- pnpm -C frontend dev — run frontend dev server
- pnpm -C backend test — run backend tests
- docker exec -it stf-backend npx prisma migrate dev — run DB migrations inside container
- docker exec -it stf-backend pnpm run seed — seed demo data

OpenAPI & Postman

- OpenAPI spec lives at backend/openapi.yaml
- Postman collection at backend/postman/SmartTrafficFlow.postman_collection.json

GitHub Auto‑Sync

Initialize a GitHub repo and push:

gh repo create smart-traffic-flow --public --source . --remote origin --push

Or manually:

git init
git add .
git commit -m "feat: initial scaffold"
git branch -M main
gh repo create smart-traffic-flow --public --confirm
git remote add origin $(git config --get remote.origin.url)
git push -u origin main

License

MIT

# map