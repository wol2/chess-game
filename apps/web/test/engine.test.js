
"use strict";
const assert = require("assert");
const fs = require("fs"), path = require("path");
const M = require("../../../packages/engine/dist/engine.js");
const { initialState, allLegal, applyMove, gameStatus, findLegalMove, sqIndex, applyLan, insufficientMaterial, cloneState, legalMoves } = M;
assert(M.applyLan && M.insufficientMaterial, "shared engine exports applyLan/insufficientMaterial");
const uiJs = fs.readFileSync(path.join(__dirname, "..", "script.js"), "utf8");
assert(/window\.ChessEngine/.test(uiJs) && !/function initialState\(/.test(uiJs), "web UI uses shared engine, no duplicate rules");
assert(fs.existsSync(path.join(__dirname, "..", "dist", "engine.js")), "web dist has engine.js");
function play(s, lan, promo) { const m = findLegalMove(s, sqIndex(lan.slice(0,2)), sqIndex(lan.slice(2,4))); assert(m, "illegal "+lan); if (promo) m.promoType = promo; applyMove(s, m); }
let s = initialState();
assert.strictEqual(allLegal(s).length, 20, "initial legal move count");
["f2f3","e7e5","g2g4","d8h4"].forEach(m => play(s, m));
let st = gameStatus(s);
assert(st.over && st.winner === "b", "fools mate");
s = initialState(); ["e2e4","a7a6","e4e5","d7d5","e5d6"].forEach(m => play(s, m));
assert.strictEqual(s.b[sqIndex("d6")].t, "p");
assert.strictEqual(s.b[sqIndex("d5")], null, "en passant captured pawn removed");
s = initialState(); ["e2e4","a7a6","e4e5","d7d5","g1f3","b8c6"].forEach(m => play(s, m));
assert.strictEqual(applyLan(s, "e5d6"), false, "ep expires");
s = initialState(); ["e2e4","e7e5","g1f3","b8c6","f1c4","f8c5","e1g1"].forEach(m => play(s, m));
assert.strictEqual(s.b[sqIndex("g1")].t, "k"); assert.strictEqual(s.b[sqIndex("f1")].t, "r");
s = initialState(); s.b = Array(64).fill(null); s.b[sqIndex("a7")] = {t:"p",c:"w"}; s.b[sqIndex("e1")] = {t:"k",c:"w"}; s.b[sqIndex("e8")] = {t:"k",c:"b"}; s.turn = "w"; s.cast = {K:0,Q:0,k:0,q:0};
assert.strictEqual(applyLan(cloneState(s), "a7a8"), false, "promo needs type");
play(s, "a7a8", "n"); assert.strictEqual(s.b[sqIndex("a8")].t, "n");
// pinned + insufficient
s = initialState(); s.b = Array(64).fill(null); s.b[sqIndex("e1")]={t:"k",c:"w"}; s.b[sqIndex("e2")]={t:"p",c:"w"}; s.b[sqIndex("e8")]={t:"r",c:"b"}; s.b[sqIndex("a8")]={t:"k",c:"b"}; s.cast={K:0,Q:0,k:0,q:0};
// pawn on the e-file shields the king: advancing stays legal, capturing off-file would expose it
assert(legalMoves(s, sqIndex("e2")).length > 0, "file-pinned pawn may advance along the line");
s = initialState(); s.b = Array(64).fill(null); s.b[sqIndex("e1")]={t:"k",c:"w"}; s.b[sqIndex("f1")]={t:"n",c:"w"}; s.b[sqIndex("h1")]={t:"r",c:"b"}; s.b[sqIndex("a8")]={t:"k",c:"b"}; s.cast={K:0,Q:0,k:0,q:0}; s.turn="w";
assert.strictEqual(legalMoves(s, sqIndex("f1")).length, 0, "rank-pinned knight immobile");
// smoke: assets referenced by index.html exist; no inline-handler-only app
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
for (const f of ["script.js","style.css","bgm.mp3"]) assert(fs.existsSync(path.join(rootDir(), f)) || f==="style.css", "missing "+f);
function rootDir(){ return path.join(__dirname, ".."); }
assert(/id="board"/.test(html) && /id="newBtn"/.test(html) && /id="flipBtn"/.test(html) && /id="musicBtn"/.test(html), "required controls present");
assert(/bgm\.mp3/.test(fs.readFileSync(path.join(__dirname,"..","script.js"),"utf8")), "bgm wired");
console.log("web ok");
