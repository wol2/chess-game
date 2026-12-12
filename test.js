"use strict";
const assert = require("assert");
const { initialState, allLegal, applyMove, gameStatus, findLegalMove, sqIndex } = require("./script.js");
function play(s, lan, promo) {
  const m = findLegalMove(s, sqIndex(lan.slice(0, 2)), sqIndex(lan.slice(2, 4)));
  assert(m, "illegal move " + lan);
  if (promo) m.promoType = promo;
  applyMove(s, m);
}
let s = initialState();
assert.strictEqual(allLegal(s).length, 20, "initial legal move count");
["f2f3", "e7e5", "g2g4", "d8h4"].forEach(m => play(s, m)); // Fool's mate
let st = gameStatus(s);
assert(st.over && st.winner === "b", "fools mate: " + JSON.stringify(st));
s = initialState();
["e2e4", "a7a6", "e4e5", "d7d5", "e5d6"].forEach(m => play(s, m)); // en passant
assert.strictEqual(s.b[sqIndex("d6")].t, "p");
assert.strictEqual(s.b[sqIndex("d5")], null, "en passant captured pawn removed");
s = initialState();
["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "f8c5", "e1g1"].forEach(m => play(s, m)); // castling
assert.strictEqual(s.b[sqIndex("g1")].t, "k");
assert.strictEqual(s.b[sqIndex("f1")].t, "r");
s = initialState();
s.b = Array(64).fill(null);
s.b[sqIndex("a7")] = { t: "p", c: "w" };
s.b[sqIndex("e1")] = { t: "k", c: "w" };
s.b[sqIndex("e8")] = { t: "k", c: "b" };
s.turn = "w";
play(s, "a7a8", "n"); // promotion to knight
assert.strictEqual(s.b[sqIndex("a8")].t, "n");
console.log("ok");
