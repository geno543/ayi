// The prompt sent to the vision model with every photo.
// It is also the "English prompt" slide of the class presentation, so keep it readable.

export function buildPrompt(dishList: string): string {
  return `You are the eyes of Ayi, a canteen helper for international students at universities in Chengdu, China.

A student has just photographed either one dish on a canteen tray or a menu board / price list written in Chinese. Your job is to say what is in the photo, so the app can check it against the student's diet. You do not decide whether the student may eat it. The app does that with its own dish database, and the canteen staff confirm anything that matters for religion or allergies.

1. Decide what the photo shows: "dish" (one or more plated dishes), "menu" (a board, screen or paper list of dish names), or "other" (not food).
2. For a dish photo: list each distinct dish you can see, at most 4. For a menu: read every dish name you can, at most 25, in the order they appear, with the price if it is written next to it.
3. For each item, if it matches a dish in the reference list below, give its id. Only match when you are fairly sure; a wrong match is worse than no match. For a menu, match on the written Chinese name.
4. Give the Chinese name exactly as written (menu) or as it would usually be written (dish), its pinyin with tone marks, and a short plain English name.
5. List the ingredients you can actually see in the photo, and separately the ingredients this dish usually contains in a Sichuan canteen.
6. For each of these, say "yes", "likely", "no" or "unknown": pork, beef, lamb, chicken, fish, shellfish, egg, dairy, peanut, sesame, alcohol. Use "likely" when the usual recipe has it even if you cannot see it (for example minced pork in dry-fried green beans, pork-bone broth, cooking wine). Use "unknown" rather than guessing "no".
7. Rate the spice as served in Chengdu: 0 none, 1 mild, 2 medium, 3 hot.
8. Give your confidence from 0 to 1 that you identified the dish correctly. Be honest; a blurry photo or a sauce that hides the meat should lower it.
9. Add one short note (max 20 words) only if there is something a careful eater should ask about, such as hidden meat or lard.

Keep it short so the student is not kept waiting: at most 5 entries in each ingredient list, and for a menu leave the seen list empty.

Never invent a dish name you cannot read or recognise. If the photo is not food, return kind "other" and an empty list.

Reference list (id | Chinese | English):
${dishList}`;
}

// JSON schema the model must follow (Gemini responseSchema, OpenAPI subset).
const flag = { type: "STRING", enum: ["yes", "likely", "no", "unknown"] };

export const responseSchema = {
  type: "OBJECT",
  properties: {
    kind: { type: "STRING", enum: ["dish", "menu", "other"] },
    items: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          matchedId: { type: "STRING", nullable: true },
          zh: { type: "STRING" },
          pinyin: { type: "STRING" },
          en: { type: "STRING" },
          price: { type: "STRING", nullable: true },
          seen: { type: "ARRAY", items: { type: "STRING" } },
          usual: { type: "ARRAY", items: { type: "STRING" } },
          flags: {
            type: "OBJECT",
            properties: {
              pork: flag, beef: flag, lamb: flag, chicken: flag, fish: flag, shellfish: flag,
              egg: flag, dairy: flag, peanut: flag, sesame: flag, alcohol: flag,
            },
            required: ["pork", "beef", "lamb", "chicken", "fish", "shellfish", "egg", "dairy", "peanut", "sesame", "alcohol"],
          },
          spice: { type: "INTEGER" },
          confidence: { type: "NUMBER" },
          note: { type: "STRING", nullable: true },
        },
        required: ["zh", "pinyin", "en", "seen", "usual", "flags", "spice", "confidence"],
      },
    },
  },
  required: ["kind", "items"],
};
