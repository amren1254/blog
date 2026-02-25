# ⚡ Charger — News Outlet & Blog Platform

A professional full-stack news outlet and blog platform for the modern web.

**Frontend:** React + Vite • Framer Motion • TipTap editor  
**Backend:** Golang + Fiber • GORM • JWT + OAuth2 (Google, Twitter)  
**DB:** SQLite (dev) / PostgreSQL (production)

---

## 🚀 Local Development (no Docker)

### 1. Backend (Go + SQLite)

```bash
cd backend
cp .env.example .env    # edit secrets if needed
go run ./cmd/server
# API running at http://localhost:8080
```

### 2. Frontend (Vite dev server)

```bash
cd frontend
npm install
npm run dev
# App running at http://localhost:5173
```

---

## 🐳 Docker (full stack with PostgreSQL)

```bash
# In project root (charger/)
docker compose up --build
# App at http://localhost  |  API at http://localhost:8080
```

Set environment variables (optional OAuth2):

```bash
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
TWITTER_CLIENT_ID=...
TWITTER_CLIENT_SECRET=...
JWT_SECRET=your_strong_secret
```

---

## 🔑 OAuth2 Setup

To enable Google / Twitter social login:

1. **Google** → [Google Cloud Console](https://console.cloud.google.com/) → Create OAuth2 credentials  
   - Authorized redirect URI: `http://localhost:8080/api/auth/oauth/google/callback`
2. **Twitter** → [Twitter Developer Portal](https://developer.twitter.com/) → Create App  
   - Callback URL: `http://localhost:8080/api/auth/oauth/twitter/callback`
3. Add the client IDs and secrets to `backend/.env`

---

## 📁 Project Structure

```
charger/
├── backend/         # Golang REST API
├── frontend/        # React + Vite SPA
└── docker-compose.yml
```

---

## 🌐 API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/health` | — | Health check |
| `POST` | `/api/auth/register` | — | Register |
| `POST` | `/api/auth/login` | — | Login → JWT |
| `POST` | `/api/auth/logout` | User | Logout |
| `POST` | `/api/auth/refresh` | — | Refresh token |
| `GET` | `/api/auth/me` | User | Current user |
| `GET` | `/api/articles` | — | List articles |
| `GET` | `/api/articles/:slug` | — | Single article |
| `POST` | `/api/articles` | Author+ | Create article |
| `PUT` | `/api/articles/:id` | Author+ | Update article |
| `DELETE` | `/api/articles/:id` | Editor+ | Delete article |
| `GET` | `/api/categories` | — | List categories |
| `POST` | `/api/categories` | Editor+ | Create category |
| `POST` | `/api/upload` | Author+ | Upload image |

---

## 👥 User Roles

| Role | Create | Update own | Update all | Delete | Admin |
|------|--------|------------|------------|--------|-------|
| reader | ✗ | ✗ | ✗ | ✗ | ✗ |
| author | ✓ | ✓ | ✗ | ✗ | ✗ |
| editor | ✓ | ✓ | ✓ | ✓ | ✗ |
| admin | ✓ | ✓ | ✓ | ✓ | ✓ |

> Newly registered users get the **reader** role. Promote via DB or admin tools.
