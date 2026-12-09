import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dishesJson from "./data/dishes.json";
import { analyzePhoto, AnalyzeError, ERROR_TEXT, prepareImage } from "./lib/api";
import { profileSummary, useProfile } from "./lib/profile";
import type { Dish, Reading } from "./lib/types";
import { dishReading, judge, LEVEL_TEXT, toReading, type Answers } from "./lib/verdict";
import { DishTray } from "./components/DishTray";
import { Arrow, GitHub } from "./components/Icons";
import { AskAyi, OrderSheet } from "./components/Sheets";
import { Browse, Home, ProfileView } from "./components/Views";
import { QrPanel } from "./components/QrPanel";

const dishes = dishesJson as Dish[];
const byId = new Map(dishes.map((d) => [d.id, d]));

type Tab = "home" | "browse" | "me";
type Scan =
  | { state: "busy"; preview: string }
  | { state: "error"; preview: string; error: string }
  | { state: "done"; preview: string; kind: "dish" | "menu" | "other"; readings: Reading[] };

const STEPS = [
  ["Reading the photo", "Looking at the food and any Chinese text"],
  ["Checking Āyí's dish list", `Matching against ${dishes.length} Chengdu canteen dishes`],
  ["Looking for hidden things", "Pork mince, lard, peanuts, cooking wine"],
  ["Almost there", "Free AI can take a few seconds"],
];

