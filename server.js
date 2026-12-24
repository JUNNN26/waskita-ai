const http=require('http');
const BASE=process.env.NEBIUS_BASE_URL||'https://api.tokenfactory.nebius.com/v1';
const MODEL=process.env.NEBIUS_MODEL||'deepseek-ai/DeepSeek-V4.1-Flash-1017';
const hits=new Map();
function json(res,code,obj){res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(obj));}
function mockMemo(q){return {mode:'demo-mock',subject:q.subject,riskScore:42,summary:'Mode demo: memo contoh berbahasa Indonesia. Colok NEBIUS_API_KEY untuk analisis nyata via Nebius Token Factory.',risks:[{level:'sedang',item:'Kelengkapan dokumen legal belum terverifikasi',evidence:'Bukti yang diberikan pengguna belum mencakup akta/izin.'},{level:'rendah',item:'Sentimen publik netral',evidence:'Tidak ada sinyal negatif kuat pada bukti contoh.'}],checks:['Verifikasi legalitas & izin usaha','Cek daftar waspada OJK','Telusuri pemilik manfaat (UBO)','Konfirmasi laporan keuangan terakhir'],nextSteps:['Minta dokumen legal resmi','Wawancara referensi bisnis']};}
async function analyze(q){
  if(!process.env.NEBIUS_API_KEY) return mockMemo(q);
  const ctrl=new AbortController(); const t=setTimeout(()=>ctrl.abort(),60000);
  try{
    const r=await fetch(BASE+'/chat/completions',{method:'POST',signal:ctrl.signal,headers:{'Authorization':'Bearer '+process.env.NEBIUS_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({model:MODEL,temperature:0.2,messages:[{role:'system',content:'Kamu analis due-diligence Indonesia. Balas HANYA JSON valid: {riskScore:0-100,summary:string,risks:[{level,item,evidence}],checks:[string],nextSteps:[string]}. Bahasa Indonesia. Jangan mengarang fakta di luar bukti; tandai yang belum terverifikasi.'},{role:'user',content:'Subjek: '+q.subject+'\nBukti/catatan:\n'+(q.evidence||'(tidak ada)')}]})});
    if(!r.ok) throw new Error('nebius '+r.status);
    const d=await r.json(); const txt=d.choices[0].message.content;
    const parsed=JSON.parse(txt.slice(txt.indexOf('{'),txt.lastIndexOf('}')+1));
    return {mode:'nebius-token-factory',model:MODEL,subject:q.subject,...parsed};
  }finally{clearTimeout(t);}
}
const PAGE=`<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Waskita AI — Due Diligence Bahasa Indonesia</title><style>body{font-family:system-ui;max-width:760px;margin:40px auto;padding:0 16px}textarea,input{width:100%;margin:6px 0 14px;padding:10px}button{padding:10px 18px}pre{white-space:pre-wrap;background:#f4f4f4;padding:14px}</style></head><body><h1>Waskita AI</h1><p>Asisten due-diligence Bahasa Indonesia, ditenagai Nebius Token Factory.</p><label>Nama perusahaan/subjek<input id=s placeholder="PT Contoh Sejahtera"></label><label>Bukti / catatan<textarea id=e rows=7 placeholder="Tempel ringkasan berita, dokumen, atau catatan lapangan..."></textarea></label><button id=b>Analisis risiko</button><pre id=o></pre><script>b.onclick=async()=>{o.textContent='Menganalisis...';const r=await fetch('/api/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({subject:s.value,evidence:e.value})});o.textContent=JSON.stringify(await r.json(),null,2);};</script></body></html>`;
const server=http.createServer((req,res)=>{
  if(req.method==='GET'&&req.url==='/'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end(PAGE);}
  if(req.method==='GET'&&req.url==='/health')return json(res,200,{ok:true,mode:process.env.NEBIUS_API_KEY?'nebius':'demo-mock'});
  if(req.method==='POST'&&req.url==='/api/analyze'){
    const ip=req.socket.remoteAddress||'?'; const now=Date.now();
    const arr=(hits.get(ip)||[]).filter(x=>now-x<60000); if(arr.length>=10)return json(res,429,{error:'rate limit'});
    arr.push(now);hits.set(ip,arr);
    let body='';req.on('data',c=>{body+=c;if(body.length>20000)req.destroy();});
    req.on('end',async()=>{try{const q=JSON.parse(body||'{}');
      if(!q.subject||typeof q.subject!=='string'||q.subject.length>200)return json(res,400,{error:'subject wajib, maks 200 karakter'});
      if(q.evidence&&String(q.evidence).length>12000)return json(res,400,{error:'evidence maks 12000 karakter'});
      json(res,200,await analyze({subject:q.subject,evidence:String(q.evidence||'')}));}catch(e){json(res,502,{error:'analisis gagal',detail:String(e.message||e).slice(0,200)});}});
    return;
  }
  json(res,404,{error:'not found'});
});
if(require.main===module)server.listen(process.env.PORT||3000,()=>console.log('waskita-ai listening'));
module.exports={server,mockMemo};
