# blueredandpurple-vanilla-php-jquery

A zero-build frontend generator that proxies Cerebras from PHP and falls back to the browser.

**Reviewed 2026-11-27** · 2026-08-17 → 2026-08-20 · 5 commits

- **What it is** — Store page and design app that emit several visual directions from one prompt
- **Focus** — Getting multiple production-grade page iterations without a framework or build step
- **Learning outcome** — Prompt, generate, iterate, and download HTML from a browser with only PHP and jQuery
- **Innovation** — When the Cerebras key or rate limit fails, generation continues client-side, so an API outage never strands the user
- **Build** — 3 days, 5 commits

## Screenshots / evidence

No captured visual surface — no screenshot was captured of the generated pages

## Run

```bash
cp .env.local.example .env.local  # or edit the existing .env.local
php -S localhost:8080
```

## Details

- `api/generate.php` proxies Llama 3.1 70B on Cerebras; keys stay in gitignored `.env.local`
- The deploy target is Vercel serverless PHP with no bundler
- The design OS has four generation phases and a component catalog
