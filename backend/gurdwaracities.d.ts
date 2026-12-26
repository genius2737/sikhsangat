export type City = { name: string; country: string; lat: number; lon: number; label: string; also: string[] };
export declare const CITIES: City[];
export declare function cityOf(text: string): City | null;
export declare function suggest(text: string, max?: number): City[];
export declare function didYouMean(text: string, max?: number): City[];
export declare function fold(text: string): string;
