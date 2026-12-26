# Accounts and keys: what only you can do, step by step

In the best order: the quick ones that protect you come first, then what takes days to be approved, then what costs money. Tick as you go. Never write a password or key in a chat, an email or the app's code.

| Step | Time | Cost | Needed for |
|---|---|---|---|
| ☐ 1. New dashboard password | 5 minutes | free | safety, today |
| ☐ 2. First copy of your work on another disk | 5 minutes, then 1 minute a week | free | safety, today |
| ☐ 3. A sign-in for each helper | 2 minutes each | free | before anybody helps |
| ☐ 4. PROXY_KEY | 10 minutes | free | fair limits for visitors |
| ☐ 5. App id and icon: say yes | 2 minutes | free | before the first upload; the id can never change |
| ☐ 6. Google Play account | 30 minutes, then days of waiting | 25 USD once | the Android app |
| ☐ 7. Proper hosting and a domain name | one afternoon, with help | about 70 to 100 USD a year | a server that does not depend on your PC |
| ☐ 8. Privacy page | 30 minutes, plus a lawyer | lawyer | both stores |
| ☐ 9. Google sign-in keys | 30 minutes | free | only if you want accounts |
| ☐ 10. Apple Developer account | 30 minutes, then days of waiting | 99 USD a year | the iPhone app |

## 1. New dashboard password (5 minutes)

1. Make a password of 20 letters or more in your password manager (or four unrelated words). Not one you use anywhere else.
2. In the PowerShell window that starts the server, before the start: `$env:ADMIN_PASSWORD = '...'` with your new one between the quotes, then start the server as always. If your start file reads the password from somewhere
   else, change it there.
3. Open the dashboard, sign in with the new one. **Sign out everywhere** (in the menu) ends every older sign-in.
4. Delete `ADMIN-PASSWORD.txt`, and empty the Recycle Bin.

You should see: the old password is refused.

## 2. The daily copy (5 minutes, then 1 minute a week)

The server now copies your work once a day by itself: lists, settings, App words, helpers and the list of changes; the last 14 are kept. (New on 27 December 2026; it starts with the next update of your PC.) They are on the same disk, so:

1. Dashboard > Overview > **Daily copy of your work** > Make a copy now > **Download the newest copy**.
2. Put the file on a USB disk or another computer. It holds helpers' names and password codes: keep it private.
3. Once a week, do it again.

To go back to a copy: stop the server, open the .zip, copy the one file you need into the server's data folder, start the server. Posts, accounts and messages of other people, the big Library list, your recordings and the keys are **not** in it: once a month
copy the whole data folder to the other disk as well, with the server stopped.

## 3. A sign-in for each helper (2 minutes each)

Dashboard > Helpers > Add a helper: a name, and a password of 10 letters or more that you tell them yourself. A helper can do everything except Helpers, Import content, Sign out everywhere, the daily copies and your private library. Changes shows who did
what. When somebody stops helping: Switch off.

## 4. PROXY_KEY (10 minutes)

Without it every visitor who comes through your address on Cloudflare counts as one person, so one person's many tries can slow others down.

1. In PowerShell make a long random text: `$b = New-Object byte[] 32; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b); [Convert]::ToBase64String($b)`
2. On the server, beside the password: `$env:PROXY_KEY = '...'`, and start it again.
3. Cloudflare > Workers > your Worker > Settings > Variables and Secrets: add a **secret** named `PROXY_KEY` with the same text.
4. The Worker's code must send it on: the lines with `x-sangat-visitor` and `x-sangat-proxy-key` in docs/examples/worker-proxy.mjs. Send the code of your real Worker (without the key) to Claude; it is not in the app's code, so this could not be checked.

"Workers Scripts: Edit" on the Cloudflare key is needed only if a script should change the Worker's address by itself. With a fixed address (step 7) you never need it.

## 5. App id and icon (2 minutes)

The app id is `com.sangatsaathi.app`. It can **never** change after the first upload. Say "keep it", or give your own domain. The icon is `assets/icon.png`; the other drawing is in docs/release/art. Say which.

## 6. Google Play (30 minutes, then waiting)

Start this early: it is the longest wait.

1. play.google.com/console, with a Google account that you will keep for years. Two-step sign-in on.
2. Personal or Organization? An organization needs a registered business and a D-U-N-S number, but not the test with 12 people. A personal account is quicker to open.
3. Pay 25 USD once, by card (prepaid cards are refused). Give your name exactly as on your ID; Google may ask for the ID and shows the developer's name in the store.
4. A new personal account must first run a **closed test: at least 12 people, for 14 days without a break**. Ask 15 people of the sangat now, and note their Gmail addresses on your own computer.
5. Tell Claude when the account is open. The text, answers and pictures are ready: PLAY-LISTING.md, data-safety-answers.md, RELEASE-CHECKLIST.md.

## 7. Proper hosting

Today the app's server is your PC: when it sleeps, restarts or has no internet, the app has no server. The choices (prices looked at on 26 December 2026; look at the provider's page before you pay):

| Choice | For | Against | A year |
|---|---|---|---|
| **A. Your PC with a fixed address** (Cloudflare Tunnel with a name, and your own domain) | Free but for the domain; an hour of work; the address never changes again | Still down whenever the PC is off. One disk | about 11 USD |
| **B. A small rented server** | On day and night. What the app's papers are written for | Somebody must do its updates. The Docker files have never been tried: plan a trial week. Hetzner's cheapest (CX23) is 5.99 EUR a month without VAT and was sold out on that day; others start near 6 USD | about 70 to 100 USD |
| **C. A managed service** (Render, Railway, Fly.io) | No server to look after | A paid disk is a must, or each update loses your lists; the bill follows the use | about 60 to 120 USD |

Your recordings are too big for the small servers' disks (143 Sehaj Paath files): look at their size first, and see docs/AUDIO-HOSTING.md.

Proposal: **A this month** (it ends the changing address and costs almost nothing), **B before the store release**. Your part: choose and buy the domain, open the server account, pay. Claude's part: the moving, with the list in docs/HOSTING.md.

## 8. Privacy page

Read the page in the app: Settings > Privacy policy. Then give Claude six things: your name or organisation, an email for people to write to, a postal address (Google shows one for paid apps; ask the lawyer whether you need it), the website address, in how many days you
answer, and whether the hosting company keeps lists of visitors. Let a lawyer read it once. Use an email made for the app, not your private one.

## 9. Google sign-in keys (only if you want accounts)

docs/LOGIN-SETUP.md, part 1, step by step. It needs the fixed address of step 7 and the published privacy page, so do it after them. The keys go into `login-keys.json` in the server's data folder, never into a chat.

## 10. Apple Developer

developer.apple.com/programs/enroll, on an Apple account with two-factor sign-in. 99 USD every year (Apple's own page could not be opened when this was written: look before you pay). As a person your own name stands in the store; as an organisation you need a D-U-N-S number. Do this
after Android runs well: the iPhone app also needs a phone test of its own.
