<p align="center">
  <img src="assets/logo/logo-mark.svg" alt="亂入中 Breaking Doodles" width="88" />
</p>

<h1 align="center">亂入中 Breaking Doodles｜吉祥物捏捏樂</h1>

<p align="center">
  展覽觀眾用手機幫 Bezier 或 Clipdrop 換表情、搭配件，做成頭貼或貼圖。<br />
  <strong>圖片在裝置上產生，不會上傳。</strong>
</p>

<p align="center">
  <img alt="HTML" src="https://img.shields.io/badge/HTML-5-E34F26?style=flat-square" />
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-ES_Modules-F7DF1E?style=flat-square" />
  <img alt="PNG" src="https://img.shields.io/badge/PNG-透明貼圖-40c2c2?style=flat-square" />
</p>

<p align="center">
  <a href="#快速開始"><strong>快速開始</strong></a>　·　
  <a href="#能做什麼">能做什麼</a>　·　
  <a href="#專案結構">專案結構</a>　·　
  <a href="docs/SPEC.md">完整規格</a>
</p>

<img src="docs/images/page.png" alt="吉祥物捏捏樂：預覽和選項" />

---

## 能做什麼

| | 功能 | 說明 |
|---|---|---|
| 🎨 | **捏角色** | 兩隻角色、八種表情，頭上、眼睛、手邊可一起搭，配件共用五種顏色。 |
| 💬 | **加對話** | 選現成短句或輸入最多八個字，留空或只打空白就移除。連續輸入可一次復原。 |
| 🎲 | **換組合** | 隨機亂入會保留輸出格式，可復原或重來。 |
| 🖼️ | **做頭貼** | 五種背景，輸出 1024 × 1024 PNG，預留圓形裁切空間。 |
| ✂️ | **做貼圖** | 固定透明背景和圓角白邊，輸出 512 × 512 PNG。 |
| 📲 | **存圖分享** | 可下載或呼叫裝置分享選單，內建瀏覽器可長按圖片。 |
| 🟢 | **乖乖彩蛋** | 對話輸入「乖乖」（前後空白不影響），手邊會改拿綠色零食包，改掉文字就恢復原本的手邊配件。 |
| 🟢 | **404 彩蛋** | 在 404 頁點中間的「0」，它會變成乖乖，再被兩隻吉祥物吃掉。再點一次復原 |

> [!IMPORTANT]
> 選項和對話會留在網址的 `#` 後面。重新整理可接著做，複製整段網址也會帶上對話。

## 運作方式

```mermaid
flowchart LR
  A[網址或預設值] --> B[驗證選項]
  B --> C[選角色與配件]
  C --> D[組合 SVG]
  D --> E[畫布加上對話文字]
  E --> F[預覽 PNG]
  F --> G[存圖片或分享]
```

---

## 快速開始

使用 Node.js 20 和 npm，無需安裝套件。

```powershell
npm start
```

開啟 [本機捏捏樂](http://127.0.0.1:4193/mascot-maker/)。按 Ctrl+C 停止。

## 專案結構

有 ★ 的是常改的檔案。

```text
mascot-maker/
├── index.html       # 頁首、預覽與操作區
├── app.js           # ★ 操作、復原、存圖與分享
├── parts.js         # ★ 角色原稿、定位點、表情與配件
├── compose.js       # ★ 構圖、背景與貼圖白邊
├── state.js         # 網址、字數與隨機選擇
├── export.js        # 字型量測與 PNG 輸出
├── styles/tool.css  # ★ 本工具的手機與桌機版面
├── assets/          # 展覽圖案
├── fonts/           # 本機字型與授權
├── brand-assets.json # 共用素材來源與校驗值
├── tests/           # 網站與組合測試
└── tools/           # 本機預覽與 Chrome 量測
```

## 維護

`npm test` 需要可用 `python` 啟動的 Python 3，以標準函式庫解析 SVG。網站本身不需要 Python。量測用 Windows 版 Chrome，可用環境變數 `CHROME` 指定執行檔。

```powershell
npm test
node tools/measure.mjs
npm run brand:check
```

共用素材放在隔壁的 `doodle-brand`。更新角色原稿時，同步核對 `parts.js` 的身體、五官和定位點。分享預覽圖放在 `assets/share.png`，尺寸為 1200 × 630。

> [!WARNING]
> 合併到 `main` 會更新線上網站。先在分支通過測試並完成 Pull Request 審查。

## 授權

字型授權見 [源石黑體](fonts/LICENSE-GenSeki-OFL-1.1.txt) 和 [等距更紗黑體](fonts/LICENSE-Sarasa-OFL-1.1.txt)。
