# BlueWorldAndRed — Frontend JIT Agency

AI-powered frontend generation platform. Describe what you need, get multiple production-grade visual iterations instantly. Built with vanilla PHP, jQuery, and the Cerebras API.

## ⚡ Quick Start

### Prerequisites

- **PHP** 8.0+ (with `curl` extension enabled)
- A [Cerebras API key](https://cloud.cerebras.ai/) (free tier available)

### 1. Clone & Configure

```bash
git clone <repo-url> blueredandpurple
cd blueredandpurple
cp .env.local.example .env.local  # or edit the existing .env.local
```

Edit `.env.local` and add your Cerebras API key:

```env
CEREBRAS_API_KEY=your_key_here
```

### 2. Run the Dev Server

```bash
php -S localhost:8080
```

That's it. No build step. No `npm install`. No framework.

### 3. Open in Browser

Navigate to [http://localhost:8080](http://localhost:8080)

- **Store page** (landing + generator): `http://localhost:8080/`
- **Design page** (full app): `http://localhost:8080/design`
- **API endpoint**: `http://localhost:8080/api/generate.php`

## 🧠 How It Works

1. **Prompt** — Describe your project in plain language on the store page
2. **Generate** — The app sends your prompt to Cerebras (Llama 3.1 70B) via the PHP proxy
3. **Iterate** — Get multiple complete HTML landing pages with different visual directions
4. **Deploy** — Download the HTML or deploy to Vercel edge

If the Cerebras API is unavailable (no key, rate limit, etc.), the app **automatically falls back** to client-side generation — it always works.

## 📁 Project Structure

```
├── index.php              # Front controller (router + API handler)
├── index.html             # Design/app page
├── store.html             # Store landing page (main entry)
├── api/
│   └── generate.php       # Cerebras API proxy (POST → Llama 3.1 70B)
├── src/
│   ├── store.js           # Store app logic (generation, templates, deploy)
│   ├── app.js             # Core application module
│   ├── canvas.js          # Canvas rendering
│   ├── controls.js        # UI controls
│   ├── doc.js             # Document model
│   ├── templates.js       # Template engine
│   ├── commands.js        # Command system
│   ├── fold.js            # Fold/collapse logic
│   ├── inspector.js       # Inspector panel
│   └── phases/            # Generation phases
├── css/
│   ├── store.css          # Store page styles
│   ├── chrome.css         # App chrome styles
│   ├── blocks.css         # Component blocks
│   └── tokens.css         # CSS custom properties / design tokens
├── data/
│   └── pages/             # Saved page documents (JSON)
├── templates/             # Server-side templates
├── vercel.json            # Vercel deployment config
└── .env.local             # API keys (gitignored)
```

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | Vanilla PHP 8 (no framework) |
| **Frontend** | jQuery 3.7 + vanilla JS |
| **Styling** | Tachyons CSS + UnoCSS (Play CDN) + custom CSS |
| **AI** | Cerebras API (Llama 3.1 70B) |
| **Deployment** | Vercel (serverless PHP) |
| **Build** | None. Zero build step. |

## 🔌 API Reference

### `POST /api/generate.php`

Generate frontend iterations from a prompt.

**Request body:**
```json
{
  "prompt": "B2B SaaS landing page for an AI design tool",
  "style": "dark",
  "count": 3
}
```

**Parameters:**

| Field | Type | Description |
|-------|------|-------------|
| `prompt` | string | **Required.** Description of what to build |
| `style` | string | `dark` \| `light` \| `gradient` \| `minimal` |
| `count` | number | Number of iterations (1–6, default 3) |

**Response:**
```json
{
  "iterations": [
    {
      "id": "cerebras-1700000000-0",
      "title": "Built for Speed",
      "subtitle": "Deploy production-grade frontend in hours...",
      "html": "<!DOCTYPE html>...",
      "style": "dark",
      "timestamp": 1700000000
    }
  ]
}
```

### `GET /index.php?route=api&page=<name>`

Retrieve a saved page document.

### `POST /index.php?route=api&page=<name>`

Save a page document (JSON with `id` field).

## 🚀 Deploy to Vercel

The project includes a `vercel.json` config. To deploy:

```bash
# Install Vercel CLI (if not already)
npm i -g vercel

# Deploy
vercel
```

Or connect the repo to Vercel for auto-deployments on push.

**Routes (from `vercel.json`):**

| URL | Serves |
|-----|--------|
| `/` | `store.html` |
| `/design` | `index.html` |
| `/api/*` | `api/*.php` |
| `/*` | `store.html` (SPA fallback) |

## 🎨 Customization

### Adding Templates

Edit the `TEMPLATES` array in `src/store.js`. Each template needs:

```js
{
  id: 'my-template',
  name: 'My Template',
  category: 'Category',
  description: 'What this template is for',
  gradient: 'linear-gradient(135deg, #color1, #color2)',
  tags: ['Tag1', 'Tag2'],
}
```

### Adding Style Variations

Edit `getStyleColors()` in `src/store.js` to add new color palettes for the fallback generator.

### Modifying the AI Prompt

Edit the `$systemPrompt` in `api/generate.php` to change how the AI generates pages.

## 📝 License

© 2026 BlueWorldAndRed. All rights reserved.
