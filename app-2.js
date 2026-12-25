/* ================= APA 即時生成 ================= */
      function activeFilterText(list, excluded) {
        var parts = [];
        var resOn = RES_ORDER.filter(function (r) { return state.res[r]; });
        parts.push(resOn.length === 4 ? "居留型態不限" : "居留型態：" + resOn.map(function (r) { return RES_ZH[r]; }).join("、"));
        if (state.prot !== "all") parts.push("保育狀態：" + document.getElementById("protSel").selectedOptions[0].textContent);
        if (state.month > 0) parts.push("主要出現於 " + state.month + " 月");
        if (state.minObs > 0) parts.push("觀測次數 ≥ " + state.minObs);
        if (state.loc !== "all") parts.push("地點：" + state.loc);
        if (state.log) parts.push("圖表採 log 尺度（不影響無母數檢定）");
        if (state.outliers) parts.push("已排除異常值" + (excluded ? "（" + excluded + " 種）" : ""));
        return parts.join("；");
      }
      function renderAPA(list, st, excluded) {
        var el = document.getElementById("apaText");
        var plain = [];
        function sent(html, text) { plain.push(text); return html; }
        var out = [];
        out.push("在目前篩選條件下（" + esc(activeFilterText(list, excluded)) + "），共納入 " + list.length + " 種鳥。");
        plain.push("在目前篩選條件下（" + activeFilterText(list, excluded) + "），共納入 " + list.length + " 種鳥。");
        if (st.kwMon) {
          var meds = RES_ORDER.filter(function (r) { return state.res[r]; }).map(function (r) {
            var d = describe(list.filter(function (b) { return b.res === r; }).map(function (b) { return b.pmc; }));
            return d ? RES_ZH[r] + " Mdn = " + d.med : null;
          }).filter(Boolean).join("、");
          var sig = st.kwMon.p < 0.05;
          out.push(sent("Kruskal–Wallis 檢定顯示，不同居留型態鳥種的主要出現月份數" + (sig ? "有" : "未達") + "顯著差異，<i>H</i>(" + st.kwMon.df + ") = " + fmt2(st.kwMon.H) + "，" + fmtP(st.kwMon.p) + "，ε² = " + fmtRho(st.kwMon.eps2) + fmtCI(st.kwMon.eps2CI) + "（" + esc(meds) + "）。",
            "Kruskal–Wallis 檢定顯示，不同居留型態鳥種的主要出現月份數" + (sig ? "有" : "未達") + "顯著差異，H(" + st.kwMon.df + ") = " + fmt2(st.kwMon.H) + "，" + fmtPText(st.kwMon.p) + "，ε² = " + fmtRho(st.kwMon.eps2) + fmtCI(st.kwMon.eps2CI) + "（" + meds + "）。"));
        } else out.push("Kruskal–Wallis 檢定（出現月份數）：目前篩選下樣本不足，無法計算。");
        if (st.kwObs) {
          var sig2 = st.kwObs.p < 0.05;
          out.push(sent("觀測次數在不同居留型態間" + (sig2 ? "有" : "未達") + "顯著差異，<i>H</i>(" + st.kwObs.df + ") = " + fmt2(st.kwObs.H) + "，" + fmtP(st.kwObs.p) + "，ε² = " + fmtRho(st.kwObs.eps2) + fmtCI(st.kwObs.eps2CI) + "。",
            "觀測次數在不同居留型態間" + (sig2 ? "有" : "未達") + "顯著差異，H(" + st.kwObs.df + ") = " + fmt2(st.kwObs.H) + "，" + fmtPText(st.kwObs.p) + "，ε² = " + fmtRho(st.kwObs.eps2) + fmtCI(st.kwObs.eps2CI) + "。"));
        }
        if (st.sp) {
          var sig3 = st.sp.p < 0.05, dir = st.sp.rho >= 0 ? "正" : "負";
          var mag = Math.abs(st.sp.rho) >= 0.5 ? "強" : (Math.abs(st.sp.rho) >= 0.3 ? "中等" : "弱");
          out.push(sent("Spearman 等級相關顯示，出現月份數與觀測次數呈" + (sig3 ? "顯著" : "未達顯著的") + mag + dir + "相關，ρ(" + (st.sp.n - 2) + ") = " + fmtRho(st.sp.rho) + "，" + fmtP(st.sp.p) + "。",
            "Spearman 等級相關顯示，出現月份數與觀測次數呈" + (sig3 ? "顯著" : "未達顯著的") + mag + dir + "相關，ρ(" + (st.sp.n - 2) + ") = " + fmtRho(st.sp.rho) + "，" + fmtPText(st.sp.p) + "。"));
        } else out.push("Spearman 相關：目前篩選下樣本不足，無法計算。");
        if (st.mwDetail) {
          var sig4 = st.mwDetail.mw.p < 0.05;
          out.push(sent("Mann–Whitney <i>U</i> 檢定顯示，保育類（<i>n</i> = " + st.mwDetail.mw.n1 + "，<i>Mdn</i> = " + st.mwDetail.protD.med + "）與非保育類（<i>n</i> = " + st.mwDetail.mw.n2 + "，<i>Mdn</i> = " + st.mwDetail.unprotD.med + "）的觀測次數" + (sig4 ? "有" : "無") + "顯著差異，<i>U</i> = " + fmt2(st.mwDetail.mw.U) + "，" + fmtP(st.mwDetail.mw.p) + "，rank-biserial <i>r</i> = " + fmtRho(st.mwDetail.mw.rbc) + fmtCI(st.mwDetail.mw.rbcCI) + "。",
            "Mann–Whitney U 檢定顯示，保育類（n = " + st.mwDetail.mw.n1 + "，Mdn = " + st.mwDetail.protD.med + "）與非保育類（n = " + st.mwDetail.mw.n2 + "，Mdn = " + st.mwDetail.unprotD.med + "）的觀測次數" + (sig4 ? "有" : "無") + "顯著差異，U = " + fmt2(st.mwDetail.mw.U) + "，" + fmtPText(st.mwDetail.mw.p) + "，rank-biserial r = " + fmtRho(st.mwDetail.mw.rbc) + fmtCI(st.mwDetail.mw.rbcCI) + "。"));
        } else out.push("Mann–Whitney U 檢定：目前篩選下保育類或非保育類樣本不足，無法計算。");
        el.innerHTML = out.join(" ");
        el.setAttribute("data-plain", plain.join(" "));
        /* 與 JASP 基準核對（僅全資料時） */
        var ml = document.getElementById("matchLine");
        var isFull = list.length === 100 && !state.outliers && state.month === 0 && state.minObs === 0 && state.loc === "all" && state.prot === "all" && RES_ORDER.every(function (r) { return state.res[r]; });
        if (isFull && st.kwMon && st.sp && st.mwDetail) {
          var ok = fmt2(st.kwMon.H) === "36.66" && fmtRho(st.sp.rho) === ".46" && fmt2(st.mwDetail.mw.U) === "656.50";
          ml.className = "matchline " + (ok ? "ok" : "diff");
          ml.textContent = ok ? "✓ 核對狀態：目前為全資料，即時計算的 H、ρ、U 與右側 JASP 基準逐項一致。" : "目前為全資料，但即時值與基準有小數差異（可能因 API 資料已更新）——報告請以 JASP 對同一份 CSV 的輸出為準。";
        } else {
          ml.className = "matchline diff";
          ml.textContent = "目前不是全資料，左側為篩選後即時值；將篩選重設為全資料即可與 JASP 基準逐項核對。";
        }
      }

      /* ================= 天氣（第五資料集） ================= */
      var WX = null; // {data, live}
      var META_BASE = "";
      function updateMeta() {
        var el = document.getElementById("srcMeta");
        if (!el || !META_BASE) return;
        el.textContent = META_BASE + (WX ? (WX.live ? "｜天氣：即時 API（CWA 金門站）" : "｜天氣：快照備援（2026-12-17 01:30）") : "｜天氣：載入中");
      }
      function loadWeather() {
        fetchJSON(API_BASE + "/weather").then(function (v) {
          if (!v || typeof v.tempC !== "number") throw new Error("format");
          WX = { data: v, live: true };
          renderWeather(); updateMeta();
          if (DATA) renderAll();
        }).catch(function () {
          WX = { data: FALLBACK.weather, live: false };
          renderWeather(); updateMeta();
          if (DATA) renderAll();
        });
      }
      function renderWeather() {
        var el = document.getElementById("wxCard"), src = document.getElementById("wxSrc");
        if (!el) return;
        if (!WX) { el.innerHTML = '<p class="empty">天氣載入中…</p>'; return; }
        var w = WX.data;
        src.textContent = WX.live ? "即時 API（CWA 金門站）" : "快照備援（擷取於 2026-12-17 01:30）";
        var obsText = w.observedAt ? String(w.observedAt).replace("T", " ").slice(0, 16) : "—";
        el.innerHTML =
          '<div class="wx-main"><span class="wx-temp">' + w.tempC + '°C</span><span class="wx-cond">' + esc(w.weather) + '</span><span class="caption" style="margin:0;">' + esc(w.stationName || "金門站") + "｜觀測時間 " + esc(obsText) + "</span></div>" +
          '<div class="wx-grid">' +
          '<div><div class="k">濕度</div><div class="v">' + w.humidity + '%</div></div>' +
          '<div><div class="k">風速</div><div class="v">' + w.windSpeedMs + ' m/s</div></div>' +
          '<div><div class="k">降雨</div><div class="v">' + w.rainMm + ' mm</div></div>' +
          '<div><div class="k">日出</div><div class="v">' + esc(w.sunrise || "—") + '</div></div>' +
          '<div><div class="k">日落</div><div class="v">' + esc(w.sunset || "—") + '</div></div></div>' +
          (w.tip ? '<p class="wx-tip">' + esc(w.tip) + "</p>" : "") +
          '<p class="caption">資料來源：中央氣象署（CWA）金門站，經本站 API 轉供；上方建議為本站依天候與日夜時段產生的賞鳥提示。</p>';
      }

      /* ================= 進階檢定卡（卡方／迴歸） ================= */
      function renderTests2(st) {
        var el = document.getElementById("testCards2");
        if (!el) return;
        var cards = [];
        if (st.chi) {
          var c = st.chi;
          cards.push({ k: "卡方檢定：居留型態 × 豐度二分（熱點紀錄層級）", v: "χ²(" + c.df + ", <i>N</i> = " + c.N + ") = " + fmt2(c.chi), s: fmtP(c.p) + "，Cramér's <i>V</i> = " + fmtRho(c.V) + fmtCI(c.VCI) + "｜最小期望次數 = " + c.minE.toFixed(2) + (c.minE < 5 ? ' <span class="sig" style="color:var(--warn);">（&lt; 5，假設不成立，見上方警告）</span>' : "") + "｜" + sigHTML(c.p) });
        } else cards.push({ k: "卡方檢定：居留型態 × 豐度二分（熱點紀錄層級）", v: '<span class="na">無法計算</span>', s: "目前篩選下熱點紀錄不足或類別無變異" });
        if (st.reg) {
          var r = st.reg;
          cards.push({ k: "線性迴歸：log<sub>10</sub> 觀測次數 ~ 出現月份數 + 居留型態", v: "<i>R</i>² = " + fmtRho(r.R2), s: "月份係數 <i>b</i> = " + r.b.toFixed(3) + "，<i>t</i>(" + r.df + ") = " + fmt2(r.t) + "，" + fmtP(r.p) + "｜每多出現 1 個月，預測觀測次數約 ×" + Math.pow(10, r.b).toFixed(2) + "｜" + sigHTML(r.p) });
        } else cards.push({ k: "線性迴歸：log<sub>10</sub> 觀測次數 ~ 出現月份數 + 居留型態", v: '<span class="na">無法計算</span>', s: "樣本不足（需 n ≥ 12）或預測變項無變異" });
        el.innerHTML = cards.map(function (cd) {
          return '<div class="test"><div class="k">' + cd.k + '</div><div class="v">' + cd.v + '</div><div class="s">' + cd.s + "</div></div>";
        }).join("");
      }

      /* ================= 假設檢查與小樣本警告 ================= */
      function renderWarnings(list, st) {
        var el = document.getElementById("warnBanner");
        if (!el) return;
        var msgs = [];
        if (!list.length) {
          msgs.push("目前篩選下沒有任何鳥種，統計與圖表無從計算；請放寬篩選條件。");
        } else {
          if (list.length < 10) msgs.push("目前樣本數僅 <b>n = " + list.length + "</b>（&lt; 10），所有檢定功效都很低，p 值與效果量波動大，結果僅供探索、不可作結論。");
          var present = 0;
          RES_ORDER.filter(function (r) { return state.res[r]; }).forEach(function (r) {
            var g = list.filter(function (b) { return b.res === r; }).length;
            if (g > 0) {
              present++;
              if (g < 5) msgs.push(RES_ZH[r] + "組僅 " + g + " 種（&lt; 5），Kruskal–Wallis 對該組的比較不可靠，解讀時應避免單獨引用該組結果。");
            }
          });
          if (present === 1) msgs.push("目前只剩單一居留型態組，Kruskal–Wallis 檢定無法計算，組間差異無從比較。");
          var protN = list.filter(function (b) { return b.ps === "protected"; }).length;
          if (protN > 0 && protN < 5) msgs.push("保育類僅 " + protN + " 種，Mann–Whitney U 檢定功效不足，結果請保守詮釋。");
          if (st.chi && st.chi.minE < 5) msgs.push("卡方檢定最小期望次數為 " + st.chi.minE.toFixed(2) + "（&lt; 5），違反卡方近似假設：建議合併類別（例如居留型態合併為留鳥／非留鳥）或改用 Fisher 精確檢定，本頁卡方數值僅供參考。");
        }
        if (!msgs.length) { el.hidden = true; el.innerHTML = ""; return; }
        el.hidden = false;
        el.innerHTML = "<b>假設檢查與小樣本警告</b><ul>" + msgs.map(function (m) { return "<li>" + m + "</li>"; }).join("") + "</ul>";
      }

      /* ================= EDA 資料品質面板 ================= */
      function renderEDA(list, st) {
        var tb = document.getElementById("edaTable");
        if (!tb) return;
        var bObs = 0, bPmc = 0, bRes = 0;
        DATA.birds.forEach(function (b) { if (b.obs == null) bObs++; if (b.pmc == null) bPmc++; if (!b.res) bRes++; });
        var habMiss = DATA.sightings.filter(function (s) { return !s.hab; }).length;
        var sCoord = DATA.sightings.filter(function (s) { return s.lat == null || s.lng == null; }).length;
        var iCoord = DATA.inat.filter(function (o) { return o.lat == null || o.lng == null; }).length;
        var iNoSlug = DATA.inat.filter(function (o) { return !o.slug || !birdBySlug(o.slug); }).length;
        var rNote = (DATA.reports || []).filter(function (r) { return !r.notes; }).length;
        var rCoord = (DATA.reports || []).filter(function (r) { return r.lat == null || r.lng == null; }).length;
        var rows = [
          ["鳥種主檔", DATA.birds.length + " 列", "obs_count 缺失 " + bObs + " 筆｜出現月份數缺失 " + bPmc + " 筆｜居留型態缺失 " + bRes + " 筆"],
          ["棲地熱點紀錄", DATA.sightings.length + " 列", "habitat_type 缺失 " + habMiss + "／" + DATA.sightings.length + " 筆（" + (habMiss / DATA.sightings.length * 100).toFixed(1) + "%）——幾乎全空，判定不可分析，僅作資料品質討論｜座標缺失 " + sCoord + " 筆"],
          ["iNaturalist 鳥訊", DATA.inat.length + " 列", "座標缺失 " + iCoord + " 筆（部分為敏感物種座標模糊化）｜未對應主檔 " + iNoSlug + " 筆"],
          ["社群回報", (DATA.reports || []).length + " 列", "備註空白 " + rNote + " 筆｜座標缺失 " + rCoord + " 筆"],
          ["金門天氣", "1 站", WX ? (WX.live ? "即時觀測（CWA 金門站），欄位無缺失" : "快照備援（2026-12-17 01:30），欄位無缺失") : "載入中"],
          ["照片辨識模型訓練資料", "100 列", "訓練彙總快照（非即時 API）｜以學名串接主檔 100／100 種｜每種皆有影像、無缺失｜總影像 19,397 張，類別不平衡比 5.5 倍"],
          ["GBIF 出現紀錄", EXT.gbif.total.toLocaleString("en-US") + " 筆", (EXT.live.gbif ? "即時 API" : "快照備援（" + EXT.fetchedAt + "）") + "｜金門周邊矩形鳥綱紀錄｜以學名（GBIF 接受名）串接主檔 100／100 種｜與本站／TBIA 來源重疊，不可相加"],
          ["TBIA 出現紀錄", EXT.tbia.total.toLocaleString("en-US") + " 筆", "快照（" + EXT.fetchedAt + "，公開 API 無 CORS 許可）｜金門縣鳥類紀錄，敏感物種座標模糊化｜以中文名／學名＋縣市查詢（取較大值，涵蓋同物異名與亞種）串接 100／100 種"],
          ["Open-Meteo 海洋／潮汐", "逐時 72 小時", (EXT.live.marine ? "即時 API" : "快照備援（" + EXT.fetchedAt + "）") + "｜海平面高度（含潮汐）、浪高、海溫｜模式推估約 8 公里解析度，非正式潮汐預報"],
          ["聯合國 SDG 指標 15.5.1", "全球 33 年／東亞 46 年", (typeof SDG !== "undefined" && SDG.live ? "即時 API（unstats.un.org/sdgapi）" : "快照備援（2026-12-17 擷取）") + "｜紅皮書指數 ER_RSK_LST｜臺灣不在聯合國資料庫國家列中，以全球／東亞作脈絡對照，臺灣官方值 0.8618（2024）引自臺灣永續發展目標"],
          ["語音辨識模型訓練資料", "100 列", "訓練彙總快照（非即時 API）｜以學名串接主檔 100／100 種｜4 種零錄音（鵲鴝、小桑鳲、棕背伯勞、大陸畫眉）｜黑面琵鷺 1 筆、白臉鴴 2 筆未達建模門檻｜每種上限 15 筆（截斷）"]
        ];
        tb.innerHTML = rows.map(function (r) {
          return '<tr><td class="nm">' + r[0] + '</td><td class="num">' + r[1] + "</td><td>" + r[2] + "</td></tr>";
        }).join("");
        renderHist(list);
        var normEl = document.getElementById("edaNorm");
        var swTxt = st.sw ? "Shapiro–Wilk <i>W</i> = " + st.sw.W.toFixed(3).replace(/^0/, "") + "，" + fmtP(st.sw.p) : "Shapiro–Wilk：樣本不足（n &lt; 3）無法計算";
        var skewTxt = st.skew != null ? "偏態係數 = " + st.skew.toFixed(2) + (st.skew > 1 ? "（高度右偏）" : st.skew > 0.5 ? "（中度右偏）" : st.skew < -1 ? "（高度左偏）" : "") : "偏態係數無法計算";
        var verdict = st.sw ? (st.sw.p < 0.05 ? "顯著偏離常態分布" : "未達顯著偏離常態") : "";
        normEl.innerHTML = '<p style="font-size:14px; line-height:1.75;">目前篩選（n = ' + list.length + "）觀測次數：" + swTxt + "；" + skewTxt + (verdict ? "，" + verdict : "") + "。<b>方法詮釋</b>：觀測次數分布右偏且非常態，故本頁全程採無母數檢定（Spearman、Kruskal–Wallis、Mann–Whitney U），迴歸分析則先以 log<sub>10</sub> 轉換觀測次數後再進行。</p>";
        var outEl = document.getElementById("outlierList");
        if (list.length >= 8) {
          var d = describe(list.map(function (b) { return b.obs; }));
          var lo = d.q1 - 1.5 * d.iqr, hi = d.q3 + 1.5 * d.iqr;
          var outs = list.filter(function (b) { return b.obs < lo || b.obs > hi; }).slice().sort(function (a, b) { return b.obs - a.obs; });
          outEl.innerHTML = outs.length
            ? '<p style="font-size:14px; line-height:1.75;">上界 ' + fmtVal(hi) + " 次，共 " + outs.length + " 種：" + outs.map(function (b) { return esc(b.zh) + "（" + b.obs + " 次）"; }).join("、") + "。可用上方「排除異常值」開關檢驗結論是否受其影響（敏感度分析）。</p>"
            : '<p style="font-size:14px;">目前篩選下無 Tukey 異常值。</p>';
        } else outEl.innerHTML = '<p style="font-size:14px;">樣本不足（n &lt; 8），暫不判定異常值。</p>';
      }
      function renderHist(list) {
        var el = document.getElementById("histChart");
        if (!el) return;
        var cap = document.getElementById("histCaption");
        if (!list.length) { el.innerHTML = '<p class="empty">目前篩選下沒有資料。</p>'; cap.textContent = ""; return; }
        var vals = list.map(function (b) { return b.obs; });
        var maxV = Math.max.apply(null, vals);
        var nb = 12, step = maxV / nb, counts = [], i;
        for (i = 0; i < nb; i++) counts.push(0);
        vals.forEach(function (v) { counts[Math.min(nb - 1, Math.floor(v / step))]++; });
        var maxC = Math.max.apply(null, counts);
        var W = 520, H = 190, L = 34, R = 8, T = 16, B = 28, iw = W - L - R, ih = H - T - B, bw = iw / nb;
        var s = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="觀測次數直方圖">';
        counts.forEach(function (cn, ci) {
          var bh = maxC ? cn / maxC * ih : 0;
          s += '<rect x="' + (L + bw * ci + 1.5) + '" y="' + (T + ih - bh) + '" width="' + (bw - 3) + '" height="' + bh + '" fill="var(--accent)" fill-opacity="0.75" rx="2"><title>' + Math.round(step * ci) + "–" + Math.round(step * (ci + 1)) + " 次：" + cn + " 種</title></rect>";
          if (cn > 0) s += '<text x="' + (L + bw * ci + bw / 2) + '" y="' + (T + ih - bh - 3) + '" text-anchor="middle" font-size="10.5" fill="var(--muted)">' + cn + "</text>";
        });
        s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + (T + ih) + '" y2="' + (T + ih) + '" stroke="var(--line)"/>';
        for (var t = 0; t <= nb; t += 3) s += '<text x="' + (L + bw * t) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="10.5" fill="var(--muted)">' + Math.round(step * t) + "</text>";
        s += '<text x="' + L + '" y="10" font-size="11" fill="var(--muted)">鳥種數（縱軸）／觀測次數（橫軸）</text></svg>';
        el.innerHTML = s;
        var topBird = list.slice().sort(function (a, b) { return b.obs - a.obs; })[0];
        cap.textContent = "每格寬約 " + Math.round(step) + " 次。分布集中在低觀測區間、右尾拉長（最高為" + topBird.zh + " " + topBird.obs + " 次），是典型的右偏分布。";
      }

      /* ================= 地圖檢視（三色圓點座標投影：熱點綠／回報橘／iNaturalist 藍） ================= */
      var mapLayerVis = { sight: true, reps: true, inat: true };
      function mapPoints(list) {
        var slugSet = {}; list.forEach(function (b) { slugSet[b.slug] = true; });
        var sight = DATA.sightings.filter(function (sg) { return slugSet[sg.slug] && sg.lat != null && sg.lng != null; });
        var reps = filteredReports().filter(function (r) { return r.lat != null && r.lng != null; });
        var inatWithCoord = DATA.inat.filter(function (o) { return o.lat != null && o.lng != null; });
        var inat = inatWithCoord.filter(function (o) { return !o.slug || slugSet[o.slug] || !birdBySlug(o.slug); });
        return { sight: sight, reps: reps, inat: inat, inatMiss: DATA.inat.length - inatWithCoord.length };
      }
      function renderMapLegend(p) {
        document.getElementById("mapLegend").innerHTML =
          '<span><span class="dotp" style="background:var(--accent)"></span>棲地熱點 ' + p.sight.length + " 筆" + (mapLayerVis.sight ? "" : "（已隱藏）") + "</span>" +
          '<span><span class="dotp" style="background:var(--warn)"></span>社群回報 ' + p.reps.length + " 筆" + (mapLayerVis.reps ? "" : "（已隱藏）") + "</span>" +
          '<span><span class="dotp" style="background:var(--res-winter)"></span>iNaturalist ' + p.inat.length + " 筆" + (mapLayerVis.inat ? "" : "（已隱藏）") + "</span>" +
          '<span style="color:var(--muted);">iNaturalist 另有 ' + p.inatMiss + " 筆缺座標未顯示；熱點點位經微幅偏移避免完全重疊</span>";
      }
      function renderMapDots(list, p) {
        var box = document.getElementById("mapBox");
        var W = 560, H = 380, L2 = 46, R = 12, T = 12, B = 28, iw = W - L2 - R, ih = H - T - B;
        var lng0 = 118.19, lng1 = 118.50, lat0 = 24.35, lat1 = 24.57;
        function X(lng) { return L2 + (lng - lng0) / (lng1 - lng0) * iw; }
        function Y(lat) { return T + ih - (lat - lat0) / (lat1 - lat0) * ih; }
        var s = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="金門三來源點位地圖（座標投影）">';
        s += '<rect x="' + L2 + '" y="' + T + '" width="' + iw + '" height="' + ih + '" fill="var(--surface2)" rx="8"/>';
        var gi, gv;
        for (gi = 0; gi <= 6; gi++) { gv = 118.20 + gi * 0.05; s += '<line x1="' + X(gv) + '" x2="' + X(gv) + '" y1="' + T + '" y2="' + (T + ih) + '" stroke="var(--line)" stroke-width="0.7"/><text x="' + X(gv) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="10" fill="var(--muted)">' + gv.toFixed(2) + "°E</text>"; }
        for (gi = 0; gi <= 3; gi++) { gv = 24.40 + gi * 0.05; s += '<line x1="' + L2 + '" x2="' + (L2 + iw) + '" y1="' + Y(gv) + '" y2="' + Y(gv) + '" stroke="var(--line)" stroke-width="0.7"/><text x="' + (L2 - 5) + '" y="' + (Y(gv) + 3) + '" text-anchor="end" font-size="10" fill="var(--muted)">' + gv.toFixed(2) + "°N</text>"; }
        if (mapLayerVis.sight) p.sight.forEach(function (pt, i) {
          var jx = ((i * 29) % 9 - 4) * 0.0011, jy = ((i * 17) % 9 - 4) * 0.0009;
          s += '<circle class="pt" data-slug="' + esc(pt.slug) + '" data-info="' + esc(pt.loc + "｜" + pt.zh + "（棲地熱點紀錄）") + '" cx="' + X(pt.lng + jx).toFixed(1) + '" cy="' + Y(pt.lat + jy).toFixed(1) + '" r="3.6" fill="var(--accent)" fill-opacity="0.5"><title>' + esc(pt.loc) + "｜" + esc(pt.zh) + "（棲地熱點紀錄）</title></circle>";
        });
        if (mapLayerVis.inat) p.inat.forEach(function (o) {
          s += '<circle class="pt" data-slug="' + esc(o.slug || "") + '" data-info="' + esc(o.zh + "｜" + o.date + "（iNaturalist 鳥訊）") + '" cx="' + X(o.lng).toFixed(1) + '" cy="' + Y(o.lat).toFixed(1) + '" r="4.8" fill="var(--res-winter)" fill-opacity="0.85" stroke="var(--surface)" stroke-width="1"><title>' + esc(o.zh) + "｜" + esc(o.date) + "（iNaturalist 鳥訊）</title></circle>";
        });
        if (mapLayerVis.reps) p.reps.forEach(function (r) {
          s += '<circle class="pt" data-slug="' + esc(r.slug) + '" data-info="' + esc(r.zh + "｜" + repTimeText(r) + "（社群回報）") + '" cx="' + X(r.lng).toFixed(1) + '" cy="' + Y(r.lat).toFixed(1) + '" r="5.4" fill="var(--warn)" fill-opacity="0.9" stroke="var(--surface)" stroke-width="1"><title>' + esc(r.zh) + "｜社群回報</title></circle>";
        });
        s += "</svg>";
        box.innerHTML = s;
        box.querySelectorAll(".pt").forEach(function (cn) {
          cn.addEventListener("click", function () {
            var info = cn.getAttribute("data-info"), slug = cn.getAttribute("data-slug");
            var has = slug && birdBySlug(slug);
            document.getElementById("mapInfo").textContent = "點位：" + info + (has ? "——已在下方跨資料集檢視開啟此鳥種明細。" : "");
            if (has) selectSpecies(slug, true);
          });
        });
      }
      function renderMap(list) {
        var box = document.getElementById("mapBox");
        if (!box || !DATA) return;
        var p = mapPoints(list);
        renderMapLegend(p);
        renderMapDots(list, p);
      }

      /* ================= 今日推薦賞鳥 ================= */
      function renderReco(list) {
        var el = document.getElementById("recoList"), meta = document.getElementById("recoMeta");
        if (!el) return;
        if (!list.length) { el.innerHTML = '<p class="empty">目前篩選下沒有可推薦的地點。</p>'; meta.textContent = ""; return; }
        var month = state.month > 0 ? state.month : parseInt(new Date().toLocaleString("en-US", { timeZone: "Asia/Taipei", month: "numeric" }), 10);
        var slugSet = {}, birdMap = {};
        list.forEach(function (b) { slugSet[b.slug] = true; birdMap[b.slug] = b; });
        var locSpecies = {};
        DATA.sightings.forEach(function (sg) {
          if (!slugSet[sg.slug]) return;
          if (!locSpecies[sg.loc]) locSpecies[sg.loc] = {};
          locSpecies[sg.loc][sg.slug] = true;
        });
        var recentSet = {};
        filteredReports().forEach(function (r) { recentSet[r.slug] = true; });
        DATA.inat.forEach(function (o) { if (o.slug) recentSet[o.slug] = true; });
        var cands = Object.keys(locSpecies).map(function (loc) {
          var slugs = Object.keys(locSpecies[loc]);
          var act = 0;
          slugs.forEach(function (sl) { var b = birdMap[sl]; if (b && b.mc) act += b.mc[month - 1] || 0; });
          var rec = slugs.filter(function (sl) { return recentSet[sl]; }).length;
          return { loc: loc, slugs: slugs, richness: slugs.length, act: act, rec: rec };
        });
        if (!cands.length) { el.innerHTML = '<p class="empty">目前篩選下沒有熱點地點可推薦。</p>'; return; }
        var maxRich = Math.max.apply(null, cands.map(function (c) { return c.richness; }));
        var maxAct = Math.max.apply(null, cands.map(function (c) { return c.act; }));
        if (maxAct === 0) maxAct = 1;
        var wxMul = 1, wxNotes = [];
        if (WX && WX.data) {
          if (WX.data.rainMm >= 1) { wxMul *= 0.8; wxNotes.push("目前有降雨（" + WX.data.rainMm + " mm），整體推薦分數已降權 20%——鳥類活動與觀察條件都會變差"); }
          if (WX.data.windSpeedMs >= 8) { wxMul *= 0.9; wxNotes.push("風速偏強（" + WX.data.windSpeedMs + " m/s），已降權 10%——小型鳥類較少活動於開闊處"); }
        }
        cands.forEach(function (c) {
          c.score = Math.round(100 * (0.4 * c.richness / maxRich + 0.3 * c.act / maxAct + 0.3 * (c.richness ? c.rec / c.richness : 0)) * wxMul);
        });
        cands.sort(function (a, b) { return b.score - a.score || b.richness - a.richness; });
        meta.textContent = "基準月份：" + month + " 月" + (state.month > 0 ? "（依月份滑桿）" : "（目前月份）") + (WX ? (WX.live ? "｜天氣：即時" : "｜天氣：快照") : "");
        var breedNote = (month >= 3 && month <= 7) ? '<p class="caption" style="color:var(--warn); font-weight:700; margin-top:8px;">' + month + ' 月為多數留鳥繁殖季（約 3–7 月），賞鳥請保持距離、不接近巢區與幼鳥，不使用回放誘鳥（SDG 8.9 永續觀光）。</p>' : "";
        el.innerHTML = breedNote + (wxNotes.length ? '<p class="caption" style="color:var(--warn); font-weight:700; margin-top:8px;">' + wxNotes.join("；") + "。</p>" : "") +
          cands.slice(0, 3).map(function (c, i) {
            var species = c.slugs.map(function (sl) { return birdMap[sl]; }).filter(Boolean).sort(function (a, b) { return b.obs - a.obs; }).slice(0, 6);
            var reason = "物種豐富度 " + c.richness + " 種、" + month + " 月觀測量合計 " + fmtNum(c.act) + " 次" +
              (c.rec > 0 ? "、近期有 " + c.rec + " 種出現在社群回報或 iNaturalist 鳥訊中" : "、近期回報較少，主要依豐富度與季節活躍度入選");
            return '<div class="reco"><div class="rt"><span class="rank-badge">' + (i + 1) + '</span><span class="rname">' + esc(c.loc) + '</span><span class="rscore">' + c.score + ' 分</span></div><p class="rreason">推薦理由：' + reason + '。</p><p class="rspecies">預期可見（依觀測次數）：' + species.map(function (b) { return esc(b.zh); }).join("、") + "</p></div>";
          }).join("");
      }

      /* ================= 新增檢定 APA 敘述 ================= */
      function renderAPA2(st) {
        var el = document.getElementById("apaText2");
        if (!el) return;
        var out = [], plain = [];
        if (st.chi) {
          var c = st.chi;
          var warnH = c.minE < 5 ? "惟最小期望次數為 " + c.minE.toFixed(2) + "（&lt; 5），卡方近似可能不準確，結果應保守詮釋，並建議合併類別後重驗。" : "";
          var warnT = c.minE < 5 ? "惟最小期望次數為 " + c.minE.toFixed(2) + "（< 5），卡方近似可能不準確，結果應保守詮釋，並建議合併類別後重驗。" : "";
          out.push("卡方獨立性檢定顯示，居留型態與熱點豐度等級（二分：rare／uncommon 為低、common／abundant 為高）之間" + (c.p < 0.05 ? "有" : "無") + "顯著相關，χ²(" + c.df + ", <i>N</i> = " + c.N + ") = " + fmt2(c.chi) + "，" + fmtP(c.p) + "，Cramér's <i>V</i> = " + fmtRho(c.V) + fmtCI(c.VCI) + "。" + warnH);
          plain.push("卡方獨立性檢定顯示，居留型態與熱點豐度等級（二分：rare／uncommon 為低、common／abundant 為高）之間" + (c.p < 0.05 ? "有" : "無") + "顯著相關，χ²(" + c.df + ", N = " + c.N + ") = " + fmt2(c.chi) + "，" + fmtPText(c.p) + "，Cramér's V = " + fmtRho(c.V) + fmtCI(c.VCI) + "。" + warnT);
        } else { out.push("卡方檢定：目前篩選下熱點紀錄不足或類別無變異，無法計算。"); plain.push("卡方檢定：目前篩選下熱點紀錄不足或類別無變異，無法計算。"); }
        if (st.reg) {
          var r = st.reg, mult = Math.pow(10, r.b).toFixed(2);
          out.push("線性迴歸以 log<sub>10</sub> 觀測次數為依變項、出現月份數與居留型態（留鳥為參照組）為預測變項，整體模型解釋力 <i>R</i>² = " + fmtRho(r.R2) + "；出現月份數的未標準化係數 <i>b</i> = " + r.b.toFixed(3) + "，<i>t</i>(" + r.df + ") = " + fmt2(r.t) + "，" + fmtP(r.p) + "，即主要出現月份每增加 1 個月，預測觀測次數約乘以 " + mult + " 倍。");
          plain.push("線性迴歸以 log10 觀測次數為依變項、出現月份數與居留型態（留鳥為參照組）為預測變項，整體模型解釋力 R² = " + fmtRho(r.R2) + "；出現月份數的未標準化係數 b = " + r.b.toFixed(3) + "，t(" + r.df + ") = " + fmt2(r.t) + "，" + fmtPText(r.p) + "，即主要出現月份每增加 1 個月，預測觀測次數約乘以 " + mult + " 倍。");
        } else { out.push("線性迴歸：目前篩選下樣本不足（需 n ≥ 12），無法計算。"); plain.push("線性迴歸：目前篩選下樣本不足（需 n ≥ 12），無法計算。"); }
        el.innerHTML = out.join(" ");
        el.setAttribute("data-plain", plain.join(" "));
      }

      /* ================= 匯出目前篩選 CSV（給 JASP） ================= */
      function csvCell(v) {
        v = String(v == null ? "" : v);
        return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
      }
      function exportCSV() {
        var list = currentList.slice().sort(function (a, b) { return b.obs - a.obs; });
        var head = ["slug", "name_zh", "residency", "residency_zh", "present_month_count", "obs_count", "log10_obs_count", "protection_level", "protected_status", "iucn_status", "is_alien", "peak_month"];
        var lines = [head.join(",")];
        list.forEach(function (b) {
          var peak = 1;
          for (var i = 1; i < 12; i++) if ((b.mc[i] || 0) > (b.mc[peak - 1] || 0)) peak = i + 1;
          var row = [b.slug, b.zh, b.res, RES_ZH[b.res], b.pmc, b.obs, parseFloat(Math.log10(Math.max(b.obs, 1)).toFixed(4)), b.pl, b.ps, b.iucn, b.alien, peak];
          lines.push(row.map(csvCell).join(","));
        });
        var blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
        var dateStr = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Taipei" });
        var resOn = RES_ORDER.filter(function (r) { return state.res[r]; }).length;
        var fname = "kinmen_birds_filtered_" + dateStr + "_n" + list.length + "_res" + resOn + (state.month > 0 ? "_m" + state.month : "") + (state.prot !== "all" ? "_" + state.prot : "") + (state.loc !== "all" ? "_loc" : "") + ".csv";
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = fname;
        document.body.appendChild(a);
        a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); document.body.removeChild(a); }, 400);
        var m = document.getElementById("exportMsg");
        m.textContent = "已下載 " + fname + "（" + list.length + " 種）";
        setTimeout(function () { m.textContent = ""; }, 5000);
      }

      /* ================= 辨識模型資料集（照片＋語音彙總快照） ================= */
      var modelApaPlain = "";
      function photoOf(b) { var p = MODEL_PHOTO[b.sci]; return p ? { kin: p[0], tr: p[1], tot: p[0] + p[1] } : null; }
      function audioOf(b) { var a = MODEL_AUDIO[b.sci]; return a ? { rec: a[0], len: a[1], seg: a[2], inModel: a[3] === 1 } : null; }
      function kvHTML(pairs) {
        return pairs.map(function (pr) {
          return "<div><div class='k'>" + pr[0] + "</div><div class='v'>" + pr[1] + "</div></div>";
        }).join("");
      }
      function renderModels(list) {
        var rows = [];
        list.forEach(function (b) {
          var p = photoOf(b), a = audioOf(b);
          if (p && a) rows.push({ b: b, p: p, a: a });
        });
        var photoEl = document.getElementById("photoStats");
        if (!rows.length) {
          photoEl.innerHTML = kvHTML([["模型資料", "目前篩選無對應鳥種"]]);
          document.getElementById("audioStats").innerHTML = "";
          document.getElementById("audioGaps").innerHTML = "";
          document.getElementById("photoHist").innerHTML = '<p class="empty">無資料。</p>';
          document.getElementById("photoStack").innerHTML = "";
          document.getElementById("photoNote").textContent = "";
          document.getElementById("mmScatter").innerHTML = '<p class="empty">無資料。</p>';
          document.getElementById("mmCorr").innerHTML = "";
          document.getElementById("apaModel").innerHTML = "目前篩選下無可分析的鳥種。";
          modelApaPlain = "";
          return;
        }
        /* ---- 照片模型 ---- */
        var tots = rows.map(function (r) { return r.p.tot; });
        var dTot = describe(tots);
        var sumTot = tots.reduce(function (x, y) { return x + y; }, 0);
        var sumKin = rows.reduce(function (x, r) { return x + r.p.kin; }, 0);
        var sumTr = rows.reduce(function (x, r) { return x + r.p.tr; }, 0);
        var trSp = rows.filter(function (r) { return r.p.tr > 0; });
        var maxRow = rows.slice().sort(function (x, y) { return y.p.tot - x.p.tot; })[0];
        var minRow = rows.slice().sort(function (x, y) { return x.p.tot - y.p.tot; })[0];
        photoEl.innerHTML = kvHTML([
          ["訓練影像總數", fmtNum(sumTot) + " 張"],
          ["每種中位數", fmtVal(dTot.med) + " 張"],
          ["最多", maxRow.b.zh + " " + fmtNum(maxRow.p.tot) + " 張"],
          ["最少", minRow.b.zh + " " + fmtNum(minRow.p.tot) + " 張"],
          ["不平衡比", (dTot.max / dTot.min).toFixed(1) + " 倍"],
          ["遷移擴充", trSp.length + " 種｜" + fmtNum(sumTr) + " 張"]
        ]);
        // 直方圖（每 50 張一箱）
        (function () {
          var W = 520, H = 190, L = 34, R = 8, T = 10, B = 26, iw = W - L - R, ih = H - T - B;
          var lo = Math.floor(dTot.min / 50) * 50, hi = Math.ceil((dTot.max + 1) / 50) * 50;
          var nb = Math.max(1, Math.round((hi - lo) / 50)), counts = [];
          for (var i = 0; i < nb; i++) counts.push(0);
          tots.forEach(function (v) { counts[Math.min(nb - 1, Math.floor((v - lo) / 50))]++; });
          var maxC = Math.max.apply(null, counts.concat([1]));
          var s = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="照片訓練影像數分布直方圖">';
          s += '<g class="grid"><line x1="' + L + '" x2="' + (W - R) + '" y1="' + (T + ih) + '" y2="' + (T + ih) + '"/></g>';
          counts.forEach(function (cn, ci) {
            var bw = iw / nb;
            var x = L + ci * bw, h = cn / maxC * ih;
            s += '<rect x="' + (x + 1.5) + '" y="' + (T + ih - h) + '" width="' + (bw - 3) + '" height="' + h + '" rx="3" fill="var(--accent)" fill-opacity="0.85"><title>' + (lo + ci * 50) + "–" + (lo + ci * 50 + 49) + " 張：" + cn + ' 種</title></rect>';
            if (cn) s += '<text x="' + (x + bw / 2) + '" y="' + (T + ih - h - 4) + '" text-anchor="middle" font-size="11" fill="var(--muted)">' + cn + "</text>";
            if (ci % 2 === 0) s += '<text x="' + (x + bw / 2) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11" fill="var(--muted)">' + (lo + ci * 50) + "</text>";
          });
          s += "</svg>";
          document.getElementById("photoHist").innerHTML = s;
        })();
        // 前 12 名堆疊長條
        (function () {
          var top = rows.slice().sort(function (x, y) { return y.p.tot - x.p.tot; }).slice(0, 12);
          var maxT = top.length ? top[0].p.tot : 1;
          document.getElementById("photoStack").innerHTML = top.map(function (r) {
            var kw = r.p.kin / maxT * 100, tw = r.p.tr / maxT * 100;
            return '<div class="locrow"><button type="button" class="lname" data-slug="' + esc(r.b.slug) + '">' + esc(r.b.zh) + '</button>' +
              '<div class="bar" style="display:flex;"><i style="width:' + kw + '%; background:var(--accent); border-radius:6px 0 0 6px;" title="金門在地 ' + r.p.kin + ' 張"></i>' +
              '<i style="width:' + tw + '%; background:var(--res-summer); border-radius:0 6px 6px 0;" title="遷移擴充 ' + r.p.tr + ' 張"></i></div>' +
              '<div class="lval">' + fmtNum(r.p.tot) + " 張</div></div>";
          }).join("");
          document.querySelectorAll("#photoStack button[data-slug]").forEach(function (btn) {
            btn.addEventListener("click", function () { selectSpecies(btn.getAttribute("data-slug"), true); });
          });
          var pureN = rows.length - trSp.length;
          document.getElementById("photoNote").textContent = "金門在地影像共 " + fmtNum(sumKin) + " 張（" + (sumKin / sumTot * 100).toFixed(1) + "%）；" + pureN + " 種完全使用金門在地影像，" + trSp.length + " 種以遷移學習擴充 " + fmtNum(sumTr) + " 張（" + (sumTr / sumTot * 100).toFixed(1) + "%）補足在地資料不足的物種。點鳥名查看明細。";
        })();
        /* ---- 語音模型 ---- */
        var recSum = rows.reduce(function (x, r) { return x + r.a.rec; }, 0);
        var lenSum = rows.reduce(function (x, r) { return x + r.a.len; }, 0);
        var segSum = rows.reduce(function (x, r) { return x + r.a.seg; }, 0);
        var covN = rows.filter(function (r) { return r.a.rec > 0; }).length;
        var inN = rows.filter(function (r) { return r.a.inModel; }).length;
        document.getElementById("audioStats").innerHTML = kvHTML([
          ["錄音總筆數", fmtNum(recSum) + " 筆"],
          ["涵蓋物種", covN + " 種"],
          ["進模型（≥ 4 筆）", inN + " 種"],
          ["錄音總時長", fmtNum(lenSum) + " 秒"],
          ["3 秒片段總數", fmtNum(segSum) + " 個"],
          ["每種錄音上限", "15 筆"]
        ]);
        (function () {
          var zero = rows.filter(function (r) { return r.a.rec === 0; });
          var low = rows.filter(function (r) { return r.a.rec > 0 && !r.a.inModel; });
          var h = "";
          function chipRow(title, arr, suffix) {
            if (!arr.length) return "";
            return "<p style='margin-top:8px; font-size:14px;'><b>" + title + "</b></p><div class='chipset'>" + arr.map(function (r) {
              return '<button type="button" class="spchip" data-slug="' + esc(r.b.slug) + '">' + esc(r.b.zh) + suffix(r) + "</button>";
            }).join("") + "</div>";
          }
          h += chipRow("零錄音物種（無任何 Xeno-canto 錄音）", zero, function () { return ""; });
          h += chipRow("錄音不足、未進模型（&lt; 4 筆）", low, function (r) { return "（" + r.a.rec + " 筆）"; });
          if (!h) h = '<p class="caption" style="margin-top:8px;">目前篩選內的物種皆有錄音且皆達進模型門檻。</p>';
          document.getElementById("audioGaps").innerHTML = h;
          document.querySelectorAll("#audioGaps button[data-slug]").forEach(function (btn) {
            btn.addEventListener("click", function () { selectSpecies(btn.getAttribute("data-slug"), true); });
          });
        })();
        // benchmark 表（全資料固定，不隨篩選變動）
        document.getElementById("benchBody").innerHTML = AUDIO_BENCH.map(function (r) {
          return "<tr><td class='nm'>" + esc(r[0]) + "</td><td class='num'>" + r[1].toFixed(4) + "</td><td class='num'>" + r[2].toFixed(4) + "</td><td class='num'>" + r[3].toFixed(4) + "</td></tr>";
        }).join("");
        /* ---- 多模態散佈＋相關 ---- */
        var spPO = spearman(rows.map(function (r) { return r.p.tot; }), rows.map(function (r) { return r.b.obs; }));
        var spAO = spearman(rows.map(function (r) { return r.a.rec; }), rows.map(function (r) { return r.b.obs; }));
        var spAP = spearman(rows.map(function (r) { return r.a.rec; }), rows.map(function (r) { return r.p.tot; }));
        (function () {
          var W = 720, H = 330, L = 44, R = 14, T = 12, B = 34, iw = W - L - R, ih = H - T - B;
          var maxX = Math.max.apply(null, tots.concat([100])) * 1.05;
          var medX = dTot.med;
          var recs = rows.map(function (r) { return r.a.rec; });
          var medY = describe(recs).med;
          function X(v) { return L + v / maxX * iw; }
          function Y(v) { return T + ih - v / 16 * ih; }
          var s = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="照片訓練量與語音錄音數散佈圖">';
          s += '<g class="grid">';
          [0, 4, 8, 12, 15].forEach(function (tv) { s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(tv) + '" y2="' + Y(tv) + '"/>'; });
          s += "</g>";
          s += '<line x1="' + X(medX) + '" x2="' + X(medX) + '" y1="' + T + '" y2="' + (T + ih) + '" stroke="var(--muted)" stroke-dasharray="5 4"/>';
          s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(medY) + '" y2="' + Y(medY) + '" stroke="var(--muted)" stroke-dasharray="5 4"/>';
          s += '<g class="axis">';
          [0, 4, 8, 12, 15].forEach(function (tv) { s += '<text x="' + (L - 6) + '" y="' + (Y(tv) + 4) + '" text-anchor="end">' + tv + "</text>"; });
          [0, 150, 300, 450, 600].forEach(function (tv) { if (tv <= maxX) s += '<text x="' + X(tv) + '" y="' + (H - 18) + '" text-anchor="middle">' + tv + "</text>"; });
          s += '<text x="' + (L + iw / 2) + '" y="' + (H - 3) + '" text-anchor="middle">照片訓練影像總數（張）</text>';
          s += '<text x="' + (X(medX) + 5) + '" y="' + (T + 12) + '">中位數 ' + fmtVal(medX) + " 張</text>";
          s += "</g>";
          rows.forEach(function (r, i) {
            var jit = (((i * 53) % 9) - 4) * 0.09;
            var cx = X(r.p.tot), cy = Y(Math.max(0, r.a.rec + jit));
            var zero = r.a.rec === 0;
            s += '<circle class="pt" data-slug="' + esc(r.b.slug) + '" cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + (zero ? 6 : 5) + '" fill="' + RES_COLOR[r.b.res] + '" fill-opacity="' + (zero ? 0.35 : 0.8) + '"' + (zero ? ' stroke="var(--bad)" stroke-width="1.6"' : "") + '><title>' + esc(r.b.zh) + "：照片 " + r.p.tot + " 張、語音 " + r.a.rec + " 筆、觀測 " + r.b.obs + " 次</title></circle>";
            if (zero || r === maxRow) s += '<text x="' + (cx + 8) + '" y="' + (cy + 4) + '" font-size="11.5" fill="var(--ink)">' + esc(r.b.zh) + "</text>";
          });
          s += "</svg>";
          var el = document.getElementById("mmScatter");
          el.innerHTML = s;
          el.querySelectorAll(".pt").forEach(function (c) {
            c.addEventListener("click", function () { selectSpecies(c.getAttribute("data-slug"), true); });
          });
        })();
        function corrCard(title, sp, note) {
          if (!sp) return { k: title, v: '<span class="na">樣本不足</span>', s: note };
          return { k: title, v: "ρ = " + fmtRho(sp.rho), s: fmtP(sp.p) + "｜" + sigHTML(sp.p) + (note ? "<br/>" + note : "") };
        }
        var ccards = [
          corrCard("Spearman：照片訓練量 × 觀測次數", spPO, "常被觀測到的物種，訓練影像也傾向較多"),
          corrCard("Spearman：語音錄音數 × 觀測次數", spAO, "每種上限 15 筆的天花板截斷壓縮變異，解讀保守"),
          corrCard("Spearman：語音錄音數 × 照片訓練量", spAP, "兩模態資料量未見同步增減")
        ];
        document.getElementById("mmCorr").innerHTML = ccards.map(function (c) {
          return '<div class="test"><div class="k">' + c.k + '</div><div class="v">' + c.v + '</div><div class="s">' + c.s + "</div></div>";
        }).join("");
        /* ---- 多模態 APA ---- */
        (function () {
          function rhoText(sp) { return sp ? "ρ(" + (sp.n - 2) + ") = " + fmtRho(sp.rho) + "，" + fmtPText(sp.p) : "樣本不足無法計算"; }
          function rhoHTML(sp) { return sp ? "ρ(" + (sp.n - 2) + ") = " + fmtRho(sp.rho) + "，" + fmtP(sp.p) : "樣本不足無法計算"; }
          var zeroNames = rows.filter(function (r) { return r.a.rec === 0; }).map(function (r) { return r.b.zh; });
          var h = "", plain = [];
          function sent(hh, tt) { plain.push(tt); return hh; }
          h += "<p>" + sent(
            "本研究另串接兩個辨識模型訓練資料集（彙總快照，非即時 API）：照片模型涵蓋 " + rows.length + " 種、訓練影像共 " + fmtNum(sumTot) + " 張（<i>Mdn</i> = " + fmtVal(dTot.med) + "），其中 " + trSp.length + " 種以遷移學習擴充 " + fmtNum(sumTr) + " 張；語音模型涵蓋 " + covN + " 種、錄音共 " + fmtNum(recSum) + " 筆，其中 " + inN + " 種達建模門檻（≥ 4 筆）。",
            "本研究另串接兩個辨識模型訓練資料集（彙總快照，非即時 API）：照片模型涵蓋 " + rows.length + " 種、訓練影像共 " + fmtNum(sumTot) + " 張（Mdn = " + fmtVal(dTot.med) + "），其中 " + trSp.length + " 種以遷移學習擴充 " + fmtNum(sumTr) + " 張；語音模型涵蓋 " + covN + " 種、錄音共 " + fmtNum(recSum) + " 筆，其中 " + inN + " 種達建模門檻（≥ 4 筆）。") + "</p>";
          h += "<p style='margin-top:8px;'>" + sent(
            "照片訓練影像總數與物種觀測次數的 Spearman 等級相關為 " + rhoHTML(spPO) + (spPO && spPO.p < 0.05 ? "，達統計顯著，顯示常被記錄的物種其照片訓練資料亦較多，呈弱至中等正相關" : "，未達統計顯著") + "。",
            "照片訓練影像總數與物種觀測次數的 Spearman 等級相關為 " + rhoText(spPO) + (spPO && spPO.p < 0.05 ? "，達統計顯著，顯示常被記錄的物種其照片訓練資料亦較多，呈弱至中等正相關" : "，未達統計顯著") + "。") + "</p>";
          h += "<p style='margin-top:8px;'>" + sent(
            "語音錄音數與觀測次數的相關為 " + rhoHTML(spAO) + (spAO && spAO.p < 0.05 ? "，達統計顯著" : "，未達統計顯著") + "；惟語音資料每種錄音上限為 15 筆，多數物種集中於上限值，天花板截斷效應壓縮了物種間變異，此未顯著結果不宜直接解讀為兩者無關。",
            "語音錄音數與觀測次數的相關為 " + rhoText(spAO) + (spAO && spAO.p < 0.05 ? "，達統計顯著" : "，未達統計顯著") + "；惟語音資料每種錄音上限為 15 筆，多數物種集中於上限值，天花板截斷效應壓縮了物種間變異，此未顯著結果不宜直接解讀為兩者無關。") + "</p>";
          h += "<p style='margin-top:8px;'>" + sent(
            "照片訓練量與語音錄音數之間的相關為 " + rhoHTML(spAP) + (spAP && spAP.p < 0.05 ? "，達統計顯著" : "，未達統計顯著") + "，兩種模態的資料量並未同步增減" + (zeroNames.length ? "；多模態短板方面，" + zeroNames.join("、") + " 在目前篩選下無任何語音錄音" : "") + "。",
            "照片訓練量與語音錄音數之間的相關為 " + rhoText(spAP) + (spAP && spAP.p < 0.05 ? "，達統計顯著" : "，未達統計顯著") + "，兩種模態的資料量並未同步增減" + (zeroNames.length ? "；多模態短板方面，" + zeroNames.join("、") + " 在目前篩選下無任何語音錄音" : "") + "。") + "</p>";
          document.getElementById("apaModel").innerHTML = h;
          modelApaPlain = plain.join("\n");
        })();
      }

      /* ================= 主渲染 ================= */
      var currentList = [];
      function renderAll() {
        if (!DATA) return;
        var f = filteredBirds();
        currentList = f.list;
        var st = computeStats(f.list);
        renderStats(f.list, st);
        renderBox(f.list);
        renderScatter(f.list);
        renderHeat(f.list);
        renderLocRank(f.list);
        renderSpList(f.list);
        renderReports();
        renderAPA(f.list, st, f.excluded);
        renderTests2(st);
        renderWarnings(f.list, st);
        renderEDA(f.list, st);
        renderModels(f.list);
        renderExternal(f.list);
        if (typeof renderSdg === "function") renderSdg(f.list);
        renderMap(f.list);
        renderReco(f.list);
        renderAPA2(st);
        document.getElementById("filterSummary").textContent = "目前條件：" + activeFilterText(f.list, f.excluded) + "｜納入 " + f.list.length + " 種" + (f.excluded ? "（異常值排除 " + f.excluded + " 種）" : "") + "。";
        if (state.selSpecies && birdBySlug(state.selSpecies)) renderDetailSpecies(state.selSpecies);
        else if (state.selLoc) renderDetailLocation(state.selLoc);
      }

      /* ================= 控制項 ================= */
      function buildResChips() {
        var el = document.getElementById("resChips");
        el.innerHTML = RES_ORDER.map(function (r) {
          return '<label class="chip"><input type="checkbox" data-res="' + r + '" checked /><span class="sw" style="background:' + RES_COLOR[r] + '"></span>' + RES_ZH[r] + "</label>";
        }).join("");
        el.querySelectorAll("input[data-res]").forEach(function (cb) {
          cb.addEventListener("change", function () { state.res[cb.getAttribute("data-res")] = cb.checked; renderAll(); });
        });
      }
      function buildLocationOptions() {
        var sel = document.getElementById("locSel");
        var agg = locationAgg(null);
        sel.innerHTML = '<option value="all">全部地點（' + agg.length + " 個）</option>" + agg.map(function (m) {
          return '<option value="' + esc(m.loc) + '">' + esc(m.loc) + "（" + m.richness + " 種）</option>";
        }).join("");
        sel.value = state.loc;
      }
      function resetFilters() {
        state.res = { resident: true, winter: true, summer: true, passage: true };
        state.prot = "all"; state.month = 0; state.minObs = 0; state.loc = "all";
        state.log = false; state.outliers = false;
        document.querySelectorAll("#resChips input").forEach(function (cb) { cb.checked = true; });
        document.getElementById("protSel").value = "all";
        document.getElementById("locSel").value = "all";
        document.getElementById("monthRange").value = 0;
        document.getElementById("obsRange").value = 0;
        document.getElementById("logToggle").checked = false;
        document.getElementById("outToggle").checked = false;
        syncRangeLabels();
        renderAll();
      }
      function syncRangeLabels() {
        document.getElementById("monthVal").textContent = state.month === 0 ? "全部月份" : state.month + " 月（僅主要出現於此月的鳥種）";
        document.getElementById("obsVal").textContent = state.minObs;
      }
      function wireControls() {
        document.getElementById("protSel").addEventListener("change", function (e) { state.prot = e.target.value; renderAll(); });
        document.getElementById("locSel").addEventListener("change", function (e) { state.loc = e.target.value; renderAll(); });
        document.getElementById("monthRange").addEventListener("input", function (e) { state.month = parseInt(e.target.value, 10); syncRangeLabels(); renderAll(); });
        document.getElementById("obsRange").addEventListener("input", function (e) { state.minObs = parseInt(e.target.value, 10); syncRangeLabels(); renderAll(); });
        document.getElementById("logToggle").addEventListener("change", function (e) { state.log = e.target.checked; renderAll(); });
        document.getElementById("outToggle").addEventListener("change", function (e) { state.outliers = e.target.checked; renderAll(); });
        document.getElementById("resetBtn").addEventListener("click", resetFilters);
        document.getElementById("refreshBtn").addEventListener("click", function () { loadData(); loadWeather(); loadExternal(); if (typeof loadSdg === "function") loadSdg(); });
        document.getElementById("boxObsBtn").addEventListener("click", function () { state.boxVar = "obs"; document.getElementById("boxObsBtn").className = "on"; document.getElementById("boxMonBtn").className = ""; renderAll(); });
        document.getElementById("boxMonBtn").addEventListener("click", function () { state.boxVar = "pmc"; document.getElementById("boxMonBtn").className = "on"; document.getElementById("boxObsBtn").className = ""; renderAll(); });
        document.getElementById("spSearch").addEventListener("input", function (e) { state.spQuery = e.target.value; renderSpList(currentList); });
        [["layerSight", "sight"], ["layerReps", "reps"], ["layerInat", "inat"]].forEach(function (pair) {
          var cb = document.getElementById(pair[0]);
          if (cb) cb.addEventListener("change", function () { mapLayerVis[pair[1]] = cb.checked; renderMap(currentList); });
        });
        document.getElementById("exportCsvBtn").addEventListener("click", exportCSV);
        document.getElementById("copyApaModelBtn").addEventListener("click", function () {
          var txt = modelApaPlain;
          var done = function () { var m = document.getElementById("copyMsgModel"); m.textContent = "已複製"; setTimeout(function () { m.textContent = ""; }, 2200); };
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, function () { fallbackCopy(txt); done(); });
          else { fallbackCopy(txt); done(); }
        });
        document.getElementById("copyApa2Btn").addEventListener("click", function () {
          var txt = document.getElementById("apaText2").getAttribute("data-plain") || "";
          var done = function () { var m = document.getElementById("copyMsg2"); m.textContent = "已複製"; setTimeout(function () { m.textContent = ""; }, 2200); };
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, function () { fallbackCopy(txt); done(); });
          else { fallbackCopy(txt); done(); }
        });
        document.getElementById("copyApaBtn").addEventListener("click", function () {
          var txt = document.getElementById("apaText").getAttribute("data-plain") || "";
          var done = function () { var m = document.getElementById("copyMsg"); m.textContent = "已複製"; setTimeout(function () { m.textContent = ""; }, 2200); };
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, function () { fallbackCopy(txt); done(); });
          else { fallbackCopy(txt); done(); }
        });
      }
      function fallbackCopy(txt) {
        var ta = document.createElement("textarea");
        ta.value = txt; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); } catch (e) { /* 剪貼簿不可用時忽略 */ }
        document.body.removeChild(ta);
      }

      /* ================= 啟動 ================= */
      buildResChips();
      wireControls();
      syncRangeLabels();
      loadData();
      loadWeather();
    
      /* ================= 外部開放資料：GBIF／TBIA／Open-Meteo 海洋 =================
         GBIF 與 Open-Meteo 允許瀏覽器跨域（CORS *），即時抓取、失敗退回快照。
         TBIA 公開 API 無 CORS 許可，瀏覽器無法直連：先嘗試本站 Worker 代理
         （/api/tbia-summary，部署後即時化），失敗則使用建置快照並標示時間。 */
      var EXT = {
        gbif: JSON.parse(JSON.stringify(EXT_SNAPSHOT.gbif)),
        tbia: JSON.parse(JSON.stringify(EXT_SNAPSHOT.tbia)),
        marine: JSON.parse(JSON.stringify(EXT_SNAPSHOT.marine)),
        live: { gbif: false, tbia: false, marine: false },
        fetchedAt: EXT_SNAPSHOT.fetchedAt
      };
      function extFetch(url) {
        var ctrl = ("AbortController" in window) ? new AbortController() : null;
        var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 20000) : null;
        return fetch(url, { headers: { "Accept": "application/json" }, signal: ctrl ? ctrl.signal : undefined }).then(function (r) {
          if (timer) clearTimeout(timer);
          if (!r.ok) throw new Error("HTTP " + r.status);
          return r.json();
        }, function (e) { if (timer) clearTimeout(timer); throw e; });
      }
      function loadExternal() {
        var poly = encodeURIComponent("POLYGON((118.18 24.33,118.58 24.33,118.58 24.58,118.18 24.58,118.18 24.33))");
        extFetch("https://api.gbif.org/v1/occurrence/search?taxonKey=212&geometry=" + poly + "&limit=0&facet=speciesKey&facet=month&facet=year&facetLimit=1000")
          .then(function (d) {
            var facets = {};
            (d.facets || []).forEach(function (f) { facets[f.field] = {}; f.counts.forEach(function (c) { facets[f.field][c.name] = c.count; }); });
            var species = {}, joined = 0;
            Object.keys(EXT_SNAPSHOT.gbif.keys).forEach(function (sci) {
              var c = facets.SPECIES_KEY ? facets.SPECIES_KEY[String(EXT_SNAPSHOT.gbif.keys[sci])] : null;
              if (c != null) { species[sci] = c; joined++; }
            });
            if (joined >= 90 && d.count > 0) {
              EXT.gbif.total = d.count; EXT.gbif.species = species;
              EXT.gbif.month = [1,2,3,4,5,6,7,8,9,10,11,12].map(function (m) { return (facets.MONTH && facets.MONTH[String(m)]) || 0; });
              EXT.live.gbif = true;
            }
          }).catch(function () { /* 退回快照 */ })
          .then(function () { if (DATA) renderExternal(currentList); });
        extFetch("https://marine-api.open-meteo.com/v1/marine?latitude=24.43&longitude=118.38&hourly=sea_level_height_msl,wave_height,sea_surface_temperature&forecast_days=3&timezone=Asia%2FTaipei")
          .then(function (d) {
            if (d && d.hourly && d.hourly.time && d.hourly.time.length) {
              EXT.marine = { lat: d.latitude, lng: d.longitude, time: d.hourly.time, sea: d.hourly.sea_level_height_msl, wave: d.hourly.wave_height, sst: d.hourly.sea_surface_temperature };
              EXT.live.marine = true;
            }
          }).catch(function () { /* 退回快照 */ })
          .then(function () { if (DATA) renderExternal(currentList); });
        Promise.all([0, 1, 2, 3, 4, 5].map(function (p) { return extFetch(API_BASE + "/tbia-summary?part=" + p); }))
          .then(function (parts) {
            var merged = { species: {} };
            parts.forEach(function (d) {
              if (!d) return;
              if (d.species) Object.keys(d.species).forEach(function (k) { merged.species[k] = d.species[k]; });
              if (d.total) { merged.total = d.total; merged.protected = d.protected; merged.years = d.years; merged.fetchedAt = d.fetchedAt; }
            });
            if (merged.total > 0 && Object.keys(merged.species).length >= 90) { EXT.tbia = merged; EXT.live.tbia = true; }
          }).catch(function () { /* 無代理或失敗：使用快照 */ })
          .then(function () { if (DATA) renderExternal(currentList); });
      }
      function extKv(el, items) {
        if (!el) return;
        el.innerHTML = items.map(function (it) {
          return "<div><div class='k'>" + it[0] + "</div><div class='v'" + (it[2] ? " style='font-size:14px;'" : "") + ">" + it[1] + "</div></div>";
        }).join("");
      }
      function tideExtremes() {
        var t = EXT.marine.time, sea = EXT.marine.sea, out = [];
        for (var i = 1; i < sea.length - 1; i++) {
          if (sea[i] == null || sea[i - 1] == null || sea[i + 1] == null) continue;
          if (sea[i] >= sea[i - 1] && sea[i] > sea[i + 1]) out.push({ i: i, type: "滿潮", time: t[i], h: sea[i] });
          else if (sea[i] <= sea[i - 1] && sea[i] < sea[i + 1]) out.push({ i: i, type: "乾潮", time: t[i], h: sea[i] });
        }
        return out;
      }
      function taipeiNowHour() {
        var parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Taipei", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hour12: false }).formatToParts(new Date());
        var m = {}; parts.forEach(function (p) { m[p.type] = p.value; });
        return m.year + "-" + m.month + "-" + m.day + "T" + (m.hour === "24" ? "00" : m.hour) + ":00";
      }
      function renderExternal(list) {
        var srcEl = document.getElementById("extSrc");
        if (!srcEl || !list) return;
        srcEl.textContent = "GBIF：" + (EXT.live.gbif ? "即時 API" : "快照（" + EXT.fetchedAt + "）") +
          "｜TBIA：" + (EXT.live.tbia ? "即時（Worker 代理）" : "快照（" + EXT.fetchedAt + "，無 CORS）") +
          "｜Open-Meteo：" + (EXT.live.marine ? "即時 API" : "快照（" + EXT.fetchedAt + "）");
        var gbSum = list.reduce(function (a, b) { return a + (EXT.gbif.species[b.sci] || 0); }, 0);
        var tbSum = list.reduce(function (a, b) { return a + (EXT.tbia.species[b.sci] || 0); }, 0);
        extKv(document.getElementById("gbifStats"), [
          ["矩形範圍鳥綱總紀錄", fmtNum(EXT.gbif.total) + " 筆"],
          ["目前篩選鳥種紀錄合計", fmtNum(gbSum) + " 筆"],
          ["串接主檔", list.filter(function (b) { return EXT.gbif.species[b.sci] != null; }).length + "／" + list.length + " 種"],
          ["資料狀態", EXT.live.gbif ? "即時 API" : "快照備援", true]
        ]);
        var yrs = EXT.tbia.years || {};
        extKv(document.getElementById("tbiaStats"), [
          ["金門縣鳥類總紀錄", fmtNum(EXT.tbia.total) + " 筆"],
          ["目前篩選鳥種紀錄合計", fmtNum(tbSum) + " 筆"],
          ["保育類紀錄", EXT.tbia.protected != null ? fmtNum(EXT.tbia.protected) + " 筆" : "—"],
          ["近五年年紀錄量", ["2022","2023","2024","2025","2026"].map(function (y) { return y + "：" + (yrs[y] != null ? fmtNum(yrs[y]) : "—"); }).join("｜"), true]
        ]);
        /* 季節型態對照 */
        var ourMonth = [0,0,0,0,0,0,0,0,0,0,0,0];
        list.forEach(function (b) { (b.mc || []).forEach(function (v, i) { ourMonth[i] += v || 0; }); });
        var gbMonth = EXT.gbif.month || [];
        var maxOur = Math.max.apply(null, ourMonth.concat([1])), maxGb = Math.max.apply(null, gbMonth.concat([1]));
        var W = 520, H = 190, L = 34, B = 26, T = 14, iw = W - L - 10, ih = H - T - B, bw = iw / 12;
        var svg = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="季節型態對照圖" style="width:100%;height:auto;">';
        for (var i = 0; i < 12; i++) {
          var x = L + i * bw;
          var h1 = ourMonth[i] / maxOur * ih, h2 = (gbMonth[i] || 0) / maxGb * ih;
          svg += '<rect x="' + (x + 2) + '" y="' + (T + ih - h1) + '" width="' + (bw / 2 - 3) + '" height="' + h1 + '" fill="var(--accent)"><title>' + (i + 1) + "月 本站：" + fmtNum(ourMonth[i]) + '</title></rect>';
          svg += '<rect x="' + (x + bw / 2) + '" y="' + (T + ih - h2) + '" width="' + (bw / 2 - 3) + '" height="' + h2 + '" fill="var(--warn)"><title>' + (i + 1) + "月 GBIF：" + fmtNum(gbMonth[i] || 0) + '</title></rect>';
          svg += '<text x="' + (x + bw / 2) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11" fill="var(--muted)">' + (i + 1) + "</text>";
        }
        svg += '<rect x="' + L + '" y="0" width="10" height="10" fill="var(--accent)"/><text x="' + (L + 14) + '" y="10" font-size="11" fill="var(--ink)">本站各月觀測（目前篩選）</text>';
        svg += '<rect x="' + (L + 210) + '" y="0" width="10" height="10" fill="var(--warn)"/><text x="' + (L + 224) + '" y="10" font-size="11" fill="var(--ink)">GBIF 各月紀錄</text></svg>';
        document.getElementById("extMonthChart").innerHTML = svg;
        var spMonth = spearman(ourMonth, gbMonth);
        document.getElementById("extMonthCaption").innerHTML = "兩系列各自以最大值正規化後並列（絕對量級不同，不可直接比高低）。月份排序 Spearman ρ(10) = " +
          (spMonth ? fmtRho(spMonth.rho) + "，" + fmtP(spMonth.p) : "—") +
          "：本站冬季（12–1 月）高峰明顯，GBIF 則呈雙峰（12 月與 4–5 月），差異可能反映本站觀測努力量集中於冬季、GBIF 彙整來源涵蓋春過境季調查，屬努力量偏差的跨來源證據。";
        /* 潮汐 */
        var nowH = taipeiNowHour();
        var idx = EXT.marine.time.indexOf(nowH);
        if (idx === -1) idx = EXT.marine.time.findIndex(function (t) { return t >= nowH; });
        if (idx === -1) idx = 0;
        var ex = tideExtremes().filter(function (e) { return e.i > idx; });
        var nextLow = ex.filter(function (e) { return e.type === "乾潮"; })[0];
        var nextHigh = ex.filter(function (e) { return e.type === "滿潮"; })[0];
        function hhmm(t) { return t ? t.slice(5, 10).replace("-", "/") + " " + t.slice(11, 16) : "—"; }
        extKv(document.getElementById("tideStats"), [
          ["目前海平面高度", EXT.marine.sea[idx] != null ? EXT.marine.sea[idx].toFixed(2) + " m" : "—"],
          ["下一個滿潮", nextHigh ? hhmm(nextHigh.time) + "（" + nextHigh.h.toFixed(2) + " m）" : "—", true],
          ["下一個乾潮", nextLow ? hhmm(nextLow.time) + "（" + nextLow.h.toFixed(2) + " m）" : "—", true],
          ["浪高／海溫", (EXT.marine.wave[idx] != null ? EXT.marine.wave[idx].toFixed(1) + " m" : "—") + "／" + (EXT.marine.sst[idx] != null ? EXT.marine.sst[idx].toFixed(1) + "°C" : "—")]
        ]);
        var sea48 = EXT.marine.sea.slice(Math.max(0, idx - 6), idx + 42);
        var t48 = EXT.marine.time.slice(Math.max(0, idx - 6), idx + 42);
        var sMin = Math.min.apply(null, sea48.filter(function (v) { return v != null; }).concat([0]));
        var sMax = Math.max.apply(null, sea48.filter(function (v) { return v != null; }).concat([1]));
        var pts = sea48.map(function (v, i) {
          var x = 30 + i / Math.max(sea48.length - 1, 1) * (W - 45);
          var y = 12 + (1 - (v - sMin) / Math.max(sMax - sMin, 0.1)) * (H - 52);
          return x.toFixed(1) + "," + y.toFixed(1);
        }).join(" ");
        var nowX = 30 + Math.min(6, idx) / Math.max(sea48.length - 1, 1) * (W - 45);
        document.getElementById("tideChart").innerHTML =
          '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="未來潮汐曲線" style="width:100%;height:auto;">' +
          '<polyline points="' + pts + '" fill="none" stroke="var(--res-winter)" stroke-width="2.5"/>' +
          '<line x1="' + nowX + '" y1="8" x2="' + nowX + '" y2="' + (H - 34) + '" stroke="var(--warn)" stroke-dasharray="4 3"/>' +
          '<text x="' + (nowX + 4) + '" y="18" font-size="11" fill="var(--ink)">現在</text>' +
          '<text x="30" y="' + (H - 16) + '" font-size="11" fill="var(--muted)">' + esc(hhmm(t48[0])) + "</text>" +
          '<text x="' + (W - 90) + '" y="' + (H - 16) + '" font-size="11" fill="var(--muted)">' + esc(hhmm(t48[t48.length - 1])) + "</text>" +
          '<text x="30" y="' + (H - 2) + '" font-size="11" fill="var(--muted)">海平面高度（m，含潮汐）未來約 48 小時；模式推估，非正式潮汐預報</text></svg>';
        document.getElementById("tideCaption").innerHTML = nextLow
          ? "賞鳥提示：水鳥多於退潮至乾潮前後在潮間帶覓食，下一個乾潮為 <b>" + hhmm(nextLow.time) + "</b>，建議乾潮前後 2 小時前往慈湖、浯江溪口等潮間帶熱點。" +
            (EXT.marine.wave[idx] != null && EXT.marine.wave[idx] > 1.5 ? " 目前浪高偏大（" + EXT.marine.wave[idx].toFixed(1) + " m），海岸賞鳥請注意安全。" : "")
          : "潮汐資料不足，無法推估下一個乾潮。";
        /* 跨來源對照表與相關 */
        var sorted = list.slice().sort(function (a, b) { return (EXT.gbif.species[b.sci] || 0) - (EXT.gbif.species[a.sci] || 0); }).slice(0, 10);
        document.getElementById("extTopBody").innerHTML = sorted.map(function (b) {
          return '<tr><td class="nm">' + esc(b.zh) + '</td><td class="num">' + fmtNum(b.obs) + '</td><td class="num">' + fmtNum(EXT.gbif.species[b.sci] || 0) + '</td><td class="num">' + fmtNum(EXT.tbia.species[b.sci] || 0) + "</td></tr>";
        }).join("");
        var spG = spearman(list.map(function (b) { return b.obs; }), list.map(function (b) { return EXT.gbif.species[b.sci] || 0; }));
        var spT = spearman(list.map(function (b) { return b.obs; }), list.map(function (b) { return EXT.tbia.species[b.sci] || 0; }));
        var spGT = spearman(list.map(function (b) { return EXT.gbif.species[b.sci] || 0; }), list.map(function (b) { return EXT.tbia.species[b.sci] || 0; }));
        function corrCard(k, sp) {
          return { k: k, v: sp ? "ρ(" + (sp.n - 2) + ") = " + fmtRho(sp.rho) : "—", s: sp ? fmtP(sp.p) + "｜" + sigHTML(sp.p) : "樣本不足" };
        }
        document.getElementById("extCorr").innerHTML = [
          corrCard("Spearman：本站觀測次數 × GBIF 紀錄", spG),
          corrCard("Spearman：本站觀測次數 × TBIA 紀錄", spT),
          corrCard("Spearman：GBIF × TBIA 紀錄", spGT)
        ].map(function (c) { return '<div class="test"><div class="k">' + c.k + '</div><div class="v">' + c.v + '</div><div class="s">' + c.s + "</div></div>"; }).join("");
        /* ===== 跨資料來源進階分析（六項） ===== */
        (function crossAnalysis() {
          var el = document.getElementById("crossAnalysis");
          if (!el || list.length < 10) { if (el) el.innerHTML = ""; return; }
          function gb(b) { return EXT.gbif.species[b.sci] || 0; }
          function tb(b) { return EXT.tbia.species[b.sci] || 0; }
          function top10(fn) { return list.slice().sort(function (a, b) { return fn(b) - fn(a); }).slice(0, 10); }
          function jaccard(a, b) {
            var sa = {}, inter = 0;
            a.forEach(function (x) { sa[x.slug] = true; });
            b.forEach(function (x) { if (sa[x.slug]) inter++; });
            return { inter: inter, j: inter / (a.length + b.length - inter) };
          }
          var tObs = top10(function (b) { return b.obs; }), tGb = top10(gb), tTb = top10(tb);
          var jOG = jaccard(tObs, tGb), jOT = jaccard(tObs, tTb), jGT = jaccard(tGb, tTb);
          /* 2 殘差落差：log10(本站) ~ log10(GBIF) */
          var pts = list.filter(function (b) { return b.obs > 0 && gb(b) > 0; })
            .map(function (b) { return { b: b, x: Math.log10(gb(b)), y: Math.log10(b.obs) }; });
          var mx = pts.reduce(function (a, p) { return a + p.x; }, 0) / pts.length;
          var my = pts.reduce(function (a, p) { return a + p.y; }, 0) / pts.length;
          var sxy = 0, sxx = 0;
          pts.forEach(function (p) { sxy += (p.x - mx) * (p.y - my); sxx += (p.x - mx) * (p.x - mx); });
          var slope = sxx ? sxy / sxx : 0, intercept = my - slope * mx;
          pts.forEach(function (p) { p.resid = p.y - (intercept + slope * p.x); });
          var residSorted = pts.slice().sort(function (a, b) { return b.resid - a.resid; });
          var residTop = residSorted.slice(0, 5), residBot = residSorted.slice(-5).reverse();
          function residList(arr) {
            return arr.map(function (p) {
              return esc(p.b.zh) + "（殘差 " + (p.resid >= 0 ? "+" : "") + p.resid.toFixed(2) + "，本站 " + fmtNum(p.b.obs) + "／GBIF " + fmtNum(gb(p.b)) + "）";
            }).join("、");
          }
          /* 3 居留型占比、4 保育類占比 */
          var RES_ZH = { resident: "留鳥", winter: "冬候鳥", summer: "夏候鳥", passage: "過境鳥" };
          var totObs = list.reduce(function (a, b) { return a + b.obs; }, 0) || 1;
          var totGb = list.reduce(function (a, b) { return a + gb(b); }, 0) || 1;
          var totTb = list.reduce(function (a, b) { return a + tb(b); }, 0) || 1;
          function share(fn, tot, pred) {
            return (list.filter(pred).reduce(function (a, b) { return a + fn(b); }, 0) / tot * 100).toFixed(1) + "%";
          }
          var resRows = ["resident", "winter", "summer", "passage"].map(function (r) {
            var pred = function (b) { return b.res === r; };
            if (!list.some(pred)) return "";
            return "<tr><td>" + RES_ZH[r] + "</td><td class=\"num\">" + share(function (b) { return b.obs; }, totObs, pred) +
              "</td><td class=\"num\">" + share(gb, totGb, pred) + "</td><td class=\"num\">" + share(tb, totTb, pred) + "</td></tr>";
          }).join("");
          var protPred = function (b) { return b.ps === "protected"; };
          var protRow = "<tr><td><b>保育類</b></td><td class=\"num\">" + share(function (b) { return b.obs; }, totObs, protPred) +
            "</td><td class=\"num\">" + share(gb, totGb, protPred) + "</td><td class=\"num\">" + share(tb, totTb, protPred) + "</td></tr>";
          /* 5 空間重疊：熱點 vs 公民回報／iNaturalist（全資料，不隨篩選） */
          var locMap = {};
          (DATA.sightings || []).forEach(function (s) {
            if (s.lat == null || s.lng == null) return;
            if (!locMap[s.loc]) locMap[s.loc] = { loc: s.loc, lat: s.lat, lng: s.lng, n: 0 };
            locMap[s.loc].n++;
          });
          var citizen = (DATA.reports || []).concat(DATA.inat || [])
            .filter(function (r) { return r.lat != null && r.lng != null; });
          function havKm(a, b) {
            var R = 6371, dLat = (b.lat - a.lat) * Math.PI / 180, dLng = (b.lng - a.lng) * Math.PI / 180;
            var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
            return 2 * R * Math.asin(Math.sqrt(h));
          }
          var locs = Object.keys(locMap).map(function (k) { return locMap[k]; });
          locs.forEach(function (L) {
            L.nearest = citizen.length ? Math.min.apply(null, citizen.map(function (c) { return havKm(L, c); })) : null;
          });
          var within1 = locs.filter(function (L) { return L.nearest != null && L.nearest <= 1; }).length;
          var farLocs = locs.filter(function (L) { return L.nearest != null && L.nearest > 2; })
            .sort(function (a, b) { return b.n - a.n; }).slice(0, 5);
          /* 6 模型資料 × 外部量 */
          var spPhotoGb = spearman(list.map(function (b) { var p = photoOf(b); return p ? p.tot : 0; }),
            list.map(gb));
          var spAudioGb = spearman(list.map(function (b) { var a = audioOf(b); return a ? a.rec : 0; }),
            list.map(gb));
          function spTxt(sp) { return sp ? "ρ(" + (sp.n - 2) + ") = " + fmtRho(sp.rho) + "，" + fmtP(sp.p) : "—"; }
          el.innerHTML =
            "<h3 style=\"margin:16px 0 8px;\">跨資料來源進階分析（目前篩選，空間重疊除外）</h3>" +
            "<div class=\"tests tests3\">" +
            "<div class=\"test\"><div class=\"k\">1 排名一致性：前 10 名重疊（Jaccard）</div>" +
            "<div class=\"v\">本站×GBIF " + jOG.inter + "/10（J = " + jOG.j.toFixed(2) + "）</div>" +
            "<div class=\"s\">本站×TBIA " + jOT.inter + "/10（J = " + jOT.j.toFixed(2) + "）；GBIF×TBIA " + jGT.inter + "/10（J = " + jGT.j.toFixed(2) + "）。三來源的常見種名單高度重疊。</div></div>" +
            "<div class=\"test\"><div class=\"k\">5 空間重疊：熱點 × 公民紀錄</div>" +
            "<div class=\"v\">" + within1 + "／" + locs.length + " 處熱點 1 公里內有公民紀錄</div>" +
            "<div class=\"s\">公民紀錄 = 社群回報＋iNaturalist 共 " + citizen.length + " 筆有座標。" +
            (farLocs.length ? "2 公里內無公民紀錄的熱點（依紀錄數）：" + farLocs.map(function (L) { return esc(L.loc) + "（" + L.n + " 筆，最近 " + L.nearest.toFixed(1) + " km）"; }).join("、") + "，可作 USR 公民參與推動的空白區。" : "所有熱點 2 公里內都有公民紀錄。") + "</div></div>" +
            "<div class=\"test\"><div class=\"k\">6 模型資料 × GBIF 紀錄量</div>" +
            "<div class=\"v\">照片 " + spTxt(spPhotoGb) + "</div>" +
            "<div class=\"s\">語音 " + spTxt(spAudioGb) + "（每種上限 15 筆截斷）。照片訓練量與外部常見程度的關聯強於語音，反映語音資料受截斷與錄音可得性限制。</div></div>" +
            "</div>" +
            "<div class=\"grid2\" style=\"margin-top:12px;\">" +
            "<div><h3>2 落差物種（log 本站對 log GBIF 迴歸殘差）</h3>" +
            "<p class=\"caption\">本站相對外部特別多：" + residList(residTop) + "。</p>" +
            "<p class=\"caption\">本站相對外部特別少：" + residList(residBot) + "。</p>" +
            "<p class=\"caption\">殘差為 log10 尺度，+0.30 約等於本站紀錄為迴歸預期值的 2 倍。落差可能來自金門在地特色、本站熱點偏好、辨識難度或覆蓋不足，屬探索性分析，不作因果推論。</p></div>" +
            "<div><h3>3＋4 居留型與保育類的紀錄占比</h3>" +
            "<table class=\"dtable\" style=\"margin-top:6px;\"><thead><tr><th>類群</th><th>本站</th><th>GBIF</th><th>TBIA</th></tr></thead><tbody>" +
            resRows + protRow + "</tbody></table>" +
            "<p class=\"caption\">占比以目前篩選鳥種的紀錄合計為分母；三來源空間範圍與收錄方式不同，占比差異反映來源的類群偏好（如過境鳥停留短、易被本站漏記），不可解讀為族群比例。</p></div>" +
            "</div>";
          window.__crossApa = "進階跨來源分析顯示，三來源前 10 名常見種重疊本站×GBIF " + jOG.inter + " 種（Jaccard J = " + jOG.j.toFixed(2) +
            "）、GBIF×TBIA " + jGT.inter + " 種（J = " + jGT.j.toFixed(2) + "）；" + locs.length + " 處熱點中 " + within1 +
            " 處於 1 公里內有公民紀錄（社群回報與 iNaturalist 合計 " + citizen.length + " 筆）；照片訓練量與 GBIF 紀錄量之 Spearman 相關為 " +
            (spPhotoGb ? "ρ(" + (spPhotoGb.n - 2) + ") = " + fmtRho(spPhotoGb.rho) + ", " + fmtPText(spPhotoGb.p) : "無法計算") + "。";
        })();
        function apaSp(sp) { return sp ? "ρ(" + (sp.n - 2) + ") = " + fmtRho(sp.rho) + ", " + fmtPText(sp.p) : "無法計算"; }
        var apa = "跨來源對照顯示，本站觀測次數與 GBIF 金門周邊紀錄量呈顯著正相關（" + apaSp(spG) + "），與 TBIA 金門縣紀錄量亦呈顯著正相關（" + apaSp(spT) +
          "），GBIF 與 TBIA 兩外部來源之間相關最高（" + apaSp(spGT) + "）。此結果表示三個來源對物種常見程度的排序大致一致，支持本站觀測次數作為相對常見程度指標的效度；惟三者來源重疊（同源自公民科學平台）且空間範圍不同，相關不構成獨立驗證，絕對筆數亦不可直接比較或相加。" + (window.__crossApa || "");
        var apaEl = document.getElementById("apaExt");
        apaEl.textContent = apa;
        apaEl.setAttribute("data-plain", apa);
      }
      document.getElementById("copyApaExtBtn").addEventListener("click", function () {
        var txt = document.getElementById("apaExt").getAttribute("data-plain") || "";
        var done = function () { var m = document.getElementById("copyMsgExt"); m.textContent = "已複製"; setTimeout(function () { m.textContent = ""; }, 2200); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, function () { fallbackCopy(txt); done(); });
        else { fallbackCopy(txt); done(); }
      });
      loadExternal();

      /* ================= SDG 對應（第十一資料集：聯合國 SDG API） ================= */
      var SDG_SNAPSHOT = {"world":[[1993,0.8064],[1994,0.8058],[1995,0.80495],[1996,0.80386],[1997,0.8025],[1998,0.80108],[1999,0.7992],[2000,0.79748],[2001,0.79591],[2002,0.79395],[2003,0.79241],[2004,0.7907],[2005,0.78903],[2006,0.78737],[2007,0.78572],[2008,0.78407],[2009,0.78179],[2010,0.77926],[2011,0.77708],[2012,0.77449],[2013,0.77228],[2014,0.77007],[2015,0.76784],[2016,0.76536],[2017,0.7629],[2018,0.7607],[2019,0.7583],[2020,0.75612],[2021,0.75387],[2022,0.75127],[2023,0.74902],[2024,0.74692],[2025,0.74491]],"eastAsia":[[1980,0.8735],[1981,0.87306],[1982,0.87258],[1983,0.87209],[1984,0.87181],[1985,0.87141],[1986,0.87095],[1987,0.87055],[1988,0.87018],[1989,0.86975],[1990,0.86937],[1991,0.86893],[1992,0.86848],[1993,0.86812],[1994,0.86769],[1995,0.86708],[1996,0.86627],[1997,0.86514],[1998,0.86398],[1999,0.86246],[2000,0.86128],[2001,0.85994],[2002,0.85859],[2003,0.85746],[2004,0.85612],[2005,0.85482],[2006,0.85358],[2007,0.85215],[2008,0.85024],[2009,0.84852],[2010,0.84639],[2011,0.84448],[2012,0.8421],[2013,0.84016],[2014,0.83799],[2015,0.83565],[2016,0.83341],[2017,0.83152],[2018,0.82906],[2019,0.82695],[2020,0.82472],[2021,0.82278],[2022,0.82031],[2023,0.81837],[2024,0.81645],[2025,0.8142]]};
      var SDG = { world: SDG_SNAPSHOT.world, eastAsia: SDG_SNAPSHOT.eastAsia, live: false };
      function sdgFetchSeries(area) {
        var url = "https://unstats.un.org/sdgapi/v1/sdg/Series/Data?seriesCode=ER_RSK_LST&areaCode=" + area + "&pageSize=100";
        return extFetch(url).then(function (d) {
          return (d.data || []).map(function (x) { return [Math.round(x.timePeriodStart), parseFloat(x.value)]; })
            .filter(function (p) { return isFinite(p[0]) && isFinite(p[1]); })
            .sort(function (a, b) { return a[0] - b[0]; });
        });
      }
      function loadSdg() {
        Promise.all([sdgFetchSeries("1"), sdgFetchSeries("30")]).then(function (r) {
          if (r[0].length && r[1].length) { SDG.world = r[0]; SDG.eastAsia = r[1]; SDG.live = true; }
        }).catch(function () {}).then(function () {
          var el = document.getElementById("sdgSrc");
          if (el) el.textContent = SDG.live ? "聯合國 SDG API：即時 API（指標 15.5.1 紅皮書指數）" : "聯合國 SDG API：快照（2026-12-17 擷取）";
          if (typeof currentList !== "undefined" && currentList && currentList.length) renderSdg(currentList);
          else if (DATA && DATA.birds) renderSdg(DATA.birds);
        });
      }
      function sdgCard(color, title, target, proxy, note) {
        return '<div class="test" style="border-top:6px solid ' + color + ';">' +
          '<div class="k" style="color:' + color + ';">' + title + '</div>' +
          '<div class="s" style="margin-top:4px;">' + target + '</div>' +
          '<div class="v" style="font-size:16px; margin-top:8px;">' + proxy + '</div>' +
          '<div class="s">' + note + '</div></div>';
      }
      function renderSdg(list) {
        if (!list || !list.length) return;
        var n = list.length;
        var prot = list.filter(function (b) { return b.ps === "protected"; }).length;
        var threat = list.filter(function (b) { return ["NT", "VU", "EN", "CR"].indexOf(b.iucn) >= 0; }).length;
        var alien = list.filter(function (b) { return b.alien; }).length;
        var mig = list.filter(function (b) { return b.res !== "resident"; }).length;
        var winter = list.filter(function (b) { return b.res === "winter"; }).length;
        var locs = {};
        if (DATA && DATA.sightings) DATA.sightings.forEach(function (s) { locs[s.loc] = true; });
        var locN = Object.keys(locs).length;
        var reps = DATA && DATA.reports ? DATA.reports.length : 0;
        var inatN = DATA && DATA.inat ? DATA.inat.length : 0;
        var pct = function (x) { return n ? (x / n * 100).toFixed(0) + "%" : "—"; };
        document.getElementById("sdgCards").innerHTML = [
          sdgCard("#56C02B", "SDG 15 陸域生態系（主要）", "15.5 遏止生物多樣性喪失（指標 15.5.1 紅皮書指數）｜15.1 重要棲地｜15.8 外來入侵種",
            "保育類 " + prot + " 種（" + pct(prot) + "）｜IUCN 近危以上 " + threat + " 種｜外來種 " + alien + " 種",
            "對應 RQ1–RQ4；熱點 " + locN + " 處。代理指標非官方紅皮書指數。"),
          sdgCard("#0A97D9", "SDG 14 海洋生態系", "14.2 沿海與海洋生態系永續管理",
            "潮間帶熱點監測＋即時潮汐（Open-Meteo）",
            "慈湖、浯江溪口等潮間帶為水鳥覓食棲地；對應 RQ4 與賞鳥推薦。"),
          sdgCard("#3F7E44", "SDG 13 氣候行動", "13.1 強化氣候災害調適與韌性（物候監測）",
            "遷徙性鳥種 " + mig + " 種（" + pct(mig) + "），其中冬候鳥 " + winter + " 種",
            "出現月份與季節型態為遷徙物候指標；對應 RQ1、RQ2 與天氣資料集。"),
          sdgCard("#FD9D24", "SDG 11 永續城市與社區", "11.7 安全、包容的綠地與公共空間",
            "社群回報 " + reps + " 筆｜iNaturalist 近期鳥訊 " + inatN + " 筆",
            "公民科學參與支持社區層級生物多樣性監測。"),
          sdgCard("#C5192D", "SDG 4 優質教育", "4.7 永續發展與全球公民教育",
            "鳥音融合準確率 .8524（BirdNET＋專屬 LR，benchmark 快照）；照片＋語音門控融合 .9459（同物種合成配對）",
            "互動儀表板與 AI 辨識為環境教育工具；對應 RQ5。"),
          sdgCard("#19486A", "SDG 17 夥伴關係", "17.18 提升資料能力與開放資料",
            "串接 11 個資料集（本站 API＋GBIF＋TBIA＋iNaturalist＋聯合國 SDG）",
            "跨來源對照（RQ6）檢驗開放資料一致性；筆數重疊不可相加。"),
          sdgCard("#A21942", "SDG 8.9 永續觀光（USR）", "8.9 推廣永續觀光，創造在地就業與文化／生態價值",
            "今日推薦賞鳥：依月份分流＋繁殖季保持距離提示",
            "分散賞鳥人潮、降低繁殖季干擾，連結金門生態旅遊與保育。")
        ].join("");
        renderSdgRli();
        var w = SDG.world[SDG.world.length - 1], e = SDG.eastAsia[SDG.eastAsia.length - 1];
        var apa = "本研究以聯合國永續發展目標（SDGs）為框架，主要對應 SDG 15（陸域生態系）之具體目標 15.5（遏止生物多樣性喪失），並延伸至 SDG 14、13、11、4 與 17。目前篩選之 " + n + " 種鳥類中，保育類 " + prot + " 種（" + pct(prot) + "）、IUCN 近危以上 " + threat + " 種、外來種 " + alien + " 種、遷徙性鳥種 " + mig + " 種，作為支持在地監測之代理指標。官方指標 15.5.1 紅皮書指數方面，聯合國 SDG 資料庫顯示全球指數於 " + w[0] + " 年為 " + w[1].toFixed(3) + "、東亞為 " + e[1].toFixed(3) + "，呈長期下降趨勢；臺灣永續發展目標指標 15.5.1（陸域脊椎動物紅皮書指數）2024 年為 0.8618。須注意代理指標與官方指標定義及範圍不同，不可互換，本研究結果僅支持監測與教育用途，不宣稱達成任一 SDG 目標。";
        var apaEl = document.getElementById("apaSdg");
        apaEl.textContent = apa;
        apaEl.setAttribute("data-plain", apa);
      }
      function renderSdgRli() {
        var el = document.getElementById("sdgRliChart");
        if (!el) return;
        var W = 520, H = 220, padL = 44, padR = 12, padT = 14, padB = 28;
        var all = SDG.world.concat(SDG.eastAsia);
        var x0 = Math.min.apply(null, all.map(function (p) { return p[0]; }));
        var x1 = Math.max.apply(null, all.map(function (p) { return p[0]; }));
        var y0 = 0.70, y1 = 0.90;
        var X = function (v) { return padL + (v - x0) / (x1 - x0) * (W - padL - padR); };
        var Y = function (v) { return padT + (y1 - v) / (y1 - y0) * (H - padT - padB); };
        var line = function (pts, color) {
          return '<polyline fill="none" stroke="' + color + '" stroke-width="2.5" points="' +
            pts.map(function (p) { return X(p[0]).toFixed(1) + "," + Y(p[1]).toFixed(1); }).join(" ") + '"/>';
        };
        var grid = [0.70, 0.75, 0.80, 0.85, 0.90].map(function (v) {
          return '<line x1="' + padL + '" y1="' + Y(v) + '" x2="' + (W - padR) + '" y2="' + Y(v) + '" stroke="var(--border)" stroke-width="1"/>' +
            '<text x="' + (padL - 6) + '" y="' + (Y(v) + 4) + '" font-size="11" text-anchor="end" fill="var(--muted)">' + v.toFixed(2) + '</text>';
        }).join("");
        var xticks = [1980, 1990, 2000, 2010, 2020, 2025].filter(function (v) { return v >= x0 && v <= x1; }).map(function (v) {
          return '<text x="' + X(v) + '" y="' + (H - 8) + '" font-size="11" text-anchor="middle" fill="var(--muted)">' + v + '</text>';
        }).join("");
        var w = SDG.world[SDG.world.length - 1], e = SDG.eastAsia[SDG.eastAsia.length - 1];
        el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="紅皮書指數趨勢圖">' + grid + xticks +
          line(SDG.eastAsia, "#0A97D9") + line(SDG.world, "#56C02B") +
          '<circle cx="' + X(w[0]) + '" cy="' + Y(w[1]) + '" r="4" fill="#56C02B"/>' +
          '<circle cx="' + X(e[0]) + '" cy="' + Y(e[1]) + '" r="4" fill="#0A97D9"/>' +
          '<text x="' + (padL + 4) + '" y="' + (padT + 6) + '" font-size="12" fill="#0A97D9">東亞 ' + e[0] + "：" + e[1].toFixed(3) + '</text>' +
          '<text x="' + (padL + 4) + '" y="' + (padT + 24) + '" font-size="12" fill="#56C02B">全球 ' + w[0] + "：" + w[1].toFixed(3) + '</text></svg>';
        document.getElementById("sdgRliCaption").textContent =
          "資料：聯合國 SDG API（指標 15.5.1，series ER_RSK_LST）" + (SDG.live ? "，即時抓取" : "，快照備援") +
          "。指數愈接近 1 表示滅絕風險愈低；全球與東亞皆長期下降，顯示生物多樣性喪失尚未遏止。臺灣不在聯合國資料庫國家列中，故以東亞與全球作脈絡對照。";
      }
      document.getElementById("copyApaSdgBtn").addEventListener("click", function () {
        var txt = document.getElementById("apaSdg").getAttribute("data-plain") || "";
        var done = function () { var m = document.getElementById("copyMsgSdg"); m.textContent = "已複製"; setTimeout(function () { m.textContent = ""; }, 2200); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, function () { fallbackCopy(txt); done(); });
        else { fallbackCopy(txt); done(); }
      });

      function loadWebAnalytics() {
        var el = document.getElementById("webAnalyticsBody");
        if (!el) return;
        fetch(API_BASE + "/web-analytics").then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) {
          var daily = (d.daily || []).slice(-14);
          var max = Math.max.apply(null, daily.map(function (x) { return x.pageviews; }).concat([1]));
          var bars = daily.map(function (x) {
            var hgt = Math.max(2, Math.round(x.pageviews / max * 48));
            return '<div style="flex:1; text-align:center;"><div title="' + x.date + '：' + x.pageviews + ' 次瀏覽" style="height:' + hgt + 'px; background:#0A97D9; border-radius:3px 3px 0 0; margin:0 1px;"></div><div style="font-size:10px; color:var(--muted);">' + x.date.slice(5) + '</div></div>';
          }).join("");
          var top = (d.topPages || []).slice(0, 5).map(function (p) {
            return '<li>' + p.path + '：' + p.pageviews.toLocaleString() + ' 次</li>';
          }).join("");
          el.innerHTML = '<div class="v" style="font-size:20px;">近 30 天瀏覽 ' + d.pageviews.toLocaleString() + ' 次・訪次 ' + d.visits.toLocaleString() + '</div>' +
            (daily.length ? '<div style="display:flex; align-items:flex-end; margin-top:10px;">' + bars + '</div>' : '<div style="margin-top:6px;">尚無瀏覽資料（追蹤剛啟用，瀏覽後數分鐘開始出現）。</div>') +
            (top ? '<div style="margin-top:8px;">熱門頁面<ul style="margin:4px 0 0 18px;">' + top + '</ul></div>' : '') +
            '<div style="margin-top:6px; color:var(--muted);">查詢時間：' + new Date(d.fetchedAt).toLocaleString("zh-TW") + '</div>';
        }).catch(function () {
          el.textContent = "目前無法取得瀏覽記錄（代理端點未回應），稍後重新整理再試。";
        });
      }
      loadWebAnalytics();
      loadSdg();

      /* ================= 頂部欄分頁 ================= */
      (function initTabs() {
        var byLabel = {
          "描述統計": "overview", "統計檢定結果": "overview", "進階檢定結果": "overview",
          "EDA 資料品質": "charts",
          "辨識模型資料集": "models",
          "外部開放資料": "external",
          "SDG 永續發展目標對應": "sdg", "USR 大學社會責任：在地問題與行動": "sdg",
          "跨資料集檢視": "species", "地圖檢視": "species",
          "APA 結果敘述": "apa", "方法與限制": "apa"
        };
        document.querySelectorAll("section[aria-label]").forEach(function (el) {
          var t = byLabel[el.getAttribute("aria-label")];
          if (t) el.setAttribute("data-tab-panel", t);
        });
        function gridOf(id, tab) {
          var el = document.getElementById(id);
          if (!el) return;
          var g = el.closest(".grid2") || el.closest("section");
          if (g) g.setAttribute("data-tab-panel", tab);
        }
        gridOf("wxCard", "overview");
        gridOf("boxChart", "charts");
        gridOf("heatmap", "charts");
        var warn = document.getElementById("warnBanner");
        if (warn) warn.setAttribute("data-tab-panel", "overview");
        var btns = Array.prototype.slice.call(document.querySelectorAll("#tabBar .tabbtn"));
        var panels = Array.prototype.slice.call(document.querySelectorAll("[data-tab-panel]"));
        function showTab(tab, push) {
          if (!btns.some(function (b) { return b.getAttribute("data-tab") === tab; })) tab = "overview";
          btns.forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-tab") === tab); });
          panels.forEach(function (p) { p.hidden = p.getAttribute("data-tab-panel") !== tab; });
          if (push && location.hash !== "#" + tab) history.replaceState(null, "", "#" + tab);
        }
        btns.forEach(function (b) {
          b.addEventListener("click", function () {
            showTab(b.getAttribute("data-tab"), true);
            document.getElementById("tabBar").scrollIntoView({ block: "start" });
          });
        });
        window.__showTab = showTab;
        window.addEventListener("hashchange", function () { showTab(location.hash.replace("#", ""), false); });
        showTab(location.hash.replace("#", "") || "overview", false);
      })();

      /* ================= RQ 導覽＋JASP 對照模式 ================= */
      (function initTour() {
        var steps = [
          { tab: "overview", title: "RQ1：居留型態與出現月份／觀測次數",
            body: "問題：不同居留型態（留鳥、冬候鳥、夏候鳥、過境鳥）的出現月份數與觀測次數是否不同？方法：Kruskal–Wallis 檢定（觀測次數右偏、非常態）。",
            jasp: "JASP 對照（預跑值，正式待核對）：出現月份 H(3) = 36.66，p < .001，ε² = .35；觀測次數 H(3) = 10.23，p = .017，ε² = .08。",
            concl: "結論：留鳥出現月份顯著多於其他三類（Holm 校正），符合留鳥全年在地、候鳥季節性出現的生態預期。" },
          { tab: "charts", title: "RQ2：出現月份數與觀測次數的相關",
            body: "問題：出現月份愈多的鳥種，觀測次數是否愈多？方法：Spearman 等級相關（散佈圖見本頁）。",
            jasp: "JASP 對照：ρ(98) = .46，p < .001。",
            concl: "結論：中度正相關；但觀測次數混雜賞鳥努力量，不能解讀為族群量。" },
          { tab: "overview", title: "RQ3：保育類與非保育類的觀測次數",
            body: "問題：保育類（16 種）是否比非保育類（84 種）更常被觀測？方法：Mann–Whitney U 檢定。",
            jasp: "JASP 對照：U = 656.50，p = .888，rank-biserial r = .02（若 JASP 顯示 687.50 為互補 U，屬正常）。",
            concl: "結論：無顯著差異——保育身分不代表更常被記錄，監測不能只靠熱門物種的紀錄量。" },
          { tab: "charts", title: "RQ4：居留型態與熱點豐度",
            body: "問題：居留型態與熱點豐度等級是否相關？方法：卡方獨立性檢定（237 筆熱點紀錄）。原始 4×4 最小期望次數 0.70 違反假設，合併為二分豐度 4×2。",
            jasp: "JASP 對照：χ²(3, N = 237) = 6.39，p = .094，Cramér's V = .16（只報合併版）。",
            concl: "結論：合併後未達顯著；地點排行顯示烈嶼陵水湖、慈湖等熱點豐富度最高，可作 USR 保育優先序依據。" },
          { tab: "models", title: "RQ5：辨識模型訓練資料與觀測次數",
            body: "問題：照片資料池／語音蒐集量與觀測次數是否相關？方法：Spearman 相關（照片資料池 19,397 張、語音彙總快照 1,394 筆（本機去重蒐集總量 1,365 筆））。",
            jasp: "JASP 對照：照片×觀測 ρ = .29，p = .004；語音×觀測 ρ = -.14，p = .173（語音每種上限 15 筆，截斷效應）。鳥音融合準確率 .8524。",
            concl: "結論：常見種照片較多，模型可能對稀有種較弱；語音受上限截斷，未顯著應保守解讀。" },
          { tab: "external", title: "RQ6：跨來源紀錄量對照（GBIF／TBIA）",
            body: "問題：本站觀測次數與外部開放資料的物種紀錄量排序是否一致？方法：Spearman 相關（GBIF 周邊矩形、TBIA 金門縣）。",
            jasp: "JASP 對照：本站×GBIF ρ = .71、本站×TBIA ρ = .71、GBIF×TBIA ρ = .97，皆 p < .001。",
            concl: "結論：排序高度一致，支持觀測次數作為相對常見程度指標；惟來源重疊，不構成獨立驗證，筆數不可相加。" },
          { tab: "sdg", title: "SDG 與 USR：從分析到在地行動",
            body: "框架：SDG 15（15.5.1 紅皮書指數）為主，延伸 14／13／11／4／17／8.9；USR 回應保育熱點優先序、賞鳥分流、生態教育三個金門在地問題。",
            jasp: "官方對照：紅皮書指數全球 2025 年 0.745、東亞 0.814（聯合國 SDG API 即時）；臺灣 15.5.1 為 0.8618（2024），範圍不同不可直接比較。",
            concl: "結論：代理指標支持監測與教育，不宣稱達成 SDG 目標；成效以回報筆數、監測覆蓋等過程指標量測。" }
        ];
        var idx = 0;
        var card = document.getElementById("tourCard");
        function render() {
          var s = steps[idx];
          document.getElementById("tourProg").textContent = "RQ 導覽 " + (idx + 1) + "／" + steps.length + "（JASP 數字為預跑值，正式以 JASP 核對為準）";
          document.getElementById("tourTitle").textContent = s.title;
          document.getElementById("tourBody").textContent = s.body;
          document.getElementById("tourJasp").textContent = s.jasp;
          document.getElementById("tourConcl").textContent = s.concl;
          document.getElementById("tourPrev").disabled = idx === 0;
          document.getElementById("tourNext").textContent = idx === steps.length - 1 ? "完成" : "下一步";
          if (window.__showTab) window.__showTab(s.tab, true);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
        document.getElementById("tourBtn").addEventListener("click", function () {
          idx = 0; card.hidden = false;
          var reset = document.getElementById("resetBtn");
          if (reset) reset.click();
          render();
        });
        document.getElementById("tourNext").addEventListener("click", function () {
          if (idx >= steps.length - 1) { card.hidden = true; return; }
          idx++; render();
        });
        document.getElementById("tourPrev").addEventListener("click", function () {
          if (idx > 0) { idx--; render(); }
        });
        document.getElementById("tourClose").addEventListener("click", function () { card.hidden = true; });
      })();

