import { useMemo, useState } from "react";
import { ALLERGY_CHOICES, SPICE_WORDS, type Profile } from "../lib/profile";
import type { Dish } from "../lib/types";
import { dishReading, judge, LEVEL_TEXT } from "../lib/verdict";
import { Board, Bowl, Camera, HeatScale, Photos } from "./Icons";

/* ---------------- home ---------------- */
export function Home({ onSnap, onMenu, onPick, onBrowse, profile, onProfile, count }: {
  onSnap: () => void; onMenu: () => void; onPick: () => void; onBrowse: () => void;
  profile: Profile; onProfile: () => void; count: number;
}) {
  return (
    <>
      <section className="hero">
        <h1>What's on the <em>tray?</em></h1>
        <p>Snap a canteen dish or a menu board. Āyí tells you what it is, and whether it's right for you.</p>
      </section>

      <div className="tray tray--home">
        <button className="cell cell--main" onClick={onSnap} data-cta>
          <span className="han-bg" aria-hidden="true">菜</span>
          <Camera />
          <strong>Snap a dish</strong>
          <small>Point at the food on the counter or your tray</small>
        </button>
        <button className="cell" onClick={onMenu}><Board />Menu board<small>Read every line</small></button>
        <button className="cell" onClick={onPick}><Photos />From photos<small>Pick a saved one</small></button>
        <button className="cell" onClick={onBrowse}><Bowl />Browse<small>{count} dishes</small></button>
      </div>

      {!profile.set ? (
        <button className="pref" style={{ width: "100%", marginTop: 14 }} onClick={onProfile}>
          <span><b>Tell Āyí what you don't eat</b><span>Halal, vegetarian, allergies, how much chilli. Ten seconds, saved on this phone only.</span></span>
          <span className="tick" aria-hidden="true">→</span>
        </button>
      ) : null}

      <section className="how">
        <h2>How Āyí works</h2>
        <ol>
          <li><p style={{ margin: 0 }}><b>The AI reads your photo</b><span>It recognises the dish or reads the Chinese on the board.</span></p></li>
          <li><p style={{ margin: 0 }}><b>Āyí checks its own dish list</b><span>The recipe comes from a list of {count} Chengdu canteen dishes, not from a guess, and is checked against what you told it you don't eat.</span></p></li>
          <li><p style={{ margin: 0 }}><b>A person has the last word</b><span>When pork, alcohol or your allergy might be in it, Āyí gives you a card in Chinese. The real āyí behind the counter taps the answer.</span></p></li>
        </ol>
        <p className="honest"><b>Why not just trust the AI?</b> A photo can't show lard in the wok or peanuts in the sauce. For religion and allergies, only the people who cooked it know for sure.</p>
      </section>
    </>
  );
}

/* ---------------- browse ---------------- */
const CATS: { id: string; label: string }[] = [
  { id: "all", label: "All" }, { id: "fits", label: "Fits me" }, { id: "stir-fry", label: "Stir-fry" },
  { id: "noodles", label: "Noodles" }, { id: "rice", label: "Rice" }, { id: "dumplings", label: "Dumplings" },
  { id: "snack", label: "Snacks" }, { id: "breakfast", label: "Breakfast" }, { id: "vegetable", label: "Veg" },
  { id: "cold-dish", label: "Cold" }, { id: "soup", label: "Soup" }, { id: "hotpot-style", label: "Mala" }, { id: "dessert", label: "Sweet" },
];

const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, "");

