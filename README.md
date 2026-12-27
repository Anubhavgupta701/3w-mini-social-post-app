# Mini Social Post App

A mini social feed app (inspired by the Social Page of the TaskPlanet app), built as a hiring task for 3W Business. Users can sign up, log in, publish text and/or image posts to a public feed, and like/comment on each other's posts — with usernames saved for every like and comment, and instant UI updates.

**Live demo:** _frontend URL here_ · **API:** _backend URL here_

**Demo login:** `demo@taskplanet.app` / `demo1234` (created by the seed script)

## Features

- Signup with **email OTP verification** (6-digit code, bcrypt-hashed at rest, 10-minute expiry, resend with 60s cooldown, max 5 attempts) — login is blocked until the email is verified
- Login with email + password (bcrypt-hashed passwords, JWT auth)
- Create posts with text, an image URL, or both — neither field is individually mandatory
- Public feed showing every user's posts, newest first
- Like toggle with instant (optimistic) UI update; liker usernames stored and shown on hover
- Comments with commenter usernames, expandable per post, instant UI update
- Pagination: feed loads 10 posts at a time with a "Load more" button
- Clean, responsive MUI UI with a custom theme

## Tech stack

| Layer    | Tech                                          |
| -------- | --------------------------------------------- |
| Frontend | React (Vite), Material UI, React Router        |
| Backend  | Node.js, Express, JWT, bcrypt                 |
| Database | MongoDB (Mongoose) — exactly 2 collections    |

### Database design — 2 collections only

- **`users`** — username (unique), email (unique), password (hashed), isVerified, OTP hash/expiry/attempts (embedded on the user document), createdAt
- **`posts`** — author (ref), username, text, imageUrl, `likes` (array of usernames), `comments` (embedded array of { username, text, createdAt }), createdAt

Likes and comments are embedded inside the post document, so there is no third collection.

## Project structure

```
.
├── frontend/   # React + Vite app (deployed on Vercel)
├── backend/    # Node + Express API (deployed on Render)
└── README.md
```

## Local setup

### Backend

```bash
cd backend
npm install
cp .env.example .env   # fill in MONGO_URI and JWT_SECRET (+ SMTP_* for real OTP emails)
npm run seed           # optional: demo users + sample posts
npm start              # API on http://localhost:5000
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env   # VITE_API_URL=http://localhost:5000
npm run dev            # app on http://localhost:5173
```

## Environment variables

### Backend (`backend/.env`)

| Variable     | Description                                             |
| ------------ | ------------------------------------------------------- |
| `MONGO_URI`  | MongoDB Atlas connection string                         |
| `JWT_SECRET` | Long random string used to sign JWTs                    |
| `PORT`       | API port (Render sets this automatically)               |
| `CLIENT_URL` | Frontend origin allowed by CORS (your Vercel URL)       |
| `SMTP_HOST` / `SMTP_PORT` | SMTP server for OTP emails (Gmail: `smtp.gmail.com` / `587`) |
| `SMTP_USER` / `SMTP_PASS` | SMTP login; for Gmail use an **App Password**, not your account password |
| `SMTP_FROM`  | From address for OTP emails (defaults to `SMTP_USER`)   |

> **OTP emails:** real delivery needs your own SMTP credentials above. If they are left blank, local development still works — the OTP is printed in the backend terminal console. In production (`NODE_ENV=production`) SMTP is required.

### Frontend (`frontend/.env`)

| Variable       | Description                                        |
| -------------- | -------------------------------------------------- |
| `VITE_API_URL` | Backend base URL, e.g. your Render URL (no slash)  |

## API endpoints

| Method | Endpoint                  | Auth | Description                                        |
| ------ | ------------------------- | ---- | -------------------------------------------------- |
| POST   | `/api/auth/signup`        | No   | Create unverified account, emails 6-digit OTP      |
| POST   | `/api/auth/verify-otp`    | No   | Verify OTP, returns JWT + user                     |
| POST   | `/api/auth/resend-otp`    | No   | Resend OTP (60s cooldown)                          |
| POST   | `/api/auth/login`         | No   | Log in, returns JWT + user                         |
| GET    | `/api/auth/me`            | Yes  | Current user from JWT                              |
| GET    | `/api/posts?page=1&limit=10` | No | Public feed, newest first, paginated             |
| POST   | `/api/posts`              | Yes  | Create post (text and/or imageUrl)                 |
| POST   | `/api/posts/:id/like`     | Yes  | Toggle like, returns likes + count                 |
| POST   | `/api/posts/:id/comments` | Yes  | Add comment, returns updated comments              |

## Deployment

- **Database — MongoDB Atlas:** create a free cluster, a database user, allow network access from anywhere (`0.0.0.0/0`), and copy the connection string into `MONGO_URI`.
- **Backend — Render:** new Web Service from this repo, root directory `backend`, build command `npm install`, start command `npm start`. Set `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your Vercel URL), and the `SMTP_*` variables (for OTP emails) in the environment settings.
- **Frontend — Vercel:** import this repo, root directory `frontend`, framework preset Vite. Set `VITE_API_URL` to your Render backend URL, then redeploy. Finally update the backend's `CLIENT_URL` on Render to the Vercel URL so CORS allows it.
- After the backend is live, run `npm run seed` locally once (pointing at the Atlas URI) so the feed has demo content.
