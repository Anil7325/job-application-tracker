# Job Application Tracker

A small full-stack app for tracking companies, roles, and interview stages. Add an application, change its status, or filter the list by status.

![Job Application Tracker showing a sample application marked Applied](docs/demo.webp)

## Run locally

Use Node.js 22 or newer. Install dependencies with `npm ci` if the lockfile is present, or `npm install` otherwise.

1. Run `npm run api` in one terminal.
2. Run `npm run dev` in another terminal.
3. Open the local URL printed by Vite.

Run `npm run build` to type-check and package the frontend.

## How it works

- **React + TypeScript** renders the form and list. A status filter runs in the browser.
- **Vite** forwards requests under `/api` to the local Node.js server.
- **Node.js** validates requests and writes changes to `server/data/applications.json`. That file is ignored by Git, so your application history stays out of the repository.

| Request | Purpose |
|---|---|
| `GET /api/applications` | List applications |
| `POST /api/applications` | Create an application with a company and role |
| `PATCH /api/applications/:id` | Change an application's status |

To follow a feature end to end, start with the form's `add` function in `src/main.tsx`. It sends a POST request. The server validates the company and role, saves the entry, and returns it. React adds the returned entry to the list.

This is a single-user local demo. It uses a JSON file and has no accounts. GitHub can host the source, while running the app requires the Node.js API.
