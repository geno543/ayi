import { useEffect, useState } from "react";
import { ANSWERS, GREETING, ORDER_OPTIONS, orderSentence, QUESTIONS, speak, THANKS } from "../lib/phrases";
import type { Answers } from "../lib/verdict";
import { Close, Speaker } from "./Icons";

function useEscape(onClose: () => void) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [onClose]);
}

/** The card a student turns around and shows to the canteen auntie. She answers by tapping. */
export function AskAyi({ dishZh, questions, onAnswer, onClose }: {
  dishZh: string;
  questions: string[];
  onAnswer: (id: string, value: Answers[string]) => void;
  onClose: () => void;
}) {
  useEscape(onClose);
  const [i, setI] = useState(0);
  const [done, setDone] = useState(false);
  const q = QUESTIONS[questions[i]];
  const answers = q ? ANSWERS[q.answers] : [];

  const next = () => (i + 1 < questions.length ? setI(i + 1) : setDone(true));

  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-label="Ask Āyí">
      <div className="sheet__in">
        <div className="sheet__top">
          <span className="for-you">Turn your phone around and show Āyí</span>
          <button className="back" onClick={onClose} aria-label="Close"><Close /></button>
        </div>

        {done || !q ? (
          <div className="ask-card">
            <p className="q han" lang="zh-CN">{THANKS.zh}</p>
            <p className="q-en">{THANKS.en} Her answers are now on your tray.</p>
            <button className="btn btn--ink speak" onClick={onClose} data-cta>Back to my tray</button>
          </div>
        ) : (
          <>
            <div className="ask-card">
              <span className="dish-tag" lang="zh-CN">{dishZh}</span>
              <p className="hi" lang="zh-CN">{GREETING.zh}</p>
              <p className="q" lang="zh-CN">{q.zh}</p>
              <p className="q-en">{q.en}</p>
              <button className="btn btn--line speak" onClick={() => speak(`${GREETING.zh}${q.zh}`)}>
                <Speaker /> Play it out loud
              </button>
            </div>
            {questions.length > 1 ? (
              <div className="steps" aria-label={`Question ${i + 1} of ${questions.length}`} style={{ marginBottom: 12 }}>
                {questions.map((_, n) => <i key={n} className={n <= i ? "on" : undefined} />)}
              </div>
            ) : null}
            {answers.length ? (
              <div className="answers" style={{ ["--n" as string]: answers.length }}>
                {answers.map((a) => (
                  <button key={a.value} className={`answer answer--${a.value}`} onClick={() => { onAnswer(q.id, a.value); next(); }}>
                    <span className="han" lang="zh-CN">{a.zh}</span>
                    <small>{a.en}</small>
                  </button>
                ))}
              </div>
            ) : (
              <div className="answers" style={{ ["--n" as string]: 1 }}>
                <button className="answer" onClick={() => { onAnswer(q.id, "unsure"); next(); }}>
                  <span className="han" lang="zh-CN">{THANKS.zh}</span>
                  <small>Āyí points or tells you. Tap to go on</small>
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export function OrderSheet({ dishZh, dishEn, onClose }: { dishZh: string; dishEn: string; onClose: () => void }) {
  useEscape(onClose);
  const [opts, setOpts] = useState<string[]>([]);
  const s = orderSentence(dishZh, opts);
  const toggle = (id: string) =>
    setOpts((o) => {
      if (o.includes(id)) return o.filter((x) => x !== id);
      const clean = id === "mild" ? o.filter((x) => x !== "noChilli") : id === "noChilli" ? o.filter((x) => x !== "mild") : o;
      return [...clean, id];
    });

  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-label={`Order ${dishEn}`}>
      <div className="sheet__in">
        <div className="sheet__top">
          <span className="for-you">Say it, play it, or show it at the window</span>
          <button className="back" onClick={onClose} aria-label="Close"><Close /></button>
        </div>
        <div className="ask-card" style={{ justifyContent: "flex-start", paddingTop: 34 }}>
          <p className="order-say" lang="zh-CN">{s.zh}</p>
          <p className="q-en">{s.en}</p>
          <div className="toggles" role="group" aria-label="Add to your order">
            {ORDER_OPTIONS.map((o) => (
              <button key={o.id} className="toggle" aria-pressed={opts.includes(o.id)} onClick={() => toggle(o.id)}>
                <span className="han" lang="zh-CN">{o.zh}</span>
                <small>{o.en}</small>
              </button>
            ))}
          </div>
          <button className="btn btn--red" onClick={() => speak(s.zh)} data-cta><Speaker /> Play it out loud</button>
        </div>
      </div>
    </div>
  );
}
