# MERN FSD JWT Authentication

Standalone JWT authentication API using httpOnly cookies, MongoDB, and role-based access.

## Setup

```powershell
Copy-Item .env.example .env
npm install
```

Set `MONGO_URI` and generate a strong `JWT_SECRET`:

```powershell
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Set the generated value as `JWT_SECRET` in `.env`, then run:

```powershell
npm start
```

Create the initial admin using `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `ADMIN_AGE` in `.env`:

```powershell
npm run create-admin
```

After the admin is created, remove `ADMIN_PASSWORD` from `.env`.

## Endpoints

| Method | Route | Access |
| --- | --- | --- |
| GET | `/health` | Public |
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| POST | `/api/auth/logout` | Authenticated |
| GET | `/api/auth/me` | Authenticated |
| GET | `/api/users` | ADMIN |
| GET | `/api/users/:id` | Own profile or ADMIN |
| PATCH | `/api/users/:id` | Own profile or ADMIN |
| DELETE | `/api/users/:id` | ADMIN |

The login token is delivered only through the `token` cookie. Registration always creates a `USER`; use the one-time admin script for the initial `ADMIN`.
