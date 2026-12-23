# CinemaGhor — Firebase Movie Streaming Site

A movie streaming site built with Next.js. Movie data comes from **Firebase Firestore**.
Ads come from your Adsterra codes.

## Features

- Home page: featured movie, search, genre filter, movie grid
- Watch page: video player + download button + related movies
- **Preroll**: 30-second ad before the video starts (every time playback starts)
- **Midroll**: 30-second ad after every 20 minutes of playback, then the video continues
- **Daily ad**: one 30-second ad every 24 hours (saved in the browser)
- **Download ads**: 3 ads per download click (20 seconds each = 1 minute total), then the download starts
- **Adblock block**: the site cannot be entered while an ad blocker is active; it opens again by itself after the blocker is turned off
- **Admin panel**: add, edit and delete movies at `/admin`, with direct uploads to Firebase Storage
- All timings are in `lib/adConfig.ts`

## Firebase Setup

1. Open a project at https://console.firebase.google.com.
2. Build → **Firestore Database** → Create database.
3. Project settings → General → Your apps → Add a Web app. Put the config in `.env.local` (local) or Render Environment Variables:

```
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
```

4. Firestore Rules (everyone can read, only signed-in admins can write):

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /movies/{movieId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

5. Storage Rules (for direct uploads from the admin panel — everyone can view, only signed-in admins can upload):

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

Firebase Console → **Storage** → Get started, then paste the rules above in the **Rules** tab and publish. If Firebase asks for the Blaze plan to use Storage, enable billing for the project.

## Admin Panel (`/admin`)

The admin panel signs in with **Firebase Authentication (Email/Password)**.

1. Firebase Console → **Authentication** → Get started → Sign-in method → **Email/Password** → Enable.
2. **Users** tab → **Add user** → enter your admin email and a strong password.
3. Open `https://<your-site>/admin` and sign in with that account.
4. Use the form to add a movie. Fill in the fields and click **Add Movie**. Edit or delete from the list below.

### Uploads vs. links

For video, poster, and backdrop you can either:

- Click **Upload video / Upload poster / Upload backdrop** to upload a file from your device. It is stored in Firebase Storage (`videos/`, `posters/`, `backdrops/`) and the field fills with its download URL automatically. Progress is shown while it uploads.
- Paste a link instead: any direct `.mp4` / image URL, or a Pixeldrain link (`https://pixeldrain.com/u/...`). Pixeldrain links are rewritten to a same-origin `/api/media/{id}` proxy, because Pixeldrain blocks hotlinking from browsers on free accounts.

Only accounts you create in Firebase Authentication can sign in, so do not share the admin password.

## Movie Fields

Movies are stored in the `movies` collection (created automatically by the admin panel):

| Field | Type | Example |
|---|---|---|
| title | string | Night Train |
| description | string | Story summary |
| poster | string | Poster URL (Firebase Storage or any link) |
| backdrop | string | Optional wide image (hero/player poster) |
| videoUrl | string | Direct video link (mp4) |
| downloadUrl | string | Download link |
| year | string/number | 2025 |
| genres | array or comma string | ["Action", "Thriller"] |
| duration | string | 2h 10m |
| rating | number | 8.4 |
| featured | boolean | true (shows in the hero) |
| createdAt | timestamp/number | Used to show new movies first |

If the Firebase config is missing, or the `movies` collection is empty, the site shows six demo movies.

## Ads

All ad code is in `lib/adConfig.ts` and `components/AdUnit.tsx`:

- Popunder/global script: `afders.org/1/...`
- Banner iframe: `bicea.org/22/...` (728x90, 300x250, 320x50, 468x60, 160x600, 160x300)
- Container ad: `bicea.org/21/...` + `container-...` div
- Script ad: `bicea.org/14/...`
- Direct link: `arwf.org/4/...` (opens in a new tab on download click; set `OPEN_DIRECT_LINK_ON_DOWNLOAD = false` to turn it off)

## Run Locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm run start
```

## Deploy on Render

The repo has `render.yaml`. On Render: New → Blueprint, select this repo, and set the six Firebase values in Environment Variables. Build command: `npm install && npm run build`, start command: `npm run start`.
