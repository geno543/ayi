// Every Chinese sentence the app shows to canteen staff, with what it means.
// Written as a student would say them to the canteen auntie (阿姨).

export type AnswerSet = "yesno" | "canDo" | "point";

export interface Question {
  id: string;
  zh: string;
  en: string;
  answers: AnswerSet;
}

export const QUESTIONS: Record<string, Question> = {
  what: { id: "what", zh: "请问这是什么菜？", en: "What dish is this?", answers: "point" },
  pork: { id: "pork", zh: "这个菜里有猪肉吗？", en: "Is there pork in this dish?", answers: "yesno" },
  lard: { id: "lard", zh: "这个菜是用猪油做的吗？", en: "Is it cooked with lard (pork fat)?", answers: "yesno" },
  beef: { id: "beef", zh: "这个菜里有牛肉吗？", en: "Is there beef in this dish?", answers: "yesno" },
  lamb: { id: "lamb", zh: "这个菜里有羊肉吗？", en: "Is there lamb in this dish?", answers: "yesno" },
  chicken: { id: "chicken", zh: "这个菜里有鸡肉吗？", en: "Is there chicken in this dish?", answers: "yesno" },
  alcohol: { id: "alcohol", zh: "这个菜里放了酒或者料酒吗？", en: "Is there alcohol or cooking wine in it?", answers: "yesno" },
  meat: { id: "meat", zh: "这个菜里有肉或者肉汤吗？", en: "Is there any meat or meat broth in it?", answers: "yesno" },
  fish: { id: "fish", zh: "这个菜里有鱼吗？我对鱼过敏。", en: "Is there fish in it? I'm allergic to fish.", answers: "yesno" },
  shellfish: { id: "shellfish", zh: "这个菜里有虾或者海鲜吗？我对海鲜过敏。", en: "Is there shrimp or seafood in it? I'm allergic.", answers: "yesno" },
  peanut: { id: "peanut", zh: "这个菜里有花生吗？我对花生过敏。", en: "Are there peanuts in it? I'm allergic to peanuts.", answers: "yesno" },
  treenut: { id: "treenut", zh: "这个菜里有坚果吗？我对坚果过敏。", en: "Are there nuts in it? I'm allergic to nuts.", answers: "yesno" },
  egg: { id: "egg", zh: "这个菜里有鸡蛋吗？我对鸡蛋过敏。", en: "Is there egg in it? I'm allergic to egg.", answers: "yesno" },
  dairy: { id: "dairy", zh: "这个菜里有牛奶吗？我对牛奶过敏。", en: "Is there milk in it? I'm allergic to milk.", answers: "yesno" },
  sesame: { id: "sesame", zh: "这个菜里有芝麻或者芝麻油吗？我对芝麻过敏。", en: "Is there sesame or sesame oil? I'm allergic.", answers: "yesno" },
  soy: { id: "soy", zh: "这个菜里有黄豆或者酱油吗？我对黄豆过敏。", en: "Is there soy or soy sauce? I'm allergic to soy.", answers: "yesno" },
  gluten: { id: "gluten", zh: "这个菜里有面粉或者酱油吗？我对小麦过敏。", en: "Is there flour or soy sauce? I'm allergic to wheat.", answers: "yesno" },
  mild: { id: "mild", zh: "可以做微辣吗？", en: "Can you make it only a little spicy?", answers: "canDo" },
  noChilli: { id: "noChilli", zh: "可以不放辣椒吗？", en: "Can you make it without chilli?", answers: "canDo" },
  halalWindow: { id: "halalWindow", zh: "请问清真窗口在哪里？", en: "Where is the halal (清真) window?", answers: "point" },
};

export const ANSWERS: Record<AnswerSet, { value: "yes" | "no" | "unsure"; zh: string; en: string }[]> = {
  yesno: [
    { value: "yes", zh: "有", en: "Yes, it has" },
    { value: "no", zh: "没有", en: "No, it doesn't" },
    { value: "unsure", zh: "不知道", en: "Not sure" },
  ],
  canDo: [
    { value: "yes", zh: "可以", en: "Yes, can do" },
    { value: "no", zh: "不行", en: "No, can't" },
  ],
  point: [],
};

export const GREETING = { zh: "阿姨您好！", en: "Hello, Āyí!" };
export const THANKS = { zh: "谢谢！", en: "Thank you!" };

export const ORDER_OPTIONS = [
  { id: "mild", zh: "微辣", en: "A little spicy" },
  { id: "noChilli", zh: "不要辣", en: "No chilli" },
  { id: "noCoriander", zh: "不要香菜", en: "No coriander" },
  { id: "moreRice", zh: "多一点饭", en: "A bit more rice" },
  { id: "toGo", zh: "打包", en: "To take away" },
] as const;

export function orderSentence(dishZh: string, options: string[]): { zh: string; en: string } {
  const picked = ORDER_OPTIONS.filter((o) => options.includes(o.id));
  const zh = ["阿姨，我要一份" + dishZh, ...picked.map((o) => o.zh)].join("，") + "，谢谢！";
  const en = ["Āyí, one portion of this, please", ...picked.map((o) => o.en.toLowerCase())].join(", ") + ". Thank you!";
  return { zh, en };
}

export function speak(text: string) {
  if (!("speechSynthesis" in window)) return false;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "zh-CN";
  u.rate = 0.85;
  const voice = window.speechSynthesis.getVoices().find((v) => v.lang.replace("_", "-").toLowerCase().startsWith("zh-cn"));
  if (voice) u.voice = voice;
  window.speechSynthesis.speak(u);
  return true;
}
