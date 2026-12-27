// Three scripts (feat_three_scripts, on by default since 25 Dec 2026): Gurmukhi, Roman and Devanagari lines of the same Gurbani, with the
// meanings BaniDB provides. Pure helpers, no imports. The text is never changed: Roman is BaniDB's transliteration.en,
// Devanagari is BaniDB's transliteration.hi (kept only where it really is Devanagari, see toVerse in src/api/banidb.ts).
export type ScriptVerse = { gurmukhi: string; english?: string; translit?: string; hindi?: string; hindiTranslit?: string; shahmukhi?: string };
export type ScriptKey = 'gurmukhi' | 'roman' | 'devanagari';
export type Have = { roman: boolean; devanagari: boolean; english: boolean; hindi: boolean };

export const SCRIPT_LABELS: Record<ScriptKey, string> = { gurmukhi: 'Gurmukhi', roman: 'Roman', devanagari: 'Devanagari' };

// Which scripts and meanings BaniDB returned for this text; a switch is offered only for those.
export function haveScripts(verses: ScriptVerse[] | null | undefined): Have {
  const vs = verses ?? [];
  return {
    roman: vs.some((v) => !!v.translit),
    devanagari: vs.some((v) => !!v.hindiTranslit),
    english: vs.some((v) => !!v.english),
    hindi: vs.some((v) => !!v.hindi),
  };
}

// Gurmukhi may be hidden only while another script is on and returned by BaniDB, so a verse is never left blank.
export function canHideGurmukhi(have: Have, roman: boolean, devanagari: boolean): boolean {
  return (roman && have.roman) || (devanagari && have.devanagari);
}

// What to draw for one verse. Gurmukhi is hidden only when allowed; the others need the switch on and text present.
export function linesFor(v: ScriptVerse, o: { gurmukhi: boolean; roman: boolean; devanagari: boolean; shahmukhi?: boolean }): { gurmukhi: boolean; roman: string; devanagari: string } {
  const roman = o.roman ? v.translit ?? '' : '';
  const devanagari = o.devanagari ? v.hindiTranslit ?? '' : '';
  return { gurmukhi: o.gurmukhi || (!roman && !devanagari && !(o.shahmukhi && v.shahmukhi)), roman, devanagari };
}
