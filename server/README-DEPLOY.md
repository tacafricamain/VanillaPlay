Deploying the VanillaPlay audio server

This guide shows simple options to make the `server/` live so your Expo app can call the `/api/audio/:videoId` endpoint.

Security/Legal first
- This server uses `ytdl-core` to obtain YouTube audio format URLs. Before deploying publicly, review YouTube's Terms of Service and ensure compliance.
- Add rate limiting and authentication before public use.

Common hosting options

1) Render (quick, recommended for simplicity)
   - Create a Render account and connect your GitHub repository.
   - Create a new "Web Service" and point it to the `server` folder (or root and set build/start commands accordingly).
   - Build Command: `npm install`
   - Start Command: `node index.js`
   - Set the `PORT` in Render (Render provides it automatically via env var). The server uses `process.env.PORT || 4000`.
   - After deploy, set `EXPO_PUBLIC_AUDIO_API_URL` in your Expo project's environment (or `.env`) to the URL Render gives you, e.g. `https://your-service.onrender.com`.

2) Railway
   - Create a Railway project and connect your repo.
   - Add a new Service -> Deploy from GitHub, select the `server` directory.
   - Railway will detect Node; set the Start Command to `node index.js` if needed.
   - Note the assigned URL and set `EXPO_PUBLIC_AUDIO_API_URL` accordingly.

3) Fly.io (container-first)
   - Install `flyctl` and `docker` locally.
   - From `server/` run:
     ```bash
     fly launch --name vanillaplay-audio --region ord
     fly deploy
     ```
   - Fly will build the Dockerfile and deploy. Set `EXPO_PUBLIC_AUDIO_API_URL` to the Fly app URL.

4) Docker + Cloud provider (DigitalOcean App Platform, AWS ECS, GCP Cloud Run)
   - Build and push your Docker image to a registry (Docker Hub/GCR/ACR):
     ```bash
     docker build -t yourname/vanillaplay-audio:latest .
     docker push yourname/vanillaplay-audio:latest
     ```
   - Deploy the image to your chosen platform and expose port `4000`.

Device testing notes
- For Expo running on a physical device, the app must be able to reach the server. Use an accessible HTTPS URL (Render / Fly / Railway provide HTTPS).
- For Android emulator: `http://10.0.2.2:4000` maps to host `localhost` if you run the server locally (not for remote hosting).

Set your Expo env var
- Locally you can set in `.env` (if using `expo-cli` with env support) or in the app code set `EXPO_PUBLIC_AUDIO_API_URL`:
  - Example `.env`:
    ```text
    EXPO_PUBLIC_AUDIO_API_URL=https://your-service.onrender.com
    ```

CI/CD (optional)
- You can add a GitHub Actions workflow to build and deploy the Docker image or trigger Render/Railway via API on push to `main`. Tell me if you want this and I'll scaffold it.
