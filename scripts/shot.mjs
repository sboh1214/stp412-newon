// 로컬 서버(scripts/serve-out.mjs)의 페이지를 설치된 Chrome 으로 캡처한다.
//   node scripts/shot.mjs <경로> <출력.png> [폭=1280] [높이=900] [--full] [--scroll=px] [--click=selector]
import { chromium } from "playwright-core";

const [, , route = "/", out = "shot.png", w = "1280", h = "900", ...flags] = process.argv;
const port = process.env.PORT ?? "4173";
const full = flags.includes("--full");
const scroll = Number(flags.find((f) => f.startsWith("--scroll="))?.split("=")[1] ?? 0);
const clicks = flags.filter((f) => f.startsWith("--click=")).map((f) => f.slice(8));

const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: Number(w), height: Number(h) } });
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await page.goto(`http://localhost:${port}/stp412-newon${route}`, { waitUntil: "networkidle" });
for (const sel of clicks) {
  await page.click(sel);
  await page.waitForTimeout(400);
}
if (scroll) {
  await page.evaluate((y) => window.scrollTo(0, y), scroll);
  await page.waitForTimeout(700);
}
await page.screenshot({ path: out, fullPage: full });
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
console.log(JSON.stringify({ route, out, overflowX: overflow, errors }));
await browser.close();
