import type { Profile } from "./profile";
import { SPICE_WORDS } from "./profile";
import type { AiItem, Dish, Ingredient, Level, Reading } from "./types";

export type Answers = Record<string, "yes" | "no" | "unsure">;

export interface Reason {
  text: string;
  level: Level;
  question?: string;     // the Ask-Ayi question that settles it
  confirmed?: boolean;   // settled by a person
}

export interface Verdict {
  level: Level;
  reasons: Reason[];
  questions: string[];   // still open, in order of importance
  halalNote: boolean;
}

const MEAT: Ingredient[] = ["pork", "beef", "lamb", "chicken", "fish", "shellfish"];
const NAME: Record<Ingredient, string> = {
  pork: "pork", beef: "beef", lamb: "lamb", chicken: "chicken", fish: "fish", shellfish: "shellfish",
  egg: "egg", dairy: "milk", peanut: "peanuts", treenut: "nuts", sesame: "sesame", soy: "soy",
  gluten: "wheat", alcohol: "alcohol",
};

const rank: Record<Level, number> = { fits: 0, ask: 1, no: 2 };

/** Build what the app shows for one item from the model's reading and, when the match is trusted, the database. */
export function toReading(item: AiItem, byId: Map<string, Dish>, index: number, kind: "dish" | "menu" | "other" = "dish"): Reading {
  const dish = item.matchedId ? byId.get(item.matchedId) : undefined;
  const trusted = dish && item.confidence >= 0.45;
  const contains: Reading["contains"] = {};
  const keys = Object.keys(item.flags ?? {}) as Ingredient[];
  if (trusted) {
    for (const [k, v] of Object.entries(dish.contains) as [Ingredient, string][]) {
      contains[k] = v === "yes" ? "yes" : v === "often" ? "maybe" : "no";
    }
    // What the camera actually sees can add to the recipe (an egg on top), never remove from it.
    // A menu shows only a name, so there the model's flags are guesses and the list wins.
    if (kind === "dish") for (const k of keys) {
      const f = item.flags[k];
      if (f === "yes" && contains[k] !== "yes") contains[k] = "yes";
      else if (f === "likely" && contains[k] === "no") contains[k] = "maybe";
    }
  } else {
    for (const k of keys) {
      const f = item.flags[k];
      contains[k] = f === "yes" ? "yes" : f === "likely" ? "maybe" : f === "no" ? "no" : "unknown";
    }
  }
  return {
    key: `${index}-${dish?.id ?? item.zh}`,
    zh: trusted ? dish.zh : item.zh,
    pinyin: trusted ? dish.pinyin : item.pinyin,
    en: trusted ? dish.en : item.en,
    desc: trusted ? dish.desc : undefined,
    main: trusted ? dish.main : item.usual ?? [],
    seen: item.seen ?? [],
    spice: trusted ? Math.max(dish.spice, Math.min(3, item.spice ?? 0)) : Math.max(0, Math.min(3, item.spice ?? 0)),
    numbing: trusted ? dish.numbing : false,
    contains,
    note: (trusted ? dish.note : undefined) ?? item.note ?? undefined,
    price: item.price,
    source: trusted ? "database" : "photo",
    confidence: item.confidence ?? 0,
    dish: trusted ? dish : undefined,
  };
}

export function dishReading(dish: Dish): Reading {
  const contains: Reading["contains"] = {};
  for (const [k, v] of Object.entries(dish.contains) as [Ingredient, string][]) {
    contains[k] = v === "yes" ? "yes" : v === "often" ? "maybe" : "no";
  }
  return {
    key: dish.id, zh: dish.zh, pinyin: dish.pinyin, en: dish.en, desc: dish.desc, main: dish.main, seen: [],
    spice: dish.spice, numbing: dish.numbing, contains, note: dish.note, source: "database", confidence: 1, dish,
  };
}

export function judge(r: Reading, p: Profile, answers: Answers = {}): Verdict {
  const reasons: Reason[] = [];

  const check = (ing: Ingredient, question: string, why: string) => {
    const v = r.contains[ing];
    const a = answers[question];
    if (a === "no") { reasons.push({ text: `Āyí said: no ${NAME[ing]}`, level: "fits", confirmed: true }); return; }
    if (a === "yes") { reasons.push({ text: `Āyí said it has ${NAME[ing]}`, level: "no", confirmed: true }); return; }
    if (v === "yes") reasons.push({ text: `Contains ${NAME[ing]}${why}`, level: "no" });
    else if (v === "maybe") reasons.push({ text: `${cap(NAME[ing])} is often in it${why}`, level: "ask", question });
    else if (v === "unknown" || (v === undefined && r.source === "photo"))
      reasons.push({ text: `Can't tell from the photo if there's ${NAME[ing]}`, level: "ask", question });
  };

  if (p.halal) check("pork", "pork", "");
  if (p.halal || p.noAlcohol) check("alcohol", "alcohol", "");
  if (p.vegetarian) {
    const a = answers.meat;
    if (a === "no") reasons.push({ text: "Āyí said: no meat", level: "fits", confirmed: true });
    else if (a === "yes") reasons.push({ text: "Āyí said it has meat", level: "no", confirmed: true });
    else {
      const yes = MEAT.filter((m) => r.contains[m] === "yes");
      const maybe = MEAT.filter((m) => r.contains[m] === "maybe" || r.contains[m] === "unknown");
      if (yes.length) reasons.push({ text: `Contains ${yes.map((m) => NAME[m]).join(" and ")}`, level: "no" });
      else if (maybe.length) reasons.push({ text: `May have ${maybe.map((m) => NAME[m]).join(" or ")}`, level: "ask", question: "meat" });
    }
  }
  if (p.noBeef && !(p.vegetarian && reasons.some((x) => x.level === "no"))) check("beef", "beef", "");
  for (const a of p.allergies) check(a, a, " (your allergy)");

  if (r.spice > p.spice) {
    const a = answers[p.spice === 0 ? "noChilli" : "mild"];
    if (a === "yes") reasons.push({ text: "Āyí can make it milder", level: "fits", confirmed: true });
    else if (a === "no") reasons.push({ text: "Āyí can't make it milder", level: r.spice - p.spice >= 2 ? "no" : "ask", confirmed: true });
    else reasons.push({
      text: `Hotter than you like (${SPICE_WORDS[p.spice].toLowerCase()})`,
      level: "ask",
      question: p.spice === 0 ? "noChilli" : "mild",
    });
  }

  if (r.source === "photo" && r.confidence < 0.55 && !answers.what) {
    reasons.push({ text: "Not sure which dish this is", level: "ask", question: "what" });
  }

  // A person's answer wins over the recipe: drop recipe reasons a confirmation already settled.
  const level = reasons.reduce<Level>((acc, x) => (rank[x.level] > rank[acc] ? x.level : acc), "fits");
  const questions = [...new Set(reasons.filter((x) => x.level !== "fits" && x.question && !x.confirmed).map((x) => x.question!))];
  if (p.halal && !answers.lard && r.contains.pork !== "yes") questions.push("lard");
  if (p.halal) questions.push("halalWindow");

  reasons.sort((a, b) => rank[b.level] - rank[a.level]);
  return { level, reasons, questions, halalNote: p.halal };
}

export const LEVEL_TEXT: Record<Level, { title: string; short: string }> = {
  fits: { title: "Fits you", short: "Fits" },
  ask: { title: "Ask first", short: "Ask" },
  no: { title: "Not for you", short: "Skip" },
};

function cap(s: string) { return s[0].toUpperCase() + s.slice(1); }
