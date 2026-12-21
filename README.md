# VideoMeet

A full-stack video conferencing web application built with the MERN stack, WebRTC, and Socket.IO.

## Live Demo
- **Frontend:** https://videomeet-1-opih.onrender.com/
- **Backend:** https://videomeet-nlj6.onrender.com *(first request on Render free tier may take ~30–50s to wake up)*

## Features
- User registration and login with bcrypt-hashed passwords and token-based session handling
- Guest join flow for quick video calls without creating an account
- Multi-peer WebRTC video and audio calling with camera/microphone toggle
- Screen sharing during active calls
- Real-time in-room chat with message history for active rooms and unread badge counter
- Meeting history tracking for authenticated users

## Tech Stack
- **Frontend:** React 18, React Router 6, Material UI 5, Axios, Socket.IO Client
- **Backend:** Node.js (ESM), Express 4, Socket.IO 4, Mongoose 8, bcrypt
- **Database:** MongoDB

## Project Structure
```text
├── backend/
│   ├── .env.example
│   └── src/
│       ├── app.js
│       ├── controllers/
│       │   ├── socketManager.js
│       │   └── user.controller.js
│       ├── models/
│       │   ├── meeting.model.js
│       │   └── user.model.js
│       └── routes/
│           └── users.routes.js
└── frontend/
    ├── public/
    └── src/
        ├── contexts/AuthContext.jsx
        ├── pages/
        │   ├── authentication.jsx
        │   ├── history.jsx
        │   ├── home.jsx
        │   ├── landing.jsx
        │   └── VideoMeet.jsx
        ├── styles/
        ├── utils/withAuth.jsx
        └── environment.js
```

## API Endpoints (`/api/v1/users`)
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/register` | Register a new user (`name`, `username`, `password`) |
| `POST` | `/login` | Authenticate user and return a session token |
| `POST` | `/add_to_activity` | Save a meeting code to user history (`token`, `meeting_code`) |
| `GET` | `/get_all_activity` | Fetch meeting history for a user (`?token=...`) |

## Socket.IO Events
- `join-call` — join a meeting room
- `signal` — exchange WebRTC SDP/ICE signaling messages
- `chat-message` — broadcast chat messages inside the room
- `user-joined` / `user-left` — notify peers when participants connect or disconnect

## Local Setup

### Prerequisites
- Node.js 22+ (uses `--env-file-if-exists=.env`)
- MongoDB running locally (default `mongodb://127.0.0.1:27017/zoom`) or a MongoDB Atlas URI

### 1. Backend
```bash
cd backend
cp .env.example .env   # set MONGO_URI and PORT if needed
npm install
npm run dev            # or npm start
```

### 2. Frontend
```bash
cd frontend
npm install
npm start
```
The frontend connects to `http://localhost:8000` by default. To use a different backend URL, set `REACT_APP_API_URL` before starting or building.

### 3. Production Build (Frontend)
```bash
cd frontend
npm run build
```

## Environment Variables
- `backend/.env`:
  - `PORT` (default: `8000`)
  - `MONGO_URI` (required, e.g., `mongodb://127.0.0.1:27017/zoom`)
- `frontend` (optional):
  - `REACT_APP_API_URL` (default: `http://localhost:8000`)
