export type DbFlag = "yes" | "often" | "no";
export type AiFlag = "yes" | "likely" | "no" | "unknown";

export const ALLERGENS = [
  "pork", "beef", "lamb", "chicken", "fish", "shellfish", "egg", "dairy",
  "peanut", "treenut", "sesame", "soy", "gluten", "alcohol",
] as const;
export type Ingredient = (typeof ALLERGENS)[number];

export interface Dish {
  id: string;
  zh: string;
  pinyin: string;
  en: string;
  category: string;
  desc: string;
  main: string[];
  spice: 0 | 1 | 2 | 3;
  numbing: boolean;
  contains: Record<Ingredient, DbFlag>;
  note?: string;
  sichuan: boolean;
  common: 1 | 2 | 3;
}

export interface AiItem {
  matchedId?: string | null;
  zh: string;
  pinyin: string;
  en: string;
  price?: string | null;
  seen: string[];
  usual: string[];
  flags: Partial<Record<Ingredient, AiFlag>>;
  spice: number;
  confidence: number;
  note?: string | null;
}

export interface AiResponse {
  kind: "dish" | "menu" | "other";
  items: AiItem[];
}

/** What the app shows for one item: the database entry when we trust the match, the model's reading otherwise. */
export interface Reading {
  key: string;
  zh: string;
  pinyin: string;
  en: string;
  desc?: string;
  main: string[];
  seen: string[];
  spice: number;
  numbing: boolean;
  contains: Partial<Record<Ingredient, "yes" | "maybe" | "no" | "unknown">>;
  note?: string;
  price?: string | null;
  source: "database" | "photo";
  confidence: number;
  dish?: Dish;
}

export type Level = "fits" | "ask" | "no";
