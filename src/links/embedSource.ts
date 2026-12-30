// What a phone's WebView loads for an official player. A page inside a website says by itself where it is shown; an app does not, and then
// YouTube answers "Error 153, video player configuration error" and plays nothing (seen on emulators, 30 Dec 2026). YouTube's rule for apps
// (developers.google.com/youtube/terms/required-minimum-functionality): the Referer is https:// and the app's id.
import Constants from 'expo-constants';
import { playerBaseUrl } from '@/amritvela/logic';

const APP_ID = Constants.expoConfig?.android?.package ?? Constants.expoConfig?.ios?.bundleIdentifier;
export const embedSource = (uri: string) => ({ uri, headers: { Referer: `${playerBaseUrl(APP_ID)}/` } });
