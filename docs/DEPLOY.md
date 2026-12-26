# Going live

This guide puts the backend (content API + admin dashboard) on a small VPS with Docker and Caddy, then builds the app against it with EAS.

**Untested:** no recorded check has built or run `backend/Dockerfile` or `docker-compose.yml` (23 Dec 2026). Do a trial run on a test server first. Running `node server.js` directly (README, section 1) is the tested path.

What runs where:

| Piece | Where | Notes |
|---|---|---|
| `backend` container | VPS, port 4000 on 127.0.0.1 only | `node server.js`, runs as user `node`, data in the `/data` volume |
| `caddy` container | VPS, ports 80 and 443 | gets and renews the HTTPS certificate, forwards to `backend:4000` |
| App | phones | reads `https://<your-domain>/api/content`; Gurbani comes straight from BaniDB |

Placeholders below: `api.example.com` is your domain, `you@vps` is your server login. Replace them.

## 1. Get a server

Any VPS with 1 vCPU, 1 GB RAM and Ubuntu 24.04 is enough. The backend has no dependencies and keeps its data in a few JSON files.

```
ssh root@<server-ip>
adduser deploy && usermod -aG sudo deploy        # work as a normal user from now on
apt update && apt upgrade -y
ufw allow OpenSSH && ufw allow 80 && ufw allow 443 && ufw enable
```

Use SSH keys and turn off password login (`PasswordAuthentication no` in `/etc/ssh/sshd_config`, then `systemctl restart ssh`).

Install Docker (official script, includes the Compose plugin):

```
curl -fsSL https://get.docker.com | sh
usermod -aG docker deploy                       # log out and back in after this
docker --version && docker compose version
```

Note: Docker publishes ports past `ufw`. That is why `docker-compose.yml` binds port 4000 to `127.0.0.1` only; just 80 and 443 (Caddy) are public.

## 2. Point your domain at the server

At your DNS provider add an `A` record `api.example.com → <server-ip>` (and `AAAA` if the server has IPv6). Wait until `ping api.example.com` shows the server's address. Caddy needs this before it can get a certificate.

## 3. Get the code onto the server

```
ssh deploy@<server-ip>
git clone https://github.com/<you>/sangat-saathi.git
cd sangat-saathi
git switch main                                 # deploy only what has been merged to main
```

For a private repo use `gh auth login` on the server, or a read-only deploy key (GitHub → repo → Settings → Deploy keys).

## 4. Set the password and domain

```
cp .env.docker.example .env
chmod 600 .env
openssl rand -base64 32                         # copy the output
nano .env
```

Set:

```
ADMIN_PASSWORD=<the openssl output>
DOMAIN=api.example.com
BACKEND_BIND=127.0.0.1
TRUST_PROXY=1
```

`TRUST_PROXY=1` lets the login limits see each visitor's own address through Caddy. Use it only with the `https` profile and `BACKEND_BIND=127.0.0.1`. Without Caddy (for example `BACKEND_BIND=0.0.0.0` for testing from a phone) leave it at `0`. The backend also ignores the header unless the request comes from this machine or the private Docker network.

Rules for `ADMIN_PASSWORD`:
- At least 20 random characters. The `openssl` line above gives 44. Store it in a password manager.
- Never reuse it, never put it in git, chat, screenshots or the app.
- The container refuses to start if it is empty or `change-me`. `docker compose` also stops with an error if it is missing.
- Outside Docker (`node server.js`), an unset password means `change-me`, and the dashboard then accepts sign-ins only from the server itself (localhost).
- With the default password, sign-in is also refused **through a tunnel or proxy** (owner v5, part 2.8). A Cloudflare quick tunnel, ngrok or a local proxy connects from 127.0.0.1, so the server also checks that the request names `localhost`, `127.0.0.1` or `[::1]` as its host and carries no forwarding header (`X-Forwarded-For`, `Forwarded`, `X-Real-IP`, `CF-Connecting-IP`, `CF-Ray`, `CDN-Loop`, `Via` and similar). To use the dashboard through a tunnel or any public address, set `ADMIN_PASSWORD` first.
- Wrong passwords slow down the device that types them, never you (`backend/signinlimit.js`). A browser that has signed in before keeps a signed note, and its 10 tries in 15 minutes are its own. Any other device is counted by its address. There is no lock for everyone together any more: after 100 wrong tries from strangers, each unknown device's try is answered 3 seconds later.
- The server never prints, logs or sends the password. Set it in the environment only (PowerShell: `$env:ADMIN_PASSWORD = "<a long random value>"` before `node server.js`), never in a file in the repo or in `backend/data/`.
- Anyone who can run `docker inspect` on the server can read it, so keep the `docker` group to people you trust.

