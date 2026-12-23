# Setup guide (do this once)

Works on Windows, macOS and Linux. On Windows the npm scripts and `node` commands work in PowerShell. Use Git Bash or WSL2 only for the `.sh` script in step 4.

## 1. Install the tools
| Tool | Why | Get it |
|---|---|---|
| Git | version control | https://git-scm.com/downloads |
| GitHub CLI (`gh`) | PRs from the command line | https://cli.github.com |
| Node.js 22 LTS (22.18 or newer) | app + backend; the tests need 22.18+ | https://nodejs.org (or `nvm install 22`) |
| Docker Desktop (optional, untested) | run the backend in a container | https://www.docker.com/products/docker-desktop |
| VS Code (optional) | editor | https://code.visualstudio.com |
| Claude Code | AI pair-programmer | https://docs.claude.com/en/docs/claude-code/overview |
| Expo Go (phone) | test the app on your phone | App Store / Play Store |
| Android Studio (optional) | Android emulator | https://developer.android.com/studio |

Check:
```
git --version && gh --version && node -v && npm -v
```

## 2. Tell Git who you are
```
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```
**Windows: keep the files' line endings as they are.** Some tests read source files and expect LF line endings, as git stores them. With `core.autocrlf=true` (the Git for Windows default) the checkout gets CRLF and 2 test files fail (`src/gurus/logic.test.mjs`, `src/debug.test.mjs`). Before cloning, run:
```
git config --global core.autocrlf false
```

## 3. Log in to GitHub
```
gh auth login        # choose GitHub.com, HTTPS, login with browser
```

## 4. Get the project
The project is already on GitHub. Its default branch is `gurbani-consolidated`, and pull requests are merged into it.
```
git clone <the repo's GitHub address> sangat-saathi
cd sangat-saathi
```
`scripts/bootstrap-github.sh` was for the first upload from a zip, when there was no GitHub repo yet. It is not needed now.

## 5. Run the backend
Without Docker (the tested way):
```
cd backend
ADMIN_PASSWORD=your-long-password node server.js      # Windows PowerShell: $env:ADMIN_PASSWORD="..."; node server.js
```
With Docker (**untested**: no recorded check has built or run the Docker files):
```
cp .env.docker.example .env      # then edit ADMIN_PASSWORD
docker compose up --build
```
Open http://localhost:4000/admin

- **Careful:** `cp .env.docker.example .env` overwrites the app's `.env` (the one with `EXPO_PUBLIC_API_URL`). If you already have one, add the Docker lines (`ADMIN_PASSWORD`, `BACKEND_BIND`, and `DOMAIN` for HTTPS) to it instead of copying.
- The container listens on `127.0.0.1` only. To reach the backend from your phone, set `BACKEND_BIND=0.0.0.0` in `.env` and restart (`docker compose up -d`). Keep `127.0.0.1` on a public server, where Caddy forwards to it.
- Going live (HTTPS, backups, store builds): see [docs/DEPLOY.md](DEPLOY.md).
- Every setting the server reads is listed, commented out, in `.env.example`.

## 6. Run the app
```
npm install
npx expo install --fix
cp .env.example .env             # set EXPO_PUBLIC_API_URL=http://<your-computer-LAN-IP>:4000
npx expo start
```
Scan the QR code with Expo Go. Phone and computer must be on the same Wi-Fi. Find your LAN IP with `ipconfig` (Windows) or `ifconfig` / `ip a`.
Some things do not work in Expo Go (for example the Radio certificate fix in `plugins/withRadioNetwork.js`). For those, build a test APK: see [docs/PHONE-TEST.md](PHONE-TEST.md).
For the website version: `npm run web` (port 8082).

## 7. Work with Claude Code
```
cd sangat-saathi
git switch gurbani-consolidated && git pull
git switch -c feature/<name>
claude
```
Claude Code reads `CLAUDE.md` for the project rules. The design rules are in `DESIGN.md`, `src/theme.ts` and `docs/DESIGN-RULES.md` (cream paper #F5EFE4, soft gold #E3C06E, deep navy ink #12303F as used in `src/theme.ts`; Tiro Gurmukhi, Mukta Mahee and Mukta; 48px touch targets). Before committing, run `npm run typecheck` and `cd backend && npm test`.

## 8. Protect your work
On GitHub: Settings > Branches > add a rule for `gurbani-consolidated` (require a pull request and the CI check). Commit and push at the end of every session.

## Troubleshooting
- **App can't reach backend:** use the LAN IP, not `localhost`; allow Node through the firewall; Android release builds need HTTPS.
- **Version errors after `npm install`:** run `npx expo install --fix`.
- **Port 4000 busy:** set `PORT=4001`.
- **Docker "ADMIN_PASSWORD" error:** create the `.env` file from `.env.docker.example`.
- **`npm run typecheck` runs out of memory:** it already gives tsc 4 GB (`scripts/typecheck.cjs`). Close other programs and try again.
- **Tests fail with regex or "L:\L:\" path errors on Windows:** see step 2 (line endings) and `docs/NEEDS-HUMAN-docs.md`.
