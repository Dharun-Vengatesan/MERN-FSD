# MERN FSD User Management

## Setup

```bash
cd 01-MERN-USER-MANAGEMENT-EXERCISE
npm install
cp .env.example .env
npm start
```

Update `MONGO_URI` in `.env` before starting the server.

## Endpoints

| Method | Route | Description |
| --- | --- | --- |
| GET | `/health` | Health check |
| POST | `/api/users` | Create a user |
| GET | `/api/users` | Get all users |
| GET | `/api/users/:id` | Get one user |
| PATCH | `/api/users/:id` | Update selected fields |
| DELETE | `/api/users/:id` | Delete a user |
