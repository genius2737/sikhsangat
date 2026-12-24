# Autostart at logon

Starts the backend helper, the web helper, two Cloudflare quick tunnels and a share-watch, then writes the new public address to `SHARE-LINK.txt`.

Files (all in `scripts/autostart/`): `autostart.config.json`, `register-autostart.ps1`, `start-all.ps1`, `share-watch.ps1`.

## Switch
`feat_autostart` in `autostart.config.json` is **false**. All three scripts exit at once while it is false. Check the paths in the config first (they match the current PC).

## Use (Windows PowerShell 5.1, as the normal user, not admin)
1. Set `"feat_autostart": true`.
2. Preview: `.\register-autostart.ps1 -WhatIf`
3. Register: `.\register-autostart.ps1`
4. Remove: `.\register-autostart.ps1 -Unregister`

## What happens at logon
- Backend (`node keepalive.js`, port 4001; it starts `server.js` and starts it again if it stops or hangs) and web helper (`preview-static.js`, port 8090) start only if the port is not already listening.
- Two tunnels start with fresh logs `tunnel-api.log` and `tunnel-web.log`.
- `share-watch.ps1` reads those logs and writes `SHARE-LINK.txt` in the preview folder (app address, backend address). It rewrites the file if an address changes.
- Progress goes to `preview\autostart.log`. Temp files use `L:\temp`.

## Notes
- `preview-static.js` is only on the owner's PC, not in this repo. `node backend/webstatic.js <web folder> 8090` does the same job and lets browsers keep the hashed files for a year (H1).
- Quick tunnels get a new address each start. Nothing is killed or restarted by these scripts.
- No passwords or keys are stored or written. Nothing is published to the live app.
- Not run or registered by the job that added them.
