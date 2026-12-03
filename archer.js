/* ============================================================
   地下城弓箭手：點斜式闖關 —— 題目、判定、錯誤分類、坐標格繪圖
   學生頁 archer.html 和老師後台 archer-admin.html 共用
   ============================================================ */
(function (G) {
'use strict';
const R = 7; // 坐標範圍 −7 ~ 7

/* ---------- 分數 ---------- */
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const fr = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return { n: n / g, d: d / g }; };
const feq = (a, b) => a.n * b.d === b.n * a.d;
const fmul = (a, b) => fr(a.n * b.n, a.d * b.d);
const fsub = (a, b) => fr(a.n * b.d - b.n * a.d, a.d * b.d);
const fadd = (a, b) => fr(a.n * b.d + b.n * a.d, a.d * b.d);
const finv = a => fr(a.d, a.n);
const fneg = a => fr(-a.n, a.d);
const M = n => n < 0 ? '−' + (-n) : String(n);
const ftxt = a => a.d === 1 ? M(a.n) : (a.n < 0 ? '−' : '') + Math.abs(a.n) + '/' + a.d;
const FR = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
const fhtml = a => a.d === 1 ? M(a.n) : (a.n < 0 ? '−' : '') + FR(Math.abs(a.n), a.d);
function parseFrac(s) {
  s = String(s || '').trim().replace(/[−–－]/g, '-').replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)).replace(/／/g, '/').replace(/\s/g, '');
  let m;
  if ((m = s.match(/^([+-]?\d+)\/([+-]?\d+)$/)) && +m[2] !== 0) return fr(+m[1], +m[2]);
  if ((m = s.match(/^([+-]?)(\d+)\/\(?(\d+)\)?$/)) && +m[3] !== 0) return fr((m[1] === '-' ? -1 : 1) * m[2], +m[3]);
  if (/^[+-]?\d+(\.\d+)?$/.test(s)) { const p = (s.split('.')[1] || '').length, k = 10 ** p; return fr(Math.round(parseFloat(s) * k), k); }
  return null;
}
const parseInt0 = s => { s = String(s ?? '').trim().replace(/[−–－]/g, '-').replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)); return /^[+-]?\d+$/.test(s) ? parseInt(s, 10) : null; };

/* ---------- 亂數 ---------- */
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const inB = (x, y, r = R - 1) => Math.abs(x) <= r && Math.abs(y) <= r;

/* ---------- 錯誤類型 ---------- */
const ERR = {
  inv: '斜率顛倒（分子分母）', sign: '斜率正負號', swap: '點坐標 x、y 放反', psign: '點的正負號',
  coef: '一般式的係數（斜率）', cnst: '一般式的常數項（移項、分配律）', other: '其他'
};

/* ---------- 關卡設定 ---------- */
const LEVELS = [
  { name: '瞄準練習', sub: '數格子找斜率（有正有負）', rounds: 4, monster: 'slime' },
  { name: '唸咒語', sub: '寫出點斜式', rounds: 3, monster: 'bat' },
  { name: '負號陷阱', sub: '怪物站在負坐標', rounds: 3, monster: 'skeleton' },
  { name: '一箭雙鵰', sub: '兩點求直線', rounds: 3, monster: 'ghost' },
  { name: '魔王', sub: '自己寫點斜式，化成一般式 ax + by + c = 0', rounds: 4, monster: 'dragon' }
];

/* 一條直線：通過 (px, py)、斜率 m（分數） */
const onLine = (L, x, y) => feq(fmul(L.m, fr(x - L.px)), fr(y - L.py));
function slopeErr(k, m) { // 學生的斜率 k 和正確斜率 m 比較
  if (feq(k, m)) return null;
  if (m.n !== 0 && feq(k, finv(m))) return 'inv';
  if (feq(k, fneg(m))) return 'sign';
  if (m.n !== 0 && feq(k, fneg(finv(m)))) return 'inv';
  return 'other';
}

