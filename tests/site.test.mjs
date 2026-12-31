// 直接讀 index.html、樣式表和程式原始碼，檢查本機資源與分享預覽圖。
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";

const url = (name) => new URL(`../${name}`, import.meta.url);
const read = (name) => readFileSync(url(name), "utf8");
const html = read("index.html");

test("頁面引用的檔案都存在，沒有外部資源", () => {
  // 這裡用規則比對整份文字，連註解裡看起來像檔案引用的內容也會被掃到。
  for (const [, ref] of html.matchAll(/\b(?:href|src)="([^"#][^"]*)"/g)) {
    if (ref.startsWith("/doodle-portal/") || /^https:\/\/www\.(instagram|facebook)\.com\/nyustdmd\/?$/i.test(ref)) continue; // 社群連結
    assert.doesNotMatch(ref, /^(?:https?:)?\/\//);
    assert.ok(existsSync(url(ref)), ref);
  }
  for (const [, ref] of read("styles/fonts.css").matchAll(/url\(([^)]+)\)/g)) {
    assert.ok(existsSync(url("styles/" + ref.replace(/['"]/g, ""))), ref);
  }
});

test("程式不連到外部網站", () => {
  for (const name of readdirSync(url(".")).filter((f) => f.endsWith(".js") && f !== "qrcode.js")) {
    assert.doesNotMatch(read(name), /fetch\(\s*["'`]https?:|import\(?\s*["']https?:|sendBeacon|XMLHttpRequest|WebSocket/, name);
  }
});

test("分享標籤和 1200 × 630 預覽圖都在", () => {
  assert.ok(html.includes('property="og:image" content="https://breaking-doodles.github.io/mascot-maker/assets/share.png"'));
  assert.ok(html.includes('property="og:title" content="亂入中吉祥物捏捏樂"'));
  const png = readFileSync(url("assets/share.png"));
  assert.equal(png.toString("ascii", 1, 4), "PNG");
  // PNG 的寬和高從第 16、20 個位元組偏移處開始，各占 4 個位元組，高位在前。
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
});

// 共用樣式每天自動同步並上線，新版多用一張圖而這裡沒有時，要在部署前擋下來。
test("樣式引用的圖片和字體都存在", () => {
  for (const css of ["styles/kit.css", "styles/tool.css"]) {
    // 相對路徑要從樣式表所在的資料夾開始找。
    const base = new URL(`../${css}`, import.meta.url);
    for (const [, ref] of readFileSync(base, "utf8").matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
      if (ref.startsWith("data:") || ref.startsWith("%23")) continue; // 寫在樣式裡的圖
      assert.ok(existsSync(new URL(ref, base)), `${css}：${ref}`);
    }
  }
});
