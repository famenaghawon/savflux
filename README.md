# Savflux

**Technology Lab by Freedom Evbakoe Amenaghawon**
Software · AI · Data · Cloud · Digital Systems

> Where ideas become technology.

---

## About

Savflux is the technical identity and laboratory of Freedom Evbakoe Amenaghawon. It documents what he builds, what he experiments with, and how he thinks about technology.

Live at: **https://savflux.com**

---

## Stack

- **Framework:** Astro + TypeScript
- **Styling:** Tailwind CSS 4 + CSS custom properties (design tokens)
- **Runtime:** Cloudflare Workers (`@astrojs/cloudflare`)
- **Hosting:** Cloudflare (edge)
- **Content:** Astro Content Collections (MDX)
- **Fonts:** Inter Display · Inter · JetBrains Mono (self-hosted)

---

## Local development and preview

Requires Node.js 22 or later.

```bash
npm ci
npm run build        # Astro checks and Cloudflare Worker build
npm run preview      # rebuilds, then starts a local-only Worker at :39359
npm run test:build   # validates generated Worker, pages, assets and metadata
npm run test:preview # smoke-tests the local preview at :39359
npm run lint         # ESLint
```

`npm run preview` uses `wrangler.preview.jsonc` and Wrangler's local mode. It has no production routes, does not connect to Cloudflare production resources, and does not deploy. Its generated preview headers are applied only to `dist/_headers`; the production `public/_headers` file remains unchanged.