/* ---------- 出題 ---------- */
function slopeFor(round, allowFrac = true) { // 依回合給正負交錯的斜率
  const s = round % 2 === 0 ? 1 : -1;
  const pool = allowFrac ? [[1, 1], [2, 1], [3, 1], [1, 2], [2, 3], [3, 2], [1, 3], [3, 4]] : [[1, 1], [2, 1], [3, 1], [1, 2]];
  const [a, b] = pick(pool); return fr(s * a, b);
}
function gen(lv, round) {
  for (let t = 0; t < 500; t++) {
    const p = tryGen(lv, round); if (p) return p;
  }
  throw new Error('gen fail');
}
function tryGen(lv, round) {
  if (lv === 0) { // 瞄準：弓箭手在左邊，怪物在右邊
    const m = slopeFor(round, round > 0); const k = ri(1, 2);
    const ax = ri(-6, -2), ay = ri(-4, 4), tx = ax + m.d * k, ty = ay + m.n * k;
    if (!inB(tx, ty) || tx === ax) return null;
    return { lv, ax, ay, m, targets: [[tx, ty]] };
  }
  if (lv === 1 || lv === 2) { // 點坐標用怪物的位置，弓箭手站在同一條直線上（不給坐標）
    const m = round === 2 ? slopeFor(lv + round, true) : fr((round % 2 ? -1 : 1) * ri(1, 3));
    let tx, ty;
    if (lv === 1) { tx = ri(1, 6); ty = ri(1, 6); } // 唸咒語：怪物在第一象限
    else if (round === 0) { tx = -ri(1, 5); ty = -ri(1, 5); } // 負號陷阱：怪物至少一個坐標是負的
    else if (round === 1) { tx = -ri(1, 5); ty = ri(1, 5); }
    else { tx = ri(1, 5); ty = -ri(1, 5); }
    if (Math.abs(tx) === Math.abs(ty)) return null;
    const u = m.d === 1 ? 2 : 1, k = pick([-2, -1, 1, 2]);
    const ax = tx - m.d * u * k, ay = ty - m.n * u * k;
    if (!inB(ax, ay) || Math.abs(ax - tx) < 2) return null;
    return { lv, ax, ay, m, targets: [[tx, ty]], ref: [tx, ty] };
  }
  if (lv === 3) { // 一箭雙鵰：給兩隻怪物 B、C 的坐標，弓箭手站在同一直線上
    const m = slopeFor(round + 1, true); const ax = ri(-6, -1), ay = ri(-5, 5);
    const u = m.d === 1 ? 2 : 1, k1 = ri(1, 2), k2 = k1 + ri(1, 2);
    const bx = ax + m.d * u * k1, by = ay + m.n * u * k1, cx = ax + m.d * u * k2, cy = ay + m.n * u * k2;
    if (!inB(bx, by) || !inB(cx, cy)) return null;
    return { lv, ax, ay, m, targets: [[bx, by], [cx, cy]], ref: [bx, by], refs: [[bx, by], [cx, cy]] };
  }
  if (lv === 4) { // 魔王：學生自己寫點斜式再化成一般式；弓箭手站在同一直線上
    // 偶數回合給「斜率＋魔王坐標」，奇數回合給「弓箭手＋魔王坐標」（要先自己算斜率）
    const mode = round % 2 === 0 ? 'slope' : 'two', sgn = round < 2 ? -1 : 1;
    const [a, b] = pick([[2, 3], [3, 4], [1, 2], [3, 2], [2, 5], [4, 3], [1, 3]]);
    const m = fr(sgn * a, b); const tx = ri(-4, 4), ty = ri(-4, 4); if (tx === 0 || ty === 0) return null;
    const k = (tx > 0 ? -1 : 1) * (mode === 'two' ? ri(1, 2) : 1);
    const ax = tx + m.d * k, ay = ty + m.n * k;
    if (!inB(ax, ay) || (mode === 'two' && (ax === 0 || ay === 0))) return null;
    return { lv, ax, ay, m, mode, targets: [[tx, ty]], ref: [tx, ty] };
  }
}

/* ---------- 判定 ----------
   lv0：{rise, run, m:'文字'}（箭照學生填的斜率飛）
   lv1–3：{s1:'−'|'+', n1, m:'文字', s2, n2}  → y s1 n1 = m(x s2 n2)
   lv4：{sa, a, sb, b, sc, c}（sa 等是 '+' 或 '−'，a、b、c 填正整數）→ ±a x ± b y ± c = 0 */