**Which web pages may use the dashboard** (`backend/adminorigin.js`): with nothing set, only the dashboard's own page, at whatever address it is on today (a tunnel, the Worker, a domain, localhost). A new tunnel address needs no change. If the app's website is on another address than the server and you use My private library there, name that address: `ADMIN_ORIGINS=https://app.example.org` (more than one: commas between).

**Behind our own Worker** every visitor has Cloudflare's address, so limits per address count everybody as one. Set the same long random `PROXY_KEY` on the backend and in the Worker (`docs/examples/worker-proxy.mjs`), and the backend knows each visitor's own address. Behind a tunnel with no Worker, `TRUST_PROXY=1` does it.

`.env` is in `.gitignore` and `.dockerignore`, so it is not committed and not copied into the image.

## 5. Start it

```
docker compose --profile https up -d --build
docker compose ps                               # backend should show "(healthy)"
docker compose logs -f caddy                    # wait for "certificate obtained successfully", then Ctrl+C
curl https://api.example.com/api/version        # {"version":...}
```

Open `https://api.example.com/admin` and sign in. The dashboard is also served at `/`.

On first start the backend copies the starter content from `src/data/seed/` into the volume. From then on the volume is the source of truth; changing the seed files does not change what a running server shows. One thing arrives by itself after an update: new starter rows of the five reviewed lists (sakhis, historical Gurdwaras, personalities, Sikh terms, About Sikhism) are added at the next start, waiting in the dashboard's Review queue; nobody sees them until you approve them there (`backend/startersync.js`).

