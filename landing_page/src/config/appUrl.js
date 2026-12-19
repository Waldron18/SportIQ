// Base URL of the SportIQ organizer app (app_page). Set VITE_APP_URL for production builds;
// vite.config.js warns when a production build would fall back to localhost.
export const APP_URL = (import.meta.env.VITE_APP_URL || 'http://localhost:5174').replace(/\/$/, '');

// app_page opens the public spectator portal by default; organizer entry points must request
// organizer mode explicitly or users land on the spectator view.
export const ORGANIZER_URL = `${APP_URL}/?mode=organizer`;
