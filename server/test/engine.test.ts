import assert from "assert";
import { initialState, allLegal, gameStatus, applyLan } from "../../src/engine";

let s = initialState();
assert.strictEqual(allLegal(s).length, 20, "initial legal move count");
for (const lan of ["f2f3", "e7e5", "g2g4", "d8h4"]) assert(applyLan(s, lan), lan); // Fool's mate
const st = gameStatus(s);
assert(st.over && st.winner === "b", "fools mate: " + JSON.stringify(st));

s = initialState();
for (const lan of ["e2e4", "a7a6", "e4e5", "d7d5", "e5d6"]) assert(applyLan(s, lan), lan); // en passant
assert.strictEqual(s.b[19]?.t, "p"); assert.strictEqual(s.b[27], null);

s = initialState();
for (const lan of ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "f8c5", "e1g1"]) assert(applyLan(s, lan), lan); // castling
assert.strictEqual(s.b[62]?.t, "k"); assert.strictEqual(s.b[61]?.t, "r");

s = initialState();
assert.strictEqual(applyLan(s, "e2e5"), false, "illegal move rejected");
console.log("engine ok");