function judge(P, A) {
  const truth = { px: P.ax, py: P.ay, m: P.m };
  if (P.lv === 0) {
    const rise = +A.rise, run = +A.run; if (!run) return { ok: false, msg: '向右至少要走 1 格。', retry: true };
    const k = parseFrac(A.m);
    if (!k) return { ok: false, retry: true, msg: '先數格子，再自己算斜率填進去，例如 2、-3、-2/3。' };
    const aimed = onLine(truth, P.ax + run, P.ay + rise); // 藍色虛線的終點有沒有落在這條直線上
    const line = { px: P.ax, py: P.ay, m: k }; const e = slopeErr(k, P.m);
    if (!e) return { ok: true, line, k, msg: `命中！斜率 m = ${ftxt(P.m)}` + (aimed ? '' : '<br>（藍色虛線沒有對準怪物，下次記得先對準再算。）') };
    const hint = aimed ? '格子數對了，再算一次：斜率 = 上下 ÷ 左右。' : '先把藍色虛線的終點移到怪物身上，再數格子算斜率。';
    return { ok: false, err: e, line, k, msg: errMsg(e, P) + '<br>' + hint };
  }
  if (P.lv >= 1 && P.lv <= 3) {
    const k = parseFrac(A.m), n1 = parseInt0(A.n1), n2 = parseInt0(A.n2);
    if (!k) return { ok: false, retry: true, msg: '斜率要填數字，例如 2、−3、−2/3。' };
    if (n1 === null || n2 === null) return { ok: false, retry: true, msg: '括號和 y 後面的空格要填整數。' };
    const py = A.s1 === '+' ? -n1 : n1, px = A.s2 === '+' ? -n2 : n2; // y − py = k(x − px)
    const line = { px, py, m: k };
    const se = slopeErr(k, P.m);
    const refs = P.refs || [P.ref || [P.ax, P.ay]]; // 題目給的點：怪物（一箭雙鵰有兩隻，用哪一隻都可以）
    const [rx, ry] = refs[0];
    const own = refs.some(([x, y]) => x === px && y === py);
    const kind = () => refs.some(([x, y]) => px === y && py === x) ? 'swap'
      : refs.some(([x, y]) => Math.abs(px) === Math.abs(x) && Math.abs(py) === Math.abs(y)) ? 'psign' : 'other';
    if (!se && own) return { ok: true, line, k, msg: '命中！' + (refs.length > 1 ? `（改用另一隻怪物 ${refs.filter(([x, y]) => x !== px || y !== py).map(([x, y]) => `(${M(x)}, ${M(y)})`)[0]} 的坐標也可以）` : '') };
    if (!se && onLine(truth, px, py)) { // 帶錯點，就算剛好在直線上也射不出來
      const e = kind();
      const why = { swap: 'x、y 放反了：x 坐標要放在 (x − □)，y 坐標要放在 y − □。', psign: '正負號錯了：減掉負數要寫成加，例如 x − (−3) = x + 3。', other: '再對一次題目給的坐標。' }[e];
      const need = refs.map(([x, y]) => `(${M(x)}, ${M(y)})`).join(' 或 ');
      return { ok: false, err: e, noShot: true, line, k, msg: `箭射不出來！咒語要用怪物的坐標 ${need}，你寫的是 (${M(px)}, ${M(py)})。<br>${why}` };
    }
    let e = se;
    if (!e) e = kind(); // 斜率對，點不在線上
    return { ok: false, err: e, line, k, msg: errMsg(e, P) };
  }
  if (P.lv === 4) {
    const raw = [A.a, A.b, A.c].map(parseInt0);
    if (raw.some(v => v === null)) return { ok: false, retry: true, msg: '三個空格都要填整數（沒有的項填 0）。' };
    if (raw.some(v => v < 0)) return { ok: false, retry: true, msg: '空格裡不用打負號，按前面的 + / − 按鈕切換正負號。' };
    const [a, b, c] = raw.map((v, i) => ([A.sa, A.sb, A.sc][i] === '−' ? -v : v)); // 正負號由按鈕決定
    if (b === 0) return { ok: false, err: 'coef', msg: errMsg('coef', P), line: null };
    const k = fr(-a, b), lineObj = { k, b0: fr(-c, b) }; // ax + by + c = 0 → y = (−a/b)x + (−c/b)
    const se = !feq(k, P.m);
    // 正確：P 在線上
    const okPt = a * P.ax + b * P.ay + c === 0;
    if (!se && okPt) {
      const g = gcd(gcd(a, b), c); let note = '';
      if (g > 1) note = `（還可以同除以 ${g}，化成最簡）`; else if (a < 0) note = '（習慣上讓 x 的係數是正的，可以兩邊同乘 −1）';
      return { ok: true, gen: lineObj, msg: '大招命中！' + note };
    }
    const e = se ? 'coef' : 'cnst';
    return { ok: false, err: e, gen: lineObj, msg: errMsg(e, P) + (e === 'coef' && P.mode === 'two' ? '<br>也檢查一下斜率：(魔王的 y − 弓箭手的 y) ÷ (魔王的 x − 弓箭手的 x)。' : '') };
  }
}
function errMsg(e, P) {
  return {
    inv: '箭飛得太陡（或太平）了：斜率是「上下 ÷ 左右」，你把分子分母放反了。',
    sign: '箭往反方向偏了：斜率的正負號錯了。往右走時，往上是正、往下是負。',
    swap: '咒語的點不是怪物的坐標：x 坐標要放在 (x − □)，y 坐標要放在 y − □。',
    psign: '出發點的正負號錯了：點是 (−3, 2) 時，要寫 x − (−3)，也就是 x + 3。',
    coef: '大招方向錯了：x 和 y 的係數比不對。先兩邊同乘分母，再把每一項乘開。',
    cnst: '方向對了，但沒有通過魔王：常數項錯了。檢查移項有沒有變號、分配律有沒有乘到每一項。',
    other: '沒有射中，再看一次怪物的坐標和斜率。'
  }[e] || '沒有射中。';
}

