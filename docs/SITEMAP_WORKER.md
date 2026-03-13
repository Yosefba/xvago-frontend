# Sitemap Worker

This repo now includes a standalone Cloudflare Worker at `workers/sitemap` for sitemap traffic.

## What it owns

- `https://xvago.com/sitemap.xml`
- `https://xvago.com/sitemaps/static.xml`
- `https://xvago.com/sitemaps/hotels/:chunkId.xml`
- `https://xvago.com/sitemaps/regions/:chunkId.xml`

## Why it exists

The main OpenNext worker was proxying sitemap traffic through the full Next.js runtime, which makes simple sitemap fetches vulnerable to Cloudflare CPU limits. The standalone worker keeps that path small:

- manifest fetch cached for 60 seconds
- successful sitemap responses cached for 1 hour
- 404 sitemap responses short-cached
- child sitemap XML streamed without full-text processing
- sitemap index `<loc>` entries rewritten to the canonical site origin

## Required environment variables

- `SITEMAP_STORAGE_BASE_URL`
- `CANONICAL_SITE_URL`

Example:

```bash
SITEMAP_STORAGE_BASE_URL=https://pub-xxxxxxxxxxxxxxxx.r2.dev
CANONICAL_SITE_URL=https://xvago.com
```

## Local commands

```bash
npm run test:sitemap-worker
npm run sitemap:dev
```

## Deployment

Deploy the worker with:

```bash
npm run sitemap:deploy
```

The production route cutover should be:

1. Deploy the standalone sitemap worker.
2. Confirm requests for `/sitemap.xml` and `/sitemaps/*` hit `xvago-sitemap`.
3. Verify low CPU usage and successful Googlebot fetches.
4. Remove the duplicate Next.js sitemap rewrites and route handlers after the cutover is stable.
