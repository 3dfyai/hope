# Vercel deployment guide – HOPE

Deploy the HOPE app (Vite + React frontend + Profile Picture Generator API) to Vercel.

---

## 1. Prerequisites

- Code in a **Git** repo (GitHub, GitLab, or Bitbucket).
- **Vercel** account: [vercel.com](https://vercel.com) → Sign in with your Git provider.
- **Supabase** buckets created (see step 5).
- **Google Cloud** project with Vertex AI enabled and a service account key (for PFP generation).

---

## 2. Import project on Vercel

1. Go to [vercel.com/new](https://vercel.com/new).
2. **Import** your repository (e.g. `your-username/hope`).
3. Vercel will detect **Vite** and set:
   - **Build Command:** `vite build` (or `npm run build`)
   - **Output Directory:** `dist`
   - **Install Command:** `npm install`
4. Do **not** deploy yet. Add environment variables first (step 3).

---

## 3. Environment variables

In Vercel: **Project → Settings → Environment Variables**.

Add these for **Production** (and optionally **Preview** / **Development** if you use those):

| Variable | Required | Description |
|----------|----------|-------------|
| `GCP_PROJECT_ID` | Yes | Your Google Cloud project ID (e.g. `pivotal-robot-463414-q9`). |
| `GCP_SERVICE_ACCOUNT_KEY` | Yes | Full JSON key for the service account. Paste the **entire** JSON object (one line is fine). The API supports raw JSON or base64-encoded. |
| `SUPABASE_URL` | Yes | Supabase project URL only: `https://YOUR_PROJECT_REF.supabase.co` (no path). |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Supabase **service role** key (Project → Settings → API). |
| `BASE_IMAGE_URL` | Recommended | Public URL of the base style image (e.g. `https://....supabase.co/storage/v1/object/public/images/hopewojak.webp`). Avoids base-image download issues. |
| `VITE_API_URL` | Optional | Leave empty if frontend and API are on the same domain. Set to your Vercel URL (e.g. `https://hope.vercel.app`) if the app calls the API from another origin. |
| `RATE_LIMIT_SALT` | Optional | Salt for hashing IPs in rate limit (default: `hope-pfp-default`). Set to a random string for production. |

**Important:**

- For `GCP_SERVICE_ACCOUNT_KEY`, paste the full JSON. Do not wrap it in extra quotes unless your key is stored as an escaped string elsewhere.
- `SUPABASE_URL` must be only the base URL (e.g. `https://vjyqwawcjlftcxyhcuje.supabase.co`), not a path to a file.
- Never commit real keys. Use Vercel’s env UI or CLI only.

---

## 4. Deploy

1. Click **Deploy** (or push to the connected branch to trigger a new deployment).
2. Wait for the build. The frontend builds with Vite; `api/*.ts` is built and deployed as serverless functions by Vercel.
3. Your app will be at `https://your-project.vercel.app` (or your custom domain).

---

## 5. Supabase setup (before PFP works)

In **Supabase Dashboard → Storage** for the project used in `SUPABASE_URL`:

1. **Bucket `images`**  
   - Exists and contains your base style image (e.g. `hopewojak.webp`).  
   - Or rely on `BASE_IMAGE_URL` pointing to a public URL of that image.

2. **Bucket `generated-pfp`**  
   - Create it if it doesn’t exist.  
   - Make it **public** if you want result images to be viewable via public URLs.  
   - The API uploads generated PFPs here.

3. **Table `pfp_generations`** (for 2 generations per user limit)  
   - In **SQL Editor**, run:
   ```sql
   create table if not exists pfp_generations (
     id uuid primary key default gen_random_uuid(),
     user_key text not null,
     created_at timestamptz not null default now()
   );
   create index if not exists pfp_generations_user_key_created_at
     on pfp_generations (user_key, created_at desc);
   ```
   - The API identifies users by hashed IP and allows 2 generations per 24 hours per user.

---

## 6. Optional: custom domain

1. **Project → Settings → Domains**.
2. Add your domain and follow Vercel’s DNS instructions (e.g. CNAME to `cname.vercel-dns.com`).
3. If you change domain, update `VITE_API_URL` only if the frontend runs on a different origin than the API.

---

## 7. Local preview of production build

```bash
npm run build
npx vercel dev
```

- Serves the built app and runs API routes locally in a Vercel-like way.
- Use `.env.local` for local env vars (same variable names as in Vercel).

---

## 8. Troubleshooting

| Issue | What to check |
|-------|----------------|
| **404 on `/api/generate-pfp`** | Repo root must contain `api/generate-pfp.ts`. Redeploy after adding it. |
| **Bucket not found** | Supabase: create bucket `generated-pfp` (and `images` if not using `BASE_IMAGE_URL`). Ensure `SUPABASE_URL` is the project base URL. |
| **Base image failed** | Set `BASE_IMAGE_URL` to the full public URL of `hopewojak.webp`. |
| **Gemini / Vertex error** | Ensure `GCP_PROJECT_ID` and `GCP_SERVICE_ACCOUNT_KEY` are set in Vercel. Enable Vertex AI API and allowlisted regions (e.g. `global` for `gemini-3-pro-image-preview`). |
| **CORS** | API allows `*`. If you use a custom domain, ensure the frontend’s origin is the one you expect. |
| **Build fails** | Check **Deployments → failing deployment → Build Logs**. Fix any missing deps or TypeScript errors in `api/generate-pfp.ts`. |

---

## 9. Summary checklist

- [ ] Repo connected to Vercel.
- [ ] `GCP_PROJECT_ID`, `GCP_SERVICE_ACCOUNT_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` set in Vercel.
- [ ] `BASE_IMAGE_URL` set (recommended).
- [ ] Supabase bucket `generated-pfp` created (and public if needed).
- [ ] Base style image available (in `images` bucket or via `BASE_IMAGE_URL`).
- [ ] Deploy and test PFP flow on the live URL.
