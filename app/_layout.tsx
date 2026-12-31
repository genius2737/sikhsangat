import React, { useEffect, useState } from 'react';
import { Dimensions, Platform, View } from 'react-native';
import { StackBack } from '@/StackBack';
import { Stack, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import * as ScreenOrientation from 'expo-screen-orientation';
import { FavSheetHost } from '@/favourites/FavSheet';
import { PreviewStamp } from '@/PreviewStamp';
import { cancelAlarmNotifications, syncAlarmOnStart } from '@/alarm/schedule';
import { useAlarmText } from '@/alarm/useAlarmText';
import { AppProvider, useApp, useDark } from '@/store';
import { DisplayProvider } from '@/display/DisplayProvider';
import { useDisplay } from '@/display/context';
import { CapText } from '@/display/Text';
import { ContentProvider, useContent } from '@/content';
import { appFonts, fonts, GURMUKHI_LINE, useA11yPass, useMotionOff, useTheme } from '@/ui';
import { setFocusRing, setReducedMotionCss, stackAnimation } from '@/a11y';
import { removeOldCache } from '@/api/banidb';
import { ListenProvider } from '@/listen/PlayerProvider';
import { SilentProvider } from '@/rakhya/Silent';
import { LinksBridge } from '@/links/Bridge';
import MiniPlayer from '@/listen/MiniPlayer';
import InPageSheet from '@/inpage/Sheet';
import { AppUpdate } from '@/updates/AppUpdate';
import { useAutoSave } from '@/accounts/sync';
import { useSyncSavedSimran } from '@/accounts/useSyncSavedSimran';
import { useColourScheme } from '@/colourScheme';
import { usePointsSync } from '@/points/store';
import { useVyakhyaResume } from '@/vyakhya/store';
import { useNitnemResume } from '@/favourites/nitnemStore';
import { useNitnemOn } from '@/favourites/NitnemFolder';
import { useOpenTracker } from '@/search/hooks';
import { CountOpenings } from '@/more/usedStore';
import { loadSavedPages } from '@/savedpages/store';
import { SearchButton } from '@/search/SearchButton';
import { PageButtons } from '@/chrome/SettingsButton';
import { BarTitle } from '@/chrome/BarTitle';
import { HowButton, HowFrame } from '@/howto/Button';
import { HowHost } from '@/howto/Host';
import { LEARN_TITLE } from '@/learn/section';
import { FirstWait } from '@/page/FirstWait';
import { KeyboardArea } from '@/keyboard/Keyboard';
// Also registers the foreground handler, so reminders show while the app is open.
import { listenForNotificationTaps, syncRemindersOnStart } from '@/notifications';
import { ReminderEngine } from '@/calendar/ReminderEngine';
import { installCsp } from '@/links/csp';
import { installKeyScroll } from '@/keyScroll';
import { menuShown, normalOrientation, pageFrame } from '@/layout';
import { SideNav } from '@/chrome/SideNav';
import { useChromeLang, useHeaderTitle } from '@/chrome/useChrome';
import { chromeFace } from '@/chrome/face';
import { RasterHost } from '@/sharecard/raster';
import Everywhere from '@/affirmations/BackgroundLayer';
import DeskGuard from '@/affirmations/DeskGuard';
import BackgroundVoice from '@/affirmations/BackgroundVoice';
import OverlayDriver from '@/affirmations/OverlayDriver';
import { OfflineHost } from '@/offline/web';
import { SaveNitnem } from '@/offline/SaveNitnem';
import { firstPageDrawn } from '@/offline/firstPage';
import { keepRoom } from '@/offline/room';
import { OnboardingProvider } from '@/onboarding/store';

// A full store lets go of texts that can be fetched again, never of what a person saved.
keepRoom(AsyncStorage);
// The website's frame and media rules (owner v5, part 1.3): before any screen can draw a frame.
installCsp();

SplashScreen.preventAutoHideAsync().catch(() => {});

// A screen opened by its own address (a link, a reload on the website, a tapped reminder) still has Home under it, so
// the top bar shows Back and every Back button has somewhere to go.
export const unstable_settings = { initialRouteName: '(tabs)' };

// The main screens (each feature's first screen) get the search button in their top bar.
const SEARCH_ON_SCREENS = new Set([
  'sggs', 'hukamnama', 'sakhis', 'gurus', 'calendar', 'names', 'gurdwaras', 'learn/letters', 'favorites', 'radio', 'amritvela',
  'vyakhya/index', 'learn/index', 'harmonium/index', 'library/index', 'familytree/index', 'pothi/index', 'affirmations/index', 'granths/index', 'gutkas/index',
]);

// Pages with one more button of 48 in their bar (Save).
const MORE_IN_BAR: Record<string, number> = { 'learn/step': 48, 'news-item': 48 };

function Shell() {
  const dark = useDark();
  useColourScheme();
  const display = useDisplay();
  const side = !!display.side;
  const path = usePathname();
  const t = useTheme();
  // Accessibility pass (feat_a11y_pass): a clear keyboard focus ring on the web.
  const a11y = useA11yPass();
  useEffect(() => { if (Platform.OS === 'web') setFocusRing(a11y); }, [a11y]);
  // Reduced motion (feat_reduced_motion): no screen transitions, no CSS animation or smooth scroll while the device asks for it.
  const still = useMotionOff();
  useEffect(() => { if (Platform.OS === 'web') setReducedMotionCss(still); }, [still]);
  // Page Down, Home, End, space and the arrows scroll the screen on the website, before anything on it is pressed.
  useEffect(() => (Platform.OS === 'web' ? installKeyScroll() : undefined), []);
  // Here, not in Root: Shell renders the Stack, so the navigator exists when a tapped reminder calls router.push.
  useEffect(() => listenForNotificationTaps(), []);
  // Gurbani alarm (feat_kirtan_alarm): reschedules the saved alarm; while the switch is off nothing is scheduled.
  // The notification's words follow the app language (src/alarm/strings.ts), so it is scheduled again when that changes.
  const { on } = useContent();
  // Screen titles in Hindi (feat_chrome_i18n) take a face that draws Devanagari (chromeFace).
  const chromeLang = useChromeLang();
  // Screen names in the top bar in Punjabi or Hindi (feat_header_i18n, off by default; src/chrome/headerTitles.ts).
  const tr = useHeaderTitle();
  const alarmWords = useAlarmText();
  // A boolean, not `on` itself: `on` changes with every content refresh, and the alarm must not be re-made each time.
  const alarmOn = on('kirtan_alarm');
  useEffect(() => {
    if (Platform.OS === 'web') return;
    if (alarmOn) syncAlarmOnStart(alarmWords); else cancelAlarmNotifications();
  }, [alarmOn, alarmWords]);
  // Save my progress online: while signed in, progress is saved when the app goes to the background.
  useAutoSave();
  // Saved items and Simran counts in the account too (feat_sync_saved_simran); nothing while it is off.
  useSyncSavedSimran();
  // Seva and streak (feat_points): sends what was done offline; nothing while it is off.
  usePointsSync();
  // Vyakhya: katha recordings resume where they were left (does nothing for other audio).
  useVyakhyaResume();
  // Nitnem folder with ragis (feat_nitnem_folder): its recitations resume where they were left; nothing while it is off.
  useNitnemResume(useNitnemOn());
  // Search (feat_search): notes the screens opened, for Recently opened. On this phone only; nothing while it is off.
  useOpenTracker();
  // Saved pages (SikhNet, Gurmat Veechar, Darpan, sikh-history.com): which pages the server has saved, so a link to one
  // opens the app's own reader. Asked again, at most every 30 minutes, when a screen with links opens.
  useEffect(() => { loadSavedPages().catch(() => {}); }, []);
  return (
    // In-app keyboard (feat_keyboard): its panel sits under every screen while a box is typed into; nothing while off.
    <KeyboardArea style={{ backgroundColor: t.bg }}>
      <StatusBar style={dark ? 'light' : 'dark'} />
      {/* "You open most" in More (feat_more_used): counts the parts as they are opened, on this device only; draws nothing. */}
      <CountOpenings />
      {/* A wide website window: the app sits in a centred column (src/layout.ts); nothing changes on a phone.
          From 1024 px (feat_desktop_menu, a website or a tablet held sideways) the frame is the whole window, the side
          menu stands at its left edge on every screen and the screens use the rest. */}
      <View style={pageFrame(Platform.OS, display.page, side)}>
      {side && menuShown(path) ? <SideNav /> : null}
      <View style={{ flex: 1, minWidth: 0 }}>
      {/* Website offline (feat_web_offline): the offline banner; renders nothing while the switch is off. */}
      <OfflineHost />
      {/* The Nitnem banis are saved on the phone on Wi-Fi, before they are opened; draws nothing. */}
      <SaveNitnem />
      <Stack
        // A page whose switch is not known yet waits inside the app, not behind the splash (src/page/waitRules.ts).
        screenLayout={({ route, children }) => <FirstWait route={route.name} id={(route.params as { id?: string } | undefined)?.id}><HowFrame route={route.name} params={route.params}>{children}</HowFrame></FirstWait>}
        screenOptions={({ route }) => ({
          // For a screen that names no title of its own (a list that is gone, a switched-off screen): never its file name.
          title: tr('Sangat Saathi'),
          headerTintColor: t.ink,
          headerStyle: { backgroundColor: t.bg },
          headerShadowVisible: false,
          animation: stackAnimation(still),
          headerTitleStyle: { fontFamily: chromeFace(chromeLang, fonts.serif, fonts.devanagariSerif), fontSize: 19 * Math.min(display.appText, 1.3), ...(chromeLang === 'en' ? null : { lineHeight: GURMUKHI_LINE(19 * Math.min(display.appText, 1.3)) }) }, // the serif's own line is only as high as its letters and cut the signs above them
          headerBackButtonDisplayMode: 'minimal',
          // A83-001: our own back arrow, 48 x 48 px (the library's is 30 x 30). Only when there is a screen to go back to.
          headerLeft: ({ canGoBack }) => (canGoBack ? <StackBack /> : null),
          contentStyle: { backgroundColor: t.bg },
          // The search button on the main screens; it renders nothing while feat_search is off. A screen that sets
          // its own headerRight keeps it.
          // The question mark beside it ("How this works", feat_howto) is on every page that has slides.
          // The name makes room for the buttons beside it (src/chrome/BarTitle.tsx).
          headerTitle: ({ children, tintColor }) => <BarTitle tintColor={tintColor} search={SEARCH_ON_SCREENS.has(route.name)} more={MORE_IN_BAR[route.name]}>{children}</BarTitle>,
          // Settings is on every page (src/chrome/SettingsButton.tsx), but not on Settings itself.
          headerRight: ({ tintColor }) => (SEARCH_ON_SCREENS.has(route.name) ? <SearchButton color={tintColor} /> : route.name === 'settings' ? <HowButton color={tintColor} /> : <PageButtons color={tintColor} />),
        })}
      >
        <Stack.Screen name="(tabs)" options={{ title: tr('Home'), headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false, gestureEnabled: false }} />
        <Stack.Screen name="welcome" options={{ headerShown: false, gestureEnabled: false }} />
        <Stack.Screen name="search" options={{ title: tr('Search') }} />
        <Stack.Screen name="seva/index" options={{ title: tr('Seva and streak') }} />
        <Stack.Screen name="seva/board" options={{ title: tr('Sangat leaderboard') }} />
        <Stack.Screen name="settings" options={{ title: tr('Settings') }} />
        <Stack.Screen name="privacy" options={{ title: tr('Privacy policy') }} />
        <Stack.Screen name="affirmations/background" options={{ title: tr('Positive affirmations') }} />
        <Stack.Screen name="account" options={{ title: tr('Save my progress online') }} />
        <Stack.Screen name="voice" options={{ title: tr('Hear your lessons') }} />
        <Stack.Screen name="amritvela" options={{ title: tr('Amritvela Trust') }} />
        <Stack.Screen name="radio" options={{ title: tr('Radio') }} />
        <Stack.Screen name="alarm" options={{ title: tr('Gurbani alarm') }} />
        <Stack.Screen name="feedback" options={{ title: tr('Send feedback') }} />
        <Stack.Screen name="kirat/index" options={{ title: tr('Kirat Kamai') }} />
        <Stack.Screen name="kirat/[id]" options={{ title: tr('Kirat Kamai') }} />
        <Stack.Screen name="kirat/post" options={{ title: tr('Post to Kirat') }} />
        <Stack.Screen name="kirat/mine" options={{ title: tr('My posts') }} />
        <Stack.Screen name="ask" options={{ title: tr('Ask Sangat Saathi') }} />
        <Stack.Screen name="news" options={{ title: tr('News') }} />
        <Stack.Screen name="news-item" options={{ title: tr('News') }} />
        <Stack.Screen name="news-gallery" options={{ title: tr('Photo Gallery') }} />
        <Stack.Screen name="sangrand" options={{ title: tr('Sangrand') }} />
        <Stack.Screen name="historic-gurdwaras" options={{ title: tr('Historical Gurdwaras') }} />
        <Stack.Screen name="personalities" options={{ title: tr('Sikh personalities and martyrs') }} />
        <Stack.Screen name="topics" options={{ title: tr('Know Sikhi') }} />
        <Stack.Screen name="topic/[id]" options={{ title: tr('Know Sikhi') }} />
        <Stack.Screen name="questions" options={{ title: tr('Common questions') }} />
        <Stack.Screen name="journeys" options={{ title: tr('Journeys of Guru Nanak Dev Ji') }} />
        <Stack.Screen name="pictures" options={{ title: tr('Pictures') }} />
        <Stack.Screen name="terms" options={{ title: tr('Sikh terms and meanings') }} />
        <Stack.Screen name="about-sikhism" options={{ title: tr('About Sikhism') }} />
        <Stack.Screen name="view" options={{ title: tr('Page') }} />
        <Stack.Screen name="saved-page" options={{ title: tr('Page') }} />
        <Stack.Screen name="vyakhya/index" options={{ title: tr('Vyakhya') }} />
        <Stack.Screen name="paath/index" options={{ title: tr('Paath audio') }} />
        <Stack.Screen name="sehaj-paath" options={{ title: tr('Sehaj Paath') }} />
        <Stack.Screen name="paath/bani" options={{ title: tr('Bani folder') }} />
        <Stack.Screen name="paath/mynitnem" options={{ title: tr('My Nitnem recordings') }} />
        <Stack.Screen name="vyakhya/topic" options={{ title: tr('Vyakhya') }} />
        <Stack.Screen name="favorites" options={{ title: tr('Saved') }} />
        <Stack.Screen name="calendar" options={{ title: tr('Calendar') }} />
        <Stack.Screen name="gurus" options={{ title: tr('The Ten Gurus') }} />
        <Stack.Screen name="names" options={{ title: tr('Baby names') }} />
        <Stack.Screen name="gurdwaras" options={{ title: tr('Gurdwaras') }} />
        <Stack.Screen name="my-gurdwaras" options={{ title: tr('My Gurdwaras') }} />
        <Stack.Screen name="gurdwara-map" options={{ title: tr('Gurdwara map') }} />
        <Stack.Screen name="gurmukhi" options={{ headerShown: false }} />
        <Stack.Screen name="learn/index" options={{ title: LEARN_TITLE }} />
        <Stack.Screen name="learn/letters" options={{ title: tr('Alphabet and sounds') }} />
        <Stack.Screen name="learn/record" options={{ title: tr('Record the letters') }} />
        <Stack.Screen name="learn/level" options={{ title: '' }} />
        <Stack.Screen name="learn/play" options={{ title: '' }} />
        <Stack.Screen name="learn/placement" options={{ title: tr('Find your level') }} />
        <Stack.Screen name="learn/course" options={{ title: tr('Step by step') }} />
        <Stack.Screen name="learn/step" options={{ title: '' }} />
        <Stack.Screen name="harmonium/index" options={{ title: tr('Learn Harmonium') }} />
        <Stack.Screen name="harmonium/lesson" options={{ title: '' }} />
        <Stack.Screen name="harmonium/step" options={{ title: '' }} />
        <Stack.Screen name="harmonium/glossary" options={{ title: tr('Words in plain English') }} />
        <Stack.Screen name="harmonium/play" options={{ title: '' }} />
        <Stack.Screen name="harmonium/instrument" options={{ title: tr('Harmonium') }} />
        <Stack.Screen name="harmonium/practice" options={{ title: tr('Exercises and tunes') }} />
        <Stack.Screen name="harmonium/key" options={{ title: tr('Notation key') }} />
        <Stack.Screen name="harmonium/shabads" options={{ title: tr('Shabads') }} />
        <Stack.Screen name="harmonium/drone" options={{ title: tr('Drone and practice') }} />
        <Stack.Screen name="harmonium/shabad" options={{ title: tr('Shabad') }} />
        <Stack.Screen name="harmonium/game" options={{ title: tr('Falling notes') }} />
        <Stack.Screen name="harmonium/game-play" options={{ title: '' }} />
        <Stack.Screen name="harmonium/tutor" options={{ title: tr('Harmonium') }} />
        <Stack.Screen name="harmonium/tutor-play" options={{ title: '' }} />
        <Stack.Screen name="player" options={{ title: tr('Now playing') }} />
        <Stack.Screen name="library/index" options={{ title: tr('Library') }} />
        <Stack.Screen name="library/artists" options={{ title: tr('Artists') }} />
        <Stack.Screen name="library/artist" options={{ title: '' }} />
        <Stack.Screen name="library/album" options={{ title: '' }} />
        <Stack.Screen name="library/saved" options={{ title: tr('Saved for offline') }} />
        <Stack.Screen name="familytree/index" options={{ title: tr('Family tree') }} />
        <Stack.Screen name="familytree/tree" options={{ title: '' }} />
        <Stack.Screen name="familytree/person" options={{ title: '' }} />
        <Stack.Screen name="familytree/edit" options={{ title: '' }} />
        <Stack.Screen name="gutkas/index" options={{ title: tr('Gutkas and Pothi Sahib') }} />
        <Stack.Screen name="granths/index" options={{ title: tr('Granths and Banis') }} />
        <Stack.Screen name="granths/banis" options={{ title: tr('Banis') }} />
        <Stack.Screen name="granths/folder" options={{ title: '' }} />
        <Stack.Screen name="granths/source" options={{ title: '' }} />
        <Stack.Screen name="granths/keertan" options={{ title: tr('Amrit Keertan') }} />
        <Stack.Screen name="granths/read" options={{ title: '' }} />
        <Stack.Screen name="granths/rehat" options={{ title: '' }} />
      </Stack>
      {/* The phone app has fetched a newer copy of itself: one quiet line with a button; nothing on the website. */}
      <AppUpdate />
      {/* One official player on the page (feat_inpage_play): nothing until a row's Play is pressed. */}
      <InPageSheet />
      {/* Over a bani, an Ang or the Hukamnama its words stop growing at 1.3, so Gurbani keeps the height (src/reader/layout.ts). */}
      <CapText max={/^\/(bani|sggs|hukamnama|sangrand|granths\/read|amritvela-routine\/read)(\/|$)/.test(path) ? 1.3 : 99}><MiniPlayer /></CapText>
      {/* Positive affirmations (feat_affirm_everywhere): faint words behind every screen; nothing while off. Never takes a tap. */}
      <Everywhere />
      {/* Background voice (feat_bg_voice): draws nothing; speaks only after the person presses Start. */}
      <BackgroundVoice />
      <OverlayDriver />
      {/* Affirmations in the browser's small window (feat_affirm_small_window): rests while Gurbani is open or playing. */}
      <DeskGuard />
      {/* Share cards on phones (feat_share_card): draws nothing until a picture is asked for. */}
      <RasterHost />
      {/* Favourites folder picker (feat_fav_folders): one sheet for the whole app; nothing until a heart is tapped. */}
      <FavSheetHost />
      {/* "How this works" (feat_howto): the slides of the page that is open; nothing until its button is pressed. */}
      <HowHost />
      </View>
      </View>
    </KeyboardArea>
  );
}
// Drawn inside ContentProvider, so the splash stays until there is something true to show: 1 to 2 seconds at most without an
// answer from the server (src/offline/lazy.ts firstWaitMs).
function HideSplash() {
  useEffect(() => {
    firstPageDrawn(); // the long lists are asked for now (src/content.tsx)
    SplashScreen.hideAsync().catch(() => {});
    // The web page's own splash (public/index.html).
    if (Platform.OS === 'web') document.getElementById('splash')?.remove();
  }, []);
  return null;
}

export default function Root() {
  const [loaded, error] = useFonts(appFonts);
  useEffect(() => { removeOldCache(); syncRemindersOnStart(); }, []);
  // A phone is upright; a tablet turns freely, so held sideways it gets the side menu (src/layout.ts normalOrientation).
  // Only the harmonium's playing screens lock sideways while open (src/harmonium/orientation.ts).
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const { width, height } = Dimensions.get('screen');
    const lock = normalOrientation(width, height) === 'any' ? ScreenOrientation.OrientationLock.DEFAULT : ScreenOrientation.OrientationLock.PORTRAIT_UP;
    ScreenOrientation.lockAsync(lock).catch(() => {});
  }, []);
  // On the web the fonts download: after 2 seconds the app draws with the browser's own face and swaps as they arrive.
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const h = setTimeout(() => setWaited(true), 2000);
    return () => clearTimeout(h);
  }, []);
  const ready = loaded || !!error || waited;
  // The splash stays up until the fonts are ready (if they fail, system fonts are used) and the content is known. Both are
  // asked for at once: a slow line no longer waits for one and then the other (L12).
  return (
    <AppProvider>
      <ContentProvider>
        {ready ? (
          <>
            <DisplayProvider>
              <OnboardingProvider>
                <HideSplash />
                <ReminderEngine />
                <ListenProvider>
                  <SilentProvider>
                    <LinksBridge />
                    <Shell />
                    <PreviewStamp />
                  </SilentProvider>
                </ListenProvider>
              </OnboardingProvider>
            </DisplayProvider>
          </>
        ) : null}
      </ContentProvider>
    </AppProvider>
  );
}
