# Needs a person: admin dashboard audit

Found in the admin audit (docs/ADMIN-AUDIT.md). The automated checks cover the API and the page's source. These need
a person with a browser and a phone.

1. **Click through the dashboard in a real browser.** Sign in, open App settings, and check the new "Always on" card:
   six rows, each saying "Always on", with no dropdown. Turn one Extras switch on, press Save settings, and check that
   the toast and the save bar behave. Then use Sign out and Sign out everywhere.
2. **Stop the server just after signing in** (or block `/api/admin/schema`), then sign in again. The sign-in box should
   say "The dashboard could not load: Could not reach the server. Check the connection and try again."
3. **On a real phone with the app pointed at this server:** change the app name, the accent colour and the maintenance
   message, add an announcement, and switch one Extras feature on. Close and reopen the app, or wait 5 minutes. Check
   that each change shows: the banner and announcement on Home, the new name and tagline, the accent on buttons, and the
   feature in the menu. Then undo the changes.
