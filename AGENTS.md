# Repository Guidelines

## Project Structure & Module Organization
The project is split into `backend/` (Express + Socket.io) and `frontend/` (React + Vite). Backend source lives under `backend/src/` with `models/` and `routes/` mirroring API domains; `healthcheck.js` handles container probes. Frontend code resides in `frontend/src/`, with UI modules grouped by feature. Deployment assets and container recipes are in `deployment/`, and `start-dev.sh` orchestrates both dev servers for local work.

## Build, Test, and Development Commands
From `backend/`: `npm run dev` starts the API with nodemon, `npm run start` serves the compiled JS, and `npm run build` emits TypeScript outputs if you introduce `.ts` sources. From `frontend/`: `npm run dev` boots Vite on port 5173, `npm run build` creates a production bundle, `npm run preview` verifies the bundle, and `npm run lint` runs ESLint. The repo root script `./start-dev.sh` spins up MongoDB-dependent backend and frontend concurrently.

## Coding Style & Naming Conventions
Use two-space indentation for JavaScript and TypeScript. Favor TypeScript for new modules; keep existing CommonJS backend files consistent until migrated. Name React components and classes in PascalCase, hooks and utility functions in camelCase, and Socket.io events in kebab-case to match current usage (e.g., `note_select`). Keep environment variables uppercase with words separated by underscores, mirroring `.env.example`. Run `npm run lint` in `frontend/` before opening a PR.

## Testing Guidelines
Automated tests are not yet configured. Add Vitest + Testing Library for frontend UI logic and Jest + Supertest for backend routes when you introduce coverage. Place client tests beside components as `<Component>.test.tsx` and backend tests under `backend/tests/`. Aim for meaningful unit coverage on core collaboration flows (note create/update, real-time events) and document any manual test steps in the PR description until suites stabilize.

## Commit & Pull Request Guidelines
Git history is minimal (`first commit`), so adopt Conventional Commits (e.g., `feat: add sticky note resizing`) written in imperative present tense. Group related changes per commit, update or add docs alongside feature work, and note any environment prerequisites. Pull requests should summarize motivation, list validation steps (`npm run dev`, `npm run lint`), link tracking tickets, and attach screenshots or terminal output when UI or API behavior changes.

## Security & Configuration Tips
Copy `backend/.env.example` to `.env` and keep secrets out of version control. Restrict `FRONTEND_URL` to trusted origins during deployments, and confirm rate limiting thresholds in `backend/src/index.js` if you alter collaboration cadence. Ensure MongoDB auth is enabled in non-local environments and rotate `JWT_SECRET`.
