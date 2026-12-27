// One entry of the tree, as a tile or a row (feat_granths_regroup). A bani opens its reader, a folder its own screen,
// and anything else the screen it always had, so favourites, resume and saved items keep their keys and links.
import React from 'react';
import { router, type Href } from 'expo-router';
import { ArchTile, ListItem } from '@/ui';
import { childrenOf, nameOf, type Tree, type TreeNode } from '../../backend/structure.js';
import { BaniRow, openBani } from '@/gutkas/components';
import type { Strings } from '@/gutkas/strings';
import { joinClosingMarks } from '@/reader/closing';
import { baniTitle, plainRoman } from '@/paath/logic';
import { ownBani } from '@/words/own';
import { chromeText } from '@/words/words';

export const openFolder = (id: string) => router.push({ pathname: '/granths/folder', params: { id } } as unknown as Href);

type IconName = React.ComponentProps<typeof ListItem>['icon'];
const ICONS: Record<string, IconName> = {
  'x:sggs': 'library', 'x:dasam': 'book', 'bani:13': 'flame', 'x:sidhgosht': 'book', 'x:vaar-b': 'reader', 'x:vaar-s': 'reader', 'x:nandlal': 'document-text', 'x:rehit': 'shield-checkmark',
  'x:kirtanpothi': 'book', 'x:mygutka': 'albums', 'x:favorites': 'heart', 'x:paath': 'paath-audio', 'x:kirtanlib': 'tanpura', 'f:keertan': 'musical-notes',
};
const iconOf = (n: TreeNode): IconName => ICONS[n.id] ?? (n.kind === 'folder' ? 'albums' : 'musical-notes');

function press(n: TreeNode) {
  if (n.kind === 'folder') openFolder(n.id);
  else if (n.kind === 'bani') openBani(n.baniId!);
  else if (n.kind === 'keertan') router.push({ pathname: '/granths/keertan', params: { h: String(n.heading) } });
  else router.push(n.link as Href);
}

// "9 banis" under a folder of banis; a folder of other things needs no number.
function count(tree: Tree, n: TreeNode, lang: string) {
  const kids = n.kind === 'folder' ? childrenOf(tree, n.id) : [];
  return kids.length && kids.every((k) => k.kind === 'bani') ? chromeText(lang as 'en' | 'pa' | 'hi', kids.length === 1 ? '{n} bani' : '{n} banis', { n: kids.length }) : undefined;
}

export function TreeTile({ tree, node, lang, detail }: { tree: Tree; node: TreeNode; lang: string; detail?: string }) {
  // A bani goes by the same English name here as in every list, unless the owner renamed it.
  const label = (node.kind === 'bani' && !node.renamed && ownBani(lang, node.baniId!)) || (node.kind === 'bani' && lang === 'en' && !node.renamed && !node.names.en ? baniTitle(node.baniId!, node.translit ?? '') : nameOf(node, lang));
  return <ArchTile icon={iconOf(node)} label={label} detail={detail ?? (node.kind === 'bani' && lang !== 'pa' ? node.gurmukhi : count(tree, node, lang))} onPress={() => press(node)} />;
}

export function TreeRow({ tree, node, lang, L, last }: { tree: Tree; node: TreeNode; lang: string; L: Strings; last?: boolean }) {
  if (node.kind === 'bani') return <BaniRow id={node.baniId!} gurmukhi={node.gurmukhi ?? ''} translit={node.translit ?? ''} title={node.renamed ? nameOf(node, lang) : undefined} L={L} last={last} />;
  if (node.kind === 'keertan') return <ListItem icon="musical-notes" label={node.renamed ? nameOf(node, lang) : joinClosingMarks(node.gurmukhi ?? '')} detail={node.renamed ? node.gurmukhi : plainRoman(node.translit)} onPress={() => press(node)} />;
  return <ListItem icon={iconOf(node)} label={nameOf(node, lang)} detail={count(tree, node, lang)} onPress={() => press(node)} />;
}