Without `--profile https` only the backend starts (handy on your own computer: `docker compose up --build`, then http://localhost:4000/admin).

## 6. Updates

```
cd ~/sangat-saathi
git pull
docker compose --profile https up -d --build
docker image prune -f
```

Content lives in the volume, so rebuilding does not lose it. Take a backup first anyway (next section).

### Import or update the Library (SikhLive.com)

The Library is a list of titles, artists, albums and https links; the app streams each link from SikhLive.com. No audio goes into the repo, the image or the volume. Keep the CSV out of git.

```
docker compose cp sikhlive-all.csv backend:/tmp/library.csv
docker compose exec backend node scripts/import-library.js /tmp/library.csv --dry-run   # check first
docker compose exec backend node scripts/import-library.js /tmp/library.csv
docker compose exec backend rm /tmp/library.csv
```

The script writes `/data/library.json` (in the volume); the server picks it up on the next request, no restart needed. Every heading is switched on except **Sikh Songs**. It merges artist spellings (names in `backend/library-artists.json`, trailing numbers like "Harjinder Singh 3" are stripped), tidies titles, keeps only `https://sikhlive.com` links, skips duplicates and gives each track an id from its link. Then in the dashboard: **App settings**, switch on **Library**; the **Library (SikhLive)** page switches headings or artists on and off and holds a licence note per source. Those choices are kept in `/data/library-settings.json` and survive the next import. Without Docker: `node scripts/import-library.js /path/to/file.csv` from the repo root or the `backend` folder (uses `DATA_DIR`, default `backend/data`).

## 7. Back up and restore

Everything the backend stores is in the `sangat-data` volume: one JSON file per collection, `config.json`, `version.json`, and `.secret` (the key that signs admin logins).

Find the volume's full name (Compose prefixes the folder name):

```
docker volume ls | grep sangat-data             # e.g. sangat-saathi_sangat-data
```

### Back up

```
mkdir -p ~/backups
docker run --rm -v sangat-saathi_sangat-data:/data:ro -v ~/backups:/backup alpine \
  tar czf /backup/sangat-data-$(date +%F).tgz -C /data .
```

Daily at 03:00, keeping 30 days (`crontab -e`):

```
0 3 * * * docker run --rm -v sangat-saathi_sangat-data:/data:ro -v /home/deploy/backups:/backup alpine tar czf /backup/sangat-data-$(date +\%F).tgz -C /data . && find /home/deploy/backups -name 'sangat-data-*.tgz' -mtime +30 -delete
```

Copy backups off the server now and then (`scp deploy@<server-ip>:backups/*.tgz .`). The archive contains `.secret`, so treat it as private.

A second, content-only copy: dashboard → **Export** downloads `sangat-saathi-content.json` (all collections and settings, no secret). **Import** puts it back and checks the whole file before writing anything.

**The server's own daily copy** (`backend/dailycopy.js`, since 27 Dec 2026): once a day the lists, settings, App words, titles,
structure, helpers and the change log are kept in `DATA_DIR/daily-copies/<day>.zip`, the last 14. Overview > Daily copy of your work
shows it and downloads the newest one (owner only). It is on the same disk, so it does not replace the backup above, and it
leaves out what belongs to other people (accounts, Kirat, Professionals, feedback, alerts), the Library list and the keys. To
go back: stop the server, copy the file you need out of the .zip into the data folder, start the server. `DAILY_COPY=off`
stops the timer.

### Restore

```
docker compose stop backend
docker run --rm -v sangat-saathi_sangat-data:/data -v ~/backups:/backup alpine \
  sh -c 'rm -rf /data/* /data/.secret && tar xzf /backup/sangat-data-2026-10-22.tgz -C /data && chown -R 1000:1000 /data'
docker compose --profile https up -d
curl https://api.example.com/api/version
```

`1000` is the `node` user inside the image. Restoring `.secret` keeps existing admin logins valid; to drop them, use **Sign out everywhere** afterwards.

Test a restore once before you need it, for example on your own computer with Docker Desktop.

## 8. Rotate the admin password

Do this when someone leaves, when the password may have leaked, and otherwise once or twice a year.

```
openssl rand -base64 32
nano .env                                       # replace ADMIN_PASSWORD
docker compose --profile https up -d            # recreates the backend with the new value
```

Then sign in with the new password and press **Sign out everywhere** in the dashboard.

Why both steps: admin logins are tokens signed with `.secret`, not with the password, and stay valid for 12 hours. Changing the password stops new logins with the old one. **Sign out everywhere** (`POST /api/admin/logout-all`) replaces `.secret`, which ends every existing login, including yours.

## 9. Point the app at the live API

The app reads `EXPO_PUBLIC_API_URL` (`src/content.tsx`). It is baked into the JavaScript bundle at build time, so changing it means a new build. Empty means the app runs on the bundled starter content only.

Web preview builds only: `EXPO_PUBLIC_API_URL=page-origin` makes the website call the API on its own address (`src/apiBase.ts`). Use it only where the web host forwards `/api`, `/admin` and `/tv` to the backend; phone builds then have no server.

Use the plain origin, `https://`, no path (a trailing `/` is removed for you):

```
EXPO_PUBLIC_API_URL=https://api.example.com
```

It must be HTTPS. Android release builds block plain `http://`, and iOS blocks it by default too. The `http://<LAN-IP>:4000` value from `.env.example` is only for Expo Go during development.

- **Expo Go / `npx expo start`**: set it in the root `.env` (from `.env.example`). If you also run Docker locally, add `ADMIN_PASSWORD=...` to that same `.env` rather than copying `.env.docker.example` over it. Expo only puts `EXPO_PUBLIC_*` values into the app; the password never reaches it.
- **EAS builds**: `.env` is git-ignored, so EAS does not see it. Store the value as an EAS environment variable (it is a public URL, not a secret, so `plaintext` is right):

  ```
  eas env:create --name EXPO_PUBLIC_API_URL --value https://api.example.com --environment preview --visibility plaintext
  eas env:create --name EXPO_PUBLIC_API_URL --value https://api.example.com --environment production --visibility plaintext
  eas env:list --environment production
  ```

  `eas.json` maps the `preview` and `production` profiles to those environments.

Check it worked: in the app open **Settings**. It should say "Connected. Tap to refresh." instead of "No server configured".

## 10. Build the app with EAS

One time:

```
npm install -g eas-cli
eas login
eas init                                        # links the project, adds extra.eas.projectId to app.json
```

Before the first store build, `app.json` needs a real `android.package` / `ios.bundleIdentifier` (now `com.yourname.sangatsaathi`) and an icon. See `docs/handoff-deploy.md`. The package name cannot change after the first Play upload.

| Profile | Command | Output |
|---|---|---|
| `preview` | `eas build -p android --profile preview` | APK. Open the link on an Android phone and install it. For testing only. |
| `production` | `eas build -p android --profile production` | AAB for Google Play |
| | `eas submit -p android --profile production` | uploads the latest AAB to Play (needs a Google service account key, set up in the EAS dashboard; the first upload must be done by hand in Play Console) |

`appVersionSource: remote` plus `autoIncrement` lets EAS raise the Android `versionCode` / iOS `buildNumber` for each production build. Raise `version` in `app.json` yourself for each public release.

### iOS notes

- You need an Apple Developer Program membership (paid, yearly). `eas build -p ios` creates the certificates and profiles for you when you sign in with your Apple ID.
- `eas build -p ios --profile preview` makes an ad-hoc build. Register test iPhones first with `eas device:create`. Usually simpler: build `production` and use TestFlight.
- `eas build -p ios --profile production`, then `eas submit -p ios --profile production` uploads to App Store Connect / TestFlight.
- `app.json` already has the location text (`NSLocationWhenInUseUsageDescription`) and background audio (`UIBackgroundModes: audio`). Apple asks why background audio is needed; keep it only if Radio & Kirtan (`feat_listen`) ships, otherwise remove it from `app.json` before submitting.
- Builds run on EAS servers, so no Mac is needed.

## 11. Known limits

- **Login rate limit behind Caddy**: with `TRUST_PROXY=1` (section 4) each visitor is counted by their own address. Without it every request comes from Caddy's address, and 10 wrong tries by a stranger make every *new* device wait up to 15 minutes. A browser that has signed in before is not touched.
- **One server, no database**: fine for the content API (it is small and read-mostly), but the volume backup is your only copy. Keep the backups.
- **Docker was not available on the computer this guide was written on**, so the image and the Caddy setup have not been run end to end yet. The start-up password check and health check commands were tested with Node directly. Run steps 5 and 7 once on a test server before launch.

## 12. When something goes wrong

### "Error 1101: Worker threw exception" (24 December 2026, 10:32 IST)

Every page of the preview showed Cloudflare's error 1101 while about 17 pages were open.

**Proven**
- 1101 is Cloudflare's own page. It means that the code of the Worker at the `workers.dev` address hit an error it did not catch. The Worker's code is not in this repo and never was (all files and the whole history were searched), so it could not be read or tested.
- The backend could be stopped completely by one signed-in dashboard request with an unreadable body (`kirtan-removed`): one route's error was not caught, and Node then ends the whole process. Fixed.
- With a large library (8,000 tracks, 2,000 timing files, made up for the test) 50 visitors at once waited 9 to 12 seconds for their last answer, and in one of two runs 51 of 900 requests were dropped with no answer. Fixed: about 1.3 seconds and none dropped, and 200 visitors about 3.6 seconds (`backend/loadtest.test.js`, on the test computer, without a tunnel).
- Node closed quiet connections after 5 seconds, while a tunnel keeps them for 90 and uses them again. A request sent in that moment is dropped. Fixed: the server now waits 95 seconds.

**Only possible, not proven**
- That dropped or late answers from the backend, or a stopped backend, made the Worker throw. It would, if the Worker reads the answer as JSON or uses `fetch` with no `catch`.
- That the preview was being rebuilt: `preview-refresher.ps1` stops and starts the backend, the web server and the tunnels every
  8 hours (docs/PREVIEW-AUTO.md), and for that time the Worker has nothing behind it. `preview-refresh.log` on the PC says
  whether that was at 10:32.
- That a new version of the Worker was put up at that minute, or that it had an error of its own that has nothing to do with load.
- Only the Worker's own log for that minute can settle it: Cloudflare dashboard > Workers > the Worker > Logs.

**What to do with the Worker:** `docs/examples/worker-proxy.mjs` is a short example (not deployed, never run on Cloudflare) of a Worker with the same job. It catches every error and shows a plain "back soon" page.

### What the backend does now

- Every request gets an answer. One that takes longer than 45 seconds, or arrives while 500 others wait, gets "We will be back soon" (a page in a browser, JSON for the app), in place of a broken connection.
- An error nobody caught is written to the log and the server goes on.
- One damaged list file no longer takes the whole app's content away: that list keeps its last good rows and the log names it.
- `node keepalive.js` in place of `node server.js` starts the server again if it ever stops, or if it does not answer four checks in a row. Docker does this by itself (`restart: unless-stopped`).

### Load test before a release

```
cd backend
node loadtest.test.js                                       # 50 visitors, prints the numbers
VISITORS=200 TRACKS=8000 TIMINGS=2000 node loadtest.test.js # heavier
```

It starts its own server on a free port with a temporary data folder. It never touches `backend/data/` or another website.
