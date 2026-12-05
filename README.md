# AI Chatbot Backend

Express + MongoDB Atlas + Gemini + Socket.IO backend for the AI Chatbot project.

## Requirements
- Node.js 20+
- MongoDB Atlas connection string
- Gemini API key

## Environment variables
Create `.env` locally or configure these in Render:

```env
MONGO_URI=your_mongodb_atlas_uri
JWT_SECRET=your_long_random_secret
GEMINI_API_KEY=your_gemini_api_key
CLIENT_URL=http://localhost:3000,https://ai-chatbot-frontend-sepia.vercel.app
ADMIN_EMAILS=admin@example.com
```

`ADMIN_EMAILS` is a comma-separated allowlist. Add the administrator email privately in Render. Never commit secrets. Render supplies `PORT`; do not set it manually.

## Run locally
```bash
npm install
npm run dev
```

## API routes
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/settings` (JWT)
- `PUT /api/auth/settings` (JWT)
- `POST /api/chat/send` (JWT; HTTP fallback)
- `GET /api/chat/history` (JWT)
- `GET /api/chat/:id` (JWT)
- `DELETE /api/chat/:id` (JWT)
- `POST /api/chat/:id/feedback` (JWT)
- `GET /api/admin/analytics` (JWT + ADMIN_EMAILS allowlist)
- `GET /api/health`

## Real-time chat
Socket.IO connects to the same backend origin. Send `chat:send` with `{ message, conversationId?, category }` and a callback acknowledgement. Categories: `general`, `professional`, `creative`, `technical`. Socket connections require a valid JWT in `handshake.auth.token`.
