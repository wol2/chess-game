import fs from "fs";
const src = fs.readFileSync(new URL("../dist/engine.js", import.meta.url), "utf8").replace(/^"use strict";\s*/, "");
const out = `"use strict";\nwindow.ChessEngine=(()=>{const module={exports:{}};const exports=module.exports;(function(module,exports){\n${src}\n})(module,exports);return module.exports;})();\n`;
fs.writeFileSync(new URL("../dist/engine.browser.js", import.meta.url), out);
console.log("browser engine built");
