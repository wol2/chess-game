import assert from "assert";
import { initialState, allLegal, gameStatus, applyLan, insufficientMaterial, cloneState, sqIndex, legalMoves } from "../src/engine";
type PT = "k"|"q"|"r"|"b"|"n"|"p";
const bare = (turn: "w"|"b" = "w") => { const s = initialState(); s.b = Array(64).fill(null); s.turn = turn; s.ep = null; s.cast = { K: 0, Q: 0, k: 0, q: 0 }; s.cap = { w: [], b: [] }; return s; };
const put = (s: ReturnType<typeof initialState>, sq: string, t: PT, c: "w"|"b") => { s.b[sqIndex(sq)] = { t, c }; };

let s = initialState();
assert.strictEqual(allLegal(s).length, 20, "initial legal move count");
for (const lan of ["f2f3","e7e5","g2g4","d8h4"]) assert(applyLan(s, lan), lan);
assert(gameStatus(s).over && gameStatus(s).winner === "b", "fools mate");
assert.strictEqual(applyLan(initialState(), "e2e5"), false, "illegal rejected");
assert.strictEqual(applyLan(initialState(), "e2e4q"), false, "promo suffix on non-promo rejected");
assert.strictEqual(applyLan(initialState(), "e9e4"), false);
assert.strictEqual(applyLan(initialState(), "E2E4"), false);
assert.strictEqual(applyLan(initialState(), ""), false);

s = initialState();
for (const lan of ["e2e4","a7a6","e4e5","d7d5","e5d6"]) assert(applyLan(s, lan), lan);
assert.strictEqual(s.b[sqIndex("d6")]?.t, "p"); assert.strictEqual(s.b[sqIndex("d5")], null);
s = initialState();
for (const lan of ["e2e4","a7a6","e4e5","d7d5","g1f3","b8c6"]) assert(applyLan(s, lan), lan);
assert.strictEqual(applyLan(s, "e5d6"), false, "ep expires after one move");

s = initialState();
for (const lan of ["e2e4","e7e5","g1f3","b8c6","f1c4","f8c5","e1g1"]) assert(applyLan(s, lan), lan);
assert.strictEqual(s.b[sqIndex("g1")]?.t, "k"); assert.strictEqual(s.b[sqIndex("f1")]?.t, "r");

s = bare(); put(s,"e1","k","w"); put(s,"h1","r","w"); put(s,"e8","k","b"); put(s,"f8","r","b"); s.cast.K = 1;
assert.strictEqual(legalMoves(s, sqIndex("e1")).some(m => m.to === sqIndex("g1")), false, "castle through check blocked");

s = bare(); put(s,"a7","p","w"); put(s,"e1","k","w"); put(s,"e8","k","b");
assert.strictEqual(applyLan(cloneState(s), "a7a8"), false, "promo needs type (LAN without suffix)");
assert.strictEqual(applyLan(cloneState(s), "a7a8", "x" as never), false);
{ const c = cloneState(s); assert(applyLan(c, "a7a8q")); assert.strictEqual(c.b[sqIndex("a8")]?.t, "q"); }
{ const c = cloneState(s); assert(applyLan(c, "a7a8", "n")); assert.strictEqual(c.b[sqIndex("a8")]?.t, "n"); }
{ const c = cloneState(s); assert.strictEqual(applyLan(c, "a7a8q", "n"), false, "suffix/arg mismatch"); }

s = bare(); put(s,"e1","k","w"); put(s,"e2","p","w"); put(s,"e8","r","b"); put(s,"a8","k","b");
assert(legalMoves(s, sqIndex("e2")).length > 0, "file-pinned pawn may advance along the line");
s = bare(); put(s,"e1","k","w"); put(s,"f1","n","w"); put(s,"h1","r","b"); put(s,"a8","k","b");
assert.strictEqual(legalMoves(s, sqIndex("f1")).length, 0, "rank-pinned knight immobile");

s = bare("b"); put(s,"a8","k","b"); put(s,"b6","q","w"); put(s,"e1","k","w");
assert(gameStatus(s).over && gameStatus(s).winner === null, "stalemate draw");
s = bare(); put(s,"e1","k","w"); put(s,"e8","k","b");
assert(insufficientMaterial(s) && gameStatus(s).over, "K vs K draw");
s = bare(); put(s,"e1","k","w"); put(s,"e8","k","b"); put(s,"c1","b","w"); put(s,"d8","b","b");
assert(insufficientMaterial(s), "same-color bishops draw");
s = bare(); put(s,"e1","k","w"); put(s,"e8","k","b"); put(s,"c1","b","w"); put(s,"c8","b","b");
assert(!insufficientMaterial(s), "opposite-color bishops live");

s = initialState(); const snap = cloneState(s);
assert(applyLan(s, "e2e4")); assert.strictEqual(s.turn, "b"); assert.strictEqual(snap.turn, "w"); assert.strictEqual(snap.b[sqIndex("e2")]?.t, "p");
assert(applyLan(s, "d7d5")); assert(applyLan(s, "e4d5")); assert.deepStrictEqual(s.cap.w, ["p"]);

console.log("engine ok");
