# 金門鳥類資料科學互動儀表板（PWA）

金門鳥類資料科學期末專案的互動儀表板，封裝為 PWA，可安裝到手機／桌面，離線可開啟（即時 API 需連網，離線時使用內建快照備援）。

## 固定連結

https://dong-huiyun.github.io/kinmen-birds-data-science-pwa/

## 內容

- 十一個資料集：birds／sightings／iNaturalist／reports／weather 五個即時 API、照片與語音模型彙總，加上外部開放資料 GBIF（即時）、Open-Meteo 海洋／潮汐（即時）與 TBIA（快照，公開 API 無 CORS；經 Worker 代理 /api/tbia-summary 可即時化）
- EDA 資料品質面板、篩選即時重算檢定、自動 APA 敘述、匯出篩選 CSV 給 JASP
- 地圖為三色圓點座標投影（熱點／社群回報／iNaturalist）

## 版本管理

- `index.html`：儀表板外殼（由 Muse space 匯出後加上 PWA 標籤與 service worker 註冊）
- `data.js`：內建快照資料；`app-1.js`／`app-2.js`：統計、渲染、APA、地圖與啟動邏輯
- `manifest.webmanifest`、`sw.js`、`icon.svg`、`icon-maskable.svg`：PWA 封裝
- GitHub Pages 設定為 Deploy from a branch（`main`／root），推送到 `main` 後自動更新，固定連結不變

## 資料來源

正式 API：https://kinmen-birds-api.donghuiyun446.workers.dev （公開唯讀端點）
- SDG 對應面板：聯合國 SDG API（指標 15.5.1 紅皮書指數，全球／東亞即時抓取、快照備援），六張目標卡（15／14／13／11／4／17）代理指標隨篩選重算，附 RQ×SDG 對照表與可複製敘述。
- USR 面板：在地問題（保育熱點優先序、賞鳥分流與繁殖季干擾、生態教育門檻）與回應、成效量測方式；SDG 卡新增 8.9 永續觀光；鳥種明細連結回原網站圖鑑。
- 頂部欄分頁：總覽／圖表與 EDA／模型資料／外部資料／SDG 與 USR／物種與地圖／APA 與方法，篩選面板跨分頁常駐，支援 #分頁 深連結。
- RQ 導覽＋JASP 對照模式：頂部欄按鈕啟動，RQ1–RQ6＋SDG/USR 共 7 步，自動跳分頁並重設篩選，每步顯示問題、方法、JASP 預跑對照值與結論。
