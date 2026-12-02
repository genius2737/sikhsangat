# Hosting: from a quick tunnel to a fixed https address (owner request v5, part 2.11)

## Today: a Cloudflare quick tunnel (a stopgap)

The preview runs on the owner's PC. `cloudflared tunnel --url http://localhost:<port>` gives it a random address,
`https://<random words>.trycloudflare.com`, for the app and the dashboard.

Why this is a stopgap, not hosting:

- **The address changes** every time the tunnel restarts. Every build of the app that points at it, every bookmark and
  every shared link stops working, and the app must be rebuilt or reconfigured (`EXPO_PUBLIC_API_URL`).
- **It is up only while the PC is on**, awake, online and running both the backend and cloudflared. Sleep, a Windows
  update or a power cut takes the app's server away.
- **No uptime promise.** Cloudflare offers quick tunnels for testing: there is no account, no service level and a cap on
  concurrent requests. They may be limited or ended at any time.
- **No control of the name.** Store reviewers, push services (web push), the privacy policy and the website all need an
  address that stays the same.
- **Security:** the tunnel connects from 127.0.0.1, so the server cannot see who is at the other end. The dashboard
  therefore refuses the default password through any tunnel (docs/DEPLOY.md, "Rules for ADMIN_PASSWORD"). A real
  `ADMIN_PASSWORD` is required before the dashboard is used through one.
- **Data lives on one PC** (`backend/data/`) with no off-site backup.

## Options for a fixed https address

All of them need a domain name (about 10 to 15 USD a year), for example `sangatsaathi.org`, with `api.` for the server
and the site at the root.

| Option | What it is | Cost (Dec 2026, roughly) | Good for | Watch out for |
|---|---|---|---|---|
| **A. Named Cloudflare Tunnel** on the same PC | `cloudflared` with a free Cloudflare account and the domain on Cloudflare: a fixed `api.<domain>` that always points at the PC | Free (plus the domain) | The cheapest step up: a fixed address in an afternoon | Still only up while the PC is on; still one copy of the data |
| **B. A small cloud server (VPS)** with the repo's Docker setup and Caddy | docs/DEPLOY.md, sections 1 to 9: Caddy gets the https certificate itself | 4 to 6 USD a month (Hetzner, DigitalOcean, Lightsail and others) | Always on, the owner's own box, matches the docs we already have | The owner (or a helper) applies OS updates; set up the backups in docs/DEPLOY.md section 7 |
| **C. A managed app platform** (Render, Railway, Fly.io) | Runs `backend/` from the repo; https and the address are handled | 5 to 10 USD a month with a persistent disk | No server to look after | `backend/data/` must be on a persistent volume, or every deploy loses the data |
| **D. Static website plus a server** | The web build (`expo export`) on Cloudflare Pages, GitHub Pages or Netlify, with the API on A, B or C | Free for the site | A fast website at the root domain | The website's CSP and the app's `EXPO_PUBLIC_API_URL` must name the API address |

**Recommendation:** B (a small VPS with the existing Docker and Caddy setup) for the API and the dashboard, plus D
(Cloudflare Pages) for the website, on one domain. Use A in the meantime: it fixes the changing address at no cost,
while the PC stays the server.

## Moving over: checklist

1. Buy the domain and put its DNS on Cloudflare (needed for A and D, fine for B).
2. Set `ADMIN_PASSWORD` (docs/DEPLOY.md, section 4) before anything is reachable from outside.
3. Copy `backend/data/` from the PC to the new server (docs/DEPLOY.md, section 7, Restore). Never commit it.
4. Point the app at `https://api.<domain>` (`EXPO_PUBLIC_API_URL`, docs/DEPLOY.md section 9) and rebuild.
5. Publish the website and the privacy policy on the domain (docs/STORE-SETUP.md).
6. Web push alerts: the VAPID subject and the site address must be the final ones.
7. Turn off the quick tunnel.

**Needs the owner:** choosing the domain and provider, the payment, and the DNS change.
