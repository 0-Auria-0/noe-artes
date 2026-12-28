/* ===== Receitas: biblioteca, gráfico gerado da receita, fotos ===== */
let rq='',rcat='',rniv='',selRec=null,recTab='passos',assets=null;S.receitas=[];S.recfotos=[];
const RCATS=['Bolsas','Chapéus','Acessórios','Casa','Natal','Amigurumi','Roupas'];
const NIVEIS=['Básico','Fácil','Intermediário','Experiente'];
const NCOR={'Básico':'--menta','Fácil':'--azul','Intermediário':'--tang','Experiente':'--rosa'};
const SITES=[['Círculo',q=>'https://www.circulo.com.br/receitas?search='+encodeURIComponent(q)],['Aprenda Crochê',q=>'https://www.google.com/search?q='+encodeURIComponent('site:aprendacroche.com.br '+q)],['croche.com.br',q=>'https://www.google.com/search?q='+encodeURIComponent('site:croche.com.br '+q)]];
const HEXR=/^#[0-9a-fA-F]{3,8}$/;
const catDe=c=>{const s=String(c||'').toLowerCase();if(/bolsa/.test(s))return 'Bolsas';if(/chap|bucket|touca|gorro/.test(s))return 'Chapéus';if(/natal/.test(s))return 'Natal';if(/casa|tapete|sousplat|copo|almofada|cesto/.test(s))return 'Casa';if(/amigurumi/.test(s))return 'Amigurumi';if(/roupa|top|blusa|regata/.test(s))return 'Roupas';if(s)return 'Acessórios';return ''};
function biblioteca(){
  const L=[];
  for(const t of S.tendencias)if(t.receita)L.push({key:'t-'+t.id,src:'tend',id:t.id,titulo:t.titulo,categoria:catDe(t.categoria),nivel:t.nivel,horas:t.horas,material:t.material,receita:t.receita,cores:t.cores,fonte:t.fonte,fonteUrl:t.fonteUrl,resumo:t.resumo,status:t.status});
  for(const m of S.modelos)if(m.receita)L.push({key:'m-'+m.id,src:'modelo',id:m.id,titulo:m.nome,categoria:m.categoria||catDe(m.nome+' '+(m.descricao||'')),nivel:m.nivel,horas:m.horas,material:m.material,receita:m.receita,resumo:m.descricao,cores:m.cores});
  for(const r of S.receitas)L.push({key:'r-'+r.id,src:'rec',id:r.id,foto:r.foto,titulo:r.titulo,categoria:r.categoria,nivel:r.nivel,horas:r.horas,material:r.material,receita:r.receita||'',resumo:r.resumo,cores:r.cores,fonte:r.fonte,fonteUrl:r.fonteUrl,doc:r,capa:(pdfsDe(r).find(f=>/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(f.capa||''))||{}).capa,anexos:(pdfsDe(r).length?' · PDF':'')+(linksDe(r).length?' · link':'')});
  for(const x of L){const f=S.recfotos.find(d=>d.id===x.key);x.fotos=(f&&Array.isArray(f.ids))?f.ids.filter(i=>/^[\w-]+$/.test(i)):[];x.cores=(Array.isArray(x.cores)?x.cores:[]).filter(c=>HEXR.test(c))}
  return L;
}
const corViva=c=>c.find(x=>{const h=x.replace('#','');if(h.length<6)return true;const v=[0,2,4].map(i=>parseInt(h.substr(i,2),16));const mx=Math.max(...v),mn=Math.min(...v);return mx-mn>40})||'var(--sol)';
const recItem=k=>biblioteca().find(x=>x.key===k);