/* ---------- 示範步驟（老師示範版） ---------- */
function pointSlopeTxt(px, py, m) {
  const ys = py < 0 ? `y + ${-py}` : py === 0 ? 'y' : `y − ${py}`;
  const xs = px < 0 ? `x + ${-px}` : px === 0 ? 'x' : `x − ${px}`;
  return `${ys} = ${fhtml(m)}(${xs})`;
}
function answerOf(P) {
  if (P.lv === 0) return { rise: P.m.n * (P.targets[0][0] - P.ax) / P.m.d, run: P.targets[0][0] - P.ax, m: ftxt(P.m).replace('−', '-') };
  if (P.lv <= 3) { const [rx, ry] = P.ref || [P.ax, P.ay]; return { s1: ry < 0 ? '+' : '−', n1: Math.abs(ry), m: ftxt(P.m).replace('−', '-'), s2: rx < 0 ? '+' : '−', n2: Math.abs(rx) }; }
  const a = P.m.n, b = -P.m.d, c = P.m.d * P.ay - P.m.n * P.ax; const s = a < 0 ? -1 : 1;
  const sg = v => (v < 0 ? '−' : '+');
  return { sa: sg(s * a), a: Math.abs(a), sb: sg(s * b), b: Math.abs(b), sc: sg(s * c), c: Math.abs(c) };
}
function demoSteps(P) {
  const { ax, ay, m } = P, [tx, ty] = P.targets[0];
  const A = `(${M(ax)}, ${M(ay)})`;
  if (P.lv === 0) {
    const run = tx - ax, rise = ty - ay;
    return [`弓箭手在 ${A}，怪物在 (${M(tx)}, ${M(ty)})。`, `從弓箭手往右走到怪物的正下方（正上方）：向右 ${run} 格。`,
      `再往${rise > 0 ? '上' : '下'}走 ${Math.abs(rise)} 格就到怪物。${rise < 0 ? '往下要記成負的：' + M(rise) + '。' : ''}`,
      `斜率 m = 上下 ÷ 左右 = ${M(rise)} ÷ ${run} = <b>${fhtml(m)}</b>`];
  }
  if (P.lv <= 2) {
    const [px, py] = P.ref || [ax, ay], who = P.ref ? '怪物' : '弓箭手';
    const s = [`點斜式：y − y₀ = m(x − x₀)，(x₀, y₀) 是${who}的位置。`, `代入 x₀ = ${M(px)}、y₀ = ${M(py)}、m = ${fhtml(m)}：y − ${py < 0 ? '(' + M(py) + ')' : py} = ${fhtml(m)}(x − ${px < 0 ? '(' + M(px) + ')' : px})`];
    if (px < 0 || py < 0) s.push(`減掉負數 = 加上正數：${py < 0 ? `y − (${M(py)}) = y + ${-py}` : ''}${py < 0 && px < 0 ? '，' : ''}${px < 0 ? `x − (${M(px)}) = x + ${-px}` : ''}`);
    s.push(`咒語：<b>${pointSlopeTxt(px, py, m)}</b>`); return s;
  }
  if (P.lv === 3) {
    const [[bx, by], [cx, cy]] = P.targets, p = v => v < 0 ? '(' + M(v) + ')' : v;
    return [`怪物 B(${M(bx)}, ${M(by)})，怪物 C(${M(cx)}, ${M(cy)})。`, `斜率 m = (y_C − y_B) ÷ (x_C − x_B) = (${M(cy)} − ${p(by)}) ÷ (${M(cx)} − ${p(bx)}) = ${M(cy - by)} ÷ ${M(cx - bx)} = <b>${fhtml(m)}</b>`,
      `兩個減法的順序要一樣（都是 C 減 B）。`, `用 B 點寫點斜式：<b>${pointSlopeTxt(bx, by, m)}</b>（用 C 點也可以）`];
  }
  const ans = answerOf(P), [qx, qy] = P.ref || [ax, ay], p = v => v < 0 ? '(' + M(v) + ')' : v; // 魔王的坐標
  const pre = P.mode === 'two' ? [`弓箭手 (${M(ax)}, ${M(ay)})，魔王 (${M(qx)}, ${M(qy)})。`,
    `斜率 m = (魔王的 y − 弓箭手的 y) ÷ (魔王的 x − 弓箭手的 x) = (${M(qy)} − ${p(ay)}) ÷ (${M(qx)} − ${p(ax)}) = ${M(qy - ay)} ÷ ${M(qx - ax)} = <b>${fhtml(m)}</b>`]
    : [`魔王 (${M(qx)}, ${M(qy)})，斜率 m = ${fhtml(m)}。`];
  return [...pre, `用魔王的坐標寫點斜式：${pointSlopeTxt(qx, qy, m)}`, `兩邊同乘分母 ${m.d}：${m.d}(y ${qy < 0 ? '+ ' + (-qy) : '− ' + qy}) = ${M(m.n)}(x ${qx < 0 ? '+ ' + (-qx) : '− ' + qx})`,
    `乘開：${lin2(0, m.d, -m.d * qy)} = ${lin2(m.n, 0, -m.n * qx)}`, `全部移到左邊，x 的係數用正的：<b>${genTxt(ans.a, ans.b, ans.c)}</b>`];
}
function lin2(a, b, c) { const t = []; if (a) t.push((a === 1 ? '' : a === -1 ? '−' : M(a)) + 'x'); if (b) t.push((t.length ? (b > 0 ? ' + ' : ' − ') : (b < 0 ? '−' : '')) + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'y'); if (c || !t.length) t.push((t.length ? (c >= 0 ? ' + ' : ' − ') : (c < 0 ? '−' : '')) + Math.abs(c)); return t.join(''); }
function genTxt(a, b, c) { return lin2(a, b, c) + ' = 0'; }

