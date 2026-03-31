# DevTrack

Developer Productivity & Focus Tracker built with the MERN stack. DevTrack helps engineers manage tasks, protect deep-work time, and visualize productivity trends with MongoDB-powered analytics.

## Features

- JWT-based authentication with registration and login flows
- Task management with priority, due date, status updates, and deletion
- Focus session tracking with active-session protection
- Daily, weekly, and monthly focus analytics using MongoDB aggregation pipelines
- Productivity score based on focus time, session consistency, and task completion rate
- React dashboard with stat cards, charts, recent sessions, and task actions
- Environment-based configuration and container-ready setup

## Tech Stack

### Frontend
- React with Vite
- React Router
- Axios
- Recharts
- Plain CSS

### Backend
- Node.js
- Express
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs

### DevOps
- Docker
- Docker Compose
- `.env` configuration

## Folder Structure

```text
DevTrack/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── middlewares/
│   │   ├── modules/
│   │   │   ├── analytics/
│   │   │   ├── auth/
│   │   │   ├── focus/
│   │   │   └── tasks/
│   │   └── app.js
│   ├── .env.example
│   ├── Dockerfile
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── Dockerfile
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── docker-compose.yml
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js 20+
- npm 10+
- MongoDB running locally, or Docker Desktop

### Backend Setup

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

Backend runs on `http://localhost:5000`.

### Frontend Setup

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`.

### Docker Setup

```bash
docker compose up --build
```

This starts MongoDB, the Express API, and the React frontend.

## Environment Variables

### Backend `.env`

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/devtrack
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

### Frontend `.env`

```env
VITE_API_URL=http://localhost:5000/api
```

## API Documentation

Base URL: `http://localhost:5000/api`

### Auth

#### `POST /auth/register`

Registers a new user and returns a JWT token.

Request:

```json
{
  "name": "Paras",
  "email": "paras@example.com",
  "password": "strongpassword"
}
```

#### `POST /auth/login`

Authenticates an existing user and returns a JWT token.

Request:

```json
{
  "email": "paras@example.com",
  "password": "strongpassword"
}
```

### Tasks

All task routes require `Authorization: Bearer <token>`.

#### `GET /tasks`

Returns the current user's tasks.

#### `POST /tasks`

Creates a new task.

Request:

```json
{
  "title": "Finish analytics dashboard",
  "description": "Wire charts to weekly and monthly API responses",
  "priority": "high",
  "dueDate": "2026-04-03"
}
```

#### `PATCH /tasks/:id`

Updates title, description, priority, due date, or status.

Request:

```json
{
  "status": "completed"
}
```

#### `DELETE /tasks/:id`

Deletes a task by id.

### Focus

All focus routes require `Authorization: Bearer <token>`.

#### `POST /focus/start`

Starts a focus session. Rejects if another session is already active.

Request:

```json
{
  "taskId": "6611f0c6d7f0cc1c1e1ab123"
}
```

#### `POST /focus/end`

Ends the active focus session and stores the final duration in minutes.

#### `GET /focus`

Returns the user's focus session history, newest first.

### Analytics

All analytics routes require `Authorization: Bearer <token>`.

#### `GET /analytics/focus/daily`

Returns the last 7 days of focus aggregation plus a productivity summary.

#### `GET /analytics/focus/weekly`

Returns the last 8 ISO weeks of focus aggregation plus a productivity summary.

#### `GET /analytics/focus/monthly`

Returns the last 6 months of focus aggregation plus a productivity summary.

### Response Shape

Successful responses follow this pattern:

```json
{
  "success": true,
  "data": {}
}
```

Error responses follow this pattern:

```json
{
  "success": false,
  "message": "Human readable error"
}
```

## Productivity Score Logic

The score is normalized to `0-100` and combines:

- Focus time over the recent scoring window
- Session consistency across active days
- Task completion rate

The backend computes the score server-side so frontend clients stay simple and consistent.

## Screenshots

- `screenshots/login.png` - Login page placeholder
- `screenshots/register.png` - Register page placeholder
- `screenshots/dashboard.png` - Dashboard page placeholder

## Future Improvements

- Add refresh tokens and revoke-on-logout session management
- Support editable task details directly inside the dashboard
- Add custom Pomodoro durations and break reminders
- Introduce teams, shared workspaces, and comparative analytics
- Add tests for services, controllers, and aggregation pipelines
- Add rate limiting and audit logging for production hardening

## Deployment Guide

### Backend

- Set production values for `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_URL`
- Deploy the `backend/` service to Render, Railway, Fly.io, or a VPS
- Attach a managed MongoDB instance such as MongoDB Atlas

### Frontend

- Set `VITE_API_URL` to the deployed backend URL
- Deploy `frontend/` to Vercel, Netlify, or serve the built assets with Nginx

### Production Notes

- Enable HTTPS for both frontend and backend
- Restrict CORS to the deployed frontend origin
- Store secrets in your deployment platform's secret manager
- Add monitoring, structured logs, and automated backups for MongoDB
