# SYS.SCAN — Project Notes

## Uncle John's Must-Haves
- **No more app logins** — no Cloudflare, Netlify, Vercel accounts. Already have too many.
- **One elegant solution only** — no 101 services piggybacking. Minimal footprint.
- **Permanent shareable URL** for beta testing — not expiring, not temporary. Direct, no-nonsense.
- **QR code accessible** — needs to work via phone camera scan.
- **Chat compression must not lose details** — system-specific asks are sacrosanct.

## Current Deployment
- Repo: `parmajohndev-cpu/sys-scan` (GitHub)
- Live URL: `https://parmajohndev-cpu.github.io/sys-scan/`
- Branch: `main` (primary), `gh-pages` (tried but same CDN issue)
- Expo 52 RN web app, ~8.4 MB bundle

## Root Cause: GitHub Pages CDN Bug
- Fastly CDN aggressively caches 404s for paths that were never served
- Initial deploy had no `static/` directory — CDN cached 404 for `_expo/` paths
- Metro bundler uses async module loading (`__loadBundleAsync`) — fetches additional bundles at runtime
- Those runtime fetches hit cached 404s → `t.match is not a function` → app never renders
- Even after pushing files, the CDN cache is permanent (no invalidation API)

## Solution In Progress: Service Worker
- Register a Service Worker from the same origin (GitHub Pages)
- SW intercepts fetches for `_expo/static/js/web/...` and rewrites them to `static/js/web/...`
- Also rewrites `assets/...` paths if needed
- Zero extra services — SW lives in the repo, served by GitHub Pages
- The JS bundle is all-in-one; the async fetches are for lazy-loaded chunks

## Key Assets
- JS bundle: `_expo/static/js/web/entry-4945e4602fcda75ab99347c852b0cc34.js` (1.7 MB, cached 404)
- Moved to: `static/js/web/entry-4945e4602fcda75ab99347c852b0cc34.js` (200 OK)
- PNG assets: `assets/node_modules/expo-router/assets/forward.d8b800c443b8972542883e0b9de2bdc6.png` (200 OK)
