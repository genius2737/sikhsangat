export type Names = { en: string; pa: string; hi: string };
export type Link = { pathname: string; params?: Record<string, string> };
export type TreeNode = {
  id: string; kind: 'folder' | 'bani' | 'keertan' | 'link'; names: Names; renamed?: Partial<Names>; hidden?: boolean; added?: boolean;
  children?: string[]; link?: Link; baniId?: number; heading?: number; gurmukhi?: string; translit?: string; hindi?: string;
};
export type Tree = { roots: string[]; nodes: Record<string, TreeNode> };
export declare const NITNEM_IDS: number[];
export declare const DASAM_IDS: number[];
export declare const DASAM_REVIEW_IDS: number[];
export declare const PRAYER_IDS: number[];
export declare function folderGroups(ids: number[], dasamIds?: number[]): { id: string; ids: number[]; review: Set<number> }[];
export declare function defaultTree(
  banis: { id: number; gurmukhi: string; translit: string; hindi?: string }[],
  headings: { id: number; gurmukhi: string; translit: string }[],
): Tree;
export declare function clean(raw: unknown): unknown;
export declare function resolve(base: Tree, overrides: unknown): Tree;
export declare function childrenOf(tree: Tree, id: string): TreeNode[];
export declare function nameOf(node: TreeNode, lang?: string): string;
