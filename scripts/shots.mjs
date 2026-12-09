// Walk the app like a student and screenshot each screen.
// Usage: node scripts/shots.mjs [baseUrl] [outDir] [photoPath]
import { chromium, devices } from "playwright";
import { mkdirSync } from "node:fs";

const base = process.argv[2] ?? "http://localhost:5173";
const out = process.argv[3] ?? ".snaps";
const photo = process.argv[4];
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const profile = { halal: true, noAlcohol: false, vegetarian: false, noBeef: false, allergies: ["peanut"], spice: 1, set: true };

async function phone() {
  const ctx = await browser.newContext({ ...devices["iPhone 13"], locale: "en-US" });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log("PAGE ERROR", e.message));
  page.on("console", (m) => m.type() === "error" && console.log("CONSOLE", m.text()));
  return { ctx, page };
}

{
  const { ctx, page } = await phone();
  await page.goto(base);
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${out}/01-home.png`, fullPage: true });
  await page.locator(".tab").nth(2).click();
  await page.screenshot({ path: `${out}/02-diet.png`, fullPage: true });
  await ctx.close();
}

{
  const { ctx, page } = await phone();
  await page.addInitScript((p) => localStorage.setItem("ayi.profile.v1", JSON.stringify(p)), profile);
  await page.goto(base);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/03-home-set.png` });
  await page.locator(".tab").nth(1).click();
  await page.screenshot({ path: `${out}/04-browse.png` });
  await page.getByLabel("Search dishes").fill("kung pao");
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${out}/05-search.png` });
  await page.locator(".row").first().click();
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${out}/06-dish.png`, fullPage: true });
  await page.getByRole("button", { name: /Ask Āyí/ }).click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/07-ask.png` });
  await page.getByRole("button", { name: /没有/ }).first().click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/08-ask-2.png` });
  // answer the rest
  for (let i = 0; i < 6; i++) {
    const btn = page.locator(".answer").first();
    if (!(await btn.count())) break;
    await btn.click();
    await page.waitForTimeout(150);
  }
  await page.screenshot({ path: `${out}/09-thanks.png` });
  await page.getByRole("button", { name: "Back to my tray" }).click().catch(() => {});
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/10-dish-confirmed.png`, fullPage: true });
  // a dish that fits, to show the order card
  await page.locator(".tab").nth(1).click();
  await page.getByLabel("Search dishes").fill("tomato and egg");
  await page.locator(".row").first().click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${out}/10b-dish-fits.png`, fullPage: true });
  await page.getByRole("button", { name: /How to order/ }).first().click();
  await page.waitForTimeout(400);
  await page.getByRole("button", { name: /微辣/ }).click();
  await page.getByRole("button", { name: /打包/ }).click();
  await page.screenshot({ path: `${out}/11-order.png` });
  await ctx.close();
}

if (photo) {
  const { ctx, page } = await phone();
  await page.addInitScript((p) => localStorage.setItem("ayi.profile.v1", JSON.stringify(p)), profile);
  await page.goto(base);
  const t0 = Date.now();
  await page.locator('input[type=file]').nth(1).setInputFiles(photo);
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${out}/12-scanning.png` });
  await page.waitForSelector(".result, .rows, .error, .status", { timeout: 60000 });
  await page.waitForFunction(() => !document.querySelector(".shot--busy"), null, { timeout: 60000 });
  console.log("scan took", Date.now() - t0, "ms");
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${out}/13-scan-result.png`, fullPage: true });
  await ctx.close();
}

{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.addInitScript((p) => localStorage.setItem("ayi.profile.v1", JSON.stringify(p)), profile);
  await page.goto(base);
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${out}/20-desktop.png` });
  await ctx.close();
}

await browser.close();
console.log("done");
