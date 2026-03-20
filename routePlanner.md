\# Route Hub — Project Overview

## What Is It?

Route Hub is a free, browser-based **multi-stop trip planner**. You search for locations, add them to a list, and the app plots them on an interactive map. From there you can reorder stops, sort them by proximity, open the full route in Google Maps for turn-by-turn navigation, save it for later, or share it with someone else via a link.

There's nothing to install and no account to create. It runs entirely in the browser — your routes are saved locally on your device.

---

## Why I Built It

Most mapping apps treat trip planning as an afterthought. Google Maps lets you add stops, but the mobile experience is clunky once you go beyond two or three locations. Apple Maps is even more limited. Third-party tools either charge a subscription, push you toward a mobile app download, or bury the feature you actually need behind several menus.

I wanted something that:
- Works immediately in a mobile browser without an install
- Lets you build a list of stops quickly and reorder them by dragging
- Does one thing well instead of ten things awkwardly
- Is free with no login wall

Route Hub is the fourth iteration of a personal tool I've been refining for my own use when planning road trips and day-trip itineraries.

---

## Who It's For

- **Road trippers** planning a multi-city drive and want stops in a sensible order before opening Google Maps
- **Delivery drivers or field workers** who need a quick way to sequence a list of addresses
- **Event planners / tour guides** building a day-route for a group
- **Anyone** who has ever opened Google Maps, added three stops, and wished there was an easier way to reorder them

The app is intentionally simple. It's not a logistics tool and it doesn't calculate optimal routes in the mathematical sense — it sorts by straight-line proximity (nearest-neighbor). For most day trips, that's all you need.

---

## Core Features

| Feature | What It Does |
|---|---|
| **Location Search** | Type any address, city, landmark, or business — powered by Google Places autocomplete |
| **Interactive Map** | Pins update in real time as you add or reorder stops |
| **Drag to Reorder** | Drag stops up and down the list to set your preferred order |
| **Sort by Proximity** | Automatically reorders stops to minimize backtracking using a nearest-neighbor sort |
| **Open in Google Maps** | Sends your full route to Google Maps for navigation |
| **Save Routes** | Name and save routes to your device (localStorage — no account needed) |
| **Load Saved Routes** | Reload any previously saved route with one tap |
| **Share a Link** | Generate a shareable URL that encodes your entire route — anyone with the link can open it |

---

## How It Works (Technical Summary for Curious Users)

The app is a single-page application built with **Vue 3**. The map is rendered by the **Google Maps JavaScript API**. Location search uses the **Google Places Autocomplete API**, which is called through a thin server-side proxy (two small serverless functions hosted on Vercel) so the API key is never exposed in the browser.

Your routes are stored in your browser's **localStorage** — nothing is sent to a database. The share link encodes your stop data directly into the URL as compressed text; the server never sees it.

When you tap "Open in Google Maps," the app constructs a Google Maps directions URL with all your stops as waypoints and opens it in a new tab.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend framework | Vue 3 (Composition API) |
| Build tool | Vite |
| Styling | Tailwind CSS |
| Maps | Google Maps JavaScript API (`@googlemaps/js-api-loader`) |
| Place search | Google Places Autocomplete API |
| Drag-and-drop | vuedraggable |
| API proxy | Vercel Serverless Functions (Node.js) |
| Hosting | Vercel |
| Route persistence | Browser localStorage (no backend database) |

---

## Privacy

- **No account, no tracking.** Route Hub has no user accounts, no analytics, and no cookies beyond what the Google Maps embed sets.
- **Your routes stay on your device.** Saved routes are stored in your browser's localStorage. They are never uploaded to a server.
- **Share links are self-contained.** The shareable URL encodes your stop data directly in the URL. No route data is stored on any server.
- **Location search goes through a proxy.** Search queries are forwarded to Google Places API via a server-side function. This keeps the API key private but means your search terms do pass through the proxy server momentarily — they are not logged or stored.
- **URL shortening sends data externally.** If you use the "shorten link" option, your stop names and coordinates are sent to an external URL shortening service. You can skip this and share the full URL instead.

---

## Limitations

- **Proximity sort, not optimal routing.** The "Sort by Proximity" feature uses a greedy nearest-neighbor algorithm. It reduces backtracking but does not guarantee the mathematically shortest route.
- **No real-time traffic or ETA.** Route Hub does not calculate drive times or distances. Use Google Maps after handing off for that.
- **Routes saved locally.** Saved routes are tied to your browser and device. Clearing browser data will delete them.
- **URL length.** For very long routes (10+ stops with verbose place names), the shareable link can become long enough to cause issues in some messaging apps. Use the shorten option in that case.

---

## Running It Locally

```bash
# Clone the repo
git clone https://github.com/peterbenoit/route-planner-v4.git
cd route-planner-v4

# Install dependencies
npm install

# Create a .env file with your keys
cp .env.example .env
# Edit .env and add your Google Maps API keys

# Run the dev server (must use vercel dev for API routes to work)
npx vercel dev
```

The app will be available at `http://localhost:3000`.

### Required Environment Variables

| Variable | Used By | Description |
|---|---|---|
| `VITE_GOOGLE_MAPS_API_KEY` | Browser (Vite) | Loads the Google Maps JS API in the frontend |
| `GOOGLE_MAPS_API_KEY` | Server (Vercel functions) | Calls Google Places API from the proxy functions |

Both keys can be the same Google Maps API key, though for production it is good practice to restrict the browser key to your domain and the server key to server-side IP ranges.

---

## Deployment

The app is designed to deploy to **Vercel** with zero configuration beyond environment variables.

```bash
# Deploy to production
npx vercel --prod
```

Set `VITE_GOOGLE_MAPS_API_KEY` and `GOOGLE_MAPS_API_KEY` in the Vercel project's Environment Variables settings before deploying.
