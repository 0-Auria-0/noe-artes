/* ===== Receita em PDF e link de fora, em Receitas e nos pedidos =====
   O PDF fica no banco da dona (usuarios/<conta>/pdfs), em pedaços, porque cada documento aceita até 1 MB.
   Se o gráfico numera as carreiras (como o do Stitch Fiddle), o ateliê acha cada uma e marca onde você está. */
const PDFJS='/lib/pdfjs-4.10.38/',PDF_MAX=8e6,PDF_PARTE=700000;
let pdfLib=null,nrPdf=null;
const PDF_MEM=new Map(),PDF_DOC=new Map(),PDF_TELA=new Map();
const pdfV={dono:'',i:0,pag:0,zoom:1,ed:null,seguir:true,x:0,y:0};
const pdfsDe=d=>Array.isArray(d&&d.pdfs)?d.pdfs.filter(f=>f&&/^[\w-]+$/.test(f.id||'')):[];
const linkBom=u=>{let s=String(u||'').trim();if(!s)return '';if(!/^[a-z][a-z0-9+.-]*:/i.test(s))s='https://'+s;try{const x=new URL(s);return /^https?:$/.test(x.protocol)&&x.hostname.includes('.')?x.href:''}catch(_){return ''}};
const siteDe=u=>{try{const h=new URL(u).hostname.replace(/^www\./,'');return /(^|\.)stitchfiddle\.com$/.test(h)?'Stitch Fiddle':h}catch(_){return 'link'}};
const linksDe=d=>(Array.isArray(d&&d.links)?d.links:[]).map(l=>({nome:String(l&&l.nome||''),url:linkBom(l&&l.url)})).filter(l=>l.url);
const donoDoc=(c,id)=>['pedidos','receitas'].includes(c)?S[c].find(x=>x.id===id):null;
const gravaDono=(c,id,d)=>col(c).doc(id).update(d);
const erroPdf=m=>Object.assign(new Error(m),{claro:true});

/* --- guardar e abrir --- */
async function libPdf(){if(!pdfLib){const p=import(PDFJS+'pdf.min.js').then(l=>{l.GlobalWorkerOptions.workerSrc=PDFJS+'pdf.worker.min.js';return l});pdfLib=p;p.catch(()=>{pdfLib=null})}return pdfLib}
const lerB64=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]||'');r.onerror=no;r.readAsDataURL(f)});
async function bytesPdf(f){
  if(PDF_MEM.has(f.id))return PDF_MEM.get(f.id);
  const ps=await Promise.all(Array.from({length:num(f.partes)},(_,n)=>fs.doc(base()+'/pdfs/'+f.id+'-'+n).get()));
  if(!ps.length||ps.some(p=>!p.exists))throw erroPdf('Este PDF não chegou inteiro. Confira a internet e abra de novo.');
  const s=atob(ps.map(p=>p.data().data).join('')),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
  PDF_MEM.set(f.id,u);return u;
}
function abrirPdf(f){
  if(!PDF_DOC.has(f.id)){const p=(async()=>{const [l,b]=await Promise.all([libPdf(),bytesPdf(f)]);return l.getDocument({data:b.slice(),isEvalSupported:false,standardFontDataUrl:PDFJS+'fontes/'}).promise})();PDF_DOC.set(f.id,p);p.catch(()=>PDF_DOC.delete(f.id))}
  return PDF_DOC.get(f.id);
}
async function guardarPdf(file){
  if(file.size>PDF_MAX)throw erroPdf('Este PDF tem mais de 8 MB. Baixe uma versão menor.');
  const u=new Uint8Array(await file.arrayBuffer());
  if(!String.fromCharCode(...u.slice(0,1024)).includes('%PDF'))throw erroPdf('Este arquivo não é um PDF.');
  const id=fs.collection(base()+'/pdfs').doc().id;PDF_MEM.set(id,u);let doc;
  try{doc=await abrirPdf({id})}catch(e){PDF_MEM.delete(id);throw erroPdf(e&&e.name==='PasswordException'?'Este PDF tem senha. Salve uma cópia sem senha.':'Não consegui abrir este PDF.')}
  let guia=null,capa='';try{guia=await lerCarreiras(doc)}catch(_){}try{capa=await capaPdf(doc,guia)}catch(_){}
  const t=await lerB64(new Blob([u])),P=[];for(let i=0;i<t.length;i+=PDF_PARTE)P.push(t.slice(i,i+PDF_PARTE));
  const envio=Promise.all(P.map((data,n)=>fs.doc(base()+'/pdfs/'+id+'-'+n).set({pdf:id,n,data,criado:Date.now()})));
  try{await Promise.race([envio,new Promise(r=>setTimeout(r,20000))])}catch(e){P.forEach((_,n)=>fs.doc(base()+'/pdfs/'+id+'-'+n).delete().catch(()=>{}));throw erroPdf('Não consegui guardar o PDF'+(e&&e.code?' ('+e.code+')':'')+'.')}
  envio.catch(()=>toast('O PDF não foi guardado. Envie de novo.'));
  return{id,nome:String(file.name||'Receita.pdf').slice(0,120),partes:P.length,paginas:doc.numPages,tam:file.size,...(capa?{capa}:{}),...(guia?{guia}:{})};
}
// apaga os pedaços só quando nenhuma outra receita ou pedido usa o mesmo PDF
function soltarPdfs(c,id,L){for(const f of L){const usa=['pedidos','receitas'].some(k=>S[k].some(d=>!(k===c&&d.id===id)&&pdfsDe(d).some(x=>x.id===f.id)));
  if(!usa){for(let n=0;n<num(f.partes);n++)fire(fs.doc(base()+'/pdfs/'+f.id+'-'+n).delete());PDF_MEM.delete(f.id);PDF_DOC.delete(f.id)}}}
