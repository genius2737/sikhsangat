import React from 'react';
import { Platform, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Cols, type, typo, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { Icon } from '@/art/Icon';
import { AppLanguage } from '@/page/AppLanguage';
import { EntryRow } from '@/page/parts';
import { useGurus } from '@/gurus/hooks';
import { LinksFolder } from '@/officiallinks/LinksFolder';
import { TEXT } from '@/officiallinks/logic';
import { useContent } from '@/content';
import { anySaved, useSavedPages } from '@/savedpages/store';
import { FLAG } from '@/review/logic';
import type { IconName } from '@/ui';

// Our own pages (owner request v4, part 2), each behind its own switch and waiting for review (backend/review.js):
// they show here only once the server sends their switch as on (or review, in the preview build).
const OWN_PAGES: { flag: string; list: string; href: string; icon: IconName; label: string; detail: string }[] = [
  { flag: FLAG.about, list: 'about_sikhism', href: '/about-sikhism', icon: 'information-circle-outline', label: 'About Sikhism', detail: 'A short introduction in English, ਪੰਜਾਬੀ and हिंदी' },
  { flag: FLAG.topics, list: 'topics', href: '/topics', icon: 'library-outline', label: 'Know Sikhi', detail: 'People, places and ideas, each with a picture' },
  { flag: FLAG.questions, list: 'questions', href: '/questions', icon: 'help-circle-outline', label: 'Common questions', detail: 'Short answers about Sikhi' },
  { flag: FLAG.journeys, list: 'journeys', href: '/journeys', icon: 'map-outline', label: 'Journeys of Guru Nanak Dev Ji', detail: 'Every stop, with its map' },
  { flag: FLAG.pictures, list: 'pictures', href: '/pictures', icon: 'image-outline', label: 'Pictures', detail: 'Old paintings of the Gurus and photos of Gurdwaras' },
  { flag: FLAG.personalities, list: 'personalities', href: '/personalities', icon: 'person-outline', label: 'Sikh personalities and martyrs', detail: 'Who they were, in a few lines each' },
  { flag: FLAG.historic, list: 'historic_gurdwaras', href: '/historic-gurdwaras', icon: 'business-outline', label: 'Historical Gurdwaras', detail: 'In India and Pakistan, with their history' },
  { flag: FLAG.terms, list: 'sikh_terms', href: '/terms', icon: 'book-outline', label: 'Sikh terms and meanings', detail: 'Words you hear at the gurdwara, explained' },
];

// Sikh History (feat_history, on by default): the one Sikh History folder, opened from Home and More. First the ten Gurus' timeline
// already in the app, with its own text (More has one tile for the two: JOINED in src/more/sections.ts), and our own pages.
// Then seven sections, each with its count: The 10 Guru Sahib (the official pages), the Gurus' family and early Sikhs, early Gursikhs, the chronology by date, the Bhakti movement and
// the Bhagats, Sikh life (in the official History menu's own parts) and warriors and martyrs. Every topic is a link to
// its official page with credit (Read the page here); no text is copied. See docs/SIKH-HISTORY.md.
export default function History() {
  const th = useTheme();
  const ct = useChrome();
  const gurus = useGurus();
  const { on, content, lists } = useContent();
  const saved = useSavedPages(); // the intro on the website says so once Sikh History pages are saved
  // A page with nothing published in it yet is not offered: its row would lead to an empty page.
  const filled = (list: string) => lists !== 'in' || !!(content as unknown as Record<string, unknown[] | undefined>)[list]?.length;
  const own = OWN_PAGES.filter((p) => on(p.flag) && filled(p.list));
  const row = (key: string, icon: IconName, label: string, detail: string, spoken: string, open: () => void) => (
    <EntryRow key={key} label={`${label}. ${spoken}`} onPress={open}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Icon name={icon} size={22} color={th.icon} />
        <View style={{ flex: 1 }}>
          <Text style={[typo('label', label, 16), { color: th.ink }]}>{label}</Text>
          <Text style={[typo('small', detail), { color: th.sub }]}>{detail}</Text>
        </View>
      </View>
    </EntryRow>
  );
  const gurusCard = on('gurus') && gurus.length ? row('gurus', 'people-outline', ct('The Ten Gurus'), ct('Their lives, teachings and banis'), ct('Their lives, teachings and banis'), () => router.push('/gurus')) : null;
  // Sakhis (owner, 29 Dec 2026): the same pages as before, opened from here.
  const sakhisCard = on('sakhis') ? row('sakhis', 'chatbubbles', ct('Sakhis'), ct('Stories to learn from'), ct('Stories to learn from'), () => router.push('/sakhis')) : null;
  const ownCards = gurusCard || sakhisCard || own.length ? <View style={{ marginBottom: 16 }}><Cols gap={24}>{[...(gurusCard ? [gurusCard] : []), ...(sakhisCard ? [sakhisCard] : []), ...own.map((p) => row(p.href, p.icon, ct(p.label), ct(p.detail), ct(p.detail), () => router.push(p.href as never)))]}</Cols></View> : null;
  return <LinksFolder list="history_links" title={TEXT.historyTitle} intro={Platform.OS !== 'web' ? TEXT.historyIntro : saved.ready && anySaved('sikh-history.com') ? TEXT.historyIntroSaved : TEXT.historyIntroWeb} off={TEXT.historyOff} top={<><AppLanguage />{ownCards}</>} />;
}
