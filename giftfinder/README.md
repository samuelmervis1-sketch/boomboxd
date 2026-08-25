# Gift Finder

Answer ten quick questions about a person, get gift ideas that actually fit them.

Vite + React + Tailwind v4 + Motion, with two Vercel serverless functions that
keep the API keys off the client.

## Local

```bash
npm install
cp .env.example .env.local   # add ANTHROPIC_API_KEY
npm run dev                  # serves the app *and* api/ handlers on :5173
```

`vite.config.ts` mounts the files in `api/` the way Vercel does, so `npm run dev`
exercises the real handlers — no `vercel dev` needed.

## Deploy

A separate Vercel project from `trackd/`: set **Root Directory** to `giftfinder`
and add `ANTHROPIC_API_KEY` (required) and `UNSPLASH_ACCESS_KEY` (optional — the
app falls back to generated card art without it).