/* ---------- 坐標格繪圖 ---------- */
const U = 22, S = U * (2 * R + 2); // 每格 22，畫布 352
const X = x => (x + R + 1) * U, Y = y => (R + 1 - y) * U;
const SPR = {
  archer: { pal: { h: '#6b4226', s: '#f2c79b', g: '#2f8a4a', b: '#8a5a2b', k: '#1b1430', w: '#e8e8e8' }, map: ['..hhhh..', '.hsssh..', '..sks.b.', '.gggg.bw', 'sggggsbw', '.gggg.bw', '.g..g.b.', '.b..b...'] },
  slime: { pal: { g: '#5ad17a', d: '#2f8a4a', w: '#fff', k: '#1b1430' }, map: ['..gggg..', '.gggggg.', 'gwkggwkg', 'gggggggg', 'gggkkggg', '.dddddd.'] },
  bat: { pal: { p: '#9b6ce8', d: '#5b3a99', w: '#fff', k: '#1b1430' }, map: ['d......d', 'dd.pp.dd', 'dddppddd', 'dpwkkwpd', '.pppppp.', '..p..p..'] },
  skeleton: { pal: { w: '#f2efe6', g: '#b9b4a6', k: '#1b1430' }, map: ['.wwwwww.', 'wkkwwkkw', 'wwwkkwww', '.wkwkwk.', '..gggg..', '.w.gg.w.', '..w..w..'] },
  ghost: { pal: { b: '#9fd8ff', d: '#5aa9de', k: '#1b1430' }, map: ['..bbbb..', '.bbbbbb.', 'bkbbbkbb', 'bkbbbkbb', 'bbbkkbbb', 'bbbbbbbb', 'd.bd.bd.'] },
  dragon: { pal: { r: '#e8575a', d: '#9c2f3c', y: '#ffd166', k: '#1b1430', w: '#fff' }, map: ['d......d', 'dd....dd', '.rrrrrr.', 'rwkrrwkr', 'rrrrrrrr', 'rkrkrkrr', '.ryyyyr.', 'rr.rr.rr'] }
};
function sprite(name, cx, cy, size, extra = '') {
  const s = SPR[name], w = s.map[0].length, h = s.map.length, px = size / Math.max(w, h);
  let g = `<g ${extra} transform="translate(${cx - w * px / 2},${cy - h * px / 2})">`;
  s.map.forEach((row, y) => [...row].forEach((c, x) => { if (s.pal[c]) g += `<rect x="${x * px}" y="${y * px}" width="${px + .3}" height="${px + .3}" fill="${s.pal[c]}"/>`; }));
  return g + '</g>';
}
function gridSVG() {
  let g = `<rect x="0" y="0" width="${S}" height="${S}" fill="#1f1836"/>`;
  for (let i = -R; i <= R; i++) {
    g += `<line x1="${X(i)}" y1="${Y(R)}" x2="${X(i)}" y2="${Y(-R)}" stroke="${i === 0 ? '#c9bff0' : '#3a3060'}" stroke-width="${i === 0 ? 2 : 1}"/>`;
    g += `<line x1="${X(-R)}" y1="${Y(i)}" x2="${X(R)}" y2="${Y(i)}" stroke="${i === 0 ? '#c9bff0' : '#3a3060'}" stroke-width="${i === 0 ? 2 : 1}"/>`;
    if (i && i % 2 === 0) { g += `<text x="${X(i)}" y="${Y(0) + 14}" fill="#b9add6" font-size="10" text-anchor="middle">${M(i)}</text><text x="${X(0) - 4}" y="${Y(i) + 3}" fill="#b9add6" font-size="10" text-anchor="end">${M(i)}</text>`; }
  }
  return g + `<text x="${X(R) + 6}" y="${Y(0) + 4}" fill="#c9bff0" font-size="12">x</text><text x="${X(0) + 5}" y="${Y(R) - 6}" fill="#c9bff0" font-size="12">y</text>`;
}
/* 一條直線（點、斜率皆可為分數）在畫面內的線段；dir = 1 往右、−1 往左，從 (px,py) 出發 */
function clipRay(px, py, m, dir) {
  const fx = typeof px === 'object' ? px.n / px.d : px, fy = typeof py === 'object' ? py.n / py.d : py, k = m.n / m.d;
  const lim = R + .5; let tMax = Infinity;
  const consider = (p, d) => { if (d > 0) tMax = Math.min(tMax, (lim - p) / d); else if (d < 0) tMax = Math.min(tMax, (-lim - p) / d); };
  consider(fx, dir); consider(fy, dir * k); if (!isFinite(tMax) || tMax < 0) tMax = 0;
  return [[fx, fy], [fx + dir * tMax, fy + dir * k * tMax]];
}
function fullLine(m, b0) { // y = m x + b0（b0 分數）
  const k = m.n / m.d, b = b0.n / b0.d, lim = R + .5; const pts = [];
  [[-lim, k * -lim + b], [lim, k * lim + b]].forEach(p => pts.push(p));
  if (k !== 0) { [[(-lim - b) / k, -lim], [(lim - b) / k, lim]].forEach(p => pts.push(p)); }
  const inside = pts.filter(([x, y]) => Math.abs(x) <= lim + 1e-9 && Math.abs(y) <= lim + 1e-9).sort((a, b) => a[0] - b[0]);
  return inside.length >= 2 ? [inside[0], inside[inside.length - 1]] : null;
}

