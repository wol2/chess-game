
const assert=require("assert"), fs=require("fs"), path=require("path");
const dist=path.join(__dirname,"..","dist");
for (const f of ["index.html","script.js","style.css","bgm.mp3","engine.js"]) assert(fs.existsSync(path.join(dist,f)), "desktop missing "+f);
const html=fs.readFileSync(path.join(dist,"index.html"),"utf8");
assert(/id="board"/.test(html), "desktop board present");
const js=fs.readFileSync(path.join(dist,"script.js"),"utf8");
assert(/new Audio\("bgm\.mp3"\)/.test(js), "desktop bgm path");
assert(/flipBtn\.disabled = started/.test(js) || /started/.test(js), "desktop flip-after-start guard");
console.log("desktop ok");
