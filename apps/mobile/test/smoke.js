
const assert=require("assert"), fs=require("fs"), path=require("path");
const root=path.join(__dirname,"..");
const app=fs.readFileSync(path.join(root,"App.tsx"),"utf8");
assert(/from "@chess\/engine"/.test(app), "mobile uses shared engine");
assert(/bgm\.mp3/.test(app), "mobile bgm wired");
assert(/disabled=\{started\}/.test(app) || /started &&/.test(app), "mobile flip locked after start");
assert(!/from "\.\/src\/engine"/.test(app), "no stale relative engine import");
const cfg=JSON.parse(fs.readFileSync(path.join(root,"app.json"),"utf8"));
assert(cfg.expo && cfg.expo.slug==="chess-game", "expo slug");
assert(fs.existsSync(path.join(root,"assets","bgm.mp3")), "mobile bgm asset");
assert(fs.existsSync(path.join(root,"metro.config.js")), "metro monorepo config");
console.log("mobile ok");
