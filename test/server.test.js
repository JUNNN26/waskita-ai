const test=require('node:test');const assert=require('node:assert');const {server}=require('../server');
test('health + mock analyze + validation',async()=>{
  await new Promise(r=>server.listen(0,r));const base='http://127.0.0.1:'+server.address().port;
  const h=await (await fetch(base+'/health')).json();assert.equal(h.ok,true);
  const a=await (await fetch(base+'/api/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({subject:'PT Contoh',evidence:'berita netral'})})).json();
  assert.equal(a.subject,'PT Contoh');assert.ok(a.riskScore>=0&&a.riskScore<=100);assert.ok(Array.isArray(a.risks));
  const bad=await fetch(base+'/api/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});assert.equal(bad.status,400);
  server.close();
});
