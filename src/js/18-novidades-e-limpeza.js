// Tendências novas do agente semanal: arquivo público que entra no ateliê sozinho
// Uma vez por dia: apaga fotos enviadas que nenhum pedido, receita ou peça usa mais (com 2 dias de folga)
const LIDAS=new Set();S.fotos=[];
function limparFotos(){
  if(!['pedidos','receitas','recfotos','tendencias','modelos','vitrine','fotos'].every(c=>LIDAS.has(c)))return;
  const hoje=iso(today());if(cfg.limpezaEm===hoje)return;
  const usado=JSON.stringify([S.pedidos,S.receitas,S.recfotos,S.tendencias,S.modelos,S.vitrine]);
  for(const f of S.fotos)if(f.criado&&Date.now()-f.criado>2*864e5&&!usado.includes(f.id)){delete FOTOS_UP[f.id];fire(fs.doc(base()+'/fotos/'+f.id).delete())}
  for(const r of S.recfotos)if(!(r.ids||[]).length)fire(fs.doc(base()+'/recfotos/'+r.id).delete());
  const m={limpezaEm:hoje,copiaEm:cfg.copiaEm||Date.now()};cfg={...cfg,...m};fire(fs.doc(base()+'/config/geral').set(m,{merge:true}));
}
async function buscarNovidades(){
  const vistas=new Set(cfg.tendVistas||[]),dia=864e5,doc=id=>fs.doc(base()+'/tendencias/'+id);let mudou=false;
  // limpeza: sai o que foi descartado e a novidade que passou de 28 dias sem "Quero fazer"
  const comFoto=id=>S.recfotos.some(r=>r.id==='t-'+id&&(r.ids||[]).length);
  for(const t of S.tendencias)if(!comFoto(t.id)&&(t.status==='nao'||((t.status||'nova')==='nova'&&t.criado&&Date.now()-t.criado>28*dia))){vistas.add(t.id);mudou=true;fire(doc(t.id).delete())}
  try{const r=await fetch(window.NOE_NOVIDADES,{cache:'no-store'});if(r.ok){const j=await r.json();
    for(const {id,status,...t} of j.tendencias||[]){if(!/^[\w-]{1,80}$/.test(id||''))continue;const x=S.tendencias.find(y=>y.id===id);
      if(x){if((t.revisadaEm||0)>(x.revisadaEm||0)&&!vistas.has(id))fire(doc(id).update(t));continue}
      if(vistas.has(id)||(t.criado&&Date.now()-t.criado>28*dia))continue;vistas.add(id);mudou=true;fire(doc(id).set({...t,status:'nova'}))}
    if(j.atualizadoEm&&j.atualizadoEm!==tInfo.atualizadoEm)fire(fs.doc(base()+'/config/tendencias').set({atualizadoEm:j.atualizadoEm,buscas:j.buscas||[],fontes:j.fontes||[]}))}}catch(_){}
  if(mudou)fire(fs.doc(base()+'/config/geral').set({tendVistas:[...vistas].slice(-400)},{merge:true}));
}

