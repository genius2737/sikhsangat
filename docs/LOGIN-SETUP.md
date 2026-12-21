# Sign in with Google and Apple: setup for the owner

Everything is built and **off**. It starts working when the keys below are on the server **and** both switches are on in
the dashboard (App settings): *Save my progress online* and *Sign in with Google and Apple*.

Without keys neither the Welcome screen nor the account screen shows a Google or Apple button.

## The addresses to copy

| Where | Address |
|---|---|
| Preview website (fixed) | `https://sangat-saathi.genius2737.workers.dev` |
| Preview redirect | `https://sangat-saathi.genius2737.workers.dev/account` |
| Live website, later | `https://<your live address>` and `https://<your live address>/account` |
| Android and iPhone app redirect | `com.sangatsaathi.app:/oauthredirect` |
| App package / bundle id | `com.sangatsaathi.app` |

## Part 1: Google

1. Open https://console.cloud.google.com, sign in, and **Create project** (name it Sangat Saathi).
2. Menu > **APIs & Services > OAuth consent screen** (now also called *Google Auth Platform*).
   - Audience: **External**. App name: Sangat Saathi. Give your support email and developer email.
   - App home page and privacy policy: the live website and the published privacy page.
   - Scopes: add only `openid`. The app asks for nothing else: no name, email or photo.
   - While testing, add your own Google address under **Test users**. Press **Publish app** before real users.
3. **Credentials > Create credentials > OAuth client ID > Web application**.
   - Authorised JavaScript origins: the preview website (and later the live website).
   - Authorised redirect URIs: the preview redirect (and later the live redirect).
   - Copy the **Client ID**. This is `GOOGLE_CLIENT_ID_WEB`. The client secret is not needed: do not copy it anywhere.
4. **Create credentials > OAuth client ID > Android**.
   - Package name: `com.sangatsaathi.app`.
   - SHA-1 certificate fingerprint: from `eas credentials` (Android > production), and later also the one in Google Play
     Console > **App integrity** > App signing key.
   - After creating it, open it again > **Advanced settings** > tick **Enable custom URI scheme**.
   - The Client ID is `GOOGLE_CLIENT_ID_ANDROID`.
5. **Create credentials > OAuth client ID > iOS**, bundle id `com.sangatsaathi.app`. The Client ID is
   `GOOGLE_CLIENT_ID_IOS`.

## Part 2: Apple (needed before the iPhone app can offer Google)

Needs the Apple Developer Program (paid, yearly).

1. https://developer.apple.com/account > **Certificates, Identifiers & Profiles > Identifiers**.
2. Open (or register) the App ID `com.sangatsaathi.app` and tick **Sign in with Apple**. `APPLE_BUNDLE_ID` is
   `com.sangatsaathi.app`.
3. **Keys > +**: name it "Sign in with Apple", tick **Sign in with Apple**, configure it for that App ID, register and
   **download the .p8 file** (it can be downloaded only once). Note the **Key ID**: `APPLE_KEY_ID`.
4. Your **Team ID** is at the top right of the account page: `APPLE_TEAM_ID`.
5. The key is used to withdraw Apple's permission when someone deletes their account, which Apple requires.

Apple sign-in is offered only in the iPhone app, so it needs no web redirect address.

## Part 3: Put the keys on the server

Create a file called **`login-keys.json`** in the server's data folder (`DATA_DIR`, normally `backend/data/`; it is
never in git). Put the `.p8` file beside it.

```json
{
  "GOOGLE_CLIENT_ID_WEB": "",
  "GOOGLE_CLIENT_ID_ANDROID": "",
  "GOOGLE_CLIENT_ID_IOS": "",
  "APPLE_BUNDLE_ID": "",
  "APPLE_TEAM_ID": "",
  "APPLE_KEY_ID": "",
  "APPLE_PRIVATE_KEY_FILE": "AuthKey_XXXXXXXXXX.p8"
}
```

Leave empty what you do not have yet. The same names also work as environment variables (they win over the file); with
Docker, put the file in the `/data` volume. No restart is needed. The server must be able to reach Google and Apple over
https to check sign-ins.

Never send these files by chat or email, and never add them to git.

## Part 4: Switch on and check

1. Publish the updated privacy policy (`docs/PRIVACY-TEMPLATE.md`).
2. Dashboard > App settings: switch on **Save my progress online** and **Sign in with Google and Apple**.
3. On the preview: Settings > account screen > **I already have an account** > **Continue with Google**.
4. Phones need a new app build (`eas build`) because the app gained sign-in modules. Check on a real Android phone and a
   real iPhone: sign in, the offer to add this phone's progress, Download my data, Delete my account.

## What the server keeps

Only the account number Google or Apple gives (the *subject id*), next to the learning progress. No name, email, photo
or token is stored. Sign-in tokens are checked on the server (signature, issuer, audience, expiry, one-time number).

To switch it all off: turn off the switch (nobody new can join; existing people can still sign in, download and delete),
or remove the keys (Google and Apple sign-in stop completely).
