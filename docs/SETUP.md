# Setup guide (do this once)

Works on Windows, macOS and Linux. Windows users: install **WSL2** first (PowerShell as admin: `wsl --install`) and run everything inside Ubuntu, or use Git Bash.

## 1. Install the tools
| Tool | Why | Get it |
|---|---|---|
| Git | version control | https://git-scm.com/downloads |
| GitHub CLI (`gh`) | creates the repo, PRs | https://cli.github.com |
| Node.js 22 LTS | app + backend | https://nodejs.org (or `nvm install 22`) |
| Docker Desktop | run the backend in a container | https://www.docker.com/products/docker-desktop |
| VS Code (optional) | editor | https://code.visualstudio.com |
| Claude Code | AI pair-programmer | https://docs.claude.com/en/docs/claude-code/overview |
| Expo Go (phone) | test the app on your phone | App Store / Play Store |
| Android Studio (optional) | Android emulator | https://developer.android.com/studio |

Check:
```
git --version && gh --version && node -v && npm -v && docker --version
```

## 2. Tell Git who you are
```
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
git config --global init.defaultBranch main
```

## 3. Log in to GitHub
```
gh auth login        # choose GitHub.com, HTTPS, login with browser
```

## 4. Get the project and create the repo
Unzip `sangat-saathi.zip` (it already contains the git history and branches), then:
```
cd sangat-saathi
./scripts/bootstrap-github.sh sangat-saathi        # private repo; add --public if you want
```
This creates the repo on your GitHub account and pushes `main`, `develop` and all feature branches.
On Windows without WSL use Git Bash for that command.

## 5. Run the backend
Without Docker:
```
cd backend
ADMIN_PASSWORD=your-long-password node server.js      # Windows PowerShell: $env:ADMIN_PASSWORD="..."; node server.js
```
With Docker:
```
cp .env.docker.example .env      # then edit ADMIN_PASSWORD
docker compose up --build
```
Open http://localhost:4000/admin

- **Careful:** `cp .env.docker.example .env` overwrites the app's `.env` (the one with `EXPO_PUBLIC_API_URL`). If you already have one, add the Docker lines (`ADMIN_PASSWORD`, `BACKEND_BIND`, and `DOMAIN` for HTTPS) to it instead of copying.
- The container listens on `127.0.0.1` only. To reach the backend from your phone, set `BACKEND_BIND=0.0.0.0` in `.env` and restart (`docker compose up -d`). Keep `127.0.0.1` on a public server, where Caddy forwards to it.
- Going live (HTTPS, backups, store builds): see [docs/DEPLOY.md](DEPLOY.md).

## 6. Run the app
```
npm install
npx expo install --fix
cp .env.example .env             # set EXPO_PUBLIC_API_URL=http://<your-computer-LAN-IP>:4000
npx expo start
```
Scan the QR code with Expo Go. Phone and computer must be on the same Wi-Fi. Find your LAN IP with `ipconfig` (Windows) or `ifconfig` / `ip a`.

## 7. Work with Claude Code
```
cd sangat-saathi
git switch develop
git switch feature/design-system
claude
```
Claude Code reads `CLAUDE.md` for the project rules. Good first prompt:
> Restyle the app to the approved design: cream #F5EFE4, navy #12303F, marigold #F2B134, Fraunces + DM Sans fonts, pill tab bar, 44px touch targets. Update src/ui.tsx and the tab layout first, then each screen. Run npm run typecheck when done.

## 8. Protect your work
On GitHub: Settings > Branches > add rules for `main` and `develop` (require pull request, require the CI check). Commit and push at the end of every session.

## Troubleshooting
- **App can't reach backend:** use the LAN IP, not `localhost`; allow Node through the firewall; Android release builds need HTTPS.
- **Version errors after `npm install`:** run `npx expo install --fix`.
- **Port 4000 busy:** set `PORT=4001`.
- **Docker "ADMIN_PASSWORD" error:** create the `.env` file from `.env.docker.example`.
