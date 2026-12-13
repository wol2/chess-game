// Port of proven vanilla rules in script.js (136-239 in original UI part kept out).
export type Color = "w" | "b";
export type PieceType = "k" | "q" | "r" | "b" | "n" | "p";
export interface Piece { t: PieceType; c: Color }
export interface Move { from: number; to: number; ep?: boolean; double?: boolean; promo?: boolean; promoType?: PieceType; castle?: "K" | "Q" | "k" | "q" }
export interface Castling { K: number; Q: number; k: number; q: number }
export interface GameState { b: (Piece | null)[]; turn: Color; ep: number | null; cast: Castling; cap: { w: PieceType[]; b: PieceType[] } }

export const GLYPH: Record<PieceType, string> = { k: "\u265A", q: "\u265B", r: "\u265C", b: "\u265D", n: "\u265E", p: "\u265F" };
export const VALUES: Record<PieceType, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const KNIGHT = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
const KING = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
const DIAG = [[-1,-1],[-1,1],[1,-1],[1,1]];
const LINE = [[-1,0],[1,0],[0,-1],[0,1]];
export const FILES = "abcdefgh";
const inB = (r: number, c: number) => r >= 0 && r < 8 && c >= 0 && c < 8;
export const idx = (r: number, c: number) => r * 8 + c;
export const rowOf = (i: number) => Math.floor(i / 8);
export const colOf = (i: number) => i % 8;
export const opp = (c: Color): Color => (c === "w" ? "b" : "w");
export const sqIndex = (name: string) => idx(8 - parseInt(name[1], 10), FILES.indexOf(name[0]));
export const sqName = (i: number) => `${FILES[colOf(i)]}${8 - rowOf(i)}`;

export function initialState(): GameState {
  const b: (Piece | null)[] = Array(64).fill(null);
  const back: PieceType[] = ["r","n","b","q","k","b","n","r"];
  back.forEach((t, c) => {
    b[idx(0, c)] = { t, c: "b" }; b[idx(7, c)] = { t, c: "w" };
    b[idx(1, c)] = { t: "p", c: "b" }; b[idx(6, c)] = { t: "p", c: "w" };
  });
  return { b, turn: "w", ep: null, cast: { K: 1, Q: 1, k: 1, q: 1 }, cap: { w: [], b: [] } };
}
export function cloneState(s: GameState): GameState {
  return { b: s.b.slice(), turn: s.turn, ep: s.ep, cast: { ...s.cast }, cap: { w: [...s.cap.w], b: [...s.cap.b] } };
}
function findKing(b: (Piece | null)[], color: Color): number {
  for (let i = 0; i < 64; i++) { const pc = b[i]; if (pc && pc.t === "k" && pc.c === color) return i; }
  return -1;
}
export function isAttacked(b: (Piece | null)[], sq: number, by: Color): boolean {
  const r = rowOf(sq), c = colOf(sq);
  const pr = by === "w" ? r + 1 : r - 1;
  for (const dc of [-1, 1]) if (inB(pr, c + dc)) { const p = b[idx(pr, c + dc)]; if (p && p.c === by && p.t === "p") return true; }
  const step = (dirs: number[][], types: string) => {
    for (const [dr, dc] of dirs) { const rr = r + dr, cc = c + dc; if (inB(rr, cc)) { const p = b[idx(rr, cc)]; if (p && p.c === by && types.includes(p.t)) return true; } }
    return false;
  };
  if (step(KNIGHT, "n") || step(KING, "k")) return true;
  const ray = (dirs: number[][], types: string) => {
    for (const [dr, dc] of dirs) {
      let rr = r + dr, cc = c + dc;
      while (inB(rr, cc)) { const p = b[idx(rr, cc)]; if (p) { if (p.c === by && types.includes(p.t)) return true; break; } rr += dr; cc += dc; }
    }
    return false;
  };
  return ray(DIAG, "bq") || ray(LINE, "rq");
}
function addCastling(s: GameState, i: number, p: Piece, moves: Move[]) {
  const home = p.c === "w" ? 7 : 0;
  if (i !== idx(home, 4)) return;
  const enemy = opp(p.c);
  const safe = (sq: number) => !isAttacked(s.b, sq, enemy);
  const trySide = (right: keyof Castling, rookCol: number, emptyCols: number[], passCols: number[], toCol: number, side: Move["castle"]) => {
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
function pseudoMoves(s: GameState, i: number): Move[] {
  const p = s.b[i]; if (!p) return [];
  const r = rowOf(i), c = colOf(i), moves: Move[] = [];
  const add = (to: number, extra: Partial<Move> = {}) => moves.push({ from: i, to, ...extra });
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
export function applyMove(s: GameState, m: Move): void {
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
  if (piece.t === "r") { if (m.from === sqIndex("a1")) s.cast.Q = 0; if (m.from === sqIndex("h1")) s.cast.K = 0; if (m.from === sqIndex("a8")) s.cast.q = 0; if (m.from === sqIndex("h8")) s.cast.k = 0; }
  if (target && target.t === "r") { if (m.to === sqIndex("a1")) s.cast.Q = 0; if (m.to === sqIndex("h1")) s.cast.K = 0; if (m.to === sqIndex("a8")) s.cast.q = 0; if (m.to === sqIndex("h8")) s.cast.k = 0; }
  s.ep = m.double ? (m.from + m.to) / 2 : null;
  s.turn = opp(s.turn);
}
export function legalMoves(s: GameState, i: number): Move[] {
  const p = s.b[i]; if (!p || p.c !== s.turn) return [];
  return pseudoMoves(s, i).filter(m => { const c = cloneState(s); applyMove(c, m); return !isAttacked(c.b, findKing(c.b, p.c), opp(p.c)); });
}
export function allLegal(s: GameState): Move[] {
  const out: Move[] = [];
  for (let i = 0; i < 64; i++) { const pc = s.b[i]; if (pc && pc.c === s.turn) out.push(...legalMoves(s, i)); }
  return out;
}
export function insufficientMaterial(s: GameState): boolean {
  const minors: { p: Piece; i: number }[] = [];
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
export function gameStatus(s: GameState): { over: boolean; winner: Color | null; check: boolean; kingSq: number } {
  const kingSq = findKing(s.b, s.turn);
  const check = isAttacked(s.b, kingSq, opp(s.turn));
  if (insufficientMaterial(s)) return { over: true, winner: null, check, kingSq };
  if (allLegal(s).length === 0) return check ? { over: true, winner: opp(s.turn), check, kingSq } : { over: true, winner: null, check, kingSq };
  return { over: false, winner: null, check, kingSq };
}
export function findLegalMove(s: GameState, from: number, to: number): Move | undefined {
  return legalMoves(s, from).find(m => m.to === to);
}
/** LAN(예: e2e4) → 적용. 없으면 false. 서버 검증/테스트 공용. */
export function applyLan(s: GameState, lan: string, promoType?: PieceType): boolean {
  const m = /^([a-h][1-8])([a-h][1-8])([qrbn])?$/.exec(lan);
  if (!m) return false;
  const want = (promoType ?? m[3]) as PieceType | undefined;
  if (want && !(["q","r","b","n"] as string[]).includes(want)) return false;
  if (promoType && m[3] && promoType !== m[3]) return false;
  const found = findLegalMove(s, sqIndex(m[1]), sqIndex(m[2]));
  if (!found || !!found.promo !== !!want) return false;
  if (want) found.promoType = want;
  applyMove(s, found);
  return true;
}
