# Security Policy

## Architecture & Privacy Principles
- **Static-First Architecture:** Built with Astro 5 to serve static HTML/CSS/JS over Netlify CDN, minimizing server-side attack surface.
- **No Ad Trackers:** No third-party advertising scripts or behavioral tracking pixels are loaded.
- **Strict Security Headers:** Configured in `netlify.toml` with HSTS, `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `Content-Security-Policy`.
- **CMS Access Control:** `/admin/` uses Netlify Identity + Git Gateway. Always keep registration set to **Invite only** in Netlify Identity settings.

## Reporting a Vulnerability
If you discover a security vulnerability, please do not open a public issue with exploit details. Instead, report it privately to the repository maintainers via GitHub Security Advisories or the contact page on the site.
