# WorkNoon Chat Backend

Node.js, Express, MongoDB, JWT, bcryptjs, Multer, and Socket.IO backend for a real-time eCommerce chat platform.

## Setup

```bash
cp .env.example .env
npm install
npm run dev
```

The API runs on `http://localhost:5000` by default.

## Folder Structure

```text
src/
  controllers/
  routes/
  middleware/
  models/
  sockets/
  config/
  utils/
  server.js
```

## API Routes

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/conversations`
- `POST /api/conversations`
- `GET /api/conversations/:id/messages`
- `PATCH /api/conversations/:id/read`
- `POST /api/messages/:conversationId`
- `PATCH /api/users/profile`
- `GET /api/users`
- `PATCH /api/users/:id/role`
- `GET /api/users/admin/analytics`
- `POST /api/widget/messages`

Admins can fetch and inspect every conversation. Other users only receive conversations they participate in.

## Socket Events

- `join_conversation`
- `send_message`
- `receive_message`
- `typing`
- `stop_typing`
- `online_users`

## Deployment

Use MongoDB Atlas for production, set `JWT_SECRET` to a long random value, and deploy to Render, Railway, Fly.io, or a VPS behind Nginx. Configure `CLIENT_URL` to the deployed frontend URL.

## Challenges Faced

- Keeping REST and Socket.IO message flows consistent.
- Supporting both authenticated dashboard chat and external widget integration.
- Designing role-based access without blocking normal customer chat flows.

## Meaningful Commit Examples

- `feat(auth): add jwt signup login and protected profile route`
- `feat(chat): persist messages and broadcast socket updates`
- `feat(admin): add user role management and analytics endpoint`
