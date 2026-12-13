"use strict";
// Index: row*8+col, row 0 = rank 8 (black back rank), row 7 = rank 1. Piece: {t,c}
const GLYPH = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
const VALUES = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const KNIGHT = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
const KING = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
const DIAG = [[-1,-1],[-1,1],[1,-1],[1,1]];
const LINE = [[-1,0],[1,0],[0,-1],[0,1]];
const FILES = "abcdefgh";
const inB = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
const idx = (r, c) => r * 8 + c;
const rowOf = i => Math.floor(i / 8), colOf = i => i % 8;
const opp = c => c === "w" ? "b" : "w";
const sqIndex = name => idx(8 - parseInt(name[1], 10), FILES.indexOf(name[0]));
const sqName = i => `${FILES[colOf(i)]}${8 - rowOf(i)}`;

function initialState() {
  const b = Array(64).fill(null);
  const back = ["r","n","b","q","k","b","n","r"];
  back.forEach((t, c) => {
    b[idx(0, c)] = { t, c: "b" }; b[idx(7, c)] = { t, c: "w" };
    b[idx(1, c)] = { t: "p", c: "b" }; b[idx(6, c)] = { t: "p", c: "w" };
  });
  return { b, turn: "w", ep: null, cast: { K: 1, Q: 1, k: 1, q: 1 }, cap: { w: [], b: [] } };
}
function cloneState(s) {
  return { b: s.b.slice(), turn: s.turn, ep: s.ep, cast: { ...s.cast }, cap: { w: [...s.cap.w], b: [...s.cap.b] } };
}
function findKing(b, color) {
  for (let i = 0; i < 64; i++) if (b[i] && b[i].t === "k" && b[i].c === color) return i;
  return -1;
}
function isAttacked(b, sq, by) {
  const r = rowOf(sq), c = colOf(sq);
  const pr = by === "w" ? r + 1 : r - 1;
  for (const dc of [-1, 1]) if (inB(pr, c + dc)) { const p = b[idx(pr, c + dc)]; if (p && p.c === by && p.t === "p") return true; }
  const step = (dirs, types) => {
    for (const [dr, dc] of dirs) { const rr = r + dr, cc = c + dc; if (inB(rr, cc)) { const p = b[idx(rr, cc)]; if (p && p.c === by && types.includes(p.t)) return true; } }
    return false;
  };
  if (step(KNIGHT, "n") || step(KING, "k")) return true;
  const ray = (dirs, types) => {
    for (const [dr, dc] of dirs) {
      let rr = r + dr, cc = c + dc;
      while (inB(rr, cc)) { const p = b[idx(rr, cc)]; if (p) { if (p.c === by && types.includes(p.t)) return true; break; } rr += dr; cc += dc; }
    }
    return false;
  };
  return ray(DIAG, "bq") || ray(LINE, "rq");
}
function addCastling(s, i, p, moves) {
  const home = p.c === "w" ? 7 : 0;
  if (i !== idx(home, 4)) return;
  const enemy = opp(p.c);
  const safe = sq => !isAttacked(s.b, sq, enemy);
  const trySide = (right, rookCol, emptyCols, passCols, toCol, side) => {
    if (!s.cast[right]) return;
    const rook = s.b[idx(home, rookCol)];
    if (!rook || rook.t !== "r" || rook.c !== p.c) return;
    if (!emptyCols.every(cc => !s.b[idx(home, cc)])) return;
    if (![4, ...passCols].every(cc => safe(idx(home, cc)))) return;
    moves.push({ from: i, to: idx(home, toCol), castle: side });
  };
  if (p.c === "w") { trySide("K", 7, [5, 6], [5, 6], 6, "K"); trySide("Q", 0, [1, 2, 3], [3, 2], 2, "Q"); }
  else { trySide("k", 7, [5, 6], [5, 6], 6, "k"); trySide("q", 0, [1, 2, 3], [3, 2], 2, "q"); }
}
function pseudoMoves(s, i) {
  const p = s.b[i]; if (!p) return [];
  const r = rowOf(i), c = colOf(i), moves = [];
  const add = (to, extra = {}) => moves.push({ from: i, to, ...extra });
  if (p.t === "p") {
    const dir = p.c === "w" ? -1 : 1, start = p.c === "w" ? 6 : 1, last = p.c === "w" ? 0 : 7;
    if (inB(r + dir, c) && !s.b[idx(r + dir, c)]) {
      add(idx(r + dir, c), r + dir === last ? { promo: true } : {});
      if (r === start && !s.b[idx(r + 2 * dir, c)]) add(idx(r + 2 * dir, c), { double: true });
    }
    for (const dc of [-1, 1]) {
      const rr = r + dir, cc = c + dc; if (!inB(rr, cc)) continue;
      const to = idx(rr, cc), target = s.b[to];
      if (target && target.c !== p.c) add(to, rr === last ? { promo: true } : {});
      else if (s.ep === to) add(to, { ep: true });
    }
    return moves;
  }
  if (p.t === "n" || p.t === "k") {
    for (const [dr, dc] of (p.t === "n" ? KNIGHT : KING)) {
      const rr = r + dr, cc = c + dc; if (!inB(rr, cc)) continue;
      const t = s.b[idx(rr, cc)]; if (!t || t.c !== p.c) add(idx(rr, cc));
    }
    if (p.t === "k") addCastling(s, i, p, moves);
    return moves;
  }
  const dirs = p.t === "b" ? DIAG : p.t === "r" ? LINE : [...DIAG, ...LINE];
  for (const [dr, dc] of dirs) {
    let rr = r + dr, cc = c + dc;
    while (inB(rr, cc)) { const to = idx(rr, cc), t = s.b[to]; if (!t) add(to); else { if (t.c !== p.c) add(to); break; } rr += dr; cc += dc; }
  }
  return moves;
}
function applyMove(s, m) {
  const piece = s.b[m.from]; if (!piece) return;
  const target = s.b[m.to];
  if (m.ep) { s.b[idx(rowOf(m.from), colOf(m.to))] = null; s.cap[piece.c].push("p"); }
  else if (target) s.cap[piece.c].push(target.t);
  s.b[m.to] = m.promo ? { t: m.promoType || "q", c: piece.c } : piece;
  s.b[m.from] = null;
  if (m.castle) {
    const home = rowOf(m.from), [rf, rt] = m.castle.toUpperCase() === "K" ? [7, 5] : [0, 3];
    s.b[idx(home, rt)] = s.b[idx(home, rf)]; s.b[idx(home, rf)] = null;
  }
  if (piece.t === "k") { s.cast[piece.c === "w" ? "K" : "k"] = 0; s.cast[piece.c === "w" ? "Q" : "q"] = 0; }
  const clearRook = (sq, right) => { if (sq === sqIndex("a1") || sq === sqIndex("h1") || sq === sqIndex("a8") || sq === sqIndex("h8")) s.cast[right] = 0; };
  if (piece.t === "r") { if (m.from === sqIndex("a1")) s.cast.Q = 0; if (m.from === sqIndex("h1")) s.cast.K = 0; if (m.from === sqIndex("a8")) s.cast.q = 0; if (m.from === sqIndex("h8")) s.cast.k = 0; }
  if (target && target.t === "r") { if (m.to === sqIndex("a1")) s.cast.Q = 0; if (m.to === sqIndex("h1")) s.cast.K = 0; if (m.to === sqIndex("a8")) s.cast.q = 0; if (m.to === sqIndex("h8")) s.cast.k = 0; }
  s.ep = m.double ? (m.from + m.to) / 2 : null;
  s.turn = opp(s.turn);
}
function legalMoves(s, i) {
  const p = s.b[i]; if (!p || p.c !== s.turn) return [];
  return pseudoMoves(s, i).filter(m => { const c = cloneState(s); applyMove(c, m); return !isAttacked(c.b, findKing(c.b, p.c), opp(p.c)); });
}
function allLegal(s) {
  const out = [];
  for (let i = 0; i < 64; i++) if (s.b[i] && s.b[i].c === s.turn) out.push(...legalMoves(s, i));
  return out;
}
function insufficientMaterial(s) {
  const minors = [];
  for (let i = 0; i < 64; i++) {
    const p = s.b[i]; if (!p || p.t === "k") continue;
    if (p.t === "p" || p.t === "r" || p.t === "q") return false;
    minors.push({ p, i });
  }
  if (minors.length <= 1) return true;
  if (minors.every(m => m.p.t === "b")) {
    const c = (rowOf(minors[0].i) + colOf(minors[0].i)) % 2;
    return minors.every(m => (rowOf(m.i) + colOf(m.i)) % 2 === c);
  }
  return false;
}
function gameStatus(s) {
  const check = isAttacked(s.b, findKing(s.b, s.turn), opp(s.turn));
  if (insufficientMaterial(s)) return { over: true, winner: null, check };
  if (allLegal(s).length === 0) return check ? { over: true, winner: opp(s.turn), check } : { over: true, winner: null, check };
  return { over: false, winner: null, check };
}
function findLegalMove(s, from, to) { return legalMoves(s, from).find(m => m.to === to); }

