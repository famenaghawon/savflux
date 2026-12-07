import { defineMiddleware } from 'astro:middleware';

// Cloudflare's _headers file applies to static assets, not Worker-generated responses.
// Add the equivalent safeguards to dynamically rendered pages and endpoints.
export const onRequest = defineMiddleware(async (context, next) => {
  const response = await next();
  const headers = new Headers(response.headers);
  const host = context.url.hostname;
  const isProductionDomain = host === 'savflux.com' || host === 'www.savflux.com';
  const csp = [
    "default-src 'self'",
    "img-src 'self' data: https:",
    "script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com",
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self' data:",
    'frame-src https://www.youtube.com https://www.youtube-nocookie.com',
    "connect-src 'self' https://cloudflareinsights.com",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ];
  // Keep local and hosted preview usable inside its embedded viewer.
  if (isProductionDomain) {
    csp.push("frame-ancestors 'none'", 'upgrade-insecure-requests');
    headers.set('X-Frame-Options', 'DENY');
    headers.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
  }
  if (isProductionDomain) {
    headers.delete('X-Robots-Tag');
  } else {
    headers.set('X-Robots-Tag', 'noindex, nofollow');
  }
  headers.set('Content-Security-Policy', csp.join('; '));
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
});
