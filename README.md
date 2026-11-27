# Krishi Sahayak

AI farming assistant for Indian farmers. English, Hindi, Odia. Voice, camera crop diagnosis, weather advice, offline answers.

## Files

```
krishi-sahayak/
  server.js          Express server, holds the API key
  package.json
  .env.example       copy to .env
  .gitignore
  public/
    index.html  style.css  app.js
    sw.js  manifest.json  icon.svg  icon-192.png  icon-512.png
```

## Run locally

1. Install Node 18 or newer.
2. Get a free key at https://console.groq.com
3. In the project folder:
   ```
   npm install
   cp .env.example .env
   ```
4. Edit `.env` and set `GROQ_API_KEY=gsk_...`
5. `npm start`, then open http://localhost:3000

Mic and camera work on `localhost` but NOT on `http://192.168.x.x`. To test on a phone before deploying, use a tunnel:
`npx cloudflared tunnel --url http://localhost:3000` and open the https link it prints.

## Deploy on HTTPS (Render, recommended)

1. Push the folder to GitHub (`.env` is git-ignored).
2. render.com > New > Web Service > connect the repo.
3. Build command `npm install`, start command `npm start`.
4. Environment tab: add `GROQ_API_KEY`.
5. Deploy. Render gives you an https URL. Open it on your phone and use Add to Home screen.

Vercel needs the Express app wrapped as a serverless function, so use Render or Railway for this project.

## Known limits

- Whisper has no Odia code. Odia voice uses auto-detect and may be less accurate. Hindi and English are solid.
- Most phones have no Odia text-to-speech voice. The app then shows the written answer and tells the user.
- Mandi prices are guidance only (the AI has no live feed). It points to eNAM and Agmarknet.
- Free Groq keys have rate limits. The app shows a "server busy" message when hit.

## Testing checklist

Mark each as pass or fail on a real phone over HTTPS.

**Mic, per language** (repeat for EN, Hindi, Odia)
- [ ] Tap Speak, allow mic, volume bar moves while talking
- [ ] Say "which fertilizer for paddy" in that language. Text appears and a reply arrives
- [ ] Reply is in the same language and is spoken aloud (Odia: written only if no voice)

**Environment and voice types**
- [ ] Quiet room, normal voice
- [ ] Noisy room (fan, TV, traffic)
- [ ] Soft voice from arm's length: "Speak closer" warning appears, then works when closer
- [ ] High-pitched voice (child)
- [ ] Elderly or slow, shaky voice
- [ ] Silence for 9 seconds: "No voice heard" message
- [ ] Chrome with Web Speech disabled or a browser without it: Whisper fallback still returns text

**Permissions and errors**
- [ ] Block mic in site settings: clear message, typing still works
- [ ] Unplug or disable mic (desktop): "No microphone found"
- [ ] Open over plain http on a LAN IP: "needs HTTPS" message
- [ ] Block camera: message shown, Gallery button still works
- [ ] Block location: message shown, rest of app works
- [ ] Remove `GROQ_API_KEY` and restart: "Server setup incomplete" message with Try again

**Camera**
- [ ] Android Chrome: back camera opens by default
- [ ] Desktop Chrome: webcam opens, Capture works
- [ ] Capture a real diseased leaf: crop, problem, confidence, cause, organic, chemical, prevention all show
- [ ] Photo of a non-plant (table, face): "No crop or plant seen"
- [ ] Gallery upload of a large (8 MB+) photo works
- [ ] Follow-up typed question after a diagnosis uses the diagnosis as context

**Other features**
- [ ] Weather button: allow location, weather row shows, advice arrives
- [ ] Mute toggle stops speech, replay icon on a reply still speaks
- [ ] Language switch changes all labels at once and persists after reload
- [ ] New chat clears the screen and shows suggestion buttons

**Offline**
- [ ] Load the app once online, then enable airplane mode and reload: app opens
- [ ] Last answers (up to 20) are visible offline
- [ ] Asking offline shows "No internet" with a Try again button, and it works after reconnecting
- [ ] Add to Home screen installs the app

## New: live mandi prices and community alerts

- **Mandi prices:** real daily Agmarknet data (Government of India) from the data.gov.in dataset "Current Daily Price of Various Commodities from Various Markets (Mandi)", resource id 9ef84268-d588-465a-a308-a864a43d0070. Get a free key: data.gov.in > sign up > My Account > Generate API key, then put `DATA_GOV_API_KEY=...` in `.env`. Test: open `/api/mandi?crop=paddy`.
- **Community alerts:** after a photo diagnosis, a farmer can tap "Warn nearby farmers". The report stores crop, disease and location rounded to about 5 km, no name or phone. The Alerts button shows reports within 30 km from the last 14 days. Data lives in `data/reports.json`. On Render's free plan the disk resets on redeploy, so use a persistent disk or a database for real use.

## Live dashboard for the projector

Open `/live.html?url=https://YOUR-DEPLOYED-URL` on the big screen. It shows real counters (questions, photo diagnoses, Whisper voice queries, mandi lookups, alerts), the language split, top reported diseases, the latest alerts, and a QR code so visitors can open the app on their phones. Numbers come from `data/stats.json` and `data/reports.json`, so they start at zero. Run real test sessions before the event.
