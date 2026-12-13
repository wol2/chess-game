
const assert=require("assert");
const base=process.env.SERVER_URL||"http://127.0.0.1:4000";
async function j(method,path,body){ const r=await fetch(base+path,{method,headers:{"content-type":"application/json"},body:body?JSON.stringify(body):undefined}); const t=await r.text(); let d; try{d=JSON.parse(t)}catch{d=t} return {status:r.status, body:d}; }
(async()=>{
  let h=await j("GET","/health"); assert.strictEqual(h.status,200); assert.strictEqual(h.body.ok,true);
  let c=await j("POST","/rooms",{}); assert.strictEqual(c.status,201); const id=c.body.id; assert(id);
  let g=await j("GET",`/rooms/${id}`); assert.strictEqual(g.status,200); assert.strictEqual(g.body.turn,"w"); assert(g.body.hints && g.body.hints.e2, "e2 hints");
  let bad=await j("POST",`/rooms/${id}/moves`,{lan:"e2e5"}); assert.strictEqual(bad.status,400);
  let bad2=await j("POST",`/rooms/${id}/moves`,{lan:"e2e4q"}); assert.strictEqual(bad2.status,400, "promo suffix on non-promo");
  let bad3=await j("POST",`/rooms/${id}/moves`,{lan:123}); assert.strictEqual(bad3.status,400);
  let ok=await j("POST",`/rooms/${id}/moves`,{lan:"e2e4"}); assert.strictEqual(ok.status,200); assert.strictEqual(ok.body.turn,"b");
  let nf=await j("GET","/rooms/nope"); assert.strictEqual(nf.status,404);
  let nf2=await j("POST","/rooms/nope/moves",{lan:"e2e4"}); assert.strictEqual(nf2.status,404);
  // fool's mate via API
  let c2=await j("POST","/rooms",{}); const id2=c2.body.id;
  for(const lan of ["f2f3","e7e5","g2g4","d8h4"]){ const r=await j("POST",`/rooms/${id2}/moves`,{lan}); assert.strictEqual(r.status,200, lan); }
  let end=await j("GET",`/rooms/${id2}`); assert(end.body.status.over && end.body.status.winner==="b", "api fools mate");
  let over=await j("POST",`/rooms/${id2}/moves`,{lan:"e2e4"}); assert.strictEqual(over.status,400,"game over guard");
  console.log("server smoke ok");
})().catch(e=>{ console.error(e); process.exit(1); });