function applyLan(s, lan, promoType) {
  const m = /^([a-h][1-8])([a-h][1-8])([qrbn])?$/.exec(lan);
  if (!m) return false;
  const want = promoType || m[3];
  if (want && !['q','r','b','n'].includes(want)) return false;
  if (promoType && m[3] && promoType !== m[3]) return false;
  const found = findLegalMove(s, sqIndex(m[1]), sqIndex(m[2]));
  if (!found || !!found.promo !== !!want) return false;
  if (want) found.promoType = want;
  applyMove(s, found);
  return true;
}
function initUI() {
  let state = initialState();
  let selected = null, selectedMoves = [], lastMove = null, promoPending = null, flipped = false, started = false;
  const bgm = new Audio("bgm.mp3"); bgm.loop = true; bgm.preload = "none"; let musicOn = false;
  const boardEl = document.getElementById("board");
  const statusEl = document.getElementById("status");
  const turnEl = document.getElementById("turnLabel");
  const capWEl = document.getElementById("capW");
  const capBEl = document.getElementById("capB");
  const flipBtn = document.getElementById("flipBtn");
  const promoEl = document.getElementById("promo");
  const promoBtns = document.getElementById("promoBtns");
  const musicBtn = document.getElementById("musicBtn");
  const capHTML = (list, cls) => list.length
    ? list.slice().sort((a, b) => VALUES[b] - VALUES[a]).map(t => `<span class="${cls}">${GLYPH[t]}</span>`).join(" ")
    : "-";


  async function toggleMusic() {
    try {
      musicOn = !musicOn;
      if (musicOn) await bgm.play(); else bgm.pause();
    } catch (e) {
      musicOn = false;
      statusEl.textContent = '배경음악을 재생하지 못했습니다. 소리 설정을 확인해 주세요.';
    }
    musicBtn.setAttribute('aria-pressed', String(musicOn));
    musicBtn.textContent = musicOn ? '🎵 배경음악 끄기' : '🎵 배경음악 켜기';
  }
  function render() {
    const st = gameStatus(state);
    const kingSq = st.check ? findKing(state.b, state.turn) : -1;
    const targetMap = new Map(selectedMoves.map(m => [m.to, m]));
    boardEl.innerHTML = "";
    const rows = [...Array(8).keys()]; if (flipped) rows.reverse();
    const cols = [...Array(8).keys()]; if (flipped) cols.reverse();
    for (const r of rows) for (const c of cols) {
      const i = idx(r, c);
      const sq = document.createElement("div");
      sq.className = "sq " + (((r + c) % 2 === 0) ? "light" : "dark");
      if (lastMove && (i === lastMove.from || i === lastMove.to)) sq.classList.add("last");
      if (i === selected) sq.classList.add("selected");
      if (i === kingSq) sq.classList.add("check");
      if (c === cols[0]) { const s = document.createElement("span"); s.className = "coord rank"; s.textContent = 8 - r; sq.appendChild(s); }
      if (r === rows[7]) { const s = document.createElement("span"); s.className = "coord file"; s.textContent = FILES[c]; sq.appendChild(s); }
      const p = state.b[i];
      if (p) { const s = document.createElement("span"); s.className = "piece " + (p.c === "w" ? "w" : "b"); s.textContent = GLYPH[p.t]; sq.appendChild(s); }
      const mv = targetMap.get(i);
      if (mv) { const s = document.createElement("span"); s.className = (p || mv.ep) ? "ring" : "dot"; sq.appendChild(s); }
      sq.addEventListener("click", () => onSquare(i));
      boardEl.appendChild(sq);
    }
    const name = state.turn === "w" ? "백" : "흑";
    turnEl.textContent = st.over ? "종료" : name;
    statusEl.textContent = st.over
      ? (st.winner ? `체크메이트! ${st.winner === "w" ? "백" : "흑"}이 승리했습니다.` : "무승부입니다 .")
      : `${name}의 차례입니다.${st.check ? " 체크!" : ""}`;
    const diff = state.cap.w.reduce((a, t) => a + VALUES[t], 0) - state.cap.b.reduce((a, t) => a + VALUES[t], 0);
    capWEl.innerHTML = capHTML(state.cap.w, "mini-b") + (diff > 0 ? ` <b>+${diff}</b>` : "");
    capBEl.innerHTML = capHTML(state.cap.b, "mini-w") + (diff < 0 ? ` <b>+${-diff}</b>` : "");
    flipBtn.disabled = started;
  }

  function commit(m) {
    started = true;
    applyMove(state, m);
    lastMove = { from: m.from, to: m.to };
    selected = null; selectedMoves = []; promoPending = null; promoEl.hidden = true;
    render();
  }

  function showPromo(m) {
    promoPending = m;
    promoBtns.innerHTML = "";
    for (const t of ["q", "r", "b", "n"]) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.innerHTML = `<span class="${state.turn === "w" ? "mini-w" : "mini-b"}" style="font-size:42px">${GLYPH[t]}</span>`;
      btn.addEventListener("click", () => { const move = promoPending; move.promoType = t; commit(move); });
      promoBtns.appendChild(btn);
    }
    promoEl.hidden = false;
  }

  function onSquare(i) {
    if (promoPending) return;
    if (selected === null) {
      const ms = legalMoves(state, i);
      if (!ms.length) return;
      selected = i; selectedMoves = ms; render(); return;
    }
    const m = selectedMoves.find(x => x.to === i);
    if (m) { if (m.promo) showPromo(m); else commit(m); return; }
    if (i === selected) { selected = null; selectedMoves = []; render(); return; }
    const ms = legalMoves(state, i);
    selected = ms.length ? i : null; selectedMoves = ms; render();
  }

  document.getElementById("newBtn").addEventListener("click", () => {
    state = initialState(); started = false; selected = null; selectedMoves = []; lastMove = null; promoPending = null; promoEl.hidden = true; render();
  });
  flipBtn.addEventListener("click", () => { if (started) return; flipped = !flipped; render(); });
  musicBtn.addEventListener("click", toggleMusic);
  render();
}
if (typeof module !== "undefined") module.exports = { initialState, legalMoves, allLegal, applyMove, gameStatus, findLegalMove, sqIndex, isAttacked, insufficientMaterial, cloneState, sqName, applyLan };
if (typeof document !== "undefined") initUI();
