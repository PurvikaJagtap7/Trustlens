# Digital Trust Score Dashboard

Next.js 14 dashboard for the Digital Trust Score hackathon project. Uses App Router, TypeScript, Tailwind, and syncs with the browser extension via Firebase.

## Run locally

From the **digital-trust-dashboard** folder:

```bash
cd digital-trust-dashboard
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Sign in with Google to access Dashboard, Watchlist, and Compare.

## Firebase setup

1. Open [Firebase Console](https://console.firebase.google.com/) and use the **same project** as your browser extension.
2. In **Project settings** → **Your apps**, copy the config object.
3. In this repo, edit **`lib/firebase.ts`** and replace the placeholders:

| Placeholder             | Replace with        |
|-------------------------|---------------------|
| `YOUR_API_KEY`          | `apiKey` from config |
| `YOUR_AUTH_DOMAIN`      | `authDomain`        |
| `YOUR_PROJECT_ID`       | `projectId`         |
| `YOUR_STORAGE_BUCKET`   | `storageBucket`     |
| `YOUR_MESSAGING_SENDER_ID` | `messagingSenderId` |
| `YOUR_APP_ID`           | `appId`             |

4. In Firebase Console enable **Authentication** → **Sign-in method** → **Google**.
5. Create a Firestore database (if needed). The extension and dashboard both use:
   - `users/{uid}/savedSellers/{sellerId}` — saved sellers (extension writes, dashboard reads/updates).
   - `users/{uid}/profile/meta` or `users/{uid}/settings/categories` — profile and categories.

No Firestore index is required for the dashboard; the hook reads `savedSellers` without `orderBy` to avoid index setup.

## Deploy to Vercel (free)

1. Push the **digital-trust-dashboard** folder to a Git repo (e.g. GitHub).
2. Go to [vercel.com](https://vercel.com) → **Add New** → **Project** and import the repo.
3. Set **Root Directory** to `digital-trust-dashboard` if the repo root is the parent folder.
4. Add **Environment variables** in Vercel if you move Firebase config to env (optional):
   - `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, etc., and read them in `lib/firebase.ts`.
5. Deploy. Update the extension’s dashboard URL to your Vercel URL (e.g. `https://your-app.vercel.app`).

## Peer dependency / warnings

- **ESLint 8.x deprecated**: Safe to ignore or upgrade to ESLint 9 when convenient.
- **Recharts / React 18**: Recharts works with React 18; any peer warning can be ignored.
- **next-themes**: No action needed.

## Project structure

- `app/` — Routes: landing (`/`), dashboard (`/dashboard`), seller (`/seller/[id]`), compare (`/compare`), watchlist (`/watchlist`).
- `components/` — Layout (Navbar, Sidebar, ThemeToggle), auth (LoginPage), dashboard (gauges, charts, panels).
- `lib/` — types, Firebase, trustEngine (same logic as extension), mockData, mlEngine stub.
- `hooks/` — useAuth, useSavedSellers (real-time Firestore).
- `providers/` — Theme + Auth context.

Sellers saved in the **browser extension** appear on the dashboard when the user signs in with the same Google account; both use `users/{uid}/savedSellers`.
