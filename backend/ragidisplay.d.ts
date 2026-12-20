export declare const NAMES: Record<string, string>;
export declare function tidy(raw: unknown): string;
export declare function shownName(raw: unknown, owned?: Set<string>): string;
export declare function ownerChosen(data: unknown, credits?: unknown): Set<string>;
