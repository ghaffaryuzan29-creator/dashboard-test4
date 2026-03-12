# LeJoise × Growbiz Dashboard

Business Intelligence Dashboard — Shopee Store + Ads Performance.

## Tech Stack
- React 18 + Vite
- Recharts
- IBM Plex Mono + Plus Jakarta Sans

## Local Dev

```bash
npm install
npm run dev
```

## Deploy ke Vercel via GitHub

1. Push repo ini ke GitHub
2. Buka [vercel.com](https://vercel.com) → **Add New Project**
3. Import repo dari GitHub
4. Framework: **Vite** (auto-detected)
5. Build Command: `npm run build`
6. Output Directory: `dist`
7. Klik **Deploy** ✅

## Struktur

```
src/
├── App.jsx              # Root app + tab navigation
├── main.jsx             # Entry point
├── theme.js             # Colors, shared utils
├── data.js              # All data (real + dummy)
└── components/
    ├── BusinessOverview.jsx   # Tab 1: Store analytics
    └── AdsPerformance.jsx     # Tab 2: Ads (Shopee + Meta CPAS)
```
