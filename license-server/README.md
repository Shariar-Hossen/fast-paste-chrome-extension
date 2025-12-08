# Fast Paste License Server (Scaffold)

This is a minimal license server for Fast Paste. It binds activation codes to a "binding" string (machine/profile binding) and prevents the same code from being used on multiple devices.

Quick features:
- Bind a code to a binding (`POST /api/activate`)
- Check code status (`GET /api/status/:code`)
- Admin unbind (`POST /api/unbind`)
- Simple SQLite database

Getting started (local):

1. Install dependencies:

```bash
cd license-server
npm install
```

2. Seed the database with valid codes:

```bash
npm run seed
```

3. Start the server:

```bash
npm start
```

Docker (recommended for production-like deployment)

1. Build the image and start the container using docker-compose:

```bash
cd d:/extention
docker-compose up --build -d
```

2. Provide a secure admin token via environment variable (recommended):

```bash
export LICENSE_ADMIN_TOKEN="your-secret-token"
docker-compose up -d
```

3. The server will persist the database at `d:/extention/license-server/licenses.db` (volume mount).

4. Default server: `http://localhost:4000`

API endpoints:
- POST /api/activate  { code, binding }
- GET  /api/status/:code
- POST /api/unbind    { code, admin_token }
- GET  /api/list      list licenses (admin-ish)

Deployment:
- Provide `ADMIN_TOKEN` env var and set a persistent DB path
- Use any Node hosting (DigitalOcean App Platform, Heroku, Vercel with Docker, AWS ECS)

Security notes:
- Use HTTPS in production
- Protect `ADMIN_TOKEN` and rotate periodically
- Rate-limit activation endpoint behind a firewall or CDN