export function Browse({ dishes, profile, onOpen, initialCat = "all" }: { dishes: Dish[]; profile: Profile; onOpen: (d: Dish) => void; initialCat?: string }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState(initialCat);
  const cats = CATS.filter((c) => c.id === "all" || c.id === "fits" || dishes.some((d) => d.category === c.id));

  const list = useMemo(() => {
    const f = fold(q);
    return dishes
      .map((d) => ({ d, v: judge(dishReading(d), profile) }))
      .filter(({ d, v }) =>
        (cat === "all" || (cat === "fits" ? v.level === "fits" : d.category === cat)) &&
        (!f || fold(d.en).includes(f) || fold(d.pinyin).includes(f) || d.zh.includes(q.trim()) || d.main.some((m) => fold(m).includes(f))))
      .sort((a, b) => b.d.common - a.d.common || a.d.en.localeCompare(b.d.en));
  }, [dishes, profile, q, cat]);

  return (
    <>
      <h1 className="page-title">Canteen dishes</h1>
      <p className="page-lede">The {dishes.length} dishes you'll meet most in Chengdu canteens. Works without internet.</p>
      <div className="search">
        <label className="vh" htmlFor="q">Search dishes</label>
        <input id="q" type="search" placeholder="Search: noodles, tofu, 鸡, mapo…" value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" />
        <div className="filters" role="group" aria-label="Filter">
          {cats.map((c) => (
            <button key={c.id} className="filter" aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>{c.label}</button>
          ))}
        </div>
      </div>
      <p className="count">{list.length} {list.length === 1 ? "dish" : "dishes"}</p>
      <div className="rows">
        {list.map(({ d, v }) => (
          <button key={d.id} className={`row lv-${v.level}`} onClick={() => onOpen(d)}>
            <span>
              <span className="zh" lang="zh-CN">{d.zh}</span>
              <span className="sub" style={{ display: "block" }}><b>{d.en}</b> · {d.pinyin}</span>
            </span>
            <span className="pill"><span className="dot" />{LEVEL_TEXT[v.level].short}</span>
          </button>
        ))}
        {!list.length ? <p className="empty">No dish matches. Try the English name, pinyin without tones, or a Chinese character.</p> : null}
      </div>
    </>
  );
}

/* ---------------- profile ---------------- */
export function ProfileView({ profile, onSave }: { profile: Profile; onSave: (p: Profile) => void }) {
  const [p, setP] = useState<Profile>(profile);
  const flip = (k: "halal" | "noAlcohol" | "vegetarian" | "noBeef") => setP({ ...p, [k]: !p[k] });
  const allergy = (id: Profile["allergies"][number]) =>
    setP({ ...p, allergies: p.allergies.includes(id) ? p.allergies.filter((a) => a !== id) : [...p.allergies, id] });

  const pref = (k: "halal" | "noAlcohol" | "vegetarian" | "noBeef", title: string, sub: string) => (
    <button key={k} className="pref" aria-pressed={p[k]} onClick={() => flip(k)}>
      <span><b>{title}</b><span>{sub}</span></span>
      <span className="tick" aria-hidden="true">{p[k] ? "✓" : ""}</span>
    </button>
  );

  return (
    <>
      <h1 className="page-title">What don't you eat?</h1>
      <p className="page-lede">Āyí checks every dish against this. It stays on your phone; nothing is sent anywhere.</p>
      <div className="prefs">
        {pref("halal", "Halal", "No pork, no lard, no alcohol. Points you to the 清真 window.")}
        {pref("noAlcohol", "No alcohol", "Including cooking wine (料酒)")}
        {pref("vegetarian", "Vegetarian", "No meat, fish or meat broth")}
        {pref("noBeef", "No beef", "For anyone who skips it")}
      </div>

      <h2 className="group-label">Allergies</h2>
      <div className="toggles" style={{ margin: 0 }}>
        {ALLERGY_CHOICES.map((a) => (
          <button key={a.id} className="toggle" aria-pressed={p.allergies.includes(a.id)} onClick={() => allergy(a.id)}>
            <span style={{ fontWeight: 700, fontSize: 17 }}>{a.label}</span>
          </button>
        ))}
      </div>

      <h2 className="group-label">How much chilli?</h2>
      <div className="spice-pick" role="group" aria-label="Spice tolerance">
        {SPICE_WORDS.map((w, i) => (
          <button key={w} aria-pressed={p.spice === i} onClick={() => setP({ ...p, spice: i as Profile["spice"] })}>
            <HeatScale level={i} />
            {w}
          </button>
        ))}
      </div>

      <div className="save-bar">
        <button className="btn btn--ink" style={{ width: "100%" }} onClick={() => onSave({ ...p, set: true })} data-cta>Save</button>
      </div>
    </>
  );
}
