// Polyptychon Worker: serves the Public Shelf at / and all static assets from ./dist.
const INDEX_ROUTES = {
  "/": "/shelf.html",
  "/scholia": "/scholia/index.html",
  "/scholia/": "/scholia/index.html",
  "/patristics": "/patristics/index.html",
  "/patristics/": "/patristics/index.html",
};

const SECURITY_HEADERS = {
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};

function withSecurityHeaders(response) {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    headers.set(key, value);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const mapped = INDEX_ROUTES[url.pathname];
    const response = mapped
      ? await env.ASSETS.fetch(new Request(new URL(mapped, url), request))
      : await env.ASSETS.fetch(request);
    return withSecurityHeaders(response);
  },
};
