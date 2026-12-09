# Āyí 阿姨

A canteen helper for international students in Chengdu. Point your phone at a dish or a Chinese menu board and Āyí tells you what it is, what is usually in it, how spicy it is, and whether it fits your diet (halal, vegetarian, no beef, allergies, spice level).

Students in China call the canteen staff āyí (auntie). The app is named after them because they make the final call: when a dish might contain pork, alcohol or something you are allergic to, Āyí shows a card in Chinese that you turn around and show at the window. The staff member taps 有 (yes) or 没有 (no), and the answer goes onto your tray.

## How it works

1. The photo is resized on the phone (1280 px, JPEG) and sent to the site's own /api/analyze.
2. An edge function (`netlify/edge-functions/analyze.ts`) asks Google Gemini (free tier) to identify each dish or read each line of the menu, and to match it against our list of 111 common Chengdu canteen dishes (`src/data/dishes.json`).
3. When the match is good, the recipe facts come from that list, not from the model. What the camera sees can add to the list (an egg on top) but never remove from it.
4. The app checks the result against the diet you saved. The profile stays in the browser's local storage.
5. Anything uncertain becomes a question for the canteen staff, in Chinese, with a button to read it out loud.

The dish list works without the AI and without internet, so browsing still works if the free API is busy.

## Run it

```bash
pnpm install
echo GEMINI_API_KEY=your-key > .env.local
pnpm dev
```

Get a free key at https://aistudio.google.com (Get API key). Optional: `GEMINI_MODELS` sets the models to try in order (default `gemini-2.5-flash,gemini-3.1-flash-lite,gemini-3.5-flash,gemini-2.5-flash-lite`).

## Deploy (Netlify, free)

1. Import this repository at https://app.netlify.com (Add new site, Import an existing project).
2. Build command `pnpm build`, publish directory `dist` (already in `netlify.toml`).
3. In Site configuration, Environment variables, add `GEMINI_API_KEY`.

The edge function in `netlify/edge-functions/analyze.ts` answers `/api/analyze`. It is an edge function because Netlify stops free serverless functions after 10 seconds, and a busy free model can take longer.

## Project layout

| Path | What it is |
|---|---|
| `shared/prompt.ts` | the prompt and JSON schema sent to Gemini |
| `shared/analyze.ts` | calls Gemini, falls back to the next model when one is rate-limited |
| `src/data/dishes.json` | 111 dishes: Chinese, pinyin, English, ingredients, spice, allergens |
| `src/data/dishes-sources.md` | where the dish facts come from, and the judgement calls |
| `src/lib/verdict.ts` | decides "Fits you", "Ask first" or "Not for you" |
| `src/lib/phrases.ts` | every Chinese sentence shown to the staff |

## Limits

Recipes differ between canteens and windows, and the dish facts have not been checked in a real Chengdu canteen. A photo cannot show lard in the wok or peanuts in a sauce. For religion and allergies, ask the staff; that is what the Ask Āyí card is for.
