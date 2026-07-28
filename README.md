# GenAI Auth (MERN) — Local HTTPS & Secure Cookies

This project uses a short-lived access token (JWT) and a long-lived refresh token stored as an httpOnly cookie.

By default, the server sets `secure: true` on the refresh cookie only when `NODE_ENV=production`.
For local HTTPS testing you can enable secure cookies with an env flag.

## Quick options

1) Use non-secure cookies for local dev (default) — no changes required.

2) Enable `secure` cookies locally (recommended to test production behavior):

- Add to your `.env`:

```
FORCE_SECURE_COOKIES=true
```

- Run a local HTTPS server for the backend or reverse-proxy to HTTPS. Example approaches:
  - Use `mkcert` to create local TLS certs and run Node with `https.createServer()` (or configure a reverse proxy like nginx).
  - Use a developer proxy that supports TLS (e.g., `cloudflared` or `ngrok`), then set `FORCE_SECURE_COOKIES=true`.

### Example: run backend behind `ngrok`

1. Start backend normally (it will set secure cookies because `FORCE_SECURE_COOKIES=true` in `.env`).

```bash
# in project root
npm run dev
```

2. Run `ngrok` to expose HTTPS to your local backend port (3000):

```bash
ngrok http 3000
```

3. Use the `https://...` `ngrok` URL in your frontend or set Vite proxy target accordingly. The browser will treat cookies as secure.

## .env keys

- `ACCESS_TOKEN_SECRET` — access token secret
- `REFRESH_TOKEN_SECRET` — refresh token secret
- `MONGO_URI` — MongoDB connection
- `FORCE_SECURE_COOKIES=true` — force `secure` on refresh cookie in non-production

## Notes

- httpOnly cookies are not accessible from JavaScript and protect the refresh token from XSS.
- You still need HTTPS to ensure cookies are transmitted securely over the network. Use `ngrok`, `mkcert`, or a proper TLS-enabled reverse proxy to test this locally.

If you want, I can add a small `server-https.js` example that starts the Express server using local cert files and shows how to run it with `mkcert`-generated certs.