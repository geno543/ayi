import { useEffect, useState } from "react";
import type { Ingredient } from "./types";

export interface Profile {
  halal: boolean;
  noAlcohol: boolean;
  vegetarian: boolean;
  noBeef: boolean;
  allergies: Ingredient[];
  spice: 0 | 1 | 2 | 3;
  set: boolean;
}

export const EMPTY_PROFILE: Profile = {
  halal: false, noAlcohol: false, vegetarian: false, noBeef: false, allergies: [], spice: 2, set: false,
};

export const ALLERGY_CHOICES: { id: Ingredient; label: string }[] = [
  { id: "peanut", label: "Peanuts" },
  { id: "treenut", label: "Tree nuts" },
  { id: "shellfish", label: "Shellfish" },
  { id: "fish", label: "Fish" },
  { id: "egg", label: "Egg" },
  { id: "dairy", label: "Milk" },
  { id: "sesame", label: "Sesame" },
  { id: "soy", label: "Soy" },
  { id: "gluten", label: "Wheat" },
];

export const SPICE_WORDS = ["No chilli at all", "A little is fine", "Normal Sichuan heat", "Bring it on"] as const;

const KEY = "ayi.profile.v1";

function load(): Profile {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...EMPTY_PROFILE, ...JSON.parse(raw) } : EMPTY_PROFILE;
  } catch {
    return EMPTY_PROFILE;
  }
}

export function useProfile() {
  const [profile, setProfile] = useState<Profile>(load);
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(profile)); } catch { /* private mode */ }
  }, [profile]);
  return [profile, setProfile] as const;
}

export function profileSummary(p: Profile): string[] {
  const out: string[] = [];
  if (p.halal) out.push("Halal");
  else if (p.noAlcohol) out.push("No alcohol");
  if (p.vegetarian) out.push("Vegetarian");
  if (p.noBeef) out.push("No beef");
  for (const a of p.allergies) out.push(`${ALLERGY_CHOICES.find((c) => c.id === a)?.label ?? a} allergy`);
  out.push(SPICE_WORDS[p.spice]);
  return out;
}
