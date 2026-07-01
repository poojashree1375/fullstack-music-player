# 🎵 Fullstack Music Player

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](#) [![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)](#) [![Node](https://img.shields.io/badge/Node.js-Express_5-339933?logo=node.js&logoColor=white)](#) [![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?logo=mongodb&logoColor=white)](#) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A fullstack music player built with the **MERN** stack. Authenticated users can browse tracks, search playlists by tag, play songs in a persistent footer player with full transport controls, manage favourites, and reset their password via email — all backed by a REST API in Express and MongoDB for persistence.

> Tracks are streamed from the Jamendo API, but user accounts, favourites, and avatar uploads are owned by the app itself. The frontend uses Redux Toolkit for auth + UI state, and the audio engine is a custom React hook that wraps the native HTML5 `<audio>` element with reducer-driven controls.

---


## 📡 API Endpoints

All endpoints are mounted under `/api` on the Express server. Protected routes require a `Bearer <token>` in the `Authorization` header.

### Authentication

| Method | Endpoint                            | Auth | Description                              |
|--------|-------------------------------------|------|------------------------------------------|
| POST   | `/api/auth/signup`                  | —    | Create a new user, returns user + JWT    |
| POST   | `/api/auth/login`                   | —    | Verify credentials, returns user + JWT   |
| GET    | `/api/auth/me`                      | ✅   | Get the currently authenticated user     |
| POST   | `/api/auth/forgot-password`         | —    | Send a password-reset email (10 min TTL) |
| POST   | `/api/auth/reset-password/:token`   | —    | Reset password using emailed token       |
| PATCH  | `/api/auth/profile`                 | ✅   | Update name / email / avatar / password  |

### Songs

| Method | Endpoint                          | Auth | Description                                                  |
|--------|-----------------------------------|------|--------------------------------------------------------------|
| GET    | `/api/songs`                      | —    | Fetch the default track list from Jamendo                    |
| GET    | `/api/songs/playlistByTag/:tag`   | —    | Fetch a playlist of tracks filtered by a Jamendo tag         |
| POST   | `/api/songs/favorite`             | ✅   | Toggle a track in the user's favourites (song sent in body)  |
| GET    | `/api/songs/favorites`            | ✅   | List the current user's saved favourites                     |

### Example requests

```bash
# Signup
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane","email":"jane@example.com","password":"secret123"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"jane@example.com","password":"secret123"}'

# Get current user
curl http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer <token>"

# Load a playlist by tag
curl http://localhost:5000/api/songs/playlistByTag/rock?limit=10

# Toggle a favourite
curl -X POST http://localhost:5000/api/songs/favorite \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"song":{"id":"1234","name":"Song","artist_name":"Artist","image":"…","duration":"180","audio":"…"}}'
```

---

## ✨ Features

- **JWT-based auth** — signup, login, persistent session via localStorage, protected routes via Express middleware.
- **bcrypt password hashing** — passwords are never stored in plain text; a 10-round salt is applied in a Mongoose `pre("save")` hook.
- **Password reset via email** — secure SHA-256-hashed token with a 10-minute expiry, delivered through Nodemailer (Mailtrap in dev).
- **Profile editing** — change name, email, avatar (uploaded to ImageKit), or rotate password with current-password verification.
- **Browse tracks** — fetches tracks from the Jamendo API; "load playlist by tag" hydrates the main grid with curated sets.
- **Search** — debounced search-as-you-type in the header that swaps the active view to results.
- **Custom audio engine** — `useAudioPlayer` hook with a reducer-based state machine: play, pause, next, previous, seek, loop, shuffle, mute, volume, and playback speed (`0.5x`–`2x`).
- **Persistent footer player** — single audio element mounted in `Homepage`, transport controls in the footer, current-track state threaded via props.
- **Favourites** — toggle a heart on any track, persist the list on the user document, and replay straight from the favourites list.
- **Modals** — Edit Profile lives in a reusable `<Modal />` overlay.
- **Validation** — `validator` on the client, Mongoose schema rules on the server, including a `minLength: 6` password floor.

---

## 🎓 About This Project

This project was built as part of the **Full-Stack Web Development Internship** at **WSA Academy** during my internship training.

---

## 🏗 Architecture

The app is a single-page React client talking to a small Express REST API. Auth state lives in Redux Toolkit, audio playback state lives in a custom hook, and the API is mounted under `/api`.

### High-level Flow

```
┌──────────────────┐    HTTP (JSON)     ┌──────────────────────┐
│   React Client   │ ─────────────────▶ │  Express REST API    │
│  (Vite + Redux)  │   Bearer JWT in    │   /api/auth/*        │
│   :5173          │   Authorization    │   /api/songs/*       │
└────────┬─────────┘                    └────────┬─────────────┘
         │                                       │
         │ useAudioPlayer()                      │ Mongoose models
         │ (reducer → <audio> elt)               │ (User, favorites[])
         │                                       ▼
         │                              ┌──────────────────────┐
         │                              │   MongoDB (local)    │
         │                              └──────────────────────┘
         │                                       │
         │  <img src=…>                          │ ImageKit upload
         │  (avatars)                            │ (avatars)
         ▼                                       ▼
   ┌────────────────┐                    ┌──────────────────────┐
   │  Jamendo API   │                    │       ImageKit       │
   │  (tracks)      │                    │  (avatar storage)    │
   └────────────────┘                    └──────────────────────┘
```

### Auth Flow

```
┌──────────┐  POST /api/auth/signup   ┌──────────────────────┐
│  Signup  │ ───────────────────────▶ │  bcrypt.hash(pwd)    │
│  Form    │   {name,email,pwd,avatar}│  Mongoose User.create│
└──────────┘                          │  jwt.sign({id})      │
                                      │  → 201 {user, token} │
                                      └──────────────────────┘

┌──────────┐  POST /api/auth/login    ┌──────────────────────┐
│  Login   │ ───────────────────────▶ │  User.findOne(email) │
│  Form    │   {email, password}      │  bcrypt.compare()    │
└──────────┘                          │  jwt.sign({id})      │
                                      │  → 200 {user, token} │
                                      └──────────────────────┘

┌──────────┐  GET /api/auth/me        ┌──────────────────────┐
│ App boot │ ───────────────────────▶ │ protect middleware   │
│ (App.jsx)│   Bearer <token>         │ jwt.verify + lookup  │
└──────────┘                          │ → req.user, 200      │
                                      └──────────────────────┘
```

### Password Reset Flow

```
┌──────────┐  POST /api/auth/forgot-password   ┌──────────────────────┐
│ Forgot   │ ─────────────────────────────────▶│  crypto.randomBytes  │
│  Form    │   { email }                       │  hash token (sha256) │
└──────────┘                                   │  set 10-min expiry   │
                                               │  sendMail(…)         │
                                               └──────────┬───────────┘
                                                          │
                                                          ▼
                                              ┌──────────────────────┐
                                              │  Reset link via      │
                                              │  Mailtrap (dev SMTP) │
                                              └──────────┬───────────┘
                                                         │
┌──────────┐  POST /api/auth/reset-password/:token      │
│  Reset   │ ────────────────────────────────────────────┘
│  Form    │   { password }
└──────────┘                              ┌──────────────────────┐
                                          │  hash token, lookup, │
                                          │  validate expiry,    │
                                          │  bcrypt new password │
                                          └──────────────────────┘
```

### Audio Player Hook

```
           user clicks "Play" on <SongCard>
                       │
                       ▼
       ┌────────────────────────────────┐
       │  useAudioPlayer.playSongAtIndex│
       │  dispatch SET_CURRENT_TRACK   │
       │  dispatch LOADING             │
       │  audioRef.current.load()      │
       │  audio.play()                 │
       └─────────────┬──────────────────┘
                     │
                     ▼
       ┌────────────────────────────────┐
       │  <audio> onLoadedMetadata      │
       │  → setDuration                 │
       │  → dispatch PLAY               │
       │  Footer re-renders w/ controls │
       └─────────────┬──────────────────┘
                     │
            onEnded / next / prev
                     │
                     ▼
       ┌────────────────────────────────┐
       │  loop → audio.currentTime=0    │
       │  shuffle → randomIndex         │
       │  next → (currentIndex+1)%n     │
       │  prev → (currentIndex-1+n)%n   │
       └────────────────────────────────┘
```

### Why these design choices

- **Custom hook instead of a library.** A reducer for audio state keeps the entire transport (play/pause/seek/speed/volume/mute/loop/shuffle) testable and serializable, with no third-party audio dependency.
- **Single mounted `<audio>` element.** Mounted once in `Homepage`, so play/pause/seek/loop survive across route changes and the footer is the only place the controls live.
- **Redux for auth & UI, useReducer for audio.** Auth and UI state need to be global and survive remounts; audio state is bounded to a single component tree.
- **Bearer JWT in localStorage.** Stateless auth, with `protect` middleware on the server resolving `req.user` from the token.
- **ImageKit for avatars.** Avoids writing a multipart upload pipeline; the client just base64s the file and posts the avatar string in the JSON body.
- **Server-side playlist search via Jamendo.** Real, legal tracks without hosting the audio files ourselves.

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19 + Vite 7 |
| Styling | Tailwind CSS 3 + custom CSS |
| State (auth/UI) | Redux Toolkit + react-redux |
| State (audio) | Custom `useAudioPlayer` hook (reducer) |
| Routing | react-router-dom v7 |
| HTTP | axios |
| Validation | `validator` |
| Backend | Node.js + Express 5 |
| Database | MongoDB via Mongoose 9 |
| Auth | JWT (`jsonwebtoken`) + bcrypt |
| Email | Nodemailer (Mailtrap) |
| Media uploads | ImageKit |
| Audio source | Jamendo API (third-party) |

---

## 📂 Project Structure

```
Fullstack-music-player/
├── backend/
│   ├── index.js                    # Express bootstrap, CORS, routes
│   ├── .env                        # Local secrets (gitignored)
│   ├── package.json
│   ├── config/
│   │   ├── connectDB.js            # Mongoose connection
│   │   └── imagekit.js             # ImageKit SDK init
│   ├── controllers/
│   │   ├── authController.js       # signup, login, me, forgot/reset, profile
│   │   └── songController.js       # getSongs, getPlaylistByTag, toggleFavorite
│   ├── middleware/
│   │   └── authMiddleware.js       # protect (Bearer JWT)
│   ├── models/
│   │   └── userModel.js            # User schema + bcrypt hook + favorites[]
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── songRoutes.js
│   └── utils/
│       └── sendEmail.js            # Nodemailer transport
│
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── .env                         # VITE_BASE_URL (gitignored)
    ├── package.json
    └── src/
        ├── main.jsx
        ├── App.jsx                  # Router + getMe bootstrap
        ├── App.css
        ├── pages/
        │   └── Homepage.jsx
        ├── components/
        │   ├── auth/                # Signup, Login, Auth, EditProfile, ResetPassword
        │   ├── common/              # Input, Modal
        │   ├── layout/              # SideMenu, MainArea, Footer
        │   ├── player/              # ControlArea, Features, Playlist, SongList, SongDetail
        │   ├── search/              # SearchBar
        │   ├── songs/               # SongCard, SongGrid
        │   └── utils/               # helper
        ├── hooks/
        │   └── useAudioPlayer.js    # Reducer-driven audio engine
        ├── redux/
        │   ├── store.js
        │   └── slices/
        │       ├── authSlice.js     # user, token, isAuthenticated
        │       └── uiSlices.js      # view, modals, etc.
        ├── css/
        ├── assets/
        └── layout/
```

---

## 🚀 Getting Started

### 1. Prerequisites

- **Node.js 18+** and **npm**
- **MongoDB** running locally on `mongodb://127.0.0.1:27017` (or a connection string of your choice)
- A free **ImageKit** account (for avatar uploads)
- A free **Mailtrap** inbox (for password-reset emails)
- A free **Jamendo** API key (already wired in `songController.js`; replace if needed)

### 2. Clone & Install

```bash
git clone https://github.com/poojashree1375/Fullstack-music-player.git
cd Fullstack-music-player

# Backend
cd backend
npm install

# Frontend (separate terminal)
cd ../frontend
npm install
```

### 3. Configure Environment Variables

**`backend/.env`** (copy and edit):

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/Fullstack-music-player

# ImageKit
IMAGEKIT_PUBLIC_KEY=your_public_key
IMAGEKIT_PRIVATE_KEY=your_private_key
IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/your_endpoint

# JWT
JWT_SECRET=replace-with-a-long-random-string
JWT_EXPIRES_IN=7d

# Mailtrap
MAILTRAP_HOST=sandbox.smtp.mailtrap.io
MAILTRAP_PORT=2525
MAILTRAP_USER=your_user
MAILTRAP_PASS=your_pass

# Frontend URL (used in reset-password email link)
FRONTEND_URL=http://localhost:5173
```

**`frontend/.env`**:

```env
VITE_BASE_URL=http://localhost:5000
```

> ⚠ **Never commit `.env`.** Both files are in `.gitignore`. Rotate any secrets you accidentally push.

### 4. Run the App

In two terminals:

```bash
# Terminal 1 — backend
cd backend
npm run dev
# → Server is running on Port 5000

# Terminal 2 — frontend
cd frontend
npm run dev
# → Local:   http://localhost:5173/
```

Visit **http://localhost:5173/** to use the app.

### 5. Build for Production

```bash
cd frontend
npm run build      # outputs to frontend/dist
npm run preview    # serve the production build locally
```

---

## 🧑‍💻 Usage

1. **Sign up** for an account (or log in if you already have one).
2. **Browse** the home grid of tracks, or click a tag in the sidebar to load a curated playlist.
3. **Search** from the header — results swap into the main area in real time.
4. **Click any track** to start playback. The footer player shows the cover, transport controls, scrubber, volume, speed, loop, and shuffle.
5. **Heart a track** to add it to your favourites — the list persists on your user document and can be replayed from the side menu.
6. **Edit Profile** (top-right of the side menu) — change name, email, avatar, or rotate your password.
7. **Forgot password?** — enter your email, then click the link Mailtrap sends to land on the reset form.

---

## 📸 Screenshots

### App running

**Backend running successfully**

![Backend running successfully](Screenshots/backend-run-successfull.png)

**Frontend running successfully**

![Frontend running successfully](Screenshots/frontend-run-successfull.png)

### App opened — the home page

![App opened](Screenshots/app-opened.png)

### Authentication

**Sign-up page**

![Sign-up page](Screenshots/sign-up-page.png)

**Login page**

![Login page](Screenshots/login-page.png)

**Logged in to existing account**

![Logged in to existing account](Screenshots/logged-in-to-existing-account.png)

### Browsing

**Search results**

![Search songs page](Screenshots/search-songs-page.png)

**Favourites**

![Favourites page](Screenshots/favorites-page.png)

**Edit profile**

![Edit profile page](Screenshots/edit-profile-page.png)

---

## 🔒 Security Notes

- **Passwords:** bcrypt-hashed with a 10-round salt; never returned in API responses (`select("-password")` in the protect middleware).
- **JWT:** signed with a server-side secret and an expiry (`JWT_EXPIRES_IN`); sent as `Authorization: Bearer <token>`.
- **Reset tokens:** generated via `crypto.randomBytes(32)`, stored as a SHA-256 hash, expire in 10 minutes, and are cleared on use.
- **Profile updates:** changing a password requires the current password to be re-entered.
- **CORS:** locked to `http://localhost:5173` in dev — update the origin for production.
- **Production checklist:**
  - Set `JWT_SECRET` to a long random value (the current one is a placeholder)
  - Move all secrets to environment variables
  - Lock CORS to your real frontend origin
  - Serve over HTTPS
  - Add rate limiting on `/api/auth/*` (signup, login, forgot-password)
  - Validate avatar size/type on the server (not just the client)
  - Restrict Mongoose schema `favorites[].id` to known IDs to prevent arbitrary document growth

---

## 🧪 Running the Tests

This repository does not ship a test suite yet. The hooks and reducers are intentionally small and pure enough to be unit-tested in isolation; PRs adding Jest + React Testing Library coverage are welcome.

```bash
# Backend (placeholder — no script defined)
cd backend
npm test

# Frontend (placeholder)
cd frontend
npm run lint
```

---

## ⚙️ Configuration

| Setting | Default | Where |
|---------|---------|-------|
| Backend port | `5000` | `backend/.env` (`PORT`) |
| MongoDB URI | `mongodb://127.0.0.1:27017/Fullstack-music-player` | `backend/.env` |
| JWT expiry | `7d` | `backend/.env` (`JWT_EXPIRES_IN`) |
| Reset-token expiry | `10 minutes` | `authController.js` |
| Frontend API URL | `http://localhost:5000` | `frontend/.env` (`VITE_BASE_URL`) |
| Frontend dev port | `5173` | `vite.config.js` |
| Default tracks per fetch | `15` | `songController.js` |
| Default playlist size | `10` | `songController.js` |

---

## ⚠ Challenges Faced

- **Audio element lifecycle.** Initial attempts recreated the `<audio>` element per track, breaking the persistent footer. Fixed by mounting it once in `Homepage` and driving the engine through `useAudioPlayer`.
- **Loop vs. shuffle interaction.** Toggling one disabled the other in the reducer so the two modes can't fight over what `handleEnded` should do.
- **Redux Toolkit typing/structure.** Migrating from hand-written reducers to `createSlice` cleaned up auth state, and `updateFavorites` keeps the favourites list in sync with server responses without a refetch.
- **Password reset security.** Resetting with a raw token in the URL would be a leak; storing only the SHA-256 hash means a DB dump can't be used to reset accounts.
- **Avatar uploads without multer.** Posting the avatar as a base64 string in the JSON body and uploading to ImageKit from the controller avoided wiring up multipart parsing on the Express side.
- **Jamendo client_id hardcoding.** The key lives in the controller for now; rotating it requires a small code change. (See Configuration for the spot to change.)

---

## 📜 License

This project is released under the **MIT License**. See [`LICENSE`](LICENSE) for details.

---

## 🙋‍♀️ Author

Built by Pooja Shree R

Computer Science Engineering Student  
Intern — Full-Stack Web Development, **WSA Academy**                                                   
                                                                                                      