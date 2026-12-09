// Renders a canteen menu board as a JPEG, to test menu reading without a real photo.
import { chromium } from "playwright";
const out = process.argv[2] ?? ".snaps/test-menu.jpg";
const items = [["宫保鸡丁","12"],["鱼香肉丝","11"],["麻婆豆腐","8"],["番茄炒蛋","7"],["回锅肉","13"],["干煸四季豆","9"],["酸辣土豆丝","6"],["红烧牛肉面","14"],["水煮鱼","16"],["蒜蓉西兰花","7"]];
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 820 } });
await p.setContent(`<html><body style="margin:0;background:#6d6a64;display:grid;place-items:center;height:100vh">
<div style="transform:rotate(-2.5deg);background:#b81d14;padding:26px 34px;border-radius:8px;box-shadow:0 20px 40px rgba(0,0,0,.5);width:860px;font-family:'Microsoft YaHei',sans-serif;color:#fff">
<div style="font-size:46px;font-weight:900;text-align:center;letter-spacing:.2em;margin-bottom:14px">3号窗口 · 今日菜单</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px 40px;font-size:38px;font-weight:700">
${items.map(([n,pr])=>`<div style="display:flex;justify-content:space-between;border-bottom:2px dashed rgba(255,255,255,.4);padding:6px 0"><span>${n}</span><span style="color:#ffe27a">${pr}元</span></div>`).join("")}
</div><div style="font-size:24px;margin-top:14px;opacity:.85;text-align:center">米饭 1元 · 可加辣</div></div></body></html>`);
await p.screenshot({ path: out, type: "jpeg", quality: 80 });
await b.close();
