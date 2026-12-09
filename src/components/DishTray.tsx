import type { Profile } from "../lib/profile";
import type { Ingredient, Reading } from "../lib/types";
import { judge, LEVEL_TEXT, type Answers } from "../lib/verdict";
import { HeatScale } from "./Icons";

const SHOW: Ingredient[] = ["pork", "beef", "lamb", "chicken", "fish", "shellfish", "egg", "dairy", "peanut", "treenut", "sesame", "soy", "gluten", "alcohol"];
const LABEL: Record<Ingredient, string> = {
  pork: "Pork", beef: "Beef", lamb: "Lamb", chicken: "Chicken", fish: "Fish", shellfish: "Shellfish", egg: "Egg",
  dairy: "Milk", peanut: "Peanut", treenut: "Nuts", sesame: "Sesame", soy: "Soy", gluten: "Wheat", alcohol: "Alcohol",
};
const SPICE = ["Not spicy", "Mild", "Medium", "Hot"];

interface Props {
  onAlternatives?: () => void;
  reading: Reading;
  profile: Profile;
  answers: Answers;
  onAsk: () => void;
  onOrder: () => void;
}

export function DishTray({ reading: r, profile, answers, onAsk, onOrder, onAlternatives }: Props) {
  const v = judge(r, profile, answers);
  const yes = SHOW.filter((k) => r.contains[k] === "yes");
  const maybe = SHOW.filter((k) => r.contains[k] === "maybe");
  const hasOpen = v.questions.length > 0;

  return (
    <article className="result" aria-label={`${r.en}, ${LEVEL_TEXT[v.level].title}`}>
      <div className={`tray tray--dish lv-${v.level}`}>
        <div className="cell cell--name">
          {r.price ? <span className="price">¥{r.price.replace(/[^\d.]/g, "") || r.price}</span> : null}
          <p className="zh" lang="zh-CN">{r.zh}</p>
          <p className="py" lang="zh-Latn-pinyin">{r.pinyin}</p>
          <p className="en">{r.en}</p>
          {r.desc ? <p className="desc">{r.desc}</p> : null}
        </div>

        <div className="cell cell--verdict">
          <div className="verdict"><span className="dot" /><b>{LEVEL_TEXT[v.level].title}</b></div>
          {v.reasons.length ? (
            <ul className="reasons">
              {v.reasons.map((x, i) => (
                <li key={i} className={`r-${x.level}`}>
                  <span className={x.confirmed && x.level === "fits" ? "ok" : undefined}>{x.text}</span>
                </li>
              ))}
            </ul>
          ) : (
            <ul className="reasons"><li className="r-fits">Nothing in the usual recipe clashes with your profile.</li></ul>
          )}
          {v.halalNote ? (
            <p className="halal-note">
              Halal is more than "no pork". Most windows share woks and may cook with lard. Only the <span className="han" lang="zh-CN">清真</span> (qīngzhēn) window is halal.
            </p>
          ) : null}
        </div>

        <div className="cell">
          <h3>Heat</h3>
          <HeatScale level={r.spice} />
          <div className="big-num">{SPICE[r.spice] ?? "Medium"}{r.numbing ? ", numbing" : ""}</div>
        </div>

        <div className="cell">
          <h3>{r.source === "database" ? "Usually has" : "Probably has"}</h3>
          <div className="ings">
            {yes.map((k) => <span key={k} className="ing ing--yes">{LABEL[k]}</span>)}
            {maybe.map((k) => <span key={k} className="ing ing--maybe">{LABEL[k]}?</span>)}
            {!yes.length && !maybe.length ? <span className="ing">No common allergens</span> : null}
          </div>
        </div>

        {(r.main.length > 0 || r.seen.length > 0 || r.note) ? (
          <div className="cell cell--wide">
            {r.main.length ? (<><h3>Made with</h3><p style={{ margin: "0 0 10px", fontWeight: 600 }}>{r.main.join(", ")}</p></>) : null}
            {r.seen.length ? (<><h3>Seen in your photo</h3><p style={{ margin: "0 0 10px", fontWeight: 600 }}>{r.seen.join(", ")}</p></>) : null}
            {r.note ? (<><h3>Worth knowing</h3><p style={{ margin: 0, fontWeight: 600 }}>{r.note}</p></>) : null}
          </div>
        ) : null}
      </div>

      <p className="source">
        {r.source === "database"
          ? "Recipe from Āyí's list of Chengdu canteen dishes. Canteens vary, so ask when it matters."
          : `Not in Āyí's dish list, so this is read from the photo only (${Math.round(r.confidence * 100)}% sure).`}
      </p>

      <div className="actions">
        {v.level === "no" && onAlternatives ? (
          <>
            <button className="btn btn--red" onClick={onAlternatives} data-cta>Dishes that fit me</button>
            {hasOpen
              ? <button className="btn btn--line" onClick={onAsk}>Ask Āyí anyway</button>
              : <button className="btn btn--line" onClick={onOrder}>How to order</button>}
          </>
        ) : hasOpen ? (
          <>
            <button className="btn btn--red" onClick={onAsk} data-cta>Ask Āyí <span className="han">问阿姨</span></button>
            <button className="btn btn--line" onClick={onOrder}>How to order</button>
          </>
        ) : (
          <>
            <button className="btn btn--red btn--full" onClick={onOrder} data-cta>How to order <span className="han">点菜</span></button>
          </>
        )}
      </div>
    </article>
  );
}
