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

## Who serves what at the preview address

- `sangat-saathi.genius2737.workers.dev` is a Cloudflare Worker. It sends `/api`, `/admin` and `/tv` on to the backend and
  everything else to the app's web build. **Its code is not in this repo.** An example with error handling:
  `docs/examples/worker-proxy.mjs`. Please add the real one to the repo, so it can be read and tested.
- The app's web build (`npx expo export --platform web`) was served by `preview-static.js`, a file that is only on the owner's
  PC (`scripts/autostart/start-all.ps1` starts it). The backend itself does not serve the app.
- **How long browsers keep the files (H1):** the script and the fonts have their content's number in their name, so they may be
  kept for a year; `index.html` must be asked for every time. Three places say this now, and any one of them is enough:
  - `node backend/webstatic.js <web build folder> 8090` in place of `preview-static.js` (it also sends the script pressed small);
  - `public/_headers`, copied into every web build and read by Cloudflare when it serves the build folder itself;
  - `cacheFor()` in the example Worker, for a Worker that passes the files on.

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


## Plan and rough costs (web search, December 2026)

Prices are from third-party pages and move often. **Check each provider's own pricing page before paying.** Looked at again on 26 December
2026: Hetzner's own page (hetzner.com/cloud/cost-optimized) names the CX23 at 5.99 EUR a month without VAT as its cheapest, dearer than the table
below, and says that it is sold out at the moment.

| Item | Rough cost | Note |
|---|---|---|
| Domain (`.org`, Cloudflare Registrar) | about 8.50 USD first year, about 11.20 a year after | Sold at the registry price; `.org` wholesale rose in June 2026 |
| Option A, named Cloudflare Tunnel | 0 USD | Not priced in the search; confirm on Cloudflare's page |
| Option B, VPS | Hetzner CX22 about 4.35 to 4.50 EUR a month after the 2026 rise; DigitalOcean from about 6 USD a month | Sources disagree on exact figures |
| Option C, Fly.io | about 2 to 5 USD a month for a small machine, plus about 0.02 USD per GB out | No free tier; a persistent volume costs extra |
| Option C, Render | not found in search | Check the pricing page |
| Option D, Cloudflare Pages | free | Limits not checked in the search |

**Likely yearly total for B plus D:** about 60 to 85 USD (server 50 to 72, domain 9 to 11, site free).

Sources: [Hetzner price notes](https://findstack.com/resources/hetzner-price-increase-2026),
[VPS comparison](https://apicalculators.com/blog/cloud-vps-cost-comparison-2026),
[Hetzner vs DigitalOcean](https://findstack.com/resources/hetzner-vs-digitalocean),
[.org prices](https://costgoat.com/compare/domains/org),
[Cloudflare .org](https://www.cloudflare.com/application-services/products/registrar/buy-org-domains).

### Phases

1. **Now (free):** Option A. A fixed `api.<domain>` for the PC. Needs only the domain.
2. **Soon:** Option B. Follow docs/DEPLOY.md, then the checklist above. Run both servers side by side for a week,
   then switch the app address.
3. **With the store release:** Option D for the website and the public privacy page.

### Backups and uptime

Daily copy of `backend/data/` to a second place (docs/DEPLOY.md section 7). Free uptime check (for example UptimeRobot)
on `https://api.<domain>/health`. Never touch `audio-library\files`; audio hosting is covered in docs/AUDIO-HOSTING.md.

## Privacy policy outline for the fixed address

The full draft is docs/PRIVACY-TEMPLATE.md. Fixed hosting adds these points to it:

1. **Who we are and contact:** owner name, email, postal address if required.
2. **What is stored on the phone only:** settings, favourites, progress, family tree, recordings.
3. **What our server holds:** feedback, optional account (hashes only), the push address and choice of people who asked for alerts, daily counts. Nothing else.
4. **Server logs (new):** the host and Caddy see IP addresses. State the retention (for example 30 days) and set it.
5. **Third parties:** BaniDB, OpenStreetMap services, official players, Anthropic (Ask feature), the hosting
   provider and Cloudflare (DNS, tunnel or Pages). Name each and link its policy.
6. **Where data is kept:** the server's country. Note transfers if users are in the EU or UK.
7. **Retention and deletion:** how long feedback is kept, and how to delete an account.
8. **Security:** https everywhere, hashed passwords, backups encrypted or private.
9. **Children, changes, contact:** as in the template.

Publish it at `https://<domain>/privacy` and put that address into Google Play and App Store Connect
(docs/STORE-SETUP.md). Have it checked before release; this is not legal advice.
