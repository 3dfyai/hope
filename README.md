# HOPE - Synthetic Botanical Germination

A React application showcasing an interactive, animated experience about hope and resilience.

## Features

- **Custom Cursor**: Blurred lime-colored cursor that follows mouse movement
- **Hero Section**: Floating letters with magnetic repulsion effect
- **Story Section**: Cinematic copy about hope with scroll-triggered reveal
- **Timeline Section**: Video in a glowing frame with “What hope is” copy
- **Perspective Section**: Interactive lens (red/green) that reveals hidden vibrance
- **Profile Picture Generator**: Upload a photo → AI transforms you into the praying pose with green glow (Section 5)
- **Footer**: Vending machine that dispenses affirmations

## Environment setup (for Profile Picture Generator)

The app reads env from a file in the **project root** (same folder as `package.json`).

### 1. Create your env file

- Copy the example file:
  ```bash
  cp .env.example .env.local
  ```
- Or create a new file named **`.env.local`** in the project root.

### 2. Fill in the variables in `.env.local`

| Variable | Required | Description |
|----------|----------|-------------|
| `GCP_PROJECT_ID` | Yes | Your Google Cloud project ID |
| `GCP_SERVICE_ACCOUNT_KEY` | Yes | Service account JSON (entire object as one line, or base64) |
| `GCP_LOCATION` | No | Vertex AI region (default: `us-central1`) |
| `SUPABASE_URL` | Yes | Supabase project URL (e.g. `https://xxxx.supabase.co`) |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Supabase **service role** key (Settings → API) |
| `BASE_IMAGE_URL` | No | If you don’t use Supabase for the base image, set a direct URL to the style image |
| `VITE_API_URL` | No | Leave empty for local; set to your Vercel URL if frontend calls API on another origin |

**GCP key:** Use the full JSON from your service account key file. For Vercel you can paste the JSON (one line) or base64-encode it.

**Supabase:** Create bucket **`images`** and upload your base style image as **`hopewojak.webp`** (or set **`BASE_IMAGE_URL`** to its public URL). Create bucket **`generated-pfp`** for generated images (allow public read if you want public URLs).

### 3. Local dev with the API

- Put all required env vars in **`.env.local`** in the project root (same keys as in Production). If you use Vercel’s dashboard, run **`npx vercel env pull .env.local`** to copy them locally.
- Run **Vercel dev** so the API is available:
  ```bash
  npx vercel dev
  ```
- This serves both the Vite app and `/api/generate-pfp` and loads `.env.local` for the server. If you see “startsWith” or 502 errors, the API likely didn’t get env—ensure `.env.local` exists and restart `vercel dev`.

### 4. Production (Vercel)

- In **Vercel Dashboard** → your project → **Settings** → **Environment Variables**, add the same variables (`GCP_PROJECT_ID`, `GCP_SERVICE_ACCOUNT_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, etc.).
- Do **not** commit `.env.local`; it is gitignored.

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

To use the Profile Picture Generator locally, run `npx vercel dev` instead so the API route is available.

### Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Technologies

- React 18
- Vite
- CSS3 Animations
- Custom CSS Variables

## Project Structure

```
src/
├── components/
│   ├── CustomCursor.jsx
│   ├── Hero.jsx
│   ├── Breath.jsx
│   ├── Timeline.jsx
│   ├── Perspective.jsx
│   ├── Echo.jsx
│   └── Footer.jsx
├── App.jsx
├── App.css
├── main.jsx
└── index.css
```
