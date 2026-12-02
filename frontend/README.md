# CyberCCTV frontend

React, TypeScript, and Vite interface for the CyberCCTV SOC project.

## Run locally

```powershell
npm ci
npm run dev
```

Run the Flask API separately from `../backend`. The default API URL is `http://localhost:5000/api`; set `VITE_API_URL` in `.env.local` to change it.

## Checks

```powershell
npm run build
npm run lint
```

The dashboard refreshes every 30 seconds. The interface supports dark and light themes, reduced-motion preferences, and a compact mobile navigation rail.
