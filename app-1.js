/* ================= 統計函式（無母數，含 ties 校正） ================= */
      function quantile(sorted, q) {
        if (!sorted.length) return NaN;
        var pos = (sorted.length - 1) * q, base = Math.floor(pos), rest = pos - base;
        return sorted[base] + (sorted[base + 1] !== undefined ? rest * (sorted[base + 1] - sorted[base]) : 0);
      }
      function describe(vals) {
        if (!vals.length) return null;
        var s = vals.slice().sort(function (a, b) { return a - b; });
        var q1 = quantile(s, 0.25), med = quantile(s, 0.5), q3 = quantile(s, 0.75);
        var mean = s.reduce(function (a, b) { return a + b; }, 0) / s.length;
        return { n: s.length, min: s[0], max: s[s.length - 1], q1: q1, med: med, q3: q3, iqr: q3 - q1, mean: mean };
      }
      /* 回傳 {ranks, tieSum}，tieSum = Σ(t³−t) */
      function rankAll(vals) {
        var idx = vals.map(function (v, i) { return [v, i]; }).sort(function (a, b) { return a[0] - b[0]; });
        var ranks = new Array(vals.length), tieSum = 0, i = 0;
        while (i < idx.length) {
          var j = i;
          while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++;
          var avg = (i + j) / 2 + 1, t = j - i + 1;
          if (t > 1) tieSum += t * t * t - t;
          for (var k = i; k <= j; k++) ranks[idx[k][1]] = avg;
          i = j + 1;
        }
        return { ranks: ranks, tieSum: tieSum };
      }
      /* 不完全 beta（連分數）→ t 分配雙尾 p */
      function betacf(a, b, x) {
        var MAXIT = 200, EPS = 3e-12, FPMIN = 1e-300;
        var qab = a + b, qap = a + 1, qam = a - 1;
        var c = 1, d = 1 - qab * x / qap;
        if (Math.abs(d) < FPMIN) d = FPMIN;
        d = 1 / d; var h = d;
        for (var m = 1; m <= MAXIT; m++) {
          var m2 = 2 * m;
          var aa = m * (b - m) * x / ((qam + m2) * (a + m2));
          d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN;
          c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN;
          d = 1 / d; h *= d * c;
          aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
          d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN;
          c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN;
          d = 1 / d; var del = d * c; h *= del;
          if (Math.abs(del - 1) < EPS) break;
        }
        return h;
      }
      function betainc(a, b, x) {
        if (x <= 0) return 0; if (x >= 1) return 1;
        var bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
        if (x < (a + 1) / (a + b + 2)) return bt * betacf(a, b, x) / a;
        return 1 - bt * betacf(b, a, 1 - x) / b;
      }
      function lgamma(x) {
        var c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.001208650973866179, -0.0005395239384953];
        var y = x, tmp = x + 5.5;
        tmp -= (x + 0.5) * Math.log(tmp);
        var ser = 1.000000000190015;
        for (var j = 0; j < 6; j++) ser += c[j] / ++y;
        return -tmp + Math.log(2.5066282746310005 * ser / x);
      }
      function tPValue(t, df) {
        var x = df / (df + t * t);
        return betainc(df / 2, 0.5, x);
      }
      /* 不完全 gamma → 卡方存活函數 */
      function gser(a, x) {
        var ap = a, sum = 1 / a, del = sum;
        for (var n = 0; n < 300; n++) { ap++; del *= x / ap; sum += del; if (Math.abs(del) < Math.abs(sum) * 1e-12) break; }
        return sum * Math.exp(-x + a * Math.log(x) - lgamma(a));
      }
      function gcf(a, x) {
        var FPMIN = 1e-300, b = x + 1 - a, c = 1 / FPMIN, d = 1 / b, h = d;
        for (var i = 1; i < 300; i++) {
          var an = -i * (i - a);
          b += 2; d = an * d + b; if (Math.abs(d) < FPMIN) d = FPMIN;
          c = b + an / c; if (Math.abs(c) < FPMIN) c = FPMIN;
          d = 1 / d; var del = d * c; h *= del;
          if (Math.abs(del - 1) < 1e-12) break;
        }
        return Math.exp(-x + a * Math.log(x) - lgamma(a)) * h;
      }
      function chiSquareSF(x, df) {
        if (x <= 0) return 1;
        var a = df / 2, xx = x / 2;
        return xx < a + 1 ? 1 - gser(a, xx) : gcf(a, xx);
      }
      function normSF(z) { // 常態存活函數（Abramowitz-Stegun 26.2.17 變體，用 erf 近似）
        var s = z < 0 ? -1 : 1, x = Math.abs(z) / Math.SQRT2;
        var t = 1 / (1 + 0.3275911 * x);
        var erf = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
        return 0.5 * (1 - s * erf);
      }
      function spearman(xs, ys) {
        var n = xs.length;
        if (n < 4) return null;
        var rx = rankAll(xs).ranks, ry = rankAll(ys).ranks;
        var mx = rx.reduce(function (a, b) { return a + b; }, 0) / n;
        var my = ry.reduce(function (a, b) { return a + b; }, 0) / n;
        var num = 0, dx = 0, dy = 0;
        for (var i = 0; i < n; i++) { num += (rx[i] - mx) * (ry[i] - my); dx += (rx[i] - mx) * (rx[i] - mx); dy += (ry[i] - my) * (ry[i] - my); }
        if (dx === 0 || dy === 0) return null;
        var rho = num / Math.sqrt(dx * dy);
        var p;
        if (Math.abs(rho) >= 1) p = 0;
        else { var t = rho * Math.sqrt((n - 2) / (1 - rho * rho)); p = tPValue(Math.abs(t), n - 2); }
        return { rho: rho, p: p, n: n };
      }
      function kruskalWallis(groups) { // groups: [{key, vals}]
        var gs = groups.filter(function (g) { return g.vals.length > 0; });
        var k = gs.length;
        var N = gs.reduce(function (a, g) { return a + g.vals.length; }, 0);
        if (k < 2 || N < 8) return null;
        var all = [], owner = [];
        gs.forEach(function (g, gi) { g.vals.forEach(function (v) { all.push(v); owner.push(gi); }); });
        var r = rankAll(all);
        var R = gs.map(function () { return 0; });
        owner.forEach(function (gi, i) { R[gi] += r.ranks[i]; });
        var H = 0;
        gs.forEach(function (g, gi) { H += R[gi] * R[gi] / g.vals.length; });
        H = 12 / (N * (N + 1)) * H - 3 * (N + 1);
        var C = 1 - r.tieSum / (N * N * N - N);
        if (C > 0) H = H / C;
        var df = k - 1;
        var eps2 = (H - k + 1) / (N - k);
        return { H: H, df: df, p: chiSquareSF(H, df), eps2: eps2, N: N, k: k };
      }
      function mannWhitney(a, b) { // 回傳群組 a 的 U（與 JASP 以第一組計 U 的慣例一致）
        var n1 = a.length, n2 = b.length;
        if (n1 < 2 || n2 < 2) return null;
        var all = a.concat(b);
        var r = rankAll(all);
        var R1 = 0; for (var i = 0; i < n1; i++) R1 += r.ranks[i];
        var U = R1 - n1 * (n1 + 1) / 2;
        var N = n1 + n2;
        var mu = n1 * n2 / 2;
        var varU = n1 * n2 * (N + 1) / 12 - n1 * n2 * r.tieSum / (12 * N * (N - 1));
        if (varU <= 0) return null;
        var z = (Math.abs(U - mu) - 0.5) / Math.sqrt(varU);
        var p = 2 * normSF(Math.abs(z));
        if (p > 1) p = 1;
        var rbc = 1 - 2 * U / (n1 * n2);
        return { U: U, p: p, rbc: rbc, n1: n1, n2: n2, z: z };
      }


      /* 效應量 bootstrap 95% CI（百分位法，2000 次，固定種子可重現） */
      function mulberry32(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
      function bootCI(estimates) {
        var v = estimates.filter(function (x) { return x !== null && isFinite(x); }).sort(function (x, y) { return x - y; });
        if (v.length < 100) return null;
        return [v[Math.floor(0.025 * v.length)], v[Math.min(v.length - 1, Math.floor(0.975 * v.length))]];
      }
      function resample(vals, rnd) { var out = []; for (var i = 0; i < vals.length; i++) out.push(vals[Math.floor(rnd() * vals.length)]); return out; }
      function kwEps2CI(groups) {
        var gs = groups.filter(function (g) { return g.vals.length > 0; });
        if (gs.length < 2) return null;
        var rnd = mulberry32(20261222), est = [];
        for (var i = 0; i < 2000; i++) {
          var r = kruskalWallis(gs.map(function (g) { return { key: g.key, vals: resample(g.vals, rnd) }; }));
          est.push(r ? Math.max(0, r.eps2) : null);
        }
        return bootCI(est);
      }
      function mwRbcCI(a, b) {
        if (a.length < 2 || b.length < 2) return null;
        var rnd = mulberry32(20261223), est = [];
        for (var i = 0; i < 2000; i++) {
          var r = mannWhitney(resample(a, rnd), resample(b, rnd));
          est.push(r ? r.rbc : null);
        }
        return bootCI(est);
      }
      function chiVCI(chi) {
        if (!chi || !chi.rows) return null;
        var cells = [];
        chi.rows.forEach(function (r, ri) { for (var i = 0; i < r.low; i++) cells.push([ri, 0]); for (var j = 0; j < r.high; j++) cells.push([ri, 1]); });
        var rnd = mulberry32(20261224), est = [], N = cells.length;
        for (var b = 0; b < 2000; b++) {
          var rows = chi.rows.map(function () { return { low: 0, high: 0 }; });
          for (var i = 0; i < N; i++) { var c = cells[Math.floor(rnd() * N)]; if (c[1] === 0) rows[c[0]].low++; else rows[c[0]].high++; }
          var colLow = rows.reduce(function (s, r) { return s + r.low; }, 0), colHigh = N - colLow;
          if (colLow === 0 || colHigh === 0) { est.push(null); continue; }
          var x2 = 0, ok = true;
          rows.forEach(function (r) { var rt = r.low + r.high; if (rt === 0) { ok = false; return; }
            [[r.low, colLow], [r.high, colHigh]].forEach(function (cell) { var e = rt * cell[1] / N; x2 += (cell[0] - e) * (cell[0] - e) / e; }); });
          est.push(ok ? Math.sqrt(x2 / N) : null);
        }
        return bootCI(est);
      }
      function fmtCI(ci) { return ci ? "，95% CI [" + fmtRho(ci[0]) + ", " + fmtRho(ci[1]) + "]" : ""; }

      /* ================= 新增統計：Shapiro–Wilk／偏態／卡方／迴歸 ================= */
      /* Acklam 反常態分位數（精度約 1e-9） */
      function normQuantile(p) {
        var a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
        var b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01];
        var c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
        var d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00];
        var plow = 0.02425, phigh = 1 - plow, q, r;
        if (p < plow) { q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
        if (p > phigh) { q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
        q = p - 0.5; r = q * q;
        return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
      }
      function polyC(cc, x) { var r = 0; for (var i = cc.length - 1; i >= 0; i--) r = r * x + cc[i]; return r; }
      /* Shapiro–Wilk 常態檢定（Royston AS R94，與 R／JASP 同一算法） */
      function shapiroWilk(vals) {
        var n = vals.length; if (n < 3 || n > 5000) return null;
        var x = vals.slice().sort(function (a, b) { return a - b; });
        var mean = x.reduce(function (a, b) { return a + b; }, 0) / n;
        var ss = 0; x.forEach(function (v) { ss += (v - mean) * (v - mean); });
        if (ss === 0) return null;
        var i, m = [];
        for (i = 0; i < n; i++) m.push(normQuantile((i + 1 - 0.375) / (n + 0.25)));
        var summ2 = 0; m.forEach(function (v) { summ2 += v * v; });
        var a = new Array(n);
        if (n === 3) { a = [-Math.SQRT1_2, 0, Math.SQRT1_2]; }
        else {
          var ssumm2 = Math.sqrt(summ2), rsn = 1 / Math.sqrt(n);
          var C1 = [0, 0.221157, -0.147981, -2.071190, 4.434685, -2.706056];
          var C2 = [0, 0.042981, -0.293762, -1.752461, 5.682633, -3.582633];
          var an = m[n - 1] / ssumm2 + polyC(C1, rsn), phi, sp;
          if (n > 20) {
            var an1 = m[n - 2] / ssumm2 + polyC(C2, rsn);
            phi = (summ2 - 2 * m[n - 1] * m[n - 1] - 2 * m[n - 2] * m[n - 2]) / (1 - 2 * an * an - 2 * an1 * an1);
            a[n - 1] = an; a[0] = -an; a[n - 2] = an1; a[1] = -an1;
            sp = Math.sqrt(phi);
            for (i = 2; i < n - 2; i++) a[i] = m[i] / sp;
          } else {
            phi = (summ2 - 2 * m[n - 1] * m[n - 1]) / (1 - 2 * an * an);
            a[n - 1] = an; a[0] = -an;
            sp = Math.sqrt(phi);
            for (i = 1; i < n - 1; i++) a[i] = m[i] / sp;
          }
        }
        var num = 0; for (i = 0; i < n; i++) num += a[i] * x[i];
        var W = num * num / ss; if (W > 1) W = 1; if (W < 0) W = 0;
        var p;
        if (n === 3) { p = (6 / Math.PI) * (Math.asin(Math.sqrt(W)) - Math.asin(Math.sqrt(0.75))); }
        else if (n <= 11) {
          var gamma = -2.273 + 0.459 * n;
          if (Math.log(1 - W) >= gamma) p = 1e-19;
          else {
            var y = -Math.log(gamma - Math.log(1 - W));
            var mu = polyC([0.544, -0.39978, 0.025054, -0.0006714], n);
            var sigma = Math.exp(polyC([1.3822, -0.77857, 0.062767, -0.0020322], n));
            p = normSF((y - mu) / sigma);
          }
        } else {
          var y2 = Math.log(1 - W), lnN = Math.log(n);
          var mu2 = polyC([-1.5861, -0.31082, -0.083751, 0.0038915], lnN);
          var sigma2 = Math.exp(polyC([-0.4803, -0.082676, 0.0030302], lnN));
          p = normSF((y2 - mu2) / sigma2);
        }
        if (p < 0) p = 0; if (p > 1) p = 1;
        return { W: W, p: p, n: n };
      }
      /* 偏態係數（動差比 m3 / m2^1.5） */
      function skewness(vals) {
        var n = vals.length; if (n < 3) return null;
        var mean = vals.reduce(function (a, b) { return a + b; }, 0) / n;
        var m2 = 0, m3 = 0;
        vals.forEach(function (v) { var d = v - mean; m2 += d * d; m3 += d * d * d; });
        m2 /= n; m3 /= n;
        if (m2 === 0) return null;
        return m3 / Math.pow(m2, 1.5);
      }
      /* 卡方檢定：居留型態 × 豐度二分（以熱點紀錄為分析單位，N = 納入紀錄筆數） */
      function chiSquareAbundance(list) {
        var slugSet = {}; list.forEach(function (b) { slugSet[b.slug] = true; });
        var rows = RES_ORDER.map(function (r) { return { key: r, low: 0, high: 0 }; });
        var N = 0;
        DATA.sightings.forEach(function (s) {
          if (!slugSet[s.slug]) return;
          var row = null;
          rows.forEach(function (r) { if (r.key === s.res) row = r; });
          if (!row) return;
          if (s.ab === "rare" || s.ab === "uncommon") row.low++;
          else if (s.ab === "common" || s.ab === "abundant") row.high++;
          else return;
          N++;
        });
        rows = rows.filter(function (r) { return r.low + r.high > 0; });
        if (rows.length < 2 || N === 0) return null;
        var colLow = rows.reduce(function (a, r) { return a + r.low; }, 0);
        var colHigh = rows.reduce(function (a, r) { return a + r.high; }, 0);
        if (colLow === 0 || colHigh === 0) return null;
        var chi = 0, minE = Infinity;
        rows.forEach(function (r) {
          var rt = r.low + r.high;
          [[r.low, colLow], [r.high, colHigh]].forEach(function (cell) {
            var e = rt * cell[1] / N;
            if (e < minE) minE = e;
            chi += (cell[0] - e) * (cell[0] - e) / e;
          });
        });
        var df = rows.length - 1;
        return { chi: chi, df: df, p: chiSquareSF(chi, df), V: Math.sqrt(chi / N), N: N, minE: minE, rows: rows };
      }
      /* 一般最小平方法（常態方程式 + Gauss–Jordan 求逆） */
      function olsFit(X, y) {
        var n = X.length, k = X[0].length, i, j, r;
        if (n <= k) return null;
        var XtX = [], Xty = [];
        for (i = 0; i < k; i++) { XtX.push([]); Xty.push(0); for (j = 0; j < k; j++) XtX[i].push(0); }
        for (r = 0; r < n; r++) for (i = 0; i < k; i++) { Xty[i] += X[r][i] * y[r]; for (j = 0; j < k; j++) XtX[i][j] += X[r][i] * X[r][j]; }
        var M = XtX.map(function (row, i2) { return row.concat(XtX.map(function (_, j2) { return i2 === j2 ? 1 : 0; })); });
        for (var c = 0; c < k; c++) {
          var p = c;
          for (r = c + 1; r < k; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
          if (Math.abs(M[p][c]) < 1e-12) return null;
          var tmp = M[c]; M[c] = M[p]; M[p] = tmp;
          var d = M[c][c];
          for (j = 0; j < 2 * k; j++) M[c][j] /= d;
          for (r = 0; r < k; r++) { if (r === c) continue; var f = M[r][c]; if (f !== 0) for (j = 0; j < 2 * k; j++) M[r][j] -= f * M[c][j]; }
        }
        var inv = M.map(function (row) { return row.slice(k); });
        var beta = Xty.map(function (_, i2) { return inv[i2].reduce(function (a, v, j2) { return a + v * Xty[j2]; }, 0); });
        var ybar = y.reduce(function (a, b) { return a + b; }, 0) / n;
        var ssr = 0, sst = 0;
        for (r = 0; r < n; r++) {
          var yh = 0; for (j = 0; j < k; j++) yh += X[r][j] * beta[j];
          ssr += (y[r] - yh) * (y[r] - yh); sst += (y[r] - ybar) * (y[r] - ybar);
        }
        if (sst === 0) return null;
        var df = n - k, s2 = ssr / df;
        var se = beta.map(function (_, i2) { return Math.sqrt(Math.max(s2 * inv[i2][i2], 0)); });
        return { beta: beta, se: se, R2: 1 - ssr / sst, df: df, n: n };
      }
      /* 線性迴歸：log10(obs) ~ present_month_count + residency（留鳥為參照組） */
      function logRegression(list) {
        if (list.length < 12) return null;
        var cats = RES_ORDER.filter(function (r) { return r !== "resident" && list.some(function (b) { return b.res === r; }); });
        var X = list.map(function (b) {
          var row = [1, b.pmc];
          cats.forEach(function (c) { row.push(b.res === c ? 1 : 0); });
          return row;
        });
        var y = list.map(function (b) { return Math.log10(Math.max(b.obs, 1)); });
        var fit = olsFit(X, y);
        if (!fit || !(fit.se[1] > 0)) return null;
        var t = fit.beta[1] / fit.se[1];
        return { R2: fit.R2, b: fit.beta[1], se: fit.se[1], t: t, p: tPValue(Math.abs(t), fit.df), df: fit.df, n: fit.n, cats: cats };
      }

      /* ================= 格式化 ================= */
      function fmt2(x) { return (Math.round(x * 100) / 100).toFixed(2); }
      function fmtNum(x) { return Math.round(x).toLocaleString("en-US"); }
      function fmtVal(x) { return x % 1 ? x.toFixed(1) : fmtNum(x); }
      function fmtP(p) {
        if (p === null || p === undefined || isNaN(p)) return "—";
        if (p < 0.001) return "<i>p</i> &lt; .001";
        var s = p.toFixed(3);
        return "<i>p</i> = " + (s.charAt(0) === "0" ? s.slice(1) : s);
      }
      function fmtPText(p) {
        if (p < 0.001) return "p < .001";
        var s = p.toFixed(3);
        return "p = " + (s.charAt(0) === "0" ? s.slice(1) : s);
      }
      function fmtRho(r) { var s = Math.abs(r).toFixed(2); return (r < 0 ? "−" : "") + (s.charAt(0) === "0" ? s.slice(1) : s); }
      function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
      function nowTW() {
        return new Date().toLocaleString("zh-TW", { timeZone: "Asia/Taipei", hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" });
      }

      /* ================= 資料載入（API 優先，失敗退回快照） ================= */
      function normalizeLiveBirds(arr) {
        return arr.map(function (b) {
          var pl = b.twProtectionLevel || "none";
          return {
            slug: b.slug, zh: b.nameZh, en: b.nameEn, sci: b.scientificName, fam: b.familyZh,
            res: b.residency, pmc: (b.presentMonths || []).length, pm: b.presentMonths || [],
            obs: b.obsCount, pl: pl, ps: pl === "none" ? "unprotected" : "protected",
            iucn: b.iucnStatus, alien: b.isAlien ? 1 : 0, mc: b.monthCounts || []
          };
        });
      }
      function normalizeLiveSightings(arr, birdMap) {
        return arr.map(function (s) {
          var b = birdMap[s.birdSlug];
          return { loc: s.locationName, slug: s.birdSlug, zh: s.nameZh, res: s.residency, ps: b ? b.ps : "unprotected", ab: s.abundance, sc: { abundant: 4, common: 3, uncommon: 2, rare: 1 }[s.abundance] || 0, lat: s.lat, lng: s.lng, hab: s.habitatType || "" };
        });
      }
      function normalizeLiveInat(arr) {
        return arr.map(function (o) {
          return { id: String(o.obsId), date: o.observedOn, slug: o.birdSlug || null, zh: o.nameZh, sci: o.scientificName, place: o.placeGuess, ob: o.obscured ? 1 : 0, lat: o.lat, lng: o.lng, uri: o.uri, observer: o.observerName || "" };
        });
      }
      function normalizeLiveReports(arr) {
        return arr.map(function (r) {
          return { id: r.id, slug: r.birdSlug, zh: r.nameZh, lat: r.lat, lng: r.lng, at: r.observedAt, cnt: r.count || 0, ob: r.observerName || "", notes: r.notes || "", photo: r.photoKey ? 1 : 0, audio: r.audioKey ? 1 : 0, like: r.likeCount || 0, cmt: r.commentCount || 0 };
        }).sort(function (a, b) { return a.at < b.at ? 1 : -1; });
      }
      /* 回報觀測時間以 Asia/Taipei 呈現與取月份（observedAt 為 UTC ISO 字串） */
      function repDate(d) { return new Date(d.at); }
      function repTimeText(r) {
        var d = repDate(r);
        if (isNaN(d)) return esc(String(r.at || "").slice(0, 10));
        return d.toLocaleString("zh-TW", { timeZone: "Asia/Taipei", hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
      }
      function repMonth(r) {
        var d = repDate(r);
        if (isNaN(d)) return parseInt(String(r.at || "").slice(5, 7), 10) || 0;
        return parseInt(d.toLocaleString("en-US", { timeZone: "Asia/Taipei", month: "numeric" }), 10);
      }
      function fetchJSON(url) {
        var ctrl = ("AbortController" in window) ? new AbortController() : null;
        var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 15000) : null;
        function done() { if (timer) clearTimeout(timer); }
        /* 加上時間戳參數並禁用快取：API 回應帶 max-age=300，修復 CORS 前被瀏覽器
           快取住的舊回應（沒有跨域許可）會讓修復後仍被擋下，故每次都繞過快取。 */
        var bust = (url.indexOf("?") === -1 ? "?" : "&") + "_=" + Date.now();
        return fetch(url + bust, { headers: { "Accept": "application/json" }, cache: "no-store", signal: ctrl ? ctrl.signal : undefined }).then(function (r) {
          done();
          if (!r.ok) throw new Error("HTTP " + r.status);
          return r.json();
        }, function (err) { done(); throw err; });
      }
      function failReason(r) {
        if (r.status === "rejected") {
          var e = r.reason;
          if (e && e.name === "AbortError") return "連線逾時（15 秒）";
          return e && e.message ? e.message : String(e);
        }
        return "回應格式異常（非預期格式）";
      }
      function loadData() {
        var pill = document.getElementById("srcPill"), pillText = document.getElementById("srcPillText"), meta = document.getElementById("srcMeta");
        pillText.textContent = "資料載入中…"; meta.textContent = "正在連線正式 API…";
        var t0 = nowTW();
        Promise.allSettled([
          fetchJSON(API_BASE + "/birds"),
          fetchJSON(API_BASE + "/sightings"),
          fetchJSON(API_BASE + "/inat-live"),
          fetchJSON(API_BASE + "/reports")
        ]).then(function (res) {
          var liveParts = [], snapParts = [], failWhys = [];
          var birds, sightings, inat, reports;
          if (res[0].status === "fulfilled" && Array.isArray(res[0].value) && res[0].value.length) { birds = normalizeLiveBirds(res[0].value); liveParts.push("鳥種主檔"); }
          else { birds = FALLBACK.birds; snapParts.push("鳥種主檔"); failWhys.push(failReason(res[0])); }
          var birdMap = {}; birds.forEach(function (b) { birdMap[b.slug] = b; });
          if (res[1].status === "fulfilled" && Array.isArray(res[1].value) && res[1].value.length) { sightings = normalizeLiveSightings(res[1].value, birdMap); liveParts.push("熱點紀錄"); }
          else { sightings = FALLBACK.sightings; snapParts.push("熱點紀錄"); failWhys.push(failReason(res[1])); }
          if (res[2].status === "fulfilled" && Array.isArray(res[2].value)) { inat = normalizeLiveInat(res[2].value); liveParts.push("iNaturalist 鳥訊"); }
          else { inat = FALLBACK.inat; snapParts.push("iNaturalist 鳥訊"); failWhys.push(failReason(res[2])); }
          if (res[3].status === "fulfilled" && Array.isArray(res[3].value)) { reports = normalizeLiveReports(res[3].value); liveParts.push("社群回報"); }
          else { reports = FALLBACK.reports; snapParts.push("社群回報"); failWhys.push(failReason(res[3])); }
          var allLive = snapParts.length === 0;
          DATA = { birds: birds, sightings: sightings, inat: inat, reports: reports, live: allLive, partial: !allLive && liveParts.length > 0 };
          pill.className = "pill " + (allLive ? "live" : "snap");
          pillText.textContent = allLive ? "即時 API 資料" : (liveParts.length ? "部分即時、部分快照備援" : "CSV 快照備援（API 連線失敗）");
          META_BASE = "擷取時間：" + t0 + "（Asia/Taipei）｜鳥種 " + birds.length + " 種｜熱點 " + sightings.length + " 筆｜即時鳥訊 " + inat.length + " 筆｜社群回報 " + reports.length + " 筆" +
            (snapParts.length ? "｜使用快照：" + snapParts.join("、") + "（快照擷取於 " + FALLBACK.fetchedAt + (snapParts.indexOf("社群回報") !== -1 ? "；社群回報快照擷取於 " + FALLBACK.reportsAt : "") + "）｜連線失敗原因：" + failWhys[0] : "｜來源：kinmen-birds-api 正式端點");
          updateMeta();
          buildLocationOptions();
          renderAll();
          renderInat();
        });
      }

      /* ================= 篩選管線 ================= */
      function locSlugSet(loc) {
        var set = {};
        DATA.sightings.forEach(function (s) { if (s.loc === loc) set[s.slug] = true; });
        return set;
      }
      function filteredBirds() {
        var locSet = state.loc === "all" ? null : locSlugSet(state.loc);
        var list = DATA.birds.filter(function (b) {
          if (!state.res[b.res]) return false;
          if (state.prot === "protected" && b.ps !== "protected") return false;
          if (state.prot === "unprotected" && b.ps !== "unprotected") return false;
          if ((state.prot === "I" || state.prot === "II" || state.prot === "III") && b.pl !== state.prot) return false;
          if (state.month > 0 && b.pm.indexOf(state.month) === -1) return false;
          if (b.obs < state.minObs) return false;
          if (locSet && !locSet[b.slug]) return false;
          return true;
        });
        var excluded = 0;
        if (state.outliers && list.length >= 8) {
          var d = describe(list.map(function (b) { return b.obs; }));
          var lo = d.q1 - 1.5 * d.iqr, hi = d.q3 + 1.5 * d.iqr;
          var kept = list.filter(function (b) { return b.obs >= lo && b.obs <= hi; });
          excluded = list.length - kept.length;
          list = kept;
        }
        return { list: list, excluded: excluded };
      }
      /* 社群回報依目前篩選過濾：以 birdSlug 對應鳥種屬性（居留型態／保育／地點），月份以回報觀測時間（Asia/Taipei）計 */
      function filteredReports() {
        if (!DATA || !DATA.reports) return [];
        var locSet = state.loc === "all" ? null : locSlugSet(state.loc);
        return DATA.reports.filter(function (r) {
          var b = birdBySlug(r.slug);
          if (!b) return false;
          if (!state.res[b.res]) return false;
          if (state.prot === "protected" && b.ps !== "protected") return false;
          if (state.prot === "unprotected" && b.ps !== "unprotected") return false;
          if ((state.prot === "I" || state.prot === "II" || state.prot === "III") && b.pl !== state.prot) return false;
          if (state.month > 0 && repMonth(r) !== state.month) return false;
          if (locSet && !locSet[r.slug]) return false;
          return true;
        }).slice().sort(function (a, b2) { return a.at < b2.at ? 1 : -1; });
      }
      function computeStats(list) {
        var obsD = describe(list.map(function (b) { return b.obs; }));
        var monD = describe(list.map(function (b) { return b.pmc; }));
        var sp = list.length ? spearman(list.map(function (b) { return b.pmc; }), list.map(function (b) { return b.obs; })) : null;
        function groups(key) {
          return RES_ORDER.filter(function (r) { return state.res[r]; }).map(function (r) {
            return { key: r, vals: list.filter(function (b) { return b.res === r; }).map(function (b) { return b[key]; }) };
          });
        }
        var kwMon = kruskalWallis(groups("pmc"));
        if (kwMon) kwMon.eps2CI = kwEps2CI(groups("pmc"));
        var kwObs = kruskalWallis(groups("obs"));
        if (kwObs) kwObs.eps2CI = kwEps2CI(groups("obs"));
        var prot = list.filter(function (b) { return b.ps === "protected"; });
        var unprot = list.filter(function (b) { return b.ps !== "protected"; });
        var mw = mannWhitney(prot.map(function (b) { return b.obs; }), unprot.map(function (b) { return b.obs; }));
        if (mw) mw.rbcCI = mwRbcCI(prot.map(function (b) { return b.obs; }), unprot.map(function (b) { return b.obs; }));
        var mwDetail = mw ? { mw: mw, protD: describe(prot.map(function (b) { return b.obs; })), unprotD: describe(unprot.map(function (b) { return b.obs; })) } : null;
        var obsVals = list.map(function (b) { return b.obs; });
        return { obsD: obsD, monD: monD, sp: sp, kwMon: kwMon, kwObs: kwObs, mwDetail: mwDetail,
          chi: (function () { var c = chiSquareAbundance(list); if (c) c.VCI = chiVCI(c); return c; })(), reg: logRegression(list),
          sw: list.length >= 3 ? shapiroWilk(obsVals) : null, skew: skewness(obsVals) };
      }

      /* ================= 渲染：統計卡 ================= */
      function sigHTML(p) {
        if (p === null || p === undefined) return "";
        return p < 0.05 ? '<span class="sig yes">達顯著（α = .05）</span>' : '<span class="sig no">未達顯著</span>';
      }
      function renderStats(list, st) {
        var cards = [];
        cards.push({ k: "納入鳥種數 n", v: list.length, s: "原始 100 種中符合目前篩選者" });
        cards.push({ k: "觀測次數中位數", v: st.obsD ? fmtVal(st.obsD.med) : "—", s: st.obsD ? "IQR = " + fmtVal(st.obsD.iqr) + "（Q1 " + fmtVal(st.obsD.q1) + "、Q3 " + fmtVal(st.obsD.q3) + "）" : "無資料" });
        cards.push({ k: "觀測次數範圍", v: st.obsD ? fmtNum(st.obsD.min) + " – " + fmtNum(st.obsD.max) : "—", s: st.obsD ? "平均 " + st.obsD.mean.toFixed(1) + "（右偏時以中位數為準）" : "" });
        cards.push({ k: "出現月份數中位數", v: st.monD ? st.monD.med : "—", s: st.monD ? "IQR = " + st.monD.iqr.toFixed(1) + " 個月" : "" });
        cards.push({ k: "保育類鳥種", v: list.filter(function (b) { return b.ps === "protected"; }).length + " 種", s: "非保育類 " + list.filter(function (b) { return b.ps !== "protected"; }).length + " 種" });
        var totObs = list.reduce(function (a, b) { return a + b.obs; }, 0);
        cards.push({ k: "觀測紀錄總量", v: fmtNum(totObs), s: "納入鳥種各月觀測數加總" });
        var reps = filteredReports();
        var repSlugs = {}; reps.forEach(function (r) { repSlugs[r.slug] = true; });
        var repCnt = reps.reduce(function (a, r) { return a + (r.cnt || 0); }, 0);
        cards.push({ k: "社群回報筆數", v: reps.length + " 筆", s: "已審核通過回報（目前篩選）｜全部共 " + (DATA.reports ? DATA.reports.length : 0) + " 筆" });
        cards.push({ k: "回報涉及鳥種", v: Object.keys(repSlugs).length + " 種", s: "目前篩選下回報數量合計 " + fmtNum(repCnt) + " 隻次" });
        document.getElementById("statCards").innerHTML = cards.map(function (c) {
          return '<div class="stat"><div class="k">' + c.k + '</div><div class="v">' + c.v + '</div><div class="s">' + c.s + "</div></div>";
        }).join("");
        var tests = [];
        if (st.kwMon) tests.push({ k: "Kruskal–Wallis：出現月份數 × 居留型態", v: "<i>H</i>(" + st.kwMon.df + ") = " + fmt2(st.kwMon.H), s: fmtP(st.kwMon.p) + "，ε² = " + fmtRho(st.kwMon.eps2) + fmtCI(st.kwMon.eps2CI) + "｜" + sigHTML(st.kwMon.p) });
        else tests.push({ k: "Kruskal–Wallis：出現月份數 × 居留型態", v: '<span class="na">無法計算</span>', s: "需至少 2 個居留型態組且總樣本 ≥ 8" });
        if (st.kwObs) tests.push({ k: "Kruskal–Wallis：觀測次數 × 居留型態", v: "<i>H</i>(" + st.kwObs.df + ") = " + fmt2(st.kwObs.H), s: fmtP(st.kwObs.p) + "，ε² = " + fmtRho(st.kwObs.eps2) + fmtCI(st.kwObs.eps2CI) + "｜" + sigHTML(st.kwObs.p) });
        else tests.push({ k: "Kruskal–Wallis：觀測次數 × 居留型態", v: '<span class="na">無法計算</span>', s: "需至少 2 個居留型態組且總樣本 ≥ 8" });
        if (st.sp) tests.push({ k: "Spearman 相關：出現月份數 × 觀測次數", v: "ρ(" + (st.sp.n - 2) + ") = " + fmtRho(st.sp.rho), s: fmtP(st.sp.p) + "｜" + sigHTML(st.sp.p) });
        else tests.push({ k: "Spearman 相關：出現月份數 × 觀測次數", v: '<span class="na">無法計算</span>', s: "樣本不足（需 n ≥ 4）或變項無變異" });
        if (st.mwDetail) tests.push({ k: "Mann–Whitney U：保育類 vs 非保育類（觀測次數）", v: "<i>U</i> = " + fmt2(st.mwDetail.mw.U), s: fmtP(st.mwDetail.mw.p) + "，rank-biserial <i>r</i> = " + fmtRho(st.mwDetail.mw.rbc) + fmtCI(st.mwDetail.mw.rbcCI) + "｜" + sigHTML(st.mwDetail.mw.p) });
        else tests.push({ k: "Mann–Whitney U：保育類 vs 非保育類（觀測次數）", v: '<span class="na">無法計算</span>', s: "保育類與非保育類需各至少 2 種（目前篩選可能只剩單一組）" });
        document.getElementById("testCards").innerHTML = tests.map(function (c) {
          return '<div class="test"><div class="k">' + c.k + '</div><div class="v">' + c.v + '</div><div class="s">' + c.s + "</div></div>";
        }).join("");
      }

      /* ================= 渲染：箱型圖（SVG） ================= */
      function scaleFn(min, max, log) {
        if (log) {
          var lmin = Math.log10(Math.max(min, 1)), lmax = Math.log10(Math.max(max, 1));
          if (lmax - lmin < 0.3) lmax = lmin + 0.3;
          return { f: function (v) { return Math.log10(Math.max(v, 1)); }, min: lmin, max: lmax, log: true };
        }
        return { f: function (v) { return v; }, min: min, max: max, log: false };
      }
      function renderBox(list) {
        var el = document.getElementById("boxChart");
        var key = state.boxVar, useLog = state.log && key === "obs";
        var groups = RES_ORDER.filter(function (r) { return state.res[r]; }).map(function (r) {
          return { r: r, vals: list.filter(function (b) { return b.res === r; }).map(function (b) { return b[key]; }) };
        }).filter(function (g) { return g.vals.length > 0; });
        if (!groups.length) { el.innerHTML = '<p class="empty">目前篩選下沒有可繪製的資料。</p>'; return; }
        var allVals = []; groups.forEach(function (g) { allVals = allVals.concat(g.vals); });
        var rawMin = key === "obs" ? Math.min.apply(null, allVals) : 0;
        var rawMax = Math.max.apply(null, allVals);
        var sc = scaleFn(rawMin, rawMax, useLog);
        var W = 560, H = 300, L = 46, R = 12, T = 30, B = 34;
        var iw = W - L - R, ih = H - T - B;
        function Y(v) { return T + ih - (sc.f(v) - sc.min) / (sc.max - sc.min) * ih; }
        var ticks;
        if (useLog) ticks = [10, 20, 50, 100, 200, 355].filter(function (v) { return v <= rawMax * 1.05 && v >= 5; });
        else if (key === "obs") { var step = rawMax > 200 ? 100 : 50; ticks = []; for (var tv = 0; tv <= rawMax + step; tv += step) ticks.push(tv); }
        else ticks = [0, 3, 6, 9, 12];
        var s = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="箱型圖">';
        s += '<g class="grid">' + ticks.map(function (tv) { return '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(tv) + '" y2="' + Y(tv) + '"/>'; }).join("") + "</g>";
        s += '<g class="axis">' + ticks.map(function (tv) { return '<text x="' + (L - 6) + '" y="' + (Y(tv) + 4) + '" text-anchor="end">' + tv + "</text>"; }).join("") + "</g>";
        var slot = iw / groups.length, bw = Math.min(86, slot * 0.52);
        groups.forEach(function (g, gi) {
          var cx = L + slot * gi + slot / 2;
          var sorted = g.vals.slice().sort(function (a, b) { return a - b; });
          var q1 = quantile(sorted, 0.25), med = quantile(sorted, 0.5), q3 = quantile(sorted, 0.75), iqr = q3 - q1;
          var loF = q1 - 1.5 * iqr, hiF = q3 + 1.5 * iqr;
          var inFence = sorted.filter(function (v) { return v >= loF && v <= hiF; });
          var outs = sorted.filter(function (v) { return v < loF || v > hiF; });
          var wLo = inFence[0], wHi = inFence[inFence.length - 1];
          var col = RES_COLOR[g.r];
          s += '<line x1="' + cx + '" x2="' + cx + '" y1="' + Y(wHi) + '" y2="' + Y(wLo) + '" stroke="' + col + '" stroke-width="1.6"/>';
          s += '<line x1="' + (cx - bw / 4) + '" x2="' + (cx + bw / 4) + '" y1="' + Y(wHi) + '" y2="' + Y(wHi) + '" stroke="' + col + '" stroke-width="1.6"/>';
          s += '<line x1="' + (cx - bw / 4) + '" x2="' + (cx + bw / 4) + '" y1="' + Y(wLo) + '" y2="' + Y(wLo) + '" stroke="' + col + '" stroke-width="1.6"/>';
          s += '<rect x="' + (cx - bw / 2) + '" y="' + Y(q3) + '" width="' + bw + '" height="' + Math.max(2, Y(q1) - Y(q3)) + '" fill="' + col + '" fill-opacity="0.28" stroke="' + col + '" stroke-width="1.6" rx="3"/>';
          s += '<line x1="' + (cx - bw / 2) + '" x2="' + (cx + bw / 2) + '" y1="' + Y(med) + '" y2="' + Y(med) + '" stroke="' + col + '" stroke-width="2.6"/>';
          outs.forEach(function (v) { s += '<circle cx="' + cx + '" cy="' + Y(v) + '" r="3.2" fill="' + col + '" fill-opacity="0.75"/>'; });
          s += '<g class="axis"><text x="' + cx + '" y="' + (H - 18) + '" text-anchor="middle" font-weight="700">' + RES_ZH[g.r] + '</text><text x="' + cx + '" y="' + (H - 4) + '" text-anchor="middle">n = ' + g.vals.length + "</text></g>";
          s += "<title>" + RES_ZH[g.r] + "：中位數 " + med + "，IQR " + q1 + "–" + q3 + "</title>";
        });
        s += '<g class="axis"><text x="' + L + '" y="16" font-weight="700">' + (key === "obs" ? "觀測次數" + (useLog ? "（log10 尺度）" : "") : "主要出現月份數") + "</text></g>";
        s += "</svg>";
        el.innerHTML = s;
      }

      /* ================= 渲染：散佈圖（SVG） ================= */
      function renderScatter(list) {
        var el = document.getElementById("scatterChart");
        if (!list.length) { el.innerHTML = '<p class="empty">目前篩選下沒有可繪製的資料。</p>'; return; }
        var W = 560, H = 320, L = 48, R = 14, T = 30, B = 38;
        var iw = W - L - R, ih = H - T - B;
        var maxObs = Math.max.apply(null, list.map(function (b) { return b.obs; }));
        var sc = scaleFn(Math.min.apply(null, list.map(function (b) { return b.obs; })), maxObs, state.log);
        function X(pmc, i) { var jit = (((i * 37) % 11) - 5) * 0.045; return L + (pmc - 0.4 + jit) / 12.2 * iw; }
        function Y(v) { return T + ih - (sc.f(v) - sc.min) / (sc.max - sc.min) * ih; }
        var yticks = state.log ? [10, 20, 50, 100, 200, 355].filter(function (v) { return v <= maxObs * 1.05; }) : (function () { var st = maxObs > 200 ? 100 : 50, a = []; for (var v = 0; v <= maxObs + st; v += st) a.push(v); return a; })();
        var s = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="散佈圖">';
        s += '<g class="grid">' + yticks.map(function (tv) { return '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(tv) + '" y2="' + Y(tv) + '"/>'; }).join("") + "</g>";
        s += '<g class="axis">' + yticks.map(function (tv) { return '<text x="' + (L - 6) + '" y="' + (Y(tv) + 4) + '" text-anchor="end">' + tv + "</text>"; }).join("");
        for (var m = 1; m <= 12; m++) s += '<text x="' + (L + (m - 0.4) / 12.2 * iw) + '" y="' + (H - 20) + '" text-anchor="middle">' + m + "</text>";
        s += '<text x="' + (L + iw / 2) + '" y="' + (H - 4) + '" text-anchor="middle">主要出現月份數</text>';
        s += '<text x="' + L + '" y="16" font-weight="700">觀測次數' + (state.log ? "（log10 尺度）" : "") + "</text></g>";
        list.forEach(function (b, i) {
          s += '<circle class="pt" data-slug="' + esc(b.slug) + '" cx="' + X(b.pmc, i).toFixed(1) + '" cy="' + Y(b.obs).toFixed(1) + '" r="4.6" fill="' + RES_COLOR[b.res] + '" fill-opacity="0.78" stroke="var(--surface)" stroke-width="0.7"><title>' + esc(b.zh) + "（" + RES_ZH[b.res] + "）：出現 " + b.pmc + " 個月、觀測 " + b.obs + " 次</title></circle>";
        });
        s += "</svg>";
        el.innerHTML = s;
        el.querySelectorAll(".pt").forEach(function (c) {
          c.addEventListener("click", function () { selectSpecies(c.getAttribute("data-slug"), true); });
        });
      }

      /* ================= 渲染：熱力圖 ================= */
      function renderHeat(list) {
        var el = document.getElementById("heatmap");
        if (!list.length) { el.innerHTML = '<p class="empty">目前篩選下沒有資料。</p>'; return; }
        var top = list.slice().sort(function (a, b) { return b.obs - a.obs; }).slice(0, 15);
        var maxV = 1;
        top.forEach(function (b) { b.mc.forEach(function (v) { if (v > maxV) maxV = v; }); });
        var s = '<div class="hrow"><div></div>' + Array.from({ length: 12 }, function (_, i) {
          return '<div class="mhead' + (state.month === i + 1 ? " sel" : "") + '">' + (i + 1) + "月</div>";
        }).join("") + "</div>";
        top.forEach(function (b) {
          s += '<div class="hrow"><div class="hname"><button type="button" data-slug="' + esc(b.slug) + '" title="' + esc(b.zh) + '">' + esc(b.zh) + "</button></div>";
          b.mc.forEach(function (v, mi) {
            var a = v === 0 ? 0 : 0.07 + 0.88 * (v / maxV);
            var dark = a > 0.52;
            s += '<div class="cell' + (state.month === mi + 1 ? " selcol" : "") + '" style="background:rgba(14,107,92,' + a.toFixed(2) + ');color:' + (dark ? "#fff" : "var(--ink)") + '" title="' + esc(b.zh) + " " + (mi + 1) + "月：" + v + ' 次">' + (v > 0 ? v : "") + "</div>";
          });
          s += "</div>";
        });
        el.innerHTML = s;
        el.querySelectorAll("button[data-slug]").forEach(function (btn) {
          btn.addEventListener("click", function () { selectSpecies(btn.getAttribute("data-slug"), true); });
        });
      }

      /* ================= 渲染：地點排行 ================= */
      function locationAgg(slugSet) {
        var map = {};
        DATA.sightings.forEach(function (sg) {
          if (slugSet && !slugSet[sg.slug]) return;
          if (!map[sg.loc]) map[sg.loc] = { loc: sg.loc, slugs: {}, records: 0, prot: {} };
          map[sg.loc].slugs[sg.slug] = true; map[sg.loc].records++;
          if (sg.ps === "protected") map[sg.loc].prot[sg.slug] = true;
        });
        return Object.keys(map).map(function (k) {
          var m = map[k];
          return { loc: k, richness: Object.keys(m.slugs).length, records: m.records, protN: Object.keys(m.prot).length };
        }).sort(function (a, b) { return b.richness - a.richness || b.records - a.records; });
      }
      function renderLocRank(list) {
        var el = document.getElementById("locRank");
        var slugSet = {}; list.forEach(function (b) { slugSet[b.slug] = true; });
        var agg = locationAgg(slugSet);
        if (!agg.length) { el.innerHTML = '<p class="empty">目前篩選下沒有熱點紀錄。</p>'; return; }
        var top = agg.slice(0, 12), maxR = top[0].richness;
        el.innerHTML = top.map(function (m) {
          return '<div class="locrow' + (state.selLoc === m.loc ? " sel" : "") + '"><button type="button" class="lname" data-loc="' + esc(m.loc) + '">' + esc(m.loc) + '</button><div class="bar"><i style="width:' + (m.richness / maxR * 100).toFixed(1) + '%"></i></div><div class="lval">' + m.richness + " 種／" + m.records + " 筆</div></div>";
        }).join("") + (agg.length > 12 ? '<p class="caption">共 ' + agg.length + " 個地點，僅顯示前 12 名；其餘地點可由上方地點下拉選單選取。</p>" : "");
        el.querySelectorAll("button[data-loc]").forEach(function (btn) {
          btn.addEventListener("click", function () { selectLocation(btn.getAttribute("data-loc"), true); });
        });
      }

      /* ================= 渲染：鳥種清單 ================= */
      function renderSpList(list) {
        var el = document.getElementById("spList");
        var q = state.spQuery.trim().toLowerCase();
        var items = list.slice().sort(function (a, b) { return b.obs - a.obs; });
        if (q) items = items.filter(function (b) {
          return b.zh.indexOf(q) !== -1 || (b.en || "").toLowerCase().indexOf(q) !== -1 || (b.sci || "").toLowerCase().indexOf(q) !== -1;
        });
        if (!items.length) { el.innerHTML = '<p class="empty">沒有符合的鳥種。</p>'; return; }
        el.innerHTML = items.map(function (b) {
          return '<button type="button" class="spitem' + (state.selSpecies === b.slug ? " sel" : "") + '" data-slug="' + esc(b.slug) + '"><span class="nm">' + esc(b.zh) + '</span><span class="tag ' + b.res + '">' + RES_ZH[b.res] + '</span>' + (b.ps === "protected" ? '<span class="tag prot">保育</span>' : "") + '<span class="ob">' + b.obs + " 次</span></button>";
        }).join("");
        el.querySelectorAll("button[data-slug]").forEach(function (btn) {
          btn.addEventListener("click", function () { selectSpecies(btn.getAttribute("data-slug"), false); });
        });
      }

      /* ================= 跨資料集明細 ================= */
      function birdBySlug(slug) { for (var i = 0; i < DATA.birds.length; i++) if (DATA.birds[i].slug === slug) return DATA.birds[i]; return null; }
      function selectSpecies(slug, scroll) {
        state.selSpecies = slug; state.selLoc = null;
        renderDetailSpecies(slug);
        renderSpList(currentList);
        renderLocRank(currentList);
        if (scroll) document.getElementById("detailPanel").scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      function selectLocation(loc, scroll) {
        state.selLoc = loc; state.selSpecies = null;
        renderDetailLocation(loc);
        renderSpList(currentList);
        renderLocRank(currentList);
        if (scroll) document.getElementById("detailPanel").scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      function renderDetailSpecies(slug) {
        var b = birdBySlug(slug), el = document.getElementById("detailPanel");
        if (!b) { el.innerHTML = '<p class="empty">找不到此鳥種。</p>'; return; }
        var spots = DATA.sightings.filter(function (s) { return s.slug === slug; });
        var inats = DATA.inat.filter(function (o) { return o.slug === slug; });
        var reps = (DATA.reports || []).filter(function (r) { return r.slug === slug; }).slice().sort(function (a, b2) { return a.at < b2.at ? 1 : -1; });
        var maxMc = Math.max.apply(null, b.mc.concat([1]));
        var s = "<h3>" + esc(b.zh) + "</h3>";
        s += '<p class="sci">' + esc(b.en) + "｜" + esc(b.sci) + "｜" + esc(b.fam) + "</p>";
        s += '<p style="margin-top:6px;"><a href="https://kinmen-birds.pages.dev/" target="_blank" rel="noopener">在原網站查看「' + esc(b.zh) + '」圖鑑與 3D 模型</a></p>';
        s += '<p style="margin-top:8px; display:flex; gap:6px; flex-wrap:wrap;"><span class="tag ' + b.res + '">' + RES_ZH[b.res] + "</span>" +
          (b.ps === "protected" ? '<span class="tag prot">' + PL_ZH[b.pl] + "</span>" : "") +
          (b.alien ? '<span class="tag alien">外來種</span>' : "") +
          '<span class="tag" style="background:var(--surface2); color:var(--ink);">IUCN：' + esc(b.iucn) + "</span></p>";
        s += '<div class="kv">' +
          "<div><div class='k'>觀測次數</div><div class='v'>" + b.obs + " 次</div></div>" +
          "<div><div class='k'>主要出現月份數</div><div class='v'>" + b.pmc + " 個月</div></div>" +
          "<div><div class='k'>出現月份</div><div class='v' style='font-size:14px;'>" + b.pm.join("、") + " 月</div></div>" +
          "<div><div class='k'>熱點地點數</div><div class='v'>" + spots.length + " 處</div></div>" +
          "<div><div class='k'>近期 iNat 紀錄</div><div class='v'>" + inats.length + " 筆</div></div>" +
          "<div><div class='k'>站內社群回報</div><div class='v'>" + reps.length + " 筆</div></div>" +
          (typeof EXT !== "undefined" && EXT.gbif.species[b.sci] != null ? "<div><div class='k'>GBIF 紀錄（周邊矩形）</div><div class='v'>" + fmtNum(EXT.gbif.species[b.sci]) + " 筆</div></div>" : "") +
          (typeof EXT !== "undefined" && EXT.tbia.species[b.sci] != null ? "<div><div class='k'>TBIA 紀錄（金門縣）</div><div class='v'>" + fmtNum(EXT.tbia.species[b.sci]) + " 筆</div></div>" : "") +
          "</div>";
        var mp = photoOf(b), ma = audioOf(b);
        if (mp || ma) {
          s += "<h3 style='font-size:15px; margin-top:14px;'>辨識模型訓練資料（彙總快照）</h3><div class='kv'>";
          if (mp) {
            s += "<div><div class='k'>照片訓練影像</div><div class='v'>" + fmtNum(mp.tot) + " 張</div></div>" +
              "<div><div class='k'>金門在地／遷移擴充</div><div class='v' style='font-size:14px;'>" + fmtNum(mp.kin) + "／" + fmtNum(mp.tr) + " 張</div></div>";
          }
          if (ma) {
            s += "<div><div class='k'>語音錄音</div><div class='v'>" + ma.rec + " 筆</div></div>" +
              "<div><div class='k'>3 秒片段</div><div class='v'>" + fmtNum(ma.seg) + " 個</div></div>" +
              "<div><div class='k'>語音模型納入</div><div class='v' style='font-size:14px;'>" + (ma.inModel ? "是（≥ 4 筆）" : (ma.rec === 0 ? "否（零錄音）" : "否（未達 4 筆）")) + "</div></div>";
          }
          s += "</div>";
        }
        s += "<h3 style='font-size:15px;'>各月觀測數</h3><div class='monthbars'>" + b.mc.map(function (v, i) {
          return '<div class="mb' + (b.pm.indexOf(i + 1) === -1 ? " off" : "") + '" style="height:' + Math.max(3, v / maxMc * 100) + '%" title="' + (i + 1) + "月：" + v + ' 次"></div>';
        }).join("") + "</div><div class='monthlabs'>" + Array.from({ length: 12 }, function (_, i) { return "<span>" + (i + 1) + "</span>"; }).join("") + "</div>";
        s += "<h3 style='font-size:15px; margin-top:14px;'>出現熱點（棲地熱點資料集）</h3>";
        if (spots.length) {
          s += '<ul class="linklist">' + spots.map(function (sp) {
            return '<li><button type="button" class="spchip" data-loc="' + esc(sp.loc) + '">' + esc(sp.loc) + "</button> 豐度：" + (AB_ZH[sp.ab] || sp.ab) + "</li>";
          }).join("") + "</ul>";
        } else s += '<p class="empty">熱點資料集中沒有此鳥種的紀錄。</p>';
        s += "<h3 style='font-size:15px; margin-top:14px;'>近期 iNaturalist 紀錄</h3>";
        if (inats.length) {
          s += '<ul class="linklist">' + inats.map(function (o) {
            return "<li>" + esc(o.date) + "｜" + esc(o.place || "地點未提供") + (o.ob ? "（座標已模糊化）" : "") + ' <a href="' + esc(o.uri) + '" target="_blank" rel="noopener">查看紀錄 ↗</a></li>';
          }).join("") + "</ul>";
        } else s += '<p class="empty">近期同步的 iNaturalist 鳥訊中沒有此鳥種。</p>';
        s += "<h3 style='font-size:15px; margin-top:14px;'>站內社群回報（已審核通過）</h3>";
        if (reps.length) {
          s += '<ul class="linklist">' + reps.map(function (r) {
            return "<li>" + repTimeText(r) + "｜數量 " + r.cnt + " 隻" + (r.ob ? "｜回報者：" + esc(r.ob) : "") + "｜讚 " + r.like + "｜留言 " + r.cmt + (r.notes ? "<br/><span style='color:var(--muted); font-size:13px;'>" + esc(r.notes) + "</span>" : "") + "</li>";
          }).join("") + "</ul>";
        } else s += '<p class="empty">社群回報中尚無此鳥種的紀錄。</p>';
        el.innerHTML = s;
        el.querySelectorAll("button[data-loc]").forEach(function (btn) {
          btn.addEventListener("click", function () { selectLocation(btn.getAttribute("data-loc"), false); });
        });
      }
      function renderDetailLocation(loc) {
        var el = document.getElementById("detailPanel");
        var spots = DATA.sightings.filter(function (s) { return s.loc === loc; });
        var slugs = {}; spots.forEach(function (s) { slugs[s.slug] = true; });
        var protN = {}; spots.forEach(function (s) { if (s.ps === "protected") protN[s.slug] = true; });
        var s = "<h3>" + esc(loc) + "</h3>";
        s += '<p class="sci">棲地熱點資料集地點</p>';
        s += '<div class="kv">' +
          "<div><div class='k'>物種豐富度</div><div class='v'>" + Object.keys(slugs).length + " 種</div></div>" +
          "<div><div class='k'>紀錄筆數</div><div class='v'>" + spots.length + " 筆</div></div>" +
          "<div><div class='k'>其中保育類</div><div class='v'>" + Object.keys(protN).length + " 種</div></div></div>";
        s += "<h3 style='font-size:15px;'>此地鳥種清單（點選查看鳥種明細）</h3><div class='chipset'>" +
          spots.slice().sort(function (a, b2) { return b2.sc - a.sc; }).map(function (sp) {
            return '<button type="button" class="spchip" data-slug="' + esc(sp.slug) + '">' + esc(sp.zh) + "（" + (AB_ZH[sp.ab] || sp.ab) + "）</button>";
          }).join("") + "</div>";
        s += '<div style="margin-top:14px;"><button type="button" class="primary" id="locFilterBtn">' + (state.loc === loc ? "取消以此地點篩選" : "以此地點篩選整體統計") + "</button></div>";
        el.innerHTML = s;
        el.querySelectorAll("button[data-slug]").forEach(function (btn) {
          btn.addEventListener("click", function () { selectSpecies(btn.getAttribute("data-slug"), false); });
        });
        document.getElementById("locFilterBtn").addEventListener("click", function () {
          state.loc = state.loc === loc ? "all" : loc;
          document.getElementById("locSel").value = state.loc;
          renderAll();
          renderDetailLocation(loc);
        });
      }

      /* ================= 渲染：iNaturalist 列表 ================= */
      function renderInat() {
        var el = document.getElementById("inatList");
        var items = DATA.inat.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
        el.innerHTML = items.map(function (o) {
          var known = o.slug && birdBySlug(o.slug);
          return "<li><span class='d'>" + esc(o.date) + (o.observer ? "｜" + esc(o.observer) : "") + "</span><br/>" +
            (known ? '<button type="button" data-slug="' + esc(o.slug) + '">' + esc(o.zh) + "</button>" : "<b>" + esc(o.zh) + '</b> <span class="d">（不在名錄）</span>') +
            ' <span class="d">' + esc(o.sci) + "</span><br/><span class='d'>" + esc(o.place || "地點未提供") + (o.ob ? "｜座標模糊化" : "") + '</span> <a href="' + esc(o.uri) + '" target="_blank" rel="noopener">iNaturalist ↗</a></li>';
        }).join("");
        el.querySelectorAll("button[data-slug]").forEach(function (btn) {
          btn.addEventListener("click", function () { selectSpecies(btn.getAttribute("data-slug"), true); });
        });
      }

      /* ================= 渲染：社群回報列表 ================= */
      function renderReports() {
        var el = document.getElementById("reportList");
        if (!el || !DATA) return;
        var items = filteredReports();
        if (!items.length) { el.innerHTML = '<li class="empty" style="border-bottom:0;">目前篩選下沒有社群回報。</li>'; return; }
        el.innerHTML = items.map(function (r) {
          var known = birdBySlug(r.slug);
          return "<li><span class='d'>" + repTimeText(r) + (r.ob ? "｜回報者：" + esc(r.ob) : "") + "</span><br/>" +
            (known ? '<button type="button" data-slug="' + esc(r.slug) + '">' + esc(r.zh) + "</button>" : "<b>" + esc(r.zh) + "</b>") +
            " <span class='d'>數量 " + r.cnt + " 隻｜讚 " + r.like + "｜留言 " + r.cmt + (r.photo ? "｜有照片" : "") + (r.audio ? "｜有錄音" : "") + "</span>" +
            (r.notes ? "<br/><span class='d'>" + esc(r.notes) + "</span>" : "") + "</li>";
        }).join("");
        el.querySelectorAll("button[data-slug]").forEach(function (btn) {
          btn.addEventListener("click", function () { selectSpecies(btn.getAttribute("data-slug"), true); });
        });
      }

      