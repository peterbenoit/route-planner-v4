# Gemini Assistant Guide

This is version 4 of my route planner app.

## Preferences

- Use **JavaScript**, not TypeScript
- Prefer **Vue 3** over React/Angular
- Use **Tailwind CSS** for styling
- Avoid unnecessary boilerplate
- Use **file-based routing** only if explicitly requested
- No Vue Router by default unless needed
- Use `daisyui` (via Tailwind plugin) for common UI elements and styling
  conventions

## Primary Goals

- Plan routes between multiple points
- View on a map
- Adjust stops dynamically
- Store and reload saved routes

## Lessons from Previous Versions

- Prior versions were built as SPAs with a single input form for location
  search.
- The form added matched locations to a sortable list of stops.
- Users could view the route in Google Maps after building the list.
- Optimization logic existed but was unclear and difficult to maintain.
- Route save/load behavior was unreliable and not modular.
- UI became cluttered as features grew — simplicity and clarity are now
  priorities.
- Google Maps integration should be preserved, but better structured.

## APIs and Data

- Use the **Google Maps JavaScript API** for map rendering.
- Use the **Directions API** for routing and optimization.
- Keep API integration modular and secure.
- Do not hard-code API keys or sensitive values.
- Use `.env` variables (e.g. `VITE_API_BASE`) for API endpoints and config.

## Security Requirements

- Do not expose sensitive API keys to the frontend
- All API calls that require authentication must be proxied through backend
  endpoints
- Use environment variables for all keys and secrets
- Avoid client-side integrations with Google Maps JavaScript API unless
  explicitly allowed

## Deployment

- App will be deployed to Vercel using serverless functions for API routes.
