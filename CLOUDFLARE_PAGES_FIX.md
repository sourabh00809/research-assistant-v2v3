# Cloudflare Pages Deployment Fix

## Problem
Cloudflare Pages build failed with:
```
✘ [ERROR] Could not detect a directory containing static files (e.g. html, css and js) for the project
```

## Root Cause
The `next.config.mjs` has conditional static export mode:

```js
output: process.env.HF_BUILD === "1" ? "export" : undefined
```

Without `HF_BUILD=1`, `output` is `undefined`, so Next.js uses server-side rendering mode. This doesn't produce the static HTML/CSS/JS files that Cloudflare Pages expects to detect and deploy the project.

## Solution
Set the `HF_BUILD=1` environment variable in the Cloudflare Pages project settings.

### How to set it:

**Option 1: Cloudflare Dashboard**
1. Go to your Cloudflare Pages project
2. Navigate to **Settings** → **Environment variables**
3. Click **Add variable**
   - Name: `HF_BUILD`
   - Value: `1`
4. Save and trigger a new deployment

**Option 2: Wrangler CLI**
```bash
npx wrangler pages env set HF_BUILD=1 <pages-project-name>
```

**Option 3: Cloudflare API**
Add the environment variable via the Cloudflare API v4:
```bash
curl -X POST "https://api.cloudflare.com/client/v4/accounts/{account_id}/pages/projects/{project_id}/env_variables" \
  -H "Authorization: Bearer <api_token>" \
  -H "Content-Type: application/json" \
  --data '{"HF_BUILD": "1"}'
```

## What happens when HF_BUILD=1
- Next.js uses `output: "export"` mode, generating static HTML in `out/`
- The `rewrites` function returns `[]`, disabling the conditional API proxy
- The `/api/public-config` route (Supabase credentials) continues to work as a Next.js API route
- Image optimization uses `unoptimized: true` for static export compatibility

## Notes
- The only API route in the frontend is `/api/public-config` which returns Supabase configuration
- No other backend proxy rewrites will be active in export mode (this is intentional)
- The Python FastAPI backend needs to be deployed separately (e.g., to Cloudflare Workers, Render, Railway, etc.)