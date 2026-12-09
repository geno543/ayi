import { chromium } from "playwright";
const dir = process.argv[2];
const b = await chromium.launch(); const pg = await b.newPage();
for (const size of [192, 512]) {
  await pg.setViewportSize({ width: size, height: size });
  await pg.setContent(`<html><body style="margin:0;background:#d42a1b;display:grid;place-items:center;height:100vh"><span style="font-family:'Microsoft YaHei','PingFang SC',sans-serif;font-weight:900;font-size:${size*0.56}px;color:#fff;line-height:1">姨</span></body></html>`);
  await pg.screenshot({ path: `${dir}/public/icon-${size}.png` });
}
await b.close();
