// 정적 내보내기 결과(out/)가 과제 조건을 지키는지 검사한다.
//   1) 페이지 수: 30쪽 이내 (404 제외). 이 지면의 목표는 정확히 30쪽.
//   2) 모든 페이지 하단에 "수업용 가상 신문 / 실제 사실이 아님" 문구
//   3) 내부 링크가 모두 실제 파일로 이어지는지
import fs from "node:fs";
import path from "node:path";

const OUT = path.resolve("out");
const BASE = "/stp412-newon";
const EXPECTED_PAGES = 30;

if (!fs.existsSync(OUT)) {
  console.error("out/ 이 없습니다. 먼저 npm run build 를 실행하세요.");
  process.exit(1);
}

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
}

const htmlFiles = walk(OUT).filter((f) => f.endsWith(".html"));
const pages = htmlFiles.filter((f) => !/(^|\/)(404|_not-found)(\/index)?\.html$/.test(path.relative(OUT, f)));
const errors = [];

const routeOf = (f) => "/" + path.relative(OUT, f).replace(/index\.html$/, "").replace(/\.html$/, "/");
const routes = new Set(pages.map(routeOf));

for (const f of pages) {
  const html = fs.readFileSync(f, "utf8");
  const route = routeOf(f);
  if (!html.includes("data-disclaimer") || !html.includes("수업용 가상 신문") || !html.includes("실제 사실이 아닙니다")) {
    errors.push(`${route}: 가상 신문 안내 문구가 없습니다`);
  }
  for (const m of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
    const href = m[1].replace(/&amp;/g, "&");
    if (/^(https?:|mailto:|tel:|#)/.test(href)) continue;
    if (!href.startsWith(BASE + "/") && href !== BASE) {
      errors.push(`${route}: basePath 없는 내부 링크 ${href}`);
      continue;
    }
    const [p, hash] = href.slice(BASE.length).split("#");
    const target = p === "" ? "/" : p;
    if (!routes.has(target)) {
      errors.push(`${route}: 없는 페이지로 가는 링크 ${href}`);
      continue;
    }
    if (hash) {
      const tf = path.join(OUT, target, "index.html");
      const thtml = fs.readFileSync(tf, "utf8");
      if (!thtml.includes(`id="${hash}"`)) errors.push(`${route}: 없는 위치로 가는 링크 ${href}`);
    }
  }
  for (const m of html.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)) {
    const src = m[1];
    if (/^(https?:|data:)/.test(src)) continue;
    if (!src.startsWith(BASE + "/")) {
      errors.push(`${route}: basePath 없는 이미지 ${src}`);
      continue;
    }
    if (!fs.existsSync(path.join(OUT, src.slice(BASE.length)))) errors.push(`${route}: 없는 이미지 ${src}`);
  }
}

console.log(`페이지 ${pages.length}쪽 (기준 ${EXPECTED_PAGES}쪽 이내)`);
for (const r of [...routes].sort()) console.log("  " + r);
if (pages.length > EXPECTED_PAGES) errors.push(`페이지가 ${pages.length}쪽으로 30쪽을 넘습니다`);
if (pages.length !== EXPECTED_PAGES) console.warn(`주의: 페이지 수가 ${EXPECTED_PAGES}쪽이 아닙니다 (${pages.length}쪽)`);

if (errors.length) {
  console.error(`\n문제 ${errors.length}건:`);
  for (const e of [...new Set(errors)]) console.error("  - " + e);
  process.exit(1);
}
console.log("\n모든 검사를 통과했습니다.");