export default function App() {
  const [profile, setProfile] = useProfile();
  const [tab, setTab] = useState<Tab>("home");
  const [scan, setScan] = useState<Scan | null>(null);
  const [open, setOpen] = useState<Reading | null>(null);         // one dish on screen (from a menu or browse)
  const [sheet, setSheet] = useState<{ type: "ask" | "order"; reading: Reading; questions: string[] } | null>(null);
  const [answers, setAnswers] = useState<Record<string, Answers>>({});
  const [step, setStep] = useState(0);
  const [browseFilter, setBrowseFilter] = useState("all");
  const camRef = useRef<HTMLInputElement>(null);
  const pickRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // The phone's back button closes the top layer instead of leaving the app.
  const layers = useRef<(() => void)[]>([]);
  const push = useCallback((close: () => void) => { layers.current.push(close); history.pushState({ ayi: layers.current.length }, ""); }, []);
  const pop = useCallback(() => { if (layers.current.length) history.back(); }, []);
  useEffect(() => {
    const onPop = () => { const close = layers.current.pop(); close?.(); };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    if (scan?.state !== "busy") return;
    setStep(0);
    const t = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 1700);
    return () => clearInterval(t);
  }, [scan?.state]);

  const goTab = (t: Tab) => {
    const n = layers.current.length;
    if (n) {
      const all = layers.current.splice(0);
      all.reverse().forEach((close) => close());
      history.go(-n);
    }
    setTab(t);
    if (t !== "browse") setBrowseFilter("all");
    window.scrollTo({ top: 0 });
  };

  const onFile = async (file?: File | null) => {
    if (!file) return;
    abortRef.current?.abort();
    const ctl = new AbortController();
    abortRef.current = ctl;
    let preview = "";
    try {
      const img = await prepareImage(file);
      preview = img.preview;
      setOpen(null);
      setScan({ state: "busy", preview });
      if (!layers.current.length) push(() => { abortRef.current?.abort(); setScan(null); setOpen(null); });
      window.scrollTo({ top: 0 });
      const res = await analyzePhoto(img.data, ctl.signal);
      const readings = res.items.map((it, i) => toReading(it, byId, i, res.kind));
      setScan({ state: "done", preview, kind: res.kind, readings });
    } catch (e) {
      if ((e as Error)?.name === "AbortError") return;
      const code = e instanceof AnalyzeError ? e.code : "failed";
      setScan({ state: "error", preview, error: ERROR_TEXT[code] ?? ERROR_TEXT.failed });
    }
  };

  const openDish = (r: Reading) => { setOpen(r); push(() => setOpen(null)); window.scrollTo({ top: 0 }); };
  const openSheet = (type: "ask" | "order", reading: Reading) => {
    const q = judge(reading, profile, answers[reading.key]).questions;
    setSheet({ type, reading, questions: q.length ? q : ["what"] });
    push(() => setSheet(null));
  };
  const answer = (key: string) => (id: string, value: Answers[string]) =>
    setAnswers((a) => ({ ...a, [key]: { ...a[key], [id]: value } }));

  const summary = useMemo(() => profileSummary(profile), [profile]);

  const tray = (r: Reading) => (
    <DishTray
      reading={r}
      profile={profile}
      answers={answers[r.key] ?? {}}
      onAsk={() => openSheet("ask", r)}
      onOrder={() => openSheet("order", r)}
      onAlternatives={() => { setBrowseFilter("fits"); goTab("browse"); }}
    />
  );

  let body: React.ReactNode;
  if (open) {
    body = (
      <>
        <button className="back" onClick={pop}><Arrow /> Back</button>
        {tray(open)}
      </>
    );
  } else if (scan) {
    body = (
      <>
        <button className="back" onClick={pop}><Arrow /> New photo</button>
        <div className={`shot${scan.state === "busy" ? " shot--busy" : ""}`}>
          {scan.preview ? <img src={scan.preview} alt="Your photo" /> : null}
        </div>
        {scan.state === "busy" ? (
          <p className="status" aria-live="polite">{STEPS[step][0]}…<small>{STEPS[step][1]}</small></p>
        ) : scan.state === "error" ? (
          <>
            <p className="error" role="alert">{scan.error}</p>
            <div className="actions" style={{ marginTop: 14 }}>
              <button className="btn btn--red" onClick={() => camRef.current?.click()}>Try again</button>
              <button className="btn btn--line" onClick={() => goTab("browse")}>Browse dishes</button>
            </div>
          </>
        ) : scan.readings.length === 0 ? (
          <>
            <p className="status">Āyí can't see food in this one.<small>Get closer to the dish, or photograph the menu board straight on.</small></p>
            <button className="btn btn--red" style={{ width: "100%" }} onClick={() => camRef.current?.click()} data-cta>Take another photo</button>
          </>
        ) : scan.kind === "menu" || scan.readings.length > 1 ? (
          <>
            <p className="status">{scan.kind === "menu" ? `${scan.readings.length} dishes on this board` : `${scan.readings.length} dishes on this tray`}<small>Tap one to see what's in it.</small></p>
            <div className="rows">
              {scan.readings.map((r) => {
                const v = judge(r, profile, answers[r.key]);
                return (
                  <button key={r.key} className={`row lv-${v.level}`} onClick={() => openDish(r)}>
                    <span>
                      <span className="zh" lang="zh-CN">{r.zh}</span>
                      <span className="sub" style={{ display: "block" }}><b>{r.en}</b>{r.price ? ` · ¥${r.price.replace(/[^\d.]/g, "")}` : ""}</span>
                    </span>
                    <span className="pill"><span className="dot" />{LEVEL_TEXT[v.level].short}</span>
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          tray(scan.readings[0])
        )}
      </>
    );
  } else if (tab === "browse") {
    body = <Browse key={browseFilter} initialCat={browseFilter} dishes={dishes} profile={profile} onOpen={(d) => openDish(dishReading(d))} />;
  } else if (tab === "me") {
    body = <ProfileView profile={profile} onSave={(p) => { setProfile(p); goTab("home"); }} />;
  } else {
    body = (
      <Home
        count={dishes.length}
        profile={profile}
        onSnap={() => camRef.current?.click()}
        onMenu={() => camRef.current?.click()}
        onPick={() => pickRef.current?.click()}
        onBrowse={() => goTab("browse")}
        onProfile={() => goTab("me")}
      />
    );
  }

  return (
    <div className="layout">
      <QrPanel />
      <div className="app">
        <header className="topbar">
          <button className="mark" onClick={() => goTab("home")} aria-label="Āyí, home">
            <span className="mark__word">Āyí</span>
            <span className="mark__plate" lang="zh-CN">阿姨</span>
          </button>
          <div className="topbar__end">
            <button className="chip-me" onClick={() => goTab("me")} aria-label="Your food profile">
              {profile.set ? (summary.length > 2 ? `${summary[0]} +${summary.length - 2}` : summary[0]) : "Set my diet"}
            </button>
            <a className="gh" href="https://github.com/geno543/ayi" target="_blank" rel="noopener noreferrer" aria-label="Āyí on GitHub: give it a star" title="Give Āyí a star on GitHub">
              <GitHub />
            </a>
          </div>
        </header>

        <main>{body}</main>

        <input ref={camRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
        <input ref={pickRef} type="file" accept="image/*" hidden onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
      <div aria-hidden="true" />

      <nav className="tabs" aria-label="Sections">
        <div className="tabs__in">
          {([["home", "Scan", "拍照"], ["browse", "Dishes", "菜单"], ["me", "My diet", "忌口"]] as const).map(([id, en, zh]) => (
            <button key={id} className="tab" aria-current={tab === id && !scan && !open ? "page" : undefined} onClick={() => goTab(id)}>
              {en}<small lang="zh-CN">{zh}</small>
            </button>
          ))}
        </div>
      </nav>

      {sheet?.type === "ask" ? (
        <AskAyi
          dishZh={sheet.reading.zh}
          questions={sheet.questions}
          onAnswer={answer(sheet.reading.key)}
          onClose={pop}
        />
      ) : null}
      {sheet?.type === "order" ? <OrderSheet dishZh={sheet.reading.zh} dishEn={sheet.reading.en} onClose={pop} /> : null}
    </div>
  );
}