async function telaPdf(doc,pag,larg){
  const g=await doc.getPage(pag),v0=g.getViewport({scale:1}),k=Math.min(larg/v0.width,4000/Math.max(v0.width,v0.height)),v=g.getViewport({scale:k}),c=document.createElement('canvas');
  c.width=Math.round(v.width);c.height=Math.round(v.height);await g.render({canvasContext:c.getContext('2d'),viewport:v}).promise;return c;
}
async function capaPdf(doc,guia){
  const p=guia&&guia.partes[0],c=await telaPdf(doc,p?p.p:1,900);let x=0,y=0,w=c.width,h=c.height;
  if(p){const a=yCarr(p,p.de),b=yCarr(p,p.ate),m=Math.abs(p.h)/2;x=p.x0*w;w=(p.x1-p.x0)*w;y=(Math.min(a,b)-m)*c.height;h=(Math.abs(a-b)+2*m)*c.height}
  const k=Math.min(1,420/Math.max(w,h)),o=document.createElement('canvas');o.width=Math.max(1,Math.round(w*k));o.height=Math.max(1,Math.round(h*k));
  const z=o.getContext('2d');z.fillStyle='#fff';z.fillRect(0,0,o.width,o.height);z.drawImage(c,x,y,w,h,0,0,o.width,o.height);return o.toDataURL('image/jpeg',.8);
}