/* --- leitura da receita: partes, contagens e formato da peça --- */
function lerReceita(txt){
  const lines=String(txt||'').split('\n').map(l=>l.trim()).filter(Boolean),low=String(txt||'').toLowerCase();
  const chain=+((low.match(/fa[çc]a (\d+) correntes/)||[])[1]||0);
  const shape=/quadrado|granny/.test(low)?'square':(/vire o trabalho|ida e volta/.test(low)&&/grupos/.test(low))?'tri':(chain&&/outro lado/.test(low))?'oval':/anel m[áa]gico/.test(low)?'circle':'';
  const rounds=[],parts=[];let part='';
  for(const l of lines){
    if(!/^\d/.test(l)&&!/\(\d+/.test(l)&&l.length<36&&!/:/.test(l)){part=l;parts.push({nome:l,de:null,ate:null});continue}
    const ms=[...l.matchAll(/\((\d+)(?:\s*(grupos|p[ée]talas|pontos))?\)/g)];if(!ms.length)continue;
    const n=+ms[ms.length-1][1];if(!n||n>400)continue;
    const rg=l.match(/(?:carreiras|voltas)\s+(\d+)\s+(?:a|at[ée])\s+(\d+)/i),one=l.match(/(?:carreira|volta)\s+(\d+)/i);
    const tipo=/p[ée]tala/.test(l)?'petal':/\bpa\b|ponto alto/.test(l)?'pa':(/baix[íi]ssimo/.test(l)&&!/aumento|diminui|\bpb\b(?!\s*baix)/i.test(l))?'pbb':'pb';
    const r={n,tipo,span:rg?(+rg[2]-+rg[1]+1):1,de:rg?+rg[1]:one?+one[1]:null,parte:part,txt:l};rounds.push(r);
    const p=parts.find(x=>x.nome===part);if(p){p.n=n}
  }
  /* anéis desenháveis: crescem ou ficam iguais; param quando a contagem muda depois de uma parte reta */
  const rings=[];let reta=false;
  for(const r of rounds){const prev=rings.length?rings[rings.length-1]:null;
    if(prev&&r.n===prev.n&&r.tipo===prev.tipo){prev.ate=(r.de||0)+r.span-1;prev.span+=r.span;reta=true;continue}
    if(prev&&(r.n<prev.n||reta))break;
    rings.push({...r,prev:prev?prev.n:0,ate:null});
  }
  if(shape==='tri'&&rings.length){const g=+((low.match(/ganha (\d+) grupos/)||[])[1]||0),t=+((low.match(/cerca de (\d+) carreiras/)||[])[1]||0);for(let k=rings.length;g&&k<Math.min(t,14);k++)rings.push({n:rings[0].n+g*k,tipo:'pa',span:1,de:k+1,prev:0})}
  return{shape,chain,rounds,rings:rings.slice(0,14),parts,linhas:lines};
}
/* símbolos de crochê */
const SYM={
  pb:(x,y,s)=>`<path d="M${x-s} ${y-s}L${x+s} ${y+s}M${x+s} ${y-s}L${x-s} ${y+s}" class="sb"/>`,
  pbb:(x,y,s)=>`<circle cx="${x}" cy="${y}" r="${Math.max(1.2,s*.45)}" class="sf"/>`,
  pa:(x,y,s)=>`<path d="M${x} ${y+s*1.3}V${y-s*1.3}M${x-s*.8} ${y-s*1.3}H${x+s*.8}M${x-s*.5} ${y}H${x+s*.5}" class="sb"/>`,
  inc:(x,y,s)=>`<path d="M${x-s} ${y-s}L${x} ${y+s}L${x+s} ${y-s}" class="si"/>`,
  ch:(x,y,s)=>`<ellipse cx="${x}" cy="${y}" rx="${s*1.1}" ry="${s*.6}" class="sb"/>`,
  petal:(x,y,s,a)=>`<path d="M${x} ${y}l${Math.cos(a)*s*3} ${Math.sin(a)*s*3}" class="sp"/>`,
  fan:(x,y,s,a)=>{let o='';for(const d of [-.45,0,.45]){const b=a+d;o+=`<path d="M${x} ${y}l${Math.cos(b)*s*2.2} ${Math.sin(b)*s*2.2}" class="sb"/>`}return o}
};
function stadium(a,r,t){const P=4*a+2*Math.PI*r;let d=((t%1)+1)%1*P;
  if(d<2*a)return[-a+d,-r,-Math.PI/2];d-=2*a;
  if(d<Math.PI*r){const g=-Math.PI/2+d/r;return[a+Math.cos(g)*r,Math.sin(g)*r,g]}d-=Math.PI*r;
  if(d<2*a)return[a-d,r,Math.PI/2];d-=2*a;const g=Math.PI/2+d/r;return[-a+Math.cos(g)*r,Math.sin(g)*r,g]}
function grafico(rec,mini){
  const c=lerReceita(rec.receita),R=c.rings;if(!c.shape||!R.length)return '';
  const W=400,H=c.shape==='oval'?300:c.shape==='tri'?330:400,cx=W/2,cy=c.shape==='tri'?30:H/2;let g='',lab='';
  const incAt=(k,n,inc)=>inc>0&&Math.floor((k+1)*inc/n)>Math.floor(k*inc/n);
  if(c.shape==='circle'||c.shape==='oval'){
    const a=c.shape==='oval'?Math.min(115,Math.max(30,c.chain*5)):0,max=c.shape==='oval'?Math.min(cy-12,(W/2-a-12)):cy-14,step=(max-14)/R.length;
    if(a){const nc=Math.min(c.chain,28);for(let k=0;k<nc;k++)g+=SYM.ch(cx-a+(2*a)*(k+.5)/nc,cy,Math.min(4,a/nc))}else g+=`<circle cx="${cx}" cy="${cy}" r="7" class="sg"/>`;
    R.forEach((r,i)=>{const rr=14+step*(i+.6),P=a?4*a+2*Math.PI*rr:2*Math.PI*rr,s=Math.max(1.6,Math.min(6,step*.36,P/r.n*.34)),inc=r.n-r.prev;
      g+=a?`<rect x="${cx-a-rr}" y="${cy-rr}" width="${2*(a+rr)}" height="${2*rr}" rx="${rr}" class="sg"/>`:`<circle cx="${cx}" cy="${cy}" r="${rr}" class="sg"/>`;
      const m=i&&inc>0?r.n-inc:r.n;for(let k=0;k<m;k++){let x,y,an;if(a){[x,y,an]=stadium(a,rr,k/m);x+=cx;y+=cy}else{an=-Math.PI/2+2*Math.PI*k/m;x=cx+Math.cos(an)*rr;y=cy+Math.sin(an)*rr}
        g+=r.tipo==='petal'?SYM.petal(x,y,s,an):incAt(k,m,i?inc:0)?SYM.inc(x,y,s):(SYM[r.tipo]||SYM.pb)(x,y,s)}
      if(false)lab+=`<text x="${cx-a-rr-2}" y="${cy+3}" text-anchor="end">${r.span>1?(r.de||i+1)+'–'+(r.ate||''):(r.de||i+1)}</text>`;
    });
  }else if(c.shape==='square'){
    const step=(cy-20)/R.length;g+=`<circle cx="${cx}" cy="${cy}" r="6" class="sg"/>`;
    R.forEach((r,i)=>{const h=14+step*(i+.7),s=Math.max(2,Math.min(6,step*.32)),side=Math.max(0,Math.round((r.n-4)/4));
      g+=`<rect x="${cx-h}" y="${cy-h}" width="${2*h}" height="${2*h}" class="sg"/>`;
      [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([sx,sy],q)=>{g+=SYM.fan(cx+sx*h,cy+sy*h,s,Math.atan2(sy,sx));
        const [nx,ny]=[[1,-1],[1,1],[-1,1],[-1,-1]][q];for(let k=1;k<=side;k++){const t=k/(side+1);const x=cx+sx*h+(nx-sx)*h*t,y=cy+sy*h+(ny-sy)*h*t;g+=SYM.fan(x,y,s*.85,Math.atan2(y-cy,x-cx))}});
      if(false)lab+=`<text x="${cx-h-4}" y="${cy+3}" text-anchor="end">${r.de||i+1}</text>`;});
  }else if(c.shape==='tri'){
    const step=(H-60)/R.length;g+=`<circle cx="${cx}" cy="${cy}" r="5" class="sg"/>`;
    R.forEach((r,i)=>{const y=cy+step*(i+1),w=Math.min(W-60,step*(i+1)*1.9),s=Math.max(2,Math.min(6,step*.32));
      g+=`<path d="M${cx-w/2} ${y}H${cx+w/2}" class="sg"/>`;
      for(let k=0;k<r.n;k++){const x=r.n===1?cx:cx-w/2+w*k/(r.n-1);g+=SYM.fan(x,y,s,-Math.PI/2)}
      if(false)lab+=`<text x="${cx-w/2-6}" y="${y+3}" text-anchor="end">${r.de||i+1}</text>`;});
  }
  return `<svg viewBox="0 0 ${W} ${H}" class="chartsvg${mini?' mini':''}" role="img" aria-label="Gráfico da receita ${esc(rec.titulo)}">${g}<g class="lb">${lab}</g></svg>`;
}
const LEGENDA=`<div class="legenda"><span><svg viewBox="-8 -8 16 16">${SYM.ch(0,0,5)}</svg>corrente</span><span><svg viewBox="-8 -8 16 16">${SYM.pb(0,0,4)}</svg>ponto baixo</span><span><svg viewBox="-8 -8 16 16">${SYM.pbb(0,0,5)}</svg>baixíssimo</span><span><svg viewBox="-8 -9 16 18">${SYM.pa(0,0,4)}</svg>ponto alto</span><span><svg viewBox="-8 -8 16 16">${SYM.inc(0,0,4)}</svg>aumento</span><span><svg viewBox="-9 -9 18 18">${SYM.fan(0,4,4,-Math.PI/2)}</svg>grupo de pa</span></div>`;
function thumb(x){
  if(!x.fotos.length&&urlFoto(x.foto))return `<img src="${urlFoto(x.foto)}" alt="Imagem ilustrativa de ${esc(x.titulo)}" loading="lazy">`;
  const il=x.key&&x.key.startsWith('t-')&&fotoT(S.tendencias.find(t=>t.id===x.key.slice(2))||{id:x.key.slice(2)});if(!x.fotos.length&&il)return `<img src="${il}" alt="Imagem ilustrativa de ${esc(x.titulo)}" loading="lazy">`;
  if(x.fotos.length)return `<img src="${esc(fotoSrc(x.fotos[0]))}" alt="Foto de ${esc(x.titulo)}" loading="lazy">`;
  if(x.capa)return `<img class="capapdf" src="${x.capa}" alt="Gráfico de ${esc(x.titulo)}">`;
  return grafico(x,true)||`<svg viewBox="0 0 120 120" class="chartsvg mini"><circle cx="60" cy="60" r="40" style="fill:${/^#[0-9a-f]{3,8}$/i.test((x.cores||[])[0]||'')?x.cores[0]:'var(--sol)'}"/><g fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="4" stroke-linecap="round"><path d="M24 50c20 4 40 20 48 46M22 66c16 2 32 14 36 32M38 26c22 10 40 30 44 56"/></g></svg>`;
}
const nivelTag=n=>n?`<span class="ntag" style="--nc:var(${NCOR[n]||'--azul'})">${esc(n)}</span>`:'';

function vReceitas(){
  const q=rq.trim().toLowerCase(),all=biblioteca();
  const l=all.filter(x=>(!rcat||x.categoria===rcat)&&(!rniv||x.nivel===rniv)&&(!q||`${x.titulo} ${x.categoria} ${x.resumo||''} ${x.receita}`.toLowerCase().includes(q)));
  $('#app').innerHTML=top('Receitas',`${all.length} receita(s) no seu ateliê · com gráfico, nível e passo a passo`,`<button class="btn gold" data-act="novaReceita">${ic('plus')}Nova receita</button>`)+
  `<div class="rsearch"><div class="search big">${ic('search')}<input id="rq" type="search" placeholder="Procure uma receita: bolsa, bucket, flor, granny…" value="${esc(rq)}" aria-label="Procurar receita"></div>
   <div class="chips">${['',...RCATS].map(c=>`<button class="chip ${rcat===c?'on':''}" data-rcat="${esc(c)}">${c||'Todas'}</button>`).join('')}</div>
   <div class="row" style="gap:6px">${['',...NIVEIS].map(n=>`<button class="chip lv ${rniv===n?'on':''}" data-rniv="${esc(n)}" ${n?`style="--nc:var(${NCOR[n]})"`:''}>${n||'Qualquer nível'}</button>`).join('')}</div></div>
  <div class="web"><b>Procurar ${q?`“${esc(rq.trim())}”`:'também'} na internet</b><div class="row">${SITES.map(([n,f])=>`<a class="btn ghost sm" href="${esc(f(rq.trim()||'receita de crochê'))}" target="_blank" rel="noopener">${ic('search')}${esc(n)}</a>`).join('')}</div><span class="note">Abre a busca no site, em outra aba. Achou uma receita boa? Use “Nova receita” para guardar o texto, o PDF ou o link.</span><div class="row"><a class="btn ghost sm" href="https://www.stitchfiddle.com" target="_blank" rel="noopener">${ic('chart')}Desenhar gráfico no Stitch Fiddle</a></div></div>
  ${l.length?`<div class="rgrid">${l.map(x=>`<article class="rcard" data-act="abrirRec" data-key="${esc(x.key)}" tabindex="0" style="--tc:${corViva(x.cores)}"><div class="th">${thumb(x)}</div><div class="rb"><div class="row" style="gap:6px">${nivelTag(x.nivel)}${x.categoria?`<span class="tag">${esc(x.categoria)}</span>`:''}</div><h3>${esc(x.titulo)}</h3><div class="note">${num(x.horas)?'~'+esc(x.horas)+' h · ':''}${x.src==='tend'?'Em alta':x.src==='modelo'?'Seu modelo':'Sua receita'}${x.fotos.length?' · '+x.fotos.length+' foto(s)':''}${x.anexos||''}</div></div></article>`).join('')}</div>`:`<div class="panel empty"><b>Nenhuma receita encontrada</b>Tente outra palavra, procure nos sites acima ou crie uma nova receita.</div>`}`;
}
function fmtReceita(t){
  return String(t||'').split('\n').map(l=>{const e=esc(l.trim()).replace(/\((\d+)(\s*(?:grupos|p[ée]talas|pontos))?\)/g,'<span class="cnt">$1$2</span>');
    if(!l.trim())return '';if(/^\d+\./.test(l.trim()))return `<div class="stp">${e.replace(/^(\d+)\./,'<b class="sn">$1</b>')}</div>`;
    if(l.trim().length<36&&!/[:(]/.test(l))return `<h3 class="sh">${e}</h3>`;return `<p class="sp2">${e}</p>`}).join('');
}
function vReceita(){
  const x=recItem(selRec),c=lerReceita(x.receita),svg=grafico(x,false),mats=c.linhas.filter(l=>/^(materiais|medida|n[íi]vel)/i.test(l));
  const an=x.src==='rec'?pdfsDe(x.doc).length+linksDe(x.doc).length:0;if(recTab==='anexos'&&x.src!=='rec')recTab='passos';
  const T=[['passos','Passo a passo'],...(x.src==='rec'?[['anexos','PDF e links'+(an?' ('+an+')':'')]]:[]),['grafico','Gráfico'],['fotos',`Fotos${x.fotos.length?' ('+x.fotos.length+')':''}`]];
  let b='';
  if(recTab==='passos')b=x.receita?`<div class="receita">${fmtReceita(x.receita)}</div>`:'<div class="empty"><b>Sem receita escrita</b>Esta receita está na aba “PDF e links”.</div>';
  if(recTab==='anexos')b=anexosHtml('receitas',x.doc)+(an?'':'<div class="empty"><b>Nenhum PDF ou link ainda</b>Guarde aqui o gráfico que você baixou ou o endereço da receita.</div>');
  if(recTab==='grafico')b=svg?`<p class="note" style="margin-top:0">Gráfico desenhado a partir da contagem de cada carreira desta receita. Leia do centro para fora; embaixo, cada carreira com o total de pontos.</p><div class="chartbox">${svg}</div>${LEGENDA}<div class="rings">${c.rings.map((r,i)=>`<span><b>${r.span>1&&r.ate?`${r.de}–${r.ate}`:(r.de||i+1)}</b>${r.n}${r.tipo==='petal'?' pétalas':c.shape==='square'||c.shape==='tri'?' grupos':' pts'}</span>`).join('')}</div>${c.rounds.length>c.rings.reduce((s,r)=>s+1,0)?`<p class="note">O gráfico mostra a base. ${esc(c.parts.filter(p=>p.n).map(p=>p.nome+' ('+p.n+' pontos)').join(' · '))}</p>`:''}`:`<div class="empty"><b>Sem gráfico para esta receita</b>Ela não traz a contagem de pontos de cada carreira. Use “Adaptar com o assistente” para gerar uma versão com contagem, e o gráfico aparece.</div>`;
  if(recTab==='fotos')b=`<p class="note" style="margin-top:0">Fotos das peças que você fez com esta receita. Elas aparecem na capa da receita.</p><div class="just" data-alvo="240">${x.fotos.map(id=>`<figure><img src="${esc(fotoSrc(id))}" alt="Foto de ${esc(x.titulo)}"><button class="btn danger sm" data-act="delFoto" data-fid="${esc(id)}">Remover</button></figure>`).join('')}</div>${assets?`<label class="drop" style="margin-top:12px">${ic('img')}<br>Adicionar fotos da peça<input id="rec-foto" type="file" accept="image/*" multiple></label>`:'<p class="note">Para adicionar fotos, abra o site pelo assistente com sua conta.</p>'}`;
  const pr=preco({horasEst:x.horas,material:x.material});
  $('#app').innerHTML=`<div class="top"><div><a href="#receitas" class="note" style="display:inline-flex;align-items:center;gap:2px;text-decoration:none;margin-bottom:8px">${ic('back')}Receitas</a><h1>${esc(x.titulo)}</h1><div class="row" style="gap:6px;margin-top:8px">${nivelTag(x.nivel)}${x.categoria?`<span class="tag">${esc(x.categoria)}</span>`:''}${num(x.horas)?`<span class="tag">~${esc(x.horas)} h</span>`:''}${/^https:\/\//.test(x.fonteUrl||'')?`<a class="tag" href="${esc(x.fonteUrl)}" target="_blank" rel="noopener">Fonte: ${esc(x.fonte||'link')}</a>`:''}</div></div></div>
  <div class="det"><div class="panel"><div class="tabs">${T.map(([k,l])=>`<button data-rtab="${k}" class="${recTab===k?'on':''}">${l}</button>`).join('')}</div>${b}</div>
  <div class="aside2"><div class="panel recside"><div class="th big">${thumb(x)}</div>${x.resumo?`<p style="margin:12px 0 0">${esc(x.resumo)}</p>`:''}<p class="note" style="margin:12px 0 6px">Ver fotos reais de peças assim</p><div class="row" style="gap:6px">${fotosLinks(x.titulo)}</div>${(()=>{const tt=(x.key||"").startsWith("t-")?S.tendencias.find(t=>t.id===x.key.slice(2)):(x.key||"").startsWith("r-")?S.receitas.find(r=>r.id===x.key.slice(2)):null;return (tt?fontesHtml(tt,true):"")+videosHtml(tt||{titulo:x.titulo},true)})()}</div>
   ${x.receita?`<div class="panel"><h2>Como é feita</h2><div class="lst">${c.parts.length?c.parts.map((p,i)=>`<div class="r"><div class="row" style="gap:10px;flex-wrap:nowrap"><span class="pn" style="--nc:var(${['--rosa','--tang','--sol','--menta','--azul','--lilas'][i%6]})">${i+1}</span><b style="font-weight:500">${esc(p.nome)}</b></div>${p.n?`<small>${p.n} pts</small>`:''}</div>`).join(''):'<div class="note">Passo a passo único.</div>'}</div>${mats.length?`<div class="mats">${mats.map(m=>`<p>${esc(m)}</p>`).join('')}</div>`:''}</div>`:''}
   <div class="panel"><small class="note">Preço sugerido com seus valores</small><div class="big">${brl(pr.total)}</div>
    <div style="display:grid;gap:8px;margin-top:12px">${x.src==='tend'&&x.status!=='quero'?`<button class="btn gold" data-act="quero" data-id="${esc(x.id)}">Quero fazer</button>`:''}<button class="btn" data-act="recPedido">Criar pedido</button><button class="btn ghost" data-act="recAdaptar" ${sample&&x.receita?'':'disabled'}>${ic('spark')}Adaptar com o assistente</button>${x.src==='rec'?`<button class="btn danger sm" data-act="delReceita">Apagar receita</button>`:''}</div>
    <div class="out hide" id="rec-ad" style="margin-top:12px"></div>
    <p class="note" style="margin:12px 0 4px">Procurar parecidas</p><div class="row" style="gap:6px">${SITES.map(([n,f])=>`<a class="btn ghost sm" href="${esc(f(x.titulo))}" target="_blank" rel="noopener">${esc(n)}</a>`).join('')}</div></div></div></div>`;
}
function mNovaReceita(){nrPdf=null;
  modal(`<div class="ph"><h2>Nova receita</h2><button class="btn ghost icon" data-act="fechar" aria-label="Fechar">${ic('x')}</button></div>
  <div class="form"><label class="full">Nome<input id="nr-t" placeholder="Bolsa saco listrada"></label><label>Categoria<select id="nr-c">${RCATS.map(c=>`<option>${c}</option>`).join('')}</select></label><label>Nível<select id="nr-n">${NIVEIS.map(n=>`<option>${n}</option>`).join('')}</select></label>
  <label>Horas<input id="nr-h" type="number" inputmode="decimal"></label><label>Material (R$)<input id="nr-m" type="number" inputmode="decimal"></label>
  <label class="drop full">${ic('book')}<br><b>Receita em PDF</b><br><span id="nr-pdfn">Toque para escolher o PDF</span><input id="nr-pdf" type="file" accept="application/pdf,.pdf"></label>
  <label class="full">Link da receita ou do gráfico<input id="nr-l" type="url" inputmode="url" placeholder="Cole o link do Stitch Fiddle ou de outro site"></label>
  <label class="full">Descreva a peça para o assistente escrever a receita, ou cole a sua receita abaixo (opcional)<input id="nr-d" placeholder="Ex.: bolsa saco de fio náutico 3 mm, 25 cm, listras rosa e cru, alça de corrente"></label>
  <div class="full row"><button class="btn ghost" data-act="nrAssistente" ${sample?'':'disabled'}>${ic('spark')}Escrever com o assistente</button><span class="note">Escreva cada carreira com a contagem entre parênteses, como (60), para o gráfico aparecer.</span></div>
  <label class="full">Receita<textarea id="nr-r" style="min-height:220px" placeholder="Fundo&#10;1. Anel mágico com 6 pb. (6)&#10;2. Aumento em todos os pontos. (12)"></textarea></label></div>
  <div class="row" style="margin-top:14px;justify-content:flex-end"><button class="btn" data-act="nrSalvar">Salvar receita</button></div>`);
}
const PROMPT_REC=d=>`${BASE}\n${estoqueTxt()}\n${amostra()}\n\nTarefa: escreva uma receita original e completa desta peça: ${d}\nFormato obrigatório (para o sistema desenhar o gráfico):\n- Primeiras linhas: "Nível: ...", "Materiais: ..." e "Medida final: ...".\n- Depois, cada parte com um título curto sozinho na linha (por exemplo "Fundo", "Corpo", "Alças", "Acabamento").\n- Cada passo numerado ("1.", "2."…), uma carreira por passo, com "Carreira N:" ou "Carreiras N a M:" e a contagem total de pontos entre parênteses no fim, por exemplo (60). Em peças redondas comece com anel mágico; em bases ovais comece com "Faça N correntes" e trabalhe "pelo outro lado".\nConfira se cada contagem bate com os aumentos e diminuições.`;
async function recAct(a,b){
  if(a==='novaReceita')return mNovaReceita();
  if(a==='tFoto'){selRec='t-'+b.dataset.id;recTab='fotos';location.hash='#receita';render();scrollTo(0,0);return}
  if(a==='abrirRec'){selRec=b.dataset.key;recTab=recItem(selRec)?.receita?'passos':'anexos';location.hash='#receita';render();scrollTo(0,0);return}
  if(a==='nrAssistente'){const d=$('#nr-d').value.trim()||$('#nr-t').value.trim();if(!d)return toast('Descreva a peça primeiro');const ta=$('#nr-r');const r=await askAssistente(PROMPT_REC(d),{modelTier:'complex'},{classList:{remove(){}},set textContent(v){ta.value=v}});if(r){ta.value=r;const h=r.match(/cerca de (\d+(?:[.,]\d+)?) horas?/i);if(h&&!$('#nr-h').value)$('#nr-h').value=h[1].replace(',','.');const nv=NIVEIS.find(n=>new RegExp('n[íi]vel:\\s*'+n,'i').test(r));if(nv)$('#nr-n').value=nv}return}
  if(a==='nrSalvar'){const titulo=$('#nr-t').value.trim(),receita=$('#nr-r').value.trim();const lk=$('#nr-l').value.trim(),url=linkBom(lk);if(!titulo)return toast('Escreva o nome da receita');if(lk&&!url)return toast('Confira o endereço do link');if(!receita&&!nrPdf&&!url)return toast('Coloque a receita, um PDF ou um link');
    let pdfs=[];if(nrPdf){b.disabled=true;b.textContent='Guardando o PDF…';try{pdfs=[await guardarPdf(nrPdf)]}catch(e){b.disabled=false;b.textContent='Salvar receita';return toast(e&&e.claro?e.message:'Não consegui guardar o PDF')}nrPdf=null}
    try{const ref=await col('receitas').add({titulo,categoria:$('#nr-c').value,nivel:$('#nr-n').value,horas:num($('#nr-h').value),material:num($('#nr-m').value),receita,resumo:$('#nr-d').value.trim(),pdfs,links:url?[{url,nome:''}]:[],criado:Date.now()});modalOpen=false;$('#modal').innerHTML='';selRec='r-'+ref.id;recTab=pdfs.length||!receita?'anexos':'grafico';location.hash='#receita';render();toast('Receita salva')}catch(_){toast('Não consegui salvar')}return}
  const x=recItem(selRec);if(!x)return;
  if(a==='delReceita'){if(b.dataset.ok){soltarPdfs('receitas',x.id,pdfsDe(x.doc));await col('receitas').doc(x.id).delete();location.hash='#receitas';toast('Receita apagada')}else{b.dataset.ok=1;b.textContent='Confirmar?'}return}
  if(a==='recPedido')return criarPedido({status:'orcamento',criado:Date.now(),pagamento:'pix',peca:x.titulo,detalhes:x.resumo||'',horasEst:num(x.horas)||'',material:num(x.material)||'',nivel:x.nivel||'',receita:x.receita,pdfs:pdfsDe(x.doc),links:linksDe(x.doc),historico:[{em:Date.now(),t:`Pedido criado a partir da receita ${x.titulo}`}]});
  if(a==='recAdaptar'){const out=$('#rec-ad');const r=await askAssistente(PROMPT_REC(`${x.titulo}, adaptada para a Paula (fio náutico e ferragens que ela usa). Receita de base:\n${x.receita.slice(0,6000)}`),{modelTier:'complex'},out);
    if(r){try{await col('receitas').add({titulo:x.titulo+' (minha versão)',categoria:x.categoria||'',nivel:x.nivel||'',horas:num(x.horas),material:num(x.material),receita:r,resumo:'Versão adaptada pelo assistente',cores:x.cores,criado:Date.now()});toast('Versão salva em Receitas')}catch(_){}}return}
  if(a==='delFoto'){const f=S.recfotos.find(d=>d.id===x.key),ids=(f?.ids||[]).filter(i=>i!==b.dataset.fid);try{await col('recfotos').doc(x.key).set({ids});if(assets)assets.delete(b.dataset.fid).catch(()=>{});toast('Foto removida')}catch(_){toast('Não consegui remover')}return}
}
async function encolher(f,max=1600){try{if(!/^image\//.test(f.type)||f.type==='image/gif')return f;const bm=await createImageBitmap(f);const k=Math.min(1,max/Math.max(bm.width,bm.height));if(k===1&&f.size<600000)return f;const c=document.createElement('canvas');c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);c.getContext('2d').drawImage(bm,0,0,c.width,c.height);const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.82));return b&&b.size<f.size?new File([b],(f.name||'foto').replace(/\.\w+$/,'')+'.jpg',{type:'image/jpeg'}):f}catch(_){return f}}
async function recFotos(files){
  const x=recItem(selRec);if(!x||!assets)return;toast('Enviando fotos…');const ids=[...x.fotos];
  for(const f of files){try{const r=await assets.upload(await encolher(f));ids.push(r.id)}catch(e){toast('Uma foto não foi enviada')}}
  try{await col('recfotos').doc(x.key).set({ids});toast('Fotos salvas')}catch(_){toast('Não consegui salvar as fotos')}
}

