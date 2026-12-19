// Public spectator links use clean paths (/t/<slug>); Vercel's SPA rewrite serves index.html.
export function tournamentShareUrl(slug: string): string {
  return `${window.location.origin}/t/${encodeURIComponent(slug)}`;
}

/** Reads the tournament slug from /t/<slug>, or from the legacy ?t=<slug> query param. */
export function getSlugFromLocation(): string | null {
  const match = /^\/t\/([^/?#]+)/.exec(window.location.pathname);
  if (match) return decodeURIComponent(match[1]);
  return new URLSearchParams(window.location.search).get('t');
}
