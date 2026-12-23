import type { Names, Tree } from './structure';
export declare const MORE: 'more';
export declare const ID: {
  dasam: (key: string) => string; vaar: (src: string, k: number) => string; run: (src: string, from: number) => string; maryadas: string;
  sakhi: (id: string) => string; guru: (id: string) => string; game: (id: string) => string;
  letters: string; course: string; progress: string; levels: string;
};
export declare const DASAM_STARTS: { key: string; en: string; pa: string; page: number }[];
export declare const VAARAN: { B: { first: number; last: number }; S: { first: number; last: number } };
export declare const RUNS: { N: [number, string][]; R: [number, string][] };
export declare const OPENING: Names;
export declare const MARYADAS: Names;
export declare const GAMES: [string, string][];
export declare const LEARN_TILES: { letters: string; course: string; progress: string; levels: string };
export declare function rowKey(id: string): string;
export declare function moreTree(inputs: { sakhis?: { id: string; title?: string }[]; gurus?: { id: string; name?: string }[] }): Tree;
export declare function arrange<T>(tree: Tree | null, folder: string, items: T[], idOf: (x: T) => string): T[];
export declare function renamedAs(tree: Tree | null, id: string, lang?: string): string | undefined;
export declare function isHidden(tree: Tree | null, id: string): boolean;
