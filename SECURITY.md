# Security Policy

## Implemented Controls
- **Strict Content Security Policy (`Content-Security-Policy`):** `script-src 'self'` with zero inline event handlers (`onerror` / `onclick`) and zero `eval`.
- **Self-Hosted Fonts:** `Bodoni Moda` and `Inter` are bundled locally via `@fontsource` (zero third-party font CDN requests).
- **Transport & Framing Hardening:** `Strict-Transport-Security` (`preload`), `X-Frame-Options: DENY`, `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `COOP`, and `CORP` configured across [public/_headers](public/_headers), [vercel.json](vercel.json), [netlify.toml](netlify.toml), and [vite.config.js](vite.config.js).
- **DOM & Storage Safety:** Output escaping (`esc()`) and strict schema/bounds validation on persisted bag state (`localStorage`).
- **Build Hygiene:** Source maps disabled in production (`sourcemap: false`) and automated weekly npm security checks via [.github/dependabot.yml](.github/dependabot.yml).

## Reporting a Vulnerability
If you discover a security issue in this repository, please open a private security advisory on GitHub rather than filing a public issue.
