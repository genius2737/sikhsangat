// Phones and the Android TV app have no page Content-Security-Policy: their WebViews check every address instead
// (embedMayLoad in backend/mediaresolve.js). The web version is csp.web.ts.
export function installCsp(): void {}
