# STREAMLY

**STREAMLY** is a full-stack web platform for streaming and organizing movies and TV series. Designed with a minimalist, cinema-first interface, it brings together catalog browsing, multi-episode series playback, personal watch lists, progress tracking, community reviews, and real-time notifications.

---

## Features

- **3-Tile Dashboard**
  - **CATALOG** — Browse movies and TV series with instant search, genre/year/type filtering, and sorting.
  - **CONTINUE** — Resume movies or individual TV series episodes from the last saved position, mark items as *Watched*, or remove them from the queue.
  - **MY LIST** — Organize titles across three dedicated tabs: **Favorites**, **Watch Later**, and **Watched**.
- **Integrated Video Player**
  - HTML5 video and embedded stream playback with fullscreen mode, seek controls, volume adjustment, and an in-player **Episodes** switcher.
  - Automatic progress saving every 15 seconds and auto-completion at 90% duration (moves titles to *Watched* and clears *Watch Later* / *Continue*).
- **Ratings & Reviews**
  - Rate titles on a 1–10 scale and publish written reviews with automatic average rating recalculation.
- **Authentication & Password Recovery**
  - Registration and sign-in via email or username (`bcryptjs` + JWT).
  - Forgot-password flow with single-use time-limited reset tokens delivered via SMTP (`nodemailer`) or Ethereal fallback.
- **Real-Time Notifications**
  - Live WebSocket event delivery powered by **Socket.IO**.
- **Zero-Config Database Fallback**
  - Uses **MySQL 8.0** when available (via Docker) and automatically falls back to embedded **SQLite** (`better-sqlite3`) with schema initialization and seed data on first launch.

---

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide Icons, Axios, Socket.IO Client
- **Backend:** Node.js, Express, TypeScript, Socket.IO, Zod, JSON Web Tokens, bcryptjs, Nodemailer
- **Database:** MySQL 8.0 (`mysql2`) / Embedded SQLite (`better-sqlite3`)

---

## Getting Started

### Option 1: One-Click Launch (Windows)
Run **`Start-Streamly.bat`** in the project root. It builds the client/server if needed, starts the server, and opens **http://localhost:5000** in your browser.

### Option 2: Development Mode
1. Install dependencies:
   ```bash
   npm run install:all
   ```
2. Start the backend server (port `5000`):
   ```bash
   npm run dev:server
   ```
3. Start the frontend dev server (port `5173`):
   ```bash
   npm run dev:client
   ```
4. Open **http://localhost:5173** in your browser.

### Optional: MySQL with Docker
```bash
npm run docker:up
```
If MySQL is not running, the backend automatically switches to embedded SQLite (`server/streamly_local.db`) and initializes the catalog.

---

## Environment Configuration (`server/.env`)

Copy `.env.example` to `server/.env` and customize values as needed (never commit `server/.env`):

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

DB_HOST=localhost
DB_PORT=3306
DB_USER=streamly_user
DB_PASSWORD=streamly_password
DB_NAME=streamly_db

JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d

# Optional: SMTP for password reset emails
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
```

---

## Project Structure

```text
Streamly/
├── client/                 # React + TypeScript + Vite frontend
│   └── src/
│       ├── api/            # Axios API client
│       ├── components/     # VideoPlayer, AuthModal, ReviewSection, etc.
│       ├── context/        # AuthContext & SocketContext
│       └── pages/          # Dashboard, Catalog, MovieDetail, Favorites, History
├── server/                 # Express + TypeScript + Socket.IO backend
│   └── src/
│       ├── config/         # Environment configuration
│       ├── controllers/    # Auth, Movies, Lists, History, Reviews
│       ├── database/       # MySQL/SQLite adapter & seed data
│       ├── middlewares/    # JWT auth, Zod validation, error handling
│       ├── migrations/     # SQL schema initialization
│       ├── routes/         # REST API routes
│       ├── services/       # Email delivery & external catalog services
│       └── sockets/        # Socket.IO server
├── Start-Streamly.bat      # One-click Windows launcher
└── docker-compose.yml      # Optional MySQL 8.0 container
```
