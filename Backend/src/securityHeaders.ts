/** Shared by Express and Vite preview; apply these same headers at the static host. */
export const securityHeaders = {
  "Content-Security-Policy": [
    "default-src 'none'",
    // Only the theme bootstrap in Frontend/index.html may execute inline.
    "script-src 'self' 'sha256-RoXycJOKf58SAn/RTqPq6wuZyiQ/k29Ev9Lb5m3FxE0='",
    // Leaflet and Motion need inline style attributes for positioning/animation.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' https: data: blob:",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "frame-src https://www.google.com/maps/embed",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; "),
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Content-Type-Options": "nosniff",
} as const;