G.Archer = { R, LEVELS, ERR, gen, judge, answerOf, demoSteps, gridSVG, sprite, clipRay, fullLine, X, Y, U, S, fr, feq, ftxt, fhtml, FR, M, parseFrac, parseInt0, onLine, genTxt, pointSlopeTxt };
})(typeof window !== 'undefined' ? window : globalThis);

/* ---------- 示範模式用的假 Firebase（網址加 ?demo，資料存在這台裝置） ---------- */
(function (G) {
  if (typeof window === 'undefined') return;
  G.ArcherMockFirebase = function () {
    const KEY = 'archer-mock';
    const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
    let data = load(); const ls = [];
    const parts = p => String(p).split('/').filter(Boolean);
    const get = p => { let d = data; for (const k of parts(p)) { if (d == null || typeof d !== 'object') return null; d = d[k]; } return d === undefined ? null : d; };
    const res = v => { if (v && typeof v === 'object') { if (v['.sv'] === 'timestamp') return Date.now(); const o = {}; for (const k in v) o[k] = res(v[k]); return o; } return v; };
    const set = (p, v) => { const ks = parts(p); if (!ks.length) { data = v || {}; return; } let d = data; for (let i = 0; i < ks.length - 1; i++) { if (typeof d[ks[i]] !== 'object' || !d[ks[i]]) d[ks[i]] = {}; d = d[ks[i]]; } if (v == null) delete d[ks[ks.length - 1]]; else d[ks[ks.length - 1]] = v; };
    const snap = p => { const v = JSON.parse(JSON.stringify(get(p))); return { val: () => v }; };
    const fire = () => ls.forEach(l => l.fn(snap(l.p)));
    const save = () => { localStorage.setItem(KEY, JSON.stringify(data)); fire(); };
    window.addEventListener('storage', e => { if (e.key === KEY) { data = load(); fire(); } });
    const ref = (p = '') => { p = parts(p).join('/'); return {
      child: c => ref(p + '/' + c), on: (e, fn) => { if (p === '.info/serverTimeOffset') { fn({ val: () => 0 }); return; } ls.push({ p, fn }); fn(snap(p)); },
      get: async () => snap(p), set: async v => { set(p, res(v)); save(); }, update: async o => { for (const k in o) set(p + '/' + k, res(o[k])); save(); }, remove: async () => { set(p, null); save(); } }; };
    let uid = sessionStorage.getItem('archer-uid'), user = null; const cbs = [];
    const su = u => { user = u; cbs.forEach(c => c(u)); };
    const auth = { get currentUser() { return user; }, onAuthStateChanged: c => { cbs.push(c); setTimeout(() => c(user), 0); },
      signInAnonymously: async () => { if (!uid) { uid = 'demo-' + Math.random().toString(36).slice(2, 8); sessionStorage.setItem('archer-uid', uid); } su({ uid, isAnonymous: true }); },
      signInWithPopup: async () => su({ uid: 'teacher', email: 'teacher@demo', isAnonymous: false }), signOut: async () => su(null) };
    const fb = { initializeApp() {}, auth: () => auth, database: () => ({ ref }) };
    fb.auth.GoogleAuthProvider = function () {}; fb.database.ServerValue = { TIMESTAMP: { '.sv': 'timestamp' } };
    window.firebase = fb;
  };
})(typeof window !== 'undefined' ? window : globalThis);
