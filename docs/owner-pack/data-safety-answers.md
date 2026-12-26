# The four open answers for the store forms

They stand at the end of [docs/release/DATA-SAFETY.md](../release/DATA-SAFETY.md). Each has a proposed answer. To agree, write "yes to all four", or change one.

| # | Question | Proposed answer | Why, from the code | Only you can confirm |
|---|---|---|---|---|
| 1 | Say now what the switched-off features send (Part B), or only when each is switched on? | **Say it now, for the ones that are on in your dashboard or will be soon:** points and leaderboard, accounts, Send feedback. Leave out Ask and Google or Apple sign-in until their keys exist. | The store judges the app people get. Your dashboard switches a feature on without a new version, so what counts is your server, not the default in the code. `feat_points`, `feat_accounts` and `feat_feedback` are off in the code (`MVP_ON` in backend/server.js), but you keep the leaderboard on. | Open dashboard > App settings and tell us which of Points, Save my progress online, Send feedback and Ask are **on**. |
| 2 | Is location, a search or a Kirat post "shared" with others? | **Yes** for location and searches. | The place goes to OpenStreetMap's servers and, for the Google map, to Google; search words go to BaniDB (src/gurdwaras/logic.ts, src/api/banidb.ts). Google allows an argument for "No" when the person expects it, but a wrong "No" can take an app down, and a "Yes" costs nothing. | Nothing. |
| 3 | Keep the battery permission in the first release? | **No, leave it out.** | You said yes to this on 26 December. Only the all-day background voice asks for it (plugins/withBgVoice.js). Alarm, reminders, radio and kirtan do not need it. | Nothing. Check after the build that Play Console > App bundle explorer does not list `REQUEST_IGNORE_BATTERY_OPTIMIZATIONS`. |
| 4 | Is a public Kirat post (or a Professionals entry) shared by the app, or published by its author? | **Published by its author: "Shared: No".** Name, phone, email and photos are still declared as **collected**, optional. | The person writes it to be read by everybody, agrees before sending, it waits for your approval, and the author can delete it (backend/kirat.js, app/kirat/mine.tsx, app/professionals/mine.tsx). No other company gets it. | That you, or a helper, really read each post before it is approved. |

What changes in the form when you say yes: for 1, add the lines `feat_points`, `feat_accounts` and `feat_feedback` of Part B; "Account creation" becomes "Username and password", and Play then asks for a web page where a
person can ask to have the account deleted. The page [your website]/account does that inside the app; the privacy page must name it.

Approximate location: since 27 December the app asks only for the approximate place, and Android is told to refuse the precise one. Take "Precise location" out of both forms when the
new Android file's permission list (Play Console > App bundle explorer) no longer shows `ACCESS_FINE_LOCATION`; Google counts anything finer than 3 square km as precise.
