# Job Application Tracker

I wanted a simple way to keep track of the jobs I was applying for. I built this app to save companies and roles, update each application's status, and filter the list to see where things stand.

![Job Application Tracker showing a sample application marked Applied](docs/demo.webp)

## How I built it

I used **React and TypeScript** for the interface and **Node.js** for the API. When I click **Add application**, the form sends the company and role to the API. The server validates both fields, saves the application with a status of **Saved**, and returns the new entry so React can show it immediately.

When I change an application’s status, React sends an update for that specific entry. The status filter runs in the browser using the list that’s already loaded.

I chose a local JSON file to keep setup simple. Applications stay saved after a refresh, and the data file is ignored by Git so it stays out of the repository.

## API endpoints

| Request | What it does |
| --- | --- |
| `GET /api/applications` | Loads the application list |
| `POST /api/applications` | Adds an application |
| `PATCH /api/applications/:id` | Updates an application's status |

## Run locally

Use **Node.js 22 or newer**. Open a terminal in the project folder and run:

```bash
npm ci
npm run api
```

Keep that terminal open. In a second terminal in the same folder, run:

```bash
npm run dev
```

Open the URL that Vite prints. Add a sample application, change its status to **Applied**, and refresh to see that the change was saved.

Run `npm run build` to type-check and build the frontend.
