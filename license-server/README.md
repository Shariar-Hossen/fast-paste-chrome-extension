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

CI / Docker Registry (optional):
 - This repository includes a GitHub Actions workflow (`.github/workflows/publish-license-server.yml`) that builds the Docker image and pushes it to GitHub Container Registry (GHCR) as `ghcr.io/<OWNER>/fast-paste-license-server:latest` on pushes to `main`.
 - After the image is published you can run it anywhere using Docker:

```bash
docker pull ghcr.io/<OWNER>/fast-paste-license-server:latest
docker run -d --name fast-paste-license-server -p 4000:4000 \
	-e ADMIN_TOKEN='your-secret-token' \
	-v /path/on/host/licenses.db:/app/licenses.db \
	ghcr.io/<OWNER>/fast-paste-license-server:latest
```

Replace `<OWNER>` with your GitHub username or organization.

Security notes:
- Use HTTPS in production
- Protect `ADMIN_TOKEN` and rotate periodically
- Rate-limit activation endpoint behind a firewall or CDN

