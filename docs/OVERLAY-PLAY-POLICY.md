# Android overlay: Google Play policy check

Scope: the Android TV app (`tv-android/`), and only its experimental **Over other apps** mode (`Overlay.java`),
which uses the `SYSTEM_ALERT_WINDOW` permission. Docs only: nothing in the app changed.

**Checked:** 2026-12-07, against Google Play's public help pages, read through a web fetch. Two pages were only
partly readable (see [What this check could not confirm](#what-this-check-could-not-confirm)). This is not legal advice,
and Play Console's own Policy status and the permission declarations are the final word.

## What the app does with the permission

- `AndroidManifest.xml` declares `SYSTEM_ALERT_WINDOW`. The manifest comment says it is for the experimental mode and,
  on many TVs, for opening the app by itself at power-on (`BootReceiver.java`, `AutoStart.java`).
- The mode is **off unless the person starts it** (the Overlay button in the app). It shows small, faint words
  over other apps, at most 3 a second, with no sound and no touches or focus taken, and ends at the session timer
  (at most 60 minutes), with Stop, or when the permission is removed.
- The app never asks for the permission in the background. It opens the TV's own "Display over other apps" screen
  (`Overlay.ask()`, `ACTION_MANAGE_OVERLAY_PERMISSION`) and waits for the person to allow it there.
- Target and compile SDK are 36 (`tv-android/app/build.gradle*`), so the app is on the current target API level.

## What Play policy says (as read on 2026-12-07)

| Topic | What the help pages say | Effect on this app |
| --- | --- | --- |
| Restricted permissions | Apps should "Direct users to the system settings page for approval of special permissions (for example, `SYSTEM_ALERT_WINDOW`)." Apps should "Don't request without justification. Only request a restricted permission for a compelling, critical feature that has no alternative." | **Good:** the app sends the person to the system settings page. **Open question:** the boot-start use must be justified as a compelling feature with no alternative. See the open items. |
| Preview of upcoming policy (Permissions and APIs that Access Sensitive Information) | Lists dated changes for other permissions (Location and Contacts, Jan 27 2027; AppFunctions, Apr 14 2027; Manage Contacts and Local Network, Aug 25 2027). | None of these items concerns `SYSTEM_ALERT_WINDOW`. Re-check before each release. |
| July 15, 2026 policy announcement | Changes the SMS and Call Log policy for `READ_CALL_LOG`, and asks for at least 30 days to update. Requires target API level requirements by August 31, 2026. | Not relevant to overlays. The app already targets 36. |
| Special app access | Storage and "All files access" text only; no overlay section found in the readable text. | Not relevant. |
| Accessibility API | Not used by this app. | Not relevant. The overlay must not be built on the Accessibility API. |

No separate Play Console declaration form for `SYSTEM_ALERT_WINDOW` was found in these pages. The Play Console
**App content** and **Permissions** forms should still be checked when the app is uploaded, in case a new form has
been added since.

## Rules the overlay already follows

- Gets permission by sending the person to the TV's own screen; never asks in a loop, never hides the switch.
- Off by default, started by the person, stopped with a single press of Stop or the red button.
- Does not take focus or touches, so the person can keep using the remote in the other app.
- Does not play sound and does not show a box or a flash.
- Gurbani text is not used by the overlay (the TV app shows no Gurbani in it).

## Open items (before a store release that keeps the overlay)

1. **Justify the boot-start use.** The permission is requested in the manifest for the experimental overlay *and* for
   starting at power-on. Play's rule is "a compelling, critical feature that has no alternative". Either:
   - keep `SYSTEM_ALERT_WINDOW` only for the experimental overlay, and check whether starting at power-on needs it
     at all (it is listed as "on many TVs"); or
   - write a plain justification for the Play form that says the power-on start is a user-chosen setting with no
     other way to do it on those TVs.
2. **Keep the overlay out of the Play build by default.** The overlay is off by default, so the Play listing can say
   so. If a store build must not include it, make a `feat_*` switch decide whether the Java code and the manifest
   entry are used. (This is a change for another job; not done here.)
3. **Describe it honestly in the store listing.** The TV docs already say "Experimental" and "needs the Display over
   other apps permission". Keep that wording in the Play listing and the privacy text.
4. **Test on a real TV.** The docs in `TV-ANDROID.md` say this is not tested on a real device. Play review may ask how
   the overlay behaves over other apps.

## What this check could not confirm

- The Restricted Permissions page was cut off after about 40,000 of 67,000 characters. The rest was summarised, and
  the summary found no overlay text. This is a summary result, not a verbatim one.
- The preview page was also cut off (about 40,000 of 74,000 characters), with the same limit.
- No page found a Play Console declaration form for `SYSTEM_ALERT_WINDOW`.
- Google's wording can change. Re-read these pages before each Play release.

## Sources

- Permissions and APIs that Access Sensitive Information: https://support.google.com/googleplay/android-developer/answer/16558241?hl=en
- Preview: Permissions and APIs that Access Sensitive Information: https://support.google.com/googleplay/android-developer/answer/16909972?hl=en
- Updated policies (July 15, 2026 announcement): https://support.google.com/googleplay/android-developer/answer/17134731?hl=en

Related: [TV-ANDROID.md](TV-ANDROID.md) (the overlay, the store steps), [TV.md](TV.md).
