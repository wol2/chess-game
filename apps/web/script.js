"use strict";
// UI only. Rules live in @chess/engine (packages/engine) and are loaded via engine.js (browser global ChessEngine).
const { GLYPH, VALUES, FILES, idx, rowOf, colOf, opp, sqIndex, sqName, initialState, cloneState, isAttacked, applyMove, legalMoves, allLegal, insufficientMaterial, gameStatus, findLegalMove, applyLan } = window.ChessEngine;
function findKing(b, color) {
  for (let i = 0; i < 64; i++) if (b[i] && b[i].t === "k" && b[i].c === color) return i;
  return -1;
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

initUI();
