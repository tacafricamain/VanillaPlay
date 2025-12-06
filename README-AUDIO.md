Streaming audio backend

This project includes a minimal streaming backend to extract YouTube audio URLs using `ytdl-core`.

Run locally:

1. Install server dependencies:

```powershell
cd server
npm install
```

2. Start the server:

```powershell
npm start
```

By default the server listens on `http://localhost:4000` and exposes `/api/audio/:videoId` which returns JSON:

```json
{ "url": "https://...", "expiresAt": 123456789 }
```

Notes for device testing
- If testing from a physical device on the same LAN, replace `EXPO_PUBLIC_AUDIO_API_URL` with your machine IP, e.g. `http://192.168.1.5:4000` in a `.env` or in the Expo dev settings.
- On Android emulator, `http://10.0.2.2:4000` maps to host machine `localhost`.

Security and production
- This backend is intentionally minimal for development. For production you should:
  - Add rate limiting and authentication
  - Cache extracted URLs and refresh before expiry
  - Consider proxying the audio stream instead of returning direct signed URLs
  - Respect YouTube Terms of Service