/* --- achar as carreiras pelos números escritos ao lado do gráfico --- */
function alinhar(L,v,o){ // procura números em sequência e a distâncias iguais: v = a + b·n
  let m=null;L=L.slice(0,600);
  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const dn=L[j].n-L[i].n;if(!dn||Math.abs(dn)>10||Math.abs(L[j][o]-L[i][o])>.012)continue;
    const b=(L[j][v]-L[i][v])/dn;if(Math.abs(b)<.0025||Math.abs(b)>.2)continue;const a=L[i][v]-b*L[i].n;
    if(m&&Math.abs(b-m.b)<1e-5&&Math.abs(a-m.a)<1e-4)continue;
    let D=L.filter(x=>Math.abs(x[v]-a-b*x.n)<Math.abs(b)*.22);D=D.filter(x=>D.filter(y=>Math.abs(y[o]-x[o])<.012).length>=4);
    const q=new Set(D.map(x=>x.n)).size;if(q>=5&&(!m||q>m.q))m={a,b,q,D}}
  if(!m)return null;const N=m.D.map(x=>x.n);m.de=Math.min(...N);m.ate=Math.max(...N);
  // reta média, para não acumular erro numa carreira longe
  const k=m.D.length,mn=N.reduce((s,x)=>s+x,0)/k,mv=m.D.reduce((s,x)=>s+x[v],0)/k,b=m.D.reduce((s,x)=>s+(x.n-mn)*(x[v]-mv),0)/m.D.reduce((s,x)=>s+(x.n-mn)**2,0);
  m.b=b;m.a=mv-b*mn;return m;
}
async function lerCarreiras(doc){
  const partes=[];let cols=0;const r5=x=>Math.round(x*1e5)/1e5;
  for(let p=1;p<=Math.min(doc.numPages,30);p++){
    const g=await doc.getPage(p),vp=g.getViewport({scale:1}),L=[];
    for(const t of (await g.getTextContent()).items){const s=String(t.str||'').trim();if(!/^\d{1,3}$/.test(s)||!+s)continue;
      const [x,y]=vp.convertToViewportPoint(t.transform[4]+t.width/2,t.transform[5]+Math.hypot(t.transform[2],t.transform[3])*.36);L.push({n:+s,x:x/vp.width,y:y/vp.height})}
    const R=alinhar(L,'y','x');if(!R)continue;const C=alinhar(L,'x','y');let x0,x1;
    if(C){const e=[C.a+C.b*(C.de-.5),C.a+C.b*(C.ate+.5)];x0=Math.min(...e);x1=Math.max(...e);cols=Math.max(cols,C.ate)}
    else{const X=R.D.map(d=>d.x),a=Math.min(...X),b=Math.max(...X);x0=b-a>.2?a+.012:a<.5?a+.012:.04;x1=b-a>.2?b-.012:a<.5?.96:b-.012}
    partes.push({p,de:R.de,ate:R.ate,y1:r5(R.a+R.b),h:r5(R.b),x0:r5(Math.max(0,x0)),x1:r5(Math.min(1,x1)),...(C?{cols:C.ate-C.de+1,c1:C.de}:{})});
  }
  return partes.length?{total:Math.max(...partes.map(q=>q.ate)),cols,sentido:'vaivem',partes}:null;
}
const yCarr=(p,n)=>num(p.y1)+num(p.h)*(n-1);
const guiaDe=d=>pdfsDe(d).find(f=>f.guia&&f.guia.total&&Array.isArray(f.guia.partes))||null;
// cada PDF tem o seu contador: prog = { idDoPdf: carreiras feitas }
const feitasPdf=(d,f)=>Math.max(0,Math.min(num(f.guia.total),num((d.prog||{})[f.id])));
const progPdf=(d,f,n)=>({prog:{...(d.prog||{}),[f.id]:Math.max(0,Math.min(num(f.guia.total),n))}});
const praDireita=(g,n)=>g.sentido!=='voltas'&&n%2===0;
const sentidoTxt=(g,n)=>praDireita(g,n)?'Leia da esquerda para a direita →':'← Leia da direita para a esquerda';
function agoraPdf(p,f){const g=f.guia,k=feitasPdf(p,f),h=horasFeitas(p),falta=k&&h?h/k*(g.total-k):0;
  if(k>=g.total)return `<div class="agora fim"><small>Receita</small><b>Todas as ${esc(g.total)} carreiras feitas. Hora do acabamento!</b></div>`;
  return `<div class="agora"><small>Agora · carreira ${k+1} de ${esc(g.total)}</small><b>${sentidoTxt(g,k+1)}</b>${num(g.cols)?`<span class="cntx">Feche com <strong>${esc(g.cols)}</strong> pontos.</span>`:''}${falta?`<small class="nx">No seu ritmo, faltam uns ${hm(falta)} de crochê.</small>`:''}<button class="btn ghost sm" data-act="verGuia" data-id="${esc(p.id)}">${ic('chart')}Ver no gráfico</button></div>`}

