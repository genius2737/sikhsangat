// The phone's own notifications, as the app uses them. The website has ./phoneNotifications.web.ts in its place: a browser can do
// none of it but ask for permission, and the package (100 KB) was in the script every opening of the website waits for.
export * from 'expo-notifications';
