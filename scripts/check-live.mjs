// Opens the live site on an emulated phone; exits 0 when no Netlify badge is visible.
import { chromium, devices } from "playwright";
const url = process.argv[2] ?? "https://ayi-uestc.netlify.app/";
const b = await chromium.launch();
const p = await (await b.newContext({ ...devices["iPhone 13"] })).newPage();
await p.goto(url, { waitUntil: "networkidle" });
await p.waitForTimeout(2500);
const badge = await p.evaluate(() => { const f = document.querySelector('iframe[id^="nl-badge"]'); return f ? getComputedStyle(f).display : "gone"; });
await p.screenshot({ path: ".snaps/live-home.png" });
await b.close();
console.log("badge:", badge);
process.exit(badge === "gone" || badge === "none" ? 0 : 1);