/* --- tela --- */
const tamTxt=b=>num(b)>=1e6?(num(b)/1e6).toFixed(1).replace('.',',')+' MB':Math.max(1,Math.round(num(b)/1e3))+' KB';
function anexosHtml(c,d){
  const F=pdfsDe(d),L=linksDe(d),k=c+'/'+d.id,at=`data-c="${c}" data-id="${esc(d.id)}"`;
  if(pdfV.dono!==k){Object.assign(pdfV,{dono:k,i:Math.max(0,F.findIndex(f=>f.guia)),pag:0,zoom:1,ed:null,seguir:true,x:0,y:0})}
  const novo=pdfV.quer?F.findIndex(f=>f.id===pdfV.quer):-1;if(novo>=0)Object.assign(pdfV,{i:novo,quer:'',pag:0,seguir:true});if(pdfV.i>=F.length)pdfV.i=0;
  const usar=c==='pedidos'?S.receitas.filter(r=>r.receita||pdfsDe(r).length||linksDe(r).length):[];
  return `<div class="anexos"><div class="row"><label class="btn gold">${ic('plus')}Adicionar PDF<input type="file" accept="application/pdf,.pdf" data-anx="pdf" ${at} hidden></label><button class="btn ghost" data-act="anxLink" ${at}>${ic('plus')}Adicionar link</button>${usar.length?`<select data-anx="usar" ${at} aria-label="Usar uma receita guardada"><option value="">Usar uma receita guardada…</option>${usar.map(r=>`<option value="${esc(r.id)}">${esc(r.titulo)}</option>`).join('')}</select>`:''}</div>
  ${L.length?`<div class="lst anxl">${L.map((l,i)=>`<div class="r"><div><a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer"><b>${esc(l.nome||siteDe(l.url))}</b></a><small>Abre em ${esc(siteDe(l.url))}</small></div><button class="btn danger sm" data-act="anxDelLink" data-i="${i}" ${at}>Remover</button></div>`).join('')}</div>`:''}
  ${F.length?pdfHtml(c,d,F,at):''}</div>`;
}
function pdfHtml(c,d,F,at){
  const f=F[pdfV.i],g=f.guia,ed=pdfV.ed,fe=g?feitasPdf(d,f):0,n=fe+1,fim=g&&fe>=g.total,pg=pagPdf(d,f);
  return `${F.length>1?`<div class="chips">${F.map((x,i)=>`<button class="chip ${i===pdfV.i?'on':''}" data-act="pdfQual" data-i="${i}">${esc(x.nome)}</button>`).join('')}</div>`:''}
  <div class="row pdfh"><div><b>${esc(f.nome)}</b><div class="note">${esc(f.paginas)} página(s) · ${tamTxt(f.tam)}</div></div><div class="row"><button class="btn ghost sm" data-act="pdfBaixar" ${at}>Baixar</button><button class="btn danger sm" data-act="pdfDel" ${at}>Remover</button></div></div>
  ${ed?`<div class="pdfed"><p class="note">Arraste os dois cantos até o quadro cercar só os quadradinhos do gráfico.</p><div class="form">
    <label>Primeira carreira desta página<input type="number" inputmode="numeric" min="1" data-ed="de" value="${esc(ed.de)}"></label><label>Última carreira desta página<input type="number" inputmode="numeric" min="1" data-ed="ate" value="${esc(ed.ate)}"></label>
    <label>A primeira carreira fica<select data-ed="lado"><option value="baixo">Embaixo</option><option value="cima" ${ed.lado==='cima'?'selected':''}>Em cima</option></select></label><label>Pontos por carreira<input type="number" inputmode="numeric" min="0" data-ed="cols" value="${esc(ed.cols||'')}"></label>
    <label class="full">Como você trabalha<select data-ed="sentido"><option value="vaivem">Ida e volta, virando a peça</option><option value="voltas" ${ed.sentido==='voltas'?'selected':''}>Em voltas, sem virar</option></select></label></div>
    <div class="row"><button class="btn gold" data-act="edSalvar" ${at}>Salvar marcador</button><button class="btn ghost" data-act="edCancelar">Cancelar</button>${g?`<button class="btn danger" data-act="edTirar" ${at}>Tirar marcador</button>`:''}</div></div>`
  :g?`<div class="gbar"><button class="btn ghost" data-act="gCarr" data-d="-1" ${at} ${fe?'':'disabled'} aria-label="Voltar uma carreira">−</button><button class="gn" data-act="gIr" ${at} title="Mudar de carreira"><b>${fim?'Todas as carreiras feitas':`Carreira ${n} de ${esc(g.total)}`}</b><small>${fim?'Hora do acabamento!':sentidoTxt(g,n)}</small></button><button class="btn gold" data-act="gCarr" data-d="1" ${at} ${fim?'disabled':''}>Feita</button></div><div class="bar"><i style="width:${fe/g.total*100}%"></i></div>${fim?'':'<div class="lupa" id="lupa" tabindex="0" aria-label="Carreira atual ampliada"></div>'}`
  :`<p class="note">Este PDF não tem as carreiras numeradas de um jeito que eu reconheça. Se for um gráfico, cerque os quadradinhos para seguir uma carreira de cada vez.</p>`}
  <div class="row pdft">${num(f.paginas)>1?`<div class="row pgs"><button class="btn ghost sm" data-act="pdfPag" data-d="-1" ${at} ${pg>1&&!ed?'':'disabled'} aria-label="Página anterior">‹</button><span class="note">Página ${pg} de ${esc(f.paginas)}</span><button class="btn ghost sm" data-act="pdfPag" data-d="1" ${at} ${pg<f.paginas&&!ed?'':'disabled'} aria-label="Próxima página">›</button></div>`:''}<div class="row pgs"><button class="btn ghost sm" data-act="pdfZoom" data-d="-1" ${pdfV.zoom>1?'':'disabled'} aria-label="Diminuir">−</button><span class="note">${Math.round(pdfV.zoom*100)}%</span><button class="btn ghost sm" data-act="pdfZoom" data-d="1" ${pdfV.zoom<4?'':'disabled'} aria-label="Aumentar">+</button></div>${ed?'':`<button class="btn ghost sm" data-act="edAbrir" ${at}>${g?'Ajustar marcador':'Marcar as carreiras'}</button>`}</div>
  <div class="pdfst" id="pdfst" ${at} tabindex="0" aria-label="${esc(f.nome)}, página ${pg}"><div class="pdfin" style="width:${pdfV.zoom*100}%"><div class="empty">Abrindo o PDF…</div></div></div>`;
}
function pagPdf(d,f){if(pdfV.pag)return Math.min(pdfV.pag,num(f.paginas)||1);const g=f.guia;if(!g)return 1;const n=Math.min(feitasPdf(d,f)+1,g.total),p=g.partes.find(q=>n>=q.de&&n<=q.ate)||g.partes[0];return p?p.p:1}
function montarPdf(){
  const st=$('#pdfst');if(!st){pdfV.ed=null;return}
  const d=donoDoc(st.dataset.c,st.dataset.id),f=d&&pdfsDe(d)[pdfV.i];if(!f)return;
  const pg=pagPdf(d,f),k=f.id+'/'+pg,q=Math.max(1800,Math.min(3200,st.clientWidth*pdfV.zoom*(devicePixelRatio||1))),c=PDF_TELA.get(k);
  st.onscroll=()=>{pdfV.x=st.scrollLeft;pdfV.y=st.scrollTop};
  if(c)porTela(st,c,d,f,pg);
  if(!c||c._q<q*.8)(async()=>{try{const n=await telaPdf(await abrirPdf(f),pg,q);n._q=q;PDF_TELA.delete(k);PDF_TELA.set(k,n);while(PDF_TELA.size>3)PDF_TELA.delete(PDF_TELA.keys().next().value);if(st.isConnected&&pagPdf(d,f)===pg)porTela(st,n,d,f,pg)}
    catch(e){if(st.isConnected&&!c)st.firstElementChild.innerHTML=`<div class="empty"><b>Não consegui abrir o PDF</b>${esc(e&&e.claro?e.message:'Confira a internet e abra esta tela de novo.')}</div>`}})();
}
function porTela(st,c,d,f,pg){
  const el=st.firstElementChild,g=f.guia;el.replaceChildren(c);const pc=x=>(x*100).toFixed(3)+'%';
  const cx=(cl,x0,y0,x1,y1)=>{const e=document.createElement('div');e.className=cl;e.style.cssText=`left:${pc(x0)};top:${pc(y0)};width:${pc(x1-x0)};height:${pc(y1-y0)}`;el.appendChild(e);return e};
  if(pdfV.ed)quadroEd(el,cx);
  else if(g){const n=feitasPdf(d,f)+1;
    for(const p of g.partes.filter(q=>q.p===pg)){const m=Math.abs(p.h)/2,ult=Math.min(n-1,p.ate);
      if(ult>=p.de){const a=yCarr(p,p.de),b=yCarr(p,ult);cx('gfeito',p.x0,Math.min(a,b)-m,p.x1,Math.max(a,b)+m)}
      if(n>=p.de&&n<=p.ate){const y=yCarr(p,n);cx('gatual',p.x0,y-m,p.x1,y+m);if(pdfV.seguir){pdfV.seguir=false;pdfV.y=y*el.clientHeight-st.clientHeight/2;pdfV.x=praDireita(g,n)?0:p.x1*el.clientWidth-st.clientWidth+20}lupa(c,p,g,n)}}}
  st.scrollLeft=pdfV.x;st.scrollTop=pdfV.y;
}
// a carreira de agora, ampliada, com cada ponto contado a partir do lado em que ela começa
function lupa(c,p,g,n){
  const L=$('#lupa');if(!L)return;const N=num(p.cols),r=devicePixelRatio||1,sw=(p.x1-p.x0)*c.width,sh=Math.abs(p.h)*c.height,cel=34,w=N?N*cel:Math.max(200,Math.min(2400,sw/sh*40)),h=N?cel:40,o=document.createElement('canvas');
  o.width=Math.round(w*r);o.height=Math.round((h+(N?20:0))*r);o.style.width=w+'px';o.style.height=h+(N?20:0)+'px';const z=o.getContext('2d');z.scale(r,r);
  z.drawImage(c,p.x0*c.width,yCarr(p,n)*c.height-sh/2,sw,sh,0,0,w,h);
  if(N){const cs=getComputedStyle(L),dir=praDireita(g,n),tot=num(g.cols)||N,antes=num(p.c1)-1||0;z.textAlign='center';for(let i=1;i<=N;i++){const x=(dir?i-.5:N-i+.5)*cel,t=dir?tot-antes-N+i:antes+i;z.fillStyle=cs.color;z.font=(t%5?'400 11px ':'700 13px ')+'Karla,sans-serif';z.fillText(t,x,h+15)}}
  L.replaceChildren(o);L.scrollLeft=praDireita(g,n)?0:w;
}
/* --- marcar à mão --- */
function abrirEd(d,f){const g=f.guia,pg=pagPdf(d,f),p=g&&g.partes.find(q=>q.p===pg),ant=g?Math.max(0,...g.partes.filter(q=>q.p<pg).map(q=>q.ate)):0;
  if(p){const a=yCarr(p,p.de),b=yCarr(p,p.ate),m=Math.abs(p.h)/2;pdfV.ed={de:p.de,ate:p.ate,lado:p.h<0?'baixo':'cima',cols:p.cols||'',c1:p.c1||1,x0:p.x0,x1:p.x1,y0:Math.min(a,b)-m,y1:Math.max(a,b)+m}}
  else pdfV.ed={de:ant+1,ate:'',lado:'baixo',cols:g&&g.cols||'',c1:1,x0:.1,x1:.9,y0:.1,y1:.9};
  pdfV.ed.sentido=g&&g.sentido||'vaivem';pdfV.pag=pg;render()}
function quadroEd(el,cx){
  const e=pdfV.ed,q=cx('gquadro',e.x0,e.y0,e.x1,e.y1),pos=()=>{q.style.left=e.x0*100+'%';q.style.top=e.y0*100+'%';q.style.width=(e.x1-e.x0)*100+'%';q.style.height=(e.y1-e.y0)*100+'%'};
  for(const k of ['a','b']){const h=document.createElement('span');h.className='gh '+k;q.appendChild(h);
    h.onpointerdown=v=>{v.preventDefault();h.setPointerCapture(v.pointerId);h.onpointermove=m=>{const r=el.getBoundingClientRect(),x=Math.max(0,Math.min(1,(m.clientX-r.left)/r.width)),y=Math.max(0,Math.min(1,(m.clientY-r.top)/r.height));if(k==='a'){e.x0=Math.min(x,e.x1-.03);e.y0=Math.min(y,e.y1-.03)}else{e.x1=Math.max(x,e.x0+.03);e.y1=Math.max(y,e.y0+.03)}pos()}};
    h.onpointerup=h.onpointercancel=()=>{h.onpointermove=null}}
}
function mLink(c,id){modal(`<div class="ph"><h2>Adicionar link</h2><button class="btn ghost icon" data-act="fechar" aria-label="Fechar">${ic('x')}</button></div><div class="form"><label class="full">Endereço<input id="lk-u" type="url" inputmode="url" placeholder="Cole o link da receita ou do gráfico"></label><label class="full">Nome (opcional)<input id="lk-n" placeholder="Gráfico da capa"></label></div><div class="row" style="margin-top:14px;justify-content:flex-end"><button class="btn gold" data-act="anxLinkOk" data-c="${esc(c)}" data-id="${esc(id)}">Salvar link</button></div>`)}
const comDono=fn=>(b,id)=>{const c=b.dataset.c,d=donoDoc(c,id);if(d)return fn(b,d,c,pdfsDe(d))};
const PDF_ACT={
  anxLink:comDono((b,d,c)=>mLink(c,d.id)),
  anxLinkOk:comDono(async(b,d,c)=>{const url=linkBom($('#lk-u').value);if(!url)return toast('Confira o endereço do link');await gravaDono(c,d.id,{links:[...linksDe(d),{url,nome:$('#lk-n').value.trim()}]});toast('Link salvo');fechar()}),
  anxDelLink:comDono(async(b,d,c)=>{if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Confirmar?';return}await gravaDono(c,d.id,{links:linksDe(d).filter((_,i)=>i!==num(b.dataset.i))});toast('Link removido')}),
  pdfQual:b=>{Object.assign(pdfV,{i:num(b.dataset.i),pag:0,ed:null,seguir:true});render()},
  pdfPag:comDono((b,d,c,F)=>{const f=F[pdfV.i];pdfV.pag=Math.max(1,Math.min(num(f.paginas),pagPdf(d,f)+num(b.dataset.d)));pdfV.x=pdfV.y=0;render()}),
  pdfZoom:b=>{const Z=[1,1.5,2,3,4],i=Math.max(0,Math.min(4,Z.indexOf(pdfV.zoom)+num(b.dataset.d))),k=Z[i]/pdfV.zoom;pdfV.zoom=Z[i];pdfV.x*=k;pdfV.y*=k;if(!pdfV.ed&&!pdfV.pag)pdfV.seguir=true;render()},
  pdfBaixar:comDono(async(b,d,c,F)=>{const f=F[pdfV.i];try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([await bytesPdf(f)],{type:'application/pdf'}));a.download=/\.pdf$/i.test(f.nome)?f.nome:f.nome+'.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}catch(_){toast('Não consegui baixar o PDF')}}),
  pdfDel:comDono(async(b,d,c,F)=>{if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Confirmar?';return}const f=F[pdfV.i];pdfV.ed=null;pdfV.pag=0;await gravaDono(c,d.id,{pdfs:F.filter(x=>x.id!==f.id)});soltarPdfs(c,d.id,[f]);toast('PDF removido')}),
  gCarr:comDono((b,d,c,F)=>{const f=F[pdfV.i];if(!f||!f.guia)return;pdfV.pag=0;pdfV.seguir=true;return gravaDono(c,d.id,progPdf(d,f,feitasPdf(d,f)+num(b.dataset.d)))}),
  gCarrP:(b,id)=>{const p=donoDoc('pedidos',id),f=p&&guiaDe(p);if(!f)return;pdfV.pag=0;pdfV.seguir=true;return gravaDono('pedidos',id,progPdf(p,f,feitasPdf(p,f)+num(b.dataset.d)))},
  gIr:comDono((b,d,c,F)=>{const g=F[pdfV.i].guia;modal(`<div class="ph"><h2>Em que carreira você está?</h2><button class="btn ghost icon" data-act="fechar" aria-label="Fechar">${ic('x')}</button></div><label>Carreira que vai fazer agora (1 a ${esc(g.total)})<input id="g-n" type="number" inputmode="numeric" min="1" max="${esc(g.total)}" value="${Math.min(g.total,feitasPdf(d,F[pdfV.i])+1)}"></label><div class="row" style="margin-top:14px;justify-content:flex-end"><button class="btn gold" data-act="gIrOk" data-c="${esc(c)}" data-id="${esc(d.id)}">Ir para ela</button></div>`)}),
  gIrOk:comDono(async(b,d,c,F)=>{const g=F[pdfV.i].guia,n=Math.round(num($('#g-n').value));if(n<1||n>g.total)return toast('Escolha de 1 a '+g.total);pdfV.pag=0;pdfV.seguir=true;await gravaDono(c,d.id,progPdf(d,F[pdfV.i],n-1));fechar()}),
  verGuia:(b,id)=>{sel=id;tab='receita';pdfV.pag=0;pdfV.seguir=true;location.hash='#pedido';render();$('.gbar')?.scrollIntoView({block:'start'})},
  edAbrir:comDono((b,d,c,F)=>abrirEd(d,F[pdfV.i])),edCancelar:()=>{pdfV.ed=null;render()},
  edTirar:comDono(async(b,d,c,F)=>{pdfV.ed=null;await gravaDono(c,d.id,{pdfs:F.map((x,i)=>{if(i!==pdfV.i)return x;const {guia,...r}=x;return r})});toast('Marcador tirado')}),
  edSalvar:comDono(async(b,d,c,F)=>{const e=pdfV.ed,f=F[pdfV.i],de=Math.round(num(e.de)),ate=Math.round(num(e.ate)),r5=x=>Math.round(x*1e5)/1e5;if(de<1||ate<de||ate>999)return toast('Confira a primeira e a última carreira');
    const h=(e.y1-e.y0)/(ate-de+1),baixo=e.lado!=='cima',y=baixo?e.y1-h/2:e.y0+h/2,b0=baixo?-h:h,cols=Math.max(0,Math.min(500,Math.round(num(e.cols)))),pg=pdfV.pag;
    const p={p:pg,de,ate,y1:r5(y-b0*(de-1)),h:r5(b0),x0:r5(e.x0),x1:r5(e.x1),...(cols?{cols,c1:num(e.c1)||1}:{})},partes=[...(f.guia?f.guia.partes.filter(q=>q.p!==pg):[]),p].sort((a,z)=>a.p-z.p);
    const guia={total:Math.max(...partes.map(q=>q.ate)),cols:Math.max(0,...partes.map(q=>q.cols?(q.c1||1)-1+q.cols:0)),sentido:e.sentido==='voltas'?'voltas':'vaivem',partes};
    pdfV.ed=null;pdfV.pag=0;pdfV.seguir=true;await gravaDono(c,d.id,{pdfs:F.map((x,i)=>i===pdfV.i?{...x,guia}:x)});toast('Marcador salvo')})
};
async function anxPdf(c,id,file){
  toast('Guardando o PDF…');try{const m=await guardarPdf(file),d=donoDoc(c,id);if(!d)return;const F=pdfsDe(d);pdfV.quer=m.id;pdfV.ed=null;await gravaDono(c,id,{pdfs:[...F,m]});toast(m.guia?`PDF guardado, com ${m.guia.total} carreiras reconhecidas`:'PDF guardado')}
  catch(e){toast(e&&e.claro?e.message:'Não consegui guardar o PDF')}
}
async function usarReceita(id,rid){const p=donoDoc('pedidos',id),r=donoDoc('receitas',rid);if(!p||!r)return;const F=pdfsDe(p),L=linksDe(p);
  await gravaDono('pedidos',id,{pdfs:[...F,...pdfsDe(r).filter(x=>!F.some(y=>y.id===x.id))],links:[...L,...linksDe(r).filter(x=>!L.some(y=>y.url===x.url))],...(p.receita||!r.receita?{}:{receita:r.receita}),historico:hist(p,`Receita usada: ${r.titulo}`)});
  toast(p.receita&&r.receita?'PDF e links copiados. A receita escrita do pedido foi mantida.':'Receita ligada ao pedido')}
function pdfChange(t){
  if(t.dataset.ed){if(pdfV.ed)pdfV.ed[t.dataset.ed]=t.value;return true}
  if(t.id==='nr-pdf'){nrPdf=t.files[0]||null;$('#nr-pdfn').textContent=nrPdf?nrPdf.name:'Toque para escolher o PDF';return true}
  if(t.dataset.anx==='pdf'){if(t.files[0])anxPdf(t.dataset.c,t.dataset.id,t.files[0]);t.value='';t.blur();return true}
  if(t.dataset.anx==='usar'){if(t.value)usarReceita(t.dataset.id,t.value);return true}
  return false;
}
