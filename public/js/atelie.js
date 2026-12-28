// Gerado por src/build.py. Mude os arquivos em src/js.
{
// ===== 01-base.js
const $=s=>document.querySelector(s);
const ic=n=>`<svg class="i"><use href="#i-${n}"/></svg>`;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const brl=n=>(Number(n)||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const num=v=>{const n=parseFloat(String(v??'').replace(',','.'));return isFinite(n)?n:0};
const STATUS=[['orcamento','Orçamento'],['aprovado','Aguardando sinal'],['fila','Na fila'],['fazendo','Fazendo'],['pronta','Pronta'],['entregue','Entregue'],['cancelado','Cancelado']];
const stLabel=s=>(STATUS.find(x=>x[0]===s)||[,'—'])[1];
const badge=s=>`<span class="badge s-${esc(s)}">${esc(stLabel(s))}</span>`;
const ATIVOS=['aprovado','fila','fazendo'];
const FIELDS=[['cliente','Cliente'],['contato','Contato (Instagram ou WhatsApp)'],['peca','Peça'],['formato','Formato e medidas'],['ponto','Ponto'],['fio','Fio'],['agulha','Agulha'],['cores','Cores'],['ferragens','Ferragens'],['fecho','Fecho'],['forro','Forro'],['alca','Alça'],['detalhes','Detalhes e acabamento','full'],['referencia','Referência e observações','full']];
const TIPOS=['Fio','Ferragem','Forro','Aviamento','Embalagem','Outro'];
const CATS=['Material','Embalagem','Transporte','Ferramentas','Divulgação','Outros'];
const DEF={hora:8,lucro:20,fixos:5,taxaCartao:0,urgencia:30,horasSemana:11,entrega:6,amostraPontos:'',amostraCarreiras:'',regras:'• O sinal de 50% é pago depois que você aprovar este resumo.\n• Se desistir antes de eu começar a peça, devolvo o sinal.\n• Depois que a peça começou, o sinal não é devolvido, porque cobre material e trabalho.\n• Mudanças depois de começar recalculam o preço e o prazo.\n• Entregas aos sábados em Governador Valadares, com taxa de R$5 a R$7.\n• O restante é pago na entrega, por Pix ou cartão (a taxa do cartão é repassada).'};
const S={pedidos:[],clientes:[],materiais:[],despesas:[],modelos:[],tendencias:[]};let tInfo={},tfil='nova';
let db=null,sample=null,mcp=null,imgOk=false,cfg={...DEF},sel=null,loaded=false,ticker=null,imgs=[],busy=false,tab='ficha',filtro='todos',busca='',modo='quadro',modalOpen=false,calM=null,drag=null;

const today=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const br=s=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(s||''))return '—';const [y,m,d]=s.split('-');return `${d}/${m}/${y}`};
const dmini=s=>{if(!s)return '—';const d=new Date(s+'T12:00');return d.toLocaleDateString('pt-BR',{weekday:'short'}).replace('.','')+', '+d.getDate()+'/'+(d.getMonth()+1)};
const dshort=s=>{if(!s)return '—';return new Date(s+'T12:00').toLocaleDateString('pt-BR',{weekday:'short',day:'2-digit',month:'short'}).replace(/\./g,'')};
const nextSat=d=>{const x=new Date(d);x.setDate(x.getDate()+1);while(x.getDay()!==6)x.setDate(x.getDate()+1);return x};
const horasFeitas=p=>num(p.horasFeitas)+(p.timerStart?(Date.now()-p.timerStart)/3600000:0);
const hm=h=>{const t=Math.round(h*60);return `${Math.floor(t/60)}h${String(t%60).padStart(2,'0')}`};
const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),1700)};
const slug=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60)||'cliente';
const wa=c=>{const d=String(c||'').replace(/\D/g,'');return d.length>=10?'https://wa.me/'+(d.length<=11?'55'+d:d):''};

function preco(p){
  const horas=num(p.horasEst),mat=num(p.material),mao=horas*num(cfg.hora),fixH=fixoHora()*horas,emb=num(cfg.embalagem),fix=num(cfg.fixos)+fixH+emb;
  const custo=mat+mao+fix,lucro=custo*num(cfg.lucro)/100,base=custo+lucro,urg=p.urgente?base*num(cfg.urgencia)/100:0,sub=base+urg;
  const taxa=p.pagamento==='cartao'?sub*num(cfg.taxaCartao)/100:0,ent=p.entrega===''||p.entrega==null?num(cfg.entrega):num(p.entrega);
  const total=sub+taxa+ent,final=num(p.valorCombinado)||total;
  return{horas,mat,mao,fix,fixH,emb,custo,lucro,urg,taxa,ent,total,final,sinal:final/2,minimo:custo+ent};
}
function prazo(p){
  const fila=S.pedidos.filter(x=>ATIVOS.includes(x.status)||x.id===p.id).sort((a,b)=>(a.criado||0)-(b.criado||0));
  let acc=0,antes=0;for(const x of fila){acc+=Math.max(num(x.horasEst)-horasFeitas(x),0);if(x.id===p.id)break;antes++}
  const fim=new Date(today());fim.setDate(fim.getDate()+Math.ceil(acc/Math.max(num(cfg.horasSemana),1)*7));
  return{horas:acc,antes,fim,sab:nextSat(fim)};
}
const entregaDe=p=>p.entregaData||(ATIVOS.includes(p.status)||p.status==='pronta'?iso(prazo(p).sab):'');
const atual=()=>S.pedidos.find(p=>p.timerStart)||S.pedidos.find(p=>p.status==='fazendo')||S.pedidos.filter(p=>ATIVOS.includes(p.status)).sort((a,b)=>(a.criado||0)-(b.criado||0))[0];
function entradas(){const e=[];for(const p of S.pedidos){const pr=preco(p);if(p.sinalPago&&p.sinalPagoEm)e.push({d:p.sinalPagoEm,v:pr.sinal,p});if(p.pago&&p.pagoEm)e.push({d:p.pagoEm,v:p.sinalPago?pr.final-pr.sinal:pr.final,p})}return e}
function clientesAll(){
  const m=new Map();for(const c of S.clientes)m.set(c.id,{...c,pedidos:[]});
  for(const p of S.pedidos){if(!p.cliente)continue;const id=slug(p.cliente);if(!m.has(id))m.set(id,{id,nome:p.cliente,contato:p.contato||'',pedidos:[],virtual:true});const c=m.get(id);c.pedidos.push(p);if(!c.contato&&p.contato)c.contato=p.contato}
  return [...m.values()].map(c=>({...c,total:c.pedidos.filter(p=>p.status!=='cancelado'&&p.status!=='orcamento').reduce((s,p)=>s+preco(p).final,0),ult:c.pedidos.reduce((a,p)=>Math.max(a,p.criado||0),0)})).sort((a,b)=>b.ult-a.ult||String(a.nome).localeCompare(b.nome));
}
const baixos=()=>S.materiais.filter(m=>num(m.qtd)<=num(m.minimo));



// ===== 02-pecas-e-menu.js
const FOTO={bolsaOmbro:'/fotos/0c0b5280cd6c25894e40d20584f3d402.jpg',bolsaMesa:'/fotos/19ad285bd8148eff6d2afb2fd554917c.jpg',bolsaDet:'/fotos/20a08f3ee7b8d110717a0ae4c79ffe24.jpg',bolsaLook:'/fotos/586c7529fffd81522ba27bc8c550f587.jpg',xuxinha:'/fotos/6759090209ce6a23766a18bb5c375e9a.jpg',portaCopos:'/fotos/1a6dd2f799735a570df71e91fd9cede0.jpg',girassois:'/fotos/71b99e22f43cb1634bf269d4361c4371.jpg',sapoCima:'/fotos/0fd02deed8c69b94afd6bf8b6497806e.jpg',sapo:'/fotos/d09f342e914db2c21c4d28ff7ba3f17c.jpg'};
const PECAS=[
 {id:'camille',cor:'#2f3d86',nome:'Bolsa Camille',cat:'Bolsa',txt:'Fio de malha azul-noite, fecho dourado e pompom de tiras. A peça que abriu as encomendas da Nó e Artes.',fotos:['bolsaOmbro','bolsaLook','bolsaMesa','bolsaDet']},
 {id:'sapo',cor:'#8fcc34',nome:'Porta-trecos sapinho',cat:'Casa',txt:'Pratinho em espiral com olhos bordados e língua vermelha.',fotos:['sapo','sapoCima']},
 {id:'girassois',cor:'#f3c02e',nome:'Centro de mesa girassóis',cat:'Casa',txt:'Miolo branco, borda caramelo e uma roda de girassóis.',fotos:['girassois']},
 {id:'xuxinha',cor:'#bba3e3',nome:'Xuxinha lilás e verde',cat:'Acessório',txt:'Base lilás com babado verde de fio brilhante.',fotos:['xuxinha']},
 {id:'porta',cor:'#1f5148',nome:'Porta-copos coração',cat:'Casa',txt:'Verde com brilho dourado e acabamento lilás.',fotos:['portaCopos']}];
const fsrc=k=>FOTO[k]||k;
const fotoSrc=id=>FOTOS_UP[id]||(/^[0-9a-f]{32}$/.test(id)?'/fotos/'+id+'.jpg':'/icones/icone-192.png');
const urlFoto=u=>typeof u!=='string'?null:/^\/_blob\/[\w-]+$/.test(u)?fotoSrc(u.slice(7)):/^(\/fotos\/[\w-]+\.jpg|https:\/\/raw\.githubusercontent\.com\/0-Auria-0\/[\w.\/-]+\.jpg)$/i.test(u)?u:null;
function vPecas(){const [f,...r]=PECAS;
 $('#app').innerHTML=top('Feito no ateliê','As peças que já saíram das suas mãos, para mostrar às clientes e lembrar do que você já sabe fazer.',`<a class="btn ghost" href="#receitas">Ver receitas</a>`)+
 `<article class="feat"><div class="just" data-alvo="380">${f.fotos.map((k,i)=>`<figure><img src="${fsrc(k)}" alt="${esc(f.nome)}, foto ${i+1}" data-act="zoom" data-cap="${esc(f.nome)}"></figure>`).join('')}</div>
 <div class="txt"><div><h2>${esc(f.nome)}</h2><p>${esc(f.txt)}</p></div><div class="row" style="align-items:flex-start;gap:8px"><button class="btn gold" data-act="novo">${ic('plus')}Nova encomenda desta</button><button class="btn ghost" data-act="postIdeia" data-id="${esc(f.id)}">${ic('spark')}Ideia de post</button></div></div></article>
 <div class="sech"><h2>Outras peças</h2><span class="note">${r.length} peças · toque para ampliar</span></div>
 <div class="just mural">${r.flatMap(p=>p.fotos.map((k,i)=>`<figure data-act="zoom" data-src="${fsrc(k)}" data-cap="${esc(p.nome)}"><img src="${fsrc(k)}" alt="${esc(p.nome)}" loading="lazy">${i?'':`<h3>${esc(p.nome)}</h3><p>${esc(p.cat)} · ${esc(p.txt)}</p><button class="plink" data-act="postIdeia" data-id="${esc(p.id)}">${ic('spark')}Ideia de post</button>`}</figure>`)).join('')}</div>`;
}
function zoom(src,cap){const z=document.createElement('div');z.className='zoom';z.innerHTML=`<figure style="margin:0;text-align:center"><img src="${src}" alt="${esc(cap||'Foto da peça')}"><figcaption>${esc(cap||'')}</figcaption></figure>`;z.onclick=()=>z.remove();document.body.appendChild(z)}
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('.zoom').forEach(z=>z.remove())});
document.addEventListener('click',e=>{const t=e.target.closest('[data-act="zoom"]');if(t){e.stopPropagation();zoom(t.dataset.src||t.getAttribute('src')||t.querySelector('img').src,t.dataset.cap)}},true);
const NAV=[['painel','Painel','home','--lilas'],['pedidos','Pedidos','board','--tang'],['tendencias','Em alta','flame','--rosa'],['receitas','Receitas','chart','--tang'],['pecas','Portfólio','img','--rosa'],['vitrine','Vitrine','users','--sol'],null,['materiais','Materiais e caixa','yarn','--sol'],['ajustes','Ajustes','set','--azul']];
const GRP={pedidos:[['pedidos','Quadro e lista'],['agenda','Calendário'],['clientes','Clientes']],receitas:[['receitas','Receitas'],['modelos','Modelos'],['ferramentas','Ferramentas']],materiais:[['materiais','Materiais'],['financeiro','Caixa']]};
const PAI={agenda:'pedidos',clientes:'pedidos',pedido:'pedidos',modelos:'receitas',ferramentas:'receitas',receita:'receitas',financeiro:'materiais'};
const subnav=v=>{const g=GRP[PAI[v]||v];return g&&g.some(x=>x[0]===v)?`<nav class="subnav" aria-label="Seções">${g.map(([k,l])=>`<a href="#${k}" class="${k===v?'on':''}">${l}</a>`).join('')}</nav>`:''};
function nav(v){
  const on=k=>v===k||PAI[v]===k;
  const ct={pedidos:S.pedidos.filter(p=>ATIVOS.includes(p.status)).length,materiais:baixos().length,tendencias:S.tendencias.filter(t=>!t.status||t.status==='nova').length};
  $('#sidenav').innerHTML=NAV.map(n=>n?`<a href="#${n[0]}" title="${n[1]}" style="--nc:var(${n[3]})" class="${on(n[0])?'on':''}">${ic(n[2])}<span class="lbl">${n[1]}</span>${ct[n[0]]?`<span class="ct">${ct[n[0]]}</span>`:''}</a>`:'<div class="sep"></div>').join('');
  $('#bnav').innerHTML=`<a href="#painel" class="${on('painel')?'on':''}">${ic('home')}Painel</a><a href="#pedidos" class="${on('pedidos')?'on':''}">${ic('board')}Pedidos</a><a href="#" class="plus" data-act="novo" aria-label="Novo pedido"><span>${ic('plus')}</span></a><a href="#tendencias" class="${on('tendencias')?'on':''}">${ic('flame')}Em alta</a><a href="#" data-act="mais" class="${['pecas','vitrine','receitas','receita','agenda','clientes','materiais','financeiro','modelos','ajustes'].includes(v)?'on':''}">${ic('list')}Mais</a>`;
}
const VIEWS={vitrine:vVitrine,ferramentas:vFerramentas,pecas:vPecas,receitas:vReceitas,receita:vReceita,tendencias:vTendencias,painel:vPainel,pedidos:vPedidos,pedido:vPedido,clientes:vClientes,agenda:vAgenda,materiais:vMateriais,financeiro:vFinanceiro,modelos:vModelos,ajustes:vAjustes};
function render(){
  let v=(location.hash||'#painel').slice(1);if(v==='receita'&&!recItem(selRec))v='receitas';if(!VIEWS[v]||(v==='pedido'&&!S.pedidos.find(p=>p.id===sel)))v=v==='pedido'?'pedidos':'painel';
  nav(v);clearInterval(ticker);
  if(!loaded){$('#app').innerHTML='<div class="empty">Abrindo o ateliê…</div>';return}
  VIEWS[v]();justificar();montarPdf();if(v==='painel'){const w=convite()+avisoCopia()+boasVindas();if(w)$('#app .top')?$('#app .top').insertAdjacentHTML('afterend',w):$('#app').insertAdjacentHTML('afterbegin',w)}const sn=subnav(v);if(sn){const t=$('#app .top');if(t)t.insertAdjacentHTML('afterend',sn)}
}
const top=(t,s,btn=true)=>`<div class="top"><div><h1>${t}</h1>${s?`<p>${s}</p>`:''}</div>${btn===true?`<button class="btn gold" data-act="novo">${ic('plus')}Novo pedido</button>`:btn||''}</div>`;


// ===== 03-painel.js
function bench(p,full){
  if(!p)return `<div class="bench"><svg class="wm"><use href="#logo"/></svg><div class="m">Na bancada</div><h2>Nenhuma peça em produção</h2><p class="m" style="margin:6px 0 0;max-width:340px">Quando uma encomenda entrar na fila, ela aparece aqui com o cronômetro.</p><div class="acts"><button class="btn gold" data-act="novo">${ic('plus')}Novo pedido</button></div></div>`;
  const gp=guiaDe(p),f=horasFeitas(p),e=num(p.horasEst),pc=e?Math.min(100,f/e*100):0;
  return `<div class="bench"><svg class="wm"><use href="#logo"/></svg><div class="row" style="justify-content:space-between;position:relative"><span class="m">Na bancada</span>${badge(p.status)}</div>
  <h2>${esc(p.peca||'Peça sem nome')}</h2><div class="m">${esc(p.cliente||'')}${entregaDe(p)?' · entrega '+esc(dshort(entregaDe(p))):''}</div>
  <div class="clock ${p.timerStart?'ticking':''}" id="clock">${hm(f)}</div><div class="m" style="margin-bottom:8px">${e?`de ${hm(e)} estimadas · ${Math.round(pc)}%`:'Estime as horas na ficha para ver o progresso'}</div><div class="bar"><i id="barfill" style="width:${pc}%"></i></div>${agoraHtml(p)}
  <div class="acts"><button class="btn gold" data-act="timer" data-id="${esc(p.id)}">${ic(p.timerStart?'pause':'play')}${p.timerStart?'Pausar':'Crochetar agora'}</button>
  <div class="rc"><button data-act="${gp?'gCarrP':'carr'}" data-d="-1" data-id="${esc(p.id)}" aria-label="Carreira anterior">−</button><span>${gp?`Carreira ${Math.min(feitasPdf(p,gp)+1,gp.guia.total)} de ${esc(gp.guia.total)}`:(()=>{const L=passos(p.receita).length;return L?`Passo ${Math.min(num(p.carreira)+1,L)} de ${L}`:`Carreira ${num(p.carreira)}`})()}</span><button data-act="${gp?'gCarrP':'carr'}" data-d="1" data-id="${esc(p.id)}" aria-label="Próxima carreira">+</button></div>
  ${full?'':`<button class="btn ghost" data-act="abrir" data-id="${esc(p.id)}">Abrir ficha</button>`}</div></div>`;
}
function tick(p){if(p&&p.timerStart)ticker=setInterval(()=>{checaPausa(p);const c=$('#clock');if(c)c.textContent=hm(horasFeitas(p));const b=$('#barfill'),e=num(p.horasEst);if(b&&e)b.style.width=Math.min(100,horasFeitas(p)/e*100)+'%'},1000)}

function vPainel(){
  const ativos=S.pedidos.filter(p=>ATIVOS.includes(p.status)),abertos=S.pedidos.filter(p=>[...ATIVOS,'pronta'].includes(p.status));
  const receber=abertos.reduce((s,p)=>{const pr=preco(p);return s+(p.pago?0:pr.final-(p.sinalPago?pr.sinal:0))},0);
  const mes=iso(today()).slice(0,7),E=entradas(),rec=E.filter(e=>e.d.startsWith(mes)).reduce((s,e)=>s+e.v,0),desp=S.despesas.filter(d=>(d.data||'').startsWith(mes)).reduce((s,d)=>s+num(d.valor),0);
  const prox=abertos.map(p=>({p,d:entregaDe(p)})).filter(x=>x.d).sort((a,b)=>a.d.localeCompare(b.d));
  const pend=[];
  for(const p of S.pedidos.filter(x=>[...ATIVOS,'orcamento','pronta'].includes(x.status))){const n=esc(p.cliente||p.peca||'pedido');
    if(!num(p.horasEst)&&p.status!=='pronta')pend.push([p.id,`Estimar as horas da encomenda de ${n}`]);
    if(ATIVOS.includes(p.status)&&!p.sinalPago)pend.push([p.id,`Confirmar o sinal de ${n}`]);
    if(p.status==='orcamento'&&p.perguntas)pend.push([p.id,`Responder as perguntas em aberto com ${n}`]);
    if(orcParado(p))pend.push([p.id,`Retomar o orçamento de ${n}: parado há mais de 3 dias`]);
    if(p.status==='pronta'&&!p.pago)pend.push([p.id,`Receber o restante de ${n} na entrega`]);}
  if(ativos.length>1)pend.unshift([null,`${ativos.length} encomendas ativas; a meta é uma por vez`]);
  for(const m of baixos().slice(0,3))pend.push(['#materiais',`Repor ${esc(m.nome)} (${esc(m.qtd)} ${esc(m.unidade||'')})`]);
  if(!num(cfg.taxaCartao))pend.push(['#ajustes','Preencher a taxa do cartão em Ajustes']);
  const h=new Date().getHours(),sau=h<12?'Bom dia':h<18?'Boa tarde':'Boa noite',a=atual();
  const lead=a?`Na bancada: <b>${esc(a.peca||'peça sem nome')}</b>${a.cliente?' para '+esc(a.cliente):''}${entregaDe(a)?', entrega em '+esc(dshort(entregaDe(a))):''}.`:'Nenhuma peça na bancada agora. Que tal abrir a próxima encomenda?';
  $('#app').innerHTML=`<section class="capa"><div class="tx"><p class="date">${esc(new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'}))}</p><h1>${sau}, Paula</h1><p class="lead">${lead}</p><div class="row"><button class="btn gold" data-act="novo">${ic('plus')}Novo pedido</button><a class="btn ghost" href="#pecas">Ver portfólio</a></div>
  <div class="strip"><div><small>Encomendas ativas</small><b>${ativos.length}</b><em>meta: uma por vez</em></div><div><small>A receber</small><b>${brl(receber)}</b><em>encomendas em aberto</em></div><div><small>Recebido no mês</small><b>${brl(rec)}</b><em>${desp?'despesas '+brl(desp):'sem despesas lançadas'}</em></div><div><small>Próxima entrega</small><b>${prox[0]?esc(dmini(prox[0].d)):'—'}</b><em>${prox[0]?esc(prox[0].p.cliente||''):'nada marcado'}</em></div></div></div>
  <figure class="ph1"><img src="${FOTO.bolsaDet}" alt="Bolsa Camille em azul-noite com fecho dourado, usada no ombro" data-act="zoom" data-cap="Bolsa Camille"><figcaption>Bolsa Camille, fio de malha azul-noite. Feita por você.</figcaption></figure></section>
  <div class="grid2"><div class="col">${bench(a)}</div>
   <div class="col"><div class="panel"><div class="ph"><h2>Próximas entregas</h2><a href="#agenda" class="note">Agenda</a></div><div class="lst">${prox.length?prox.slice(0,5).map(({p,d})=>{const x=new Date(d+'T12:00');return `<div class="r click" data-act="abrir" data-id="${esc(p.id)}"><div class="row" style="gap:12px;flex-wrap:nowrap"><div class="dt"><b>${x.getDate()}</b><small>${esc(x.toLocaleDateString('pt-BR',{month:'short'}).replace('.',''))}</small></div><div><b style="font-weight:600">${esc(p.cliente||'—')}</b><small>${esc(p.peca||'')}</small></div></div><div style="text-align:right">${badge(p.status)}<small>${brl(preco(p).final)}</small></div></div>`}).join(''):'<div class="note">Nenhuma entrega marcada.</div>'}</div></div>
   <div class="panel"><h2>O que fazer agora</h2>${pend.length?pend.slice(0,7).map(([id,t])=>`<div class="todo" ${id&&id[0]==='#'?`data-go="${id}"`:id?`data-act="abrir" data-id="${esc(id)}"`:''}>${ic('alert')}<span>${t}</span></div>`).join(''):'<div class="note">Tudo em dia.</div>'}</div></div></div>`;
  tick(a);
}
function chart(n){
  const E=entradas(),ms=[];for(let i=n-1;i>=0;i--){const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-i);ms.push(iso(d).slice(0,7))}
  const v=ms.map(m=>({m,r:E.filter(e=>e.d.startsWith(m)).reduce((s,e)=>s+e.v,0),d:S.despesas.filter(x=>(x.data||'').startsWith(m)).reduce((s,x)=>s+num(x.valor),0)}));
  const mx=Math.max(1,...v.map(x=>Math.max(x.r,x.d)));
  return `<div class="chart">${v.map(x=>`<div class="c" title="${esc(x.m)}: recebido ${brl(x.r)}, despesas ${brl(x.d)}"><div class="bb"><i style="height:${x.r/mx*100}%"></i><i class="d" style="height:${x.d/mx*100}%"></i></div><small>${esc(new Date(x.m+'-15').toLocaleDateString('pt-BR',{month:'short'}).replace('.',''))}</small></div>`).join('')}</div>`;
}


// ===== 04-pedidos.js
function vPedidos(){
  const F={todos:()=>true,andamento:p=>ATIVOS.includes(p.status),orcamento:p=>p.status==='orcamento',pronta:p=>p.status==='pronta',entregue:p=>p.status==='entregue'};
  const q=busca.toLowerCase(),match=p=>!q||`${p.cliente} ${p.peca} ${p.cores}`.toLowerCase().includes(q);
  const tools=`<div class="tools"><div class="seg"><button data-modo="quadro" class="${modo==='quadro'?'on':''}">Quadro</button><button data-modo="lista" class="${modo==='lista'?'on':''}">Lista</button></div><div class="search">${ic('search')}<input id="busca" type="search" placeholder="Buscar cliente ou peça" value="${esc(busca)}"></div>${modo==='lista'?`<div class="seg">${[['todos','Todos'],['andamento','Em andamento'],['orcamento','Orçamentos'],['pronta','Prontas'],['entregue','Entregues']].map(([k,t])=>`<button data-filtro="${k}" class="${filtro===k?'on':''}">${t}</button>`).join('')}</div>`:''}</div>`;
  let body;
  if(modo==='quadro'){
    body=`<div class="board">${STATUS.filter(s=>s[0]!=='cancelado').map(([k,l])=>{const it=S.pedidos.filter(p=>p.status===k&&match(p)).sort((a,b)=>(entregaDe(a)||'9').localeCompare(entregaDe(b)||'9'));
      return `<div class="colk s-${k}" data-col="${k}"><h3><b>${l}</b><span>${it.length}</span></h3>${it.map(p=>`<div class="kc" draggable="true" data-act="abrir" data-id="${esc(p.id)}" tabindex="0"><b>${esc(p.cliente||'Sem nome')}</b><small>${esc(p.peca||'—')}</small><div class="f"><span class="note">${esc(dshort(entregaDe(p)))}</span><b>${brl(preco(p).final)}</b></div></div>`).join('')}</div>`}).join('')}</div><p class="note">No computador, arraste os cartões entre as colunas para mudar a etapa. No celular, mude a etapa dentro do pedido.</p>`;
  }else{
    const l=S.pedidos.filter(F[filtro]).filter(match).sort((a,b)=>(b.criado||0)-(a.criado||0));
    const g='grid-template-columns:1.2fr 1.5fr 1fr 1fr .9fr .8fr';
    body=`<div class="tbl"><div class="tr h" style="${g}"><div>Cliente</div><div>Peça</div><div>Etapa</div><div>Entrega</div><div class="n">Valor</div><div>Pagamento</div></div>${l.length?l.map(p=>`<div class="tr l" style="${g}" data-act="abrir" data-id="${esc(p.id)}" tabindex="0"><div><b style="font-weight:600">${esc(p.cliente||'Sem nome')}</b><div class="note">${esc(p.peca||'')}</div></div><div class="mob-hide">${esc(p.peca||'—')}</div><div>${badge(p.status)}</div><div class="mob-hide">${esc(dshort(entregaDe(p)))}</div><div class="n mob-hide"><b>${brl(preco(p).final)}</b></div><div class="note mob-hide">${p.pago?'Pago':p.sinalPago?'Sinal pago':'Pendente'}</div></div>`).join(''):'<div class="empty">Nenhuma encomenda aqui.</div>'}</div>`;
  }
  $('#app').innerHTML=top('Pedidos','Do orçamento à entrega')+tools+body;
}

function vPedido(){
  const p=S.pedidos.find(x=>x.id===sel),pr=preco(p),pz=prazo(p);
  const inp=(k,l,t='text',x='',c='')=>`<label class="${c}">${l}<input data-f="${k}" type="${t}" ${x} value="${esc(p[k])}"></label>`;
  if(tab==='resumo')tab='mensagens';if(tab==='historico')tab='ficha';
  const T=[['ficha','Ficha'],['preco','Preço e prazo'],['receita','Receita'],['mensagens','Mensagens'],['mudanca','Mudanças']];
  let b='';
  if(tab==='ficha')b=`<div class="form">${FIELDS.map(([k,l,c])=>inp(k,l,'text','',c||'')).join('')}
   <label>Nível da receita<select data-f="nivel">${['','Básico','Fácil','Intermediário','Experiente'].map(n=>`<option ${p.nivel===n?'selected':''}>${n}</option>`).join('')}</select></label>
   ${p.perguntas?`<div class="full panel" style="background:var(--cream);border:0;padding:14px"><b style="font-weight:600">Ainda falta combinar com a cliente</b><div style="white-space:pre-wrap;margin-top:4px">${esc(p.perguntas)}</div></div>`:''}
   <label class="full">Anotações<textarea data-f="notas">${esc(p.notas)}</textarea></label></div>`;
  if(tab==='preco')b=`<div class="form">${inp('horasEst','Horas estimadas','number','inputmode="decimal" step="0.5"')}${inp('material','Material (R$)','number','inputmode="decimal"')}${inp('entrega','Taxa de entrega (R$)','number','inputmode="decimal" placeholder="'+esc(cfg.entrega)+'"')}
   <label>Pagamento<select data-f="pagamento"><option value="pix" ${p.pagamento!=='cartao'?'selected':''}>Pix</option><option value="cartao" ${p.pagamento==='cartao'?'selected':''}>Cartão (aproximação ou link)</option></select></label>
   <label class="chk full"><input type="checkbox" data-f="urgente" ${p.urgente?'checked':''}> Urgente (+${esc(cfg.urgencia)}%)</label></div>
   <h3 style="margin:22px 0 4px">Composição do preço</h3><div class="rows"><div><span>Material</span><b>${brl(pr.mat)}</b></div><div><span>Trabalho (${pr.horas} h × ${brl(cfg.hora)})</span><b>${brl(pr.mao)}</b></div><div><span>Custos fixos${pr.fixH||pr.emb?`<small class="note" style="display:block">por peça ${brl(cfg.fixos)}${pr.fixH?` + contas do mês ${brl(pr.fixH)}`:''}${pr.emb?` + embalagem ${brl(pr.emb)}`:''}</small>`:''}</span><b>${brl(pr.fix)}</b></div><div><span>Lucro (${esc(cfg.lucro)}%)</span><b>${brl(pr.lucro)}</b></div>${pr.urg?`<div><span>Urgência</span><b>${brl(pr.urg)}</b></div>`:''}${pr.taxa?`<div><span>Taxa do cartão</span><b>${brl(pr.taxa)}</b></div>`:''}<div><span>Entrega</span><b>${brl(pr.ent)}</b></div><div class="tot"><span>Preço sugerido</span><b>${brl(pr.total)}</b></div></div>
   ${p.pagamento==='cartao'&&!num(cfg.taxaCartao)?'<p class="warn">Preencha a taxa do cartão em Ajustes.</p>':''}
   <div class="form" style="margin-top:14px">${inp('valorCombinado','Valor combinado (R$)','number','inputmode="decimal" placeholder="usar o sugerido"')}<div></div></div>
   ${num(p.valorCombinado)&&num(p.valorCombinado)<pr.minimo?`<p class="warn">Abaixo do mínimo de ${brl(pr.minimo)}, que só cobre material, horas, custos e entrega.</p>`:''}
   <h3 style="margin:24px 0 6px">Prazo</h3><p style="margin:0 0 8px">Faltam <b>${hm(pz.horas)}</b> de crochê${pz.antes?`, contando ${pz.antes} encomenda(s) antes`:''}. Com ${esc(cfg.horasSemana)} h por semana, fica pronta por volta de <b>${br(iso(pz.fim))}</b>. Entrega sugerida: <b>sábado, ${br(iso(pz.sab))}</b>.</p>
   ${num(p.horasEst)?'':'<p class="warn">Preencha as horas estimadas para o prazo ficar certo.</p>'}
   <div class="form">${inp('entregaData','Entrega combinada','date')}<div style="align-self:end"><button class="btn ghost" data-act="usarSab">Usar o sábado sugerido</button></div></div>
   <div class="row" style="margin-top:12px"><button class="btn ghost" data-act="agenda" ${mcp?'':'disabled'}>${ic('cal')}Pôr no Google Agenda</button><span class="note" id="ag-msg">${p.eventoCriado?'Evento já criado na agenda.':''}</span></div>`;
  if(tab==='mensagens')b=`<div class="panel" style="margin-bottom:16px"><h2>Resumo para a cliente aprovar</h2><p class="note" style="margin-top:0">Mande para a cliente aprovar. O sinal só é cobrado depois do “ok”.</p><div class="out">${esc(resumo(p,pr))}</div>
   <div class="row" style="margin-top:12px"><button class="btn" data-act="copiar">${ic('copy')}Copiar resumo</button>${wa(p.contato)?`<a class="btn ghost" href="${esc(wa(p.contato))}" target="_blank" rel="noopener">${ic('chat')}Abrir WhatsApp</a>`:''}<label class="chk"><input type="checkbox" data-f="clienteAprovou" ${p.clienteAprovou?'checked':''}> A cliente aprovou</label></div></div>`;
  if(tab==='mensagens')b+=tabMensagens(p);
  if(tab==='receita')b=anexosHtml('pedidos',p)+passosLista(p)+`<div class="row" style="justify-content:space-between;margin-bottom:12px"><p class="note" style="margin:0;max-width:420px">Montada pelo assistente a partir da ficha${cfg.amostraPontos?' e da sua amostra':''}, com metragem e contagem por carreira.</p><div class="row"><button class="btn gold" data-act="receita" ${sample?'':'disabled'}>${ic('spark')}${p.receita?'Refazer':'Montar receita'}</button>${p.receita?`<button class="btn ghost" data-act="copiarRec">${ic('copy')}Copiar</button><button class="btn ghost" data-act="salvarModelo">Salvar como modelo</button>`:''}</div></div>
   <div class="out ${p.receita?'':'hide'}" id="rec">${esc(p.receita)}</div>${p.receita||pdfsDe(p).length||linksDe(p).length?'':'<div class="empty" id="rec-empty"><b>Nenhuma receita ainda</b>Adicione um PDF ou um link, use uma receita guardada ou peça ao assistente.</div>'}`;
  if(tab==='mudanca')b=`<p class="note" style="margin-top:0">Cole o pedido da cliente ou anexe o print. O assistente mostra o que muda na ficha, na receita, no preço e no prazo.</p><textarea id="m-txt" placeholder="Ex.: ela quer trocar o zíper por ímã e deixar a alça mais comprida"></textarea>
   <div class="row" style="margin-top:10px"><label class="btn ghost">${ic('img')}Anexar print<input id="m-img" type="file" accept="image/*" multiple ${imgOk?'':'disabled'} hidden></label><span class="note" id="m-n"></span><button class="btn gold" data-act="mudanca" ${sample?'':'disabled'}>${ic('spark')}Analisar mudança</button></div>
   <div class="out ${p.ultimaMudanca?'':'hide'}" id="mud" style="margin-top:14px">${esc(p.ultimaMudanca)}</div>`;
  if(tab==='ficha'){const hs=[...(p.historico||[])].reverse().slice(0,10);b+=`<h3 style="margin:28px 0 8px">Histórico</h3>`+(hs.length?`<div class="tl">${hs.map(h=>`<div><b style="font-weight:600">${esc(h.t)}</b><div class="note">${esc(new Date(h.em).toLocaleString('pt-BR',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}))}</div></div>`).join('')}</div>`:'<div class="empty"><b>Sem histórico ainda</b>Mudanças de etapa e pagamentos aparecem aqui.</div>')}
  $('#app').innerHTML=`<div class="top"><div><a href="#pedidos" class="note" style="display:inline-flex;align-items:center;gap:2px;text-decoration:none;margin-bottom:8px">${ic('back')}Pedidos</a><h1>${esc(p.peca||'Peça sem nome')}</h1><p>${esc(p.cliente||'Cliente')}${p.contato?' · '+esc(p.contato):''}</p></div>
   <div class="row"><select id="st" style="width:auto;margin:0">${STATUS.map(([k,l])=>`<option value="${k}" ${p.status===k?'selected':''}>${l}</option>`).join('')}</select><button class="btn danger sm" data-act="apagar">Apagar</button></div></div>
  <div class="det"><div class="panel"><div class="tabs">${T.map(([k,l])=>`<button data-tab="${k}" class="${tab===k?'on':''}">${l}</button>`).join('')}</div>${b}</div>
  <div class="aside2">${bench(p,true)}<div class="panel"><small class="note">Valor da encomenda</small><div class="big">${brl(pr.final)}</div>
   <div class="rows" style="margin-top:8px"><div><span>Sinal (50%)</span><b>${brl(pr.sinal)}</b></div><div><span>Restante</span><b>${brl(pr.final-pr.sinal)}</b></div><div style="border:0"><span>Entrega</span><b>${esc(dshort(entregaDe(p)))}</b></div></div>
   <div style="display:grid;gap:8px;margin-top:10px"><label class="chk"><input type="checkbox" data-pay="sinalPago" ${p.sinalPago?'checked':''}> Sinal recebido${p.sinalPagoEm?` <span class="note">(${br(p.sinalPagoEm)})</span>`:''}</label><label class="chk"><input type="checkbox" data-pay="pago" ${p.pago?'checked':''}> Pagamento completo${p.pagoEm?` <span class="note">(${br(p.pagoEm)})</span>`:''}</label></div></div></div></div>`;
  tick(p);
}
function resumo(p,pr){
  const L=(l,v)=>v?`• ${l}: ${v}\n`:'',ent=entregaDe(p)||iso(prazo(p).sab);
  return `Oi${p.cliente?', '+p.cliente:''}! Segue o resumo da sua encomenda na Nó e Artes 🧶\n\n`+L('Peça',p.peca)+L('Formato e medidas',p.formato)+L('Cores',p.cores)+L('Ponto',p.ponto)+L('Ferragens',p.ferragens)+L('Fecho',p.fecho)+L('Forro',p.forro)+L('Alça',p.alca)+L('Detalhes',p.detalhes)+
   `\n💰 Valor total: ${brl(pr.final)}${p.pagamento==='cartao'?' (no cartão)':' (no Pix)'}\n💳 Sinal de 50% para começar: ${brl(pr.sinal)}\n📅 Entrega: sábado, ${br(ent)}, em Governador Valadares\n\n${cfg.regras}\n\nEstá tudo certinho? Se estiver, me confirma que eu te mando a chave do Pix para o sinal 💛`;
}


// ===== 05-clientes-e-agenda.js
function vClientes(){
  const L=clientesAll(),q=busca.toLowerCase(),l=L.filter(c=>!q||`${c.nome} ${c.contato}`.toLowerCase().includes(q));
  const g='grid-template-columns:1.4fr 1.2fr .7fr .9fr .9fr';
  $('#app').innerHTML=top('Clientes',`${L.length} cliente(s) · quem compra, quanto e quando`,`<button class="btn gold" data-act="novoCliente">${ic('plus')}Nova cliente</button>`)+
  `<div class="tools"><div class="search">${ic('search')}<input id="busca" type="search" placeholder="Buscar por nome ou contato" value="${esc(busca)}"></div></div>
  <div class="tbl"><div class="tr h" style="${g}"><div>Cliente</div><div>Contato</div><div class="n">Pedidos</div><div class="n">Total</div><div>Último pedido</div></div>
  ${l.length?l.map(c=>`<div class="tr l" style="${g}" data-act="cliente" data-id="${esc(c.id)}" tabindex="0"><div><b style="font-weight:600">${esc(c.nome)}</b>${c.aniversario?`<div class="note">Aniversário ${esc(br(c.aniversario).slice(0,5))}</div>`:''}</div><div class="mob-hide">${esc(c.contato||'—')}</div><div class="n">${c.pedidos.length}</div><div class="n mob-hide"><b>${brl(c.total)}</b></div><div class="note mob-hide">${c.ult?esc(new Date(c.ult).toLocaleDateString('pt-BR')):'—'}</div></div>`).join(''):'<div class="empty"><b>Nenhuma cliente ainda</b>As clientes dos pedidos aparecem aqui sozinhas.</div>'}</div>`;
}
function mCliente(id){
  const c=clientesAll().find(x=>x.id===id)||{id:'',nome:'',contato:'',pedidos:[]};
  modal(`<div class="ph"><h2>${c.nome?esc(c.nome):'Nova cliente'}</h2><button class="btn ghost icon" data-act="fechar" aria-label="Fechar">${ic('x')}</button></div>
  <div class="form"><label>Nome<input id="c-nome" value="${esc(c.nome)}"></label><label>Contato<input id="c-contato" value="${esc(c.contato)}" placeholder="(33) 9…  ou @instagram"></label><label>Aniversário<input id="c-niver" type="date" value="${esc(c.aniversario)}"></label><label>Bairro ou cidade<input id="c-cid" value="${esc(c.cidade)}"></label><label class="full">Observações<textarea id="c-obs" placeholder="Gostos, cores preferidas, medidas">${esc(c.obs)}</textarea></label></div>
  <div class="row" style="margin-top:14px;justify-content:space-between"><div class="row">${wa(c.contato)?`<a class="btn ghost" href="${esc(wa(c.contato))}" target="_blank" rel="noopener">${ic('chat')}WhatsApp</a>`:''}</div><button class="btn" data-act="salvarCliente" data-id="${esc(c.id)}">Salvar cliente</button></div>
  ${c.pedidos.length?`<h3 style="margin:20px 0 6px">Encomendas</h3><div class="lst">${c.pedidos.sort((a,b)=>(b.criado||0)-(a.criado||0)).map(p=>`<div class="r click" data-act="abrir" data-id="${esc(p.id)}"><div><b style="font-weight:500">${esc(p.peca||'—')}</b><small>${esc(dshort(entregaDe(p)))}</small></div><div style="text-align:right">${badge(p.status)}<small>${brl(preco(p).final)}</small></div></div>`).join('')}</div>`:''}`);
}

function vAgenda(){
  const b=calM||new Date(today().getFullYear(),today().getMonth(),1),y=b.getFullYear(),m=b.getMonth();
  const first=new Date(y,m,1),start=new Date(first);start.setDate(1-first.getDay());
  const ev={},add=(d,h)=>{(ev[d]=ev[d]||[]).push(h)};
  for(const p of S.pedidos){const d=entregaDe(p);if(d&&p.status!=='cancelado')add(d,`<span class="ev s-${esc(p.status)}" data-act="abrir" data-id="${esc(p.id)}" title="${esc(p.cliente)}: ${esc(p.peca)}">${esc(p.cliente||p.peca||'Entrega')}</span>`)}
  for(const c of clientesAll())if(c.aniversario){const md=c.aniversario.slice(5);add(`${y}-${md}`,`<span class="ev niver" data-act="cliente" data-id="${esc(c.id)}">🎂 ${esc(c.nome)}</span>`)}
  let cells='';const t=iso(today());
  for(let i=0;i<42;i++){const d=new Date(start);d.setDate(start.getDate()+i);const k=iso(d);cells+=`<div class="d ${d.getMonth()!==m?'o':''} ${k===t?'t':''}"><span class="dn">${d.getDate()}</span>${(ev[k]||[]).join('')}</div>`}
  const mesL=first.toLocaleDateString('pt-BR',{month:'long'}).replace(/^./,c=>c.toUpperCase())+' '+y;
  const lista=Object.keys(ev).filter(k=>k.startsWith(`${y}-${String(m+1).padStart(2,'0')}`)).sort();
  $('#app').innerHTML=top('Calendário','Entregas, prazos e aniversários de clientes',`<div class="row"><button class="btn ghost icon" data-act="mes" data-d="-1" aria-label="Mês anterior">${ic('back')}</button><b style="font:600 18px var(--serif);min-width:150px;text-align:center;">${esc(mesL)}</b><button class="btn ghost icon" data-act="mes" data-d="1" aria-label="Próximo mês">${ic('next')}</button></div>`)+
  `<div class="cal">${['dom','seg','ter','qua','qui','sex','sáb'].map(d=>`<div class="wd">${d}</div>`).join('')}${cells}</div>
  <div class="panel" style="margin-top:18px"><h2>Neste mês</h2><div class="lst">${lista.length?lista.map(k=>`<div class="r"><div class="row" style="gap:12px;flex-wrap:nowrap"><div class="dt"><b>${+k.slice(8)}</b><small>${esc(new Date(k+'T12:00').toLocaleDateString('pt-BR',{weekday:'short'}).replace('.',''))}</small></div><div class="row" style="gap:6px">${ev[k].join('')}</div></div></div>`).join(''):'<div class="note">Nada marcado neste mês.</div>'}</div></div>`;
}


// ===== 06-materiais-e-caixa.js
function vMateriais(){
  const g='grid-template-columns:1.6fr .9fr 1.1fr .9fr .6fr';
  const ord=[...S.materiais].sort((a,b)=>(num(a.qtd)<=num(a.minimo)?0:1)-(num(b.qtd)<=num(b.minimo)?0:1)||String(a.nome).localeCompare(b.nome));
  const val=S.materiais.reduce((s,m)=>s+num(m.qtd)*num(m.custo),0),bx=baixos();
  $('#app').innerHTML=top('Materiais',`Fios, ferragens e aviamentos · ${brl(val)} em estoque`,`<button class="btn gold" data-act="novoMaterial">${ic('plus')}Novo material</button>`)+
  (bx.length?`<div class="panel" style="background:var(--cream);border:0;margin-bottom:16px"><div class="ph"><h2>Lista de compras</h2><button class="btn ghost sm" data-act="copiarCompras">${ic('copy')}Copiar lista</button></div><div>${bx.map(m=>`${esc(m.nome)}${m.cor?' · '+esc(m.cor):''} — tem ${esc(m.qtd)} ${esc(m.unidade||'')}, mínimo ${esc(m.minimo)}`).join('<br>')}</div></div>`:'')+
  `<div class="tbl"><div class="tr h" style="${g}"><div>Material</div><div>Tipo</div><div>Quantidade</div><div class="n">Custo</div><div></div></div>
  ${ord.length?ord.map(m=>`<div class="tr" style="${g}"><div class="click" data-act="editMaterial" data-id="${esc(m.id)}"><b style="font-weight:600">${esc(m.nome)}</b><div class="note">${esc([m.cor,m.loja].filter(Boolean).join(' · '))}</div>${num(m.qtd)<=num(m.minimo)?'<div class="low">Abaixo do mínimo</div>':''}</div><div class="mob-hide">${esc(m.tipo||'—')}</div><div><div class="qty"><button data-act="qtd" data-d="-1" data-id="${esc(m.id)}" aria-label="Diminuir">−</button><span>${esc(m.qtd)} ${esc(m.unidade||'')}</span><button data-act="qtd" data-d="1" data-id="${esc(m.id)}" aria-label="Aumentar">+</button></div></div><div class="n mob-hide">${brl(m.custo)}/${esc(m.unidade||'un')}</div><div class="n mob-hide"><button class="btn ghost sm" data-act="editMaterial" data-id="${esc(m.id)}">Editar</button></div></div>`).join(''):'<div class="empty"><b>Nenhum material cadastrado</b>Cadastre seus fios e ferragens para saber quando repor.</div>'}</div>`;
}
function mMaterial(id){
  const m=S.materiais.find(x=>x.id===id)||{};
  modal(`<div class="ph"><h2>${m.id?'Editar material':'Novo material'}</h2><button class="btn ghost icon" data-act="fechar" aria-label="Fechar">${ic('x')}</button></div>
  <div class="form"><label class="full">Nome<input id="mt-nome" value="${esc(m.nome)}" placeholder="Fio náutico 3 mm"></label><label>Tipo<select id="mt-tipo">${TIPOS.map(t=>`<option ${m.tipo===t?'selected':''}>${t}</option>`).join('')}</select></label><label>Cor<input id="mt-cor" value="${esc(m.cor)}"></label>
  <label>Quantidade<input id="mt-qtd" type="number" inputmode="decimal" value="${esc(m.qtd??'')}"></label><label>Unidade<input id="mt-un" value="${esc(m.unidade||'rolo')}" placeholder="rolo, g, m, un"></label><label>Mínimo para avisar<input id="mt-min" type="number" inputmode="decimal" value="${esc(m.minimo??1)}"></label><label>Custo por unidade (R$)<input id="mt-custo" type="number" inputmode="decimal" value="${esc(m.custo??'')}"></label><label class="full">Loja<input id="mt-loja" value="${esc(m.loja)}"></label></div>
  <div class="row" style="margin-top:16px;justify-content:space-between">${m.id?`<button class="btn danger" data-act="delMaterial" data-id="${esc(m.id)}">Excluir</button>`:'<span></span>'}<button class="btn" data-act="salvarMaterial" data-id="${esc(m.id||'')}">Salvar material</button></div>`);
}

function vFinanceiro(){
  const mes=iso(today()).slice(0,7),E=entradas();
  const rec=E.filter(e=>e.d.startsWith(mes)).reduce((s,e)=>s+e.v,0),desp=S.despesas.filter(d=>(d.data||'').startsWith(mes)).reduce((s,d)=>s+num(d.valor),0);
  const receber=S.pedidos.filter(p=>[...ATIVOS,'pronta'].includes(p.status)).reduce((s,p)=>{const pr=preco(p);return s+(p.pago?0:pr.final-(p.sinalPago?pr.sinal:0))},0);
  const mov=[...E.map(e=>({d:e.d,t:`${e.v===preco(e.p).sinal&&e.p.sinalPagoEm===e.d?'Sinal':'Pagamento'} · ${e.p.cliente||e.p.peca||''}`,v:e.v,in:true,id:e.p.id})),...S.despesas.map(d=>({d:d.data,t:`${d.desc||d.categoria} · ${d.categoria||''}`,v:num(d.valor),in:false,did:d.id}))].filter(x=>x.d).sort((a,b)=>b.d.localeCompare(a.d)).slice(0,30);
  const g='grid-template-columns:.8fr 2fr 1fr';
  $('#app').innerHTML=top('Financeiro','Entradas dos pedidos e despesas do ateliê',`<button class="btn gold" data-act="novaDespesa">${ic('plus')}Lançar despesa</button>`)+
  `<div class="strip"><div><small>Recebido no mês</small><b>${brl(rec)}</b><em>sinais e pagamentos</em></div><div><small>Despesas no mês</small><b>${brl(desp)}</b><em>${S.despesas.filter(d=>(d.data||'').startsWith(mes)).length} lançamento(s)</em></div><div><small>Sobrou no mês</small><b style="color:${rec-desp<0?'var(--red)':'inherit'}">${brl(rec-desp)}</b><em>recebido menos despesas</em></div><div><small>A receber</small><b>${brl(receber)}</b><em>encomendas em aberto</em></div></div>
  <div class="panel" style="margin-bottom:18px"><div class="ph"><h2>Últimos 6 meses</h2><div class="legend"><span><i></i>Recebido</span><span><i class="d"></i>Despesas</span></div></div>${chart(6)}</div>
  <h2 style="margin-bottom:12px">Movimentações</h2><div class="tbl"><div class="tr h" style="${g}"><div>Data</div><div>Descrição</div><div class="n">Valor</div></div>
  ${mov.length?mov.map(x=>`<div class="tr l" style="${g}" ${x.id?`data-act="abrir" data-id="${esc(x.id)}"`:`data-act="editDespesa" data-id="${esc(x.did)}"`}><div class="note">${esc(br(x.d).slice(0,5))}</div><div>${esc(x.t)}</div><div class="n" style="color:${x.in?'var(--green)':'var(--red)'};font-weight:500">${x.in?'+':'−'} ${brl(x.v)}</div></div>`).join(''):'<div class="empty"><b>Nenhuma movimentação</b>Marque sinais e pagamentos nos pedidos e lance suas despesas.</div>'}</div>`;
}
function mDespesa(id){
  const d=S.despesas.find(x=>x.id===id)||{data:iso(today())};
  modal(`<div class="ph"><h2>${d.id?'Editar despesa':'Lançar despesa'}</h2><button class="btn ghost icon" data-act="fechar" aria-label="Fechar">${ic('x')}</button></div>
  <div class="form"><label class="full">Descrição<input id="d-desc" value="${esc(d.desc)}" placeholder="2 rolos de fio náutico"></label><label>Valor (R$)<input id="d-val" type="number" inputmode="decimal" value="${esc(d.valor??'')}"></label><label>Data<input id="d-data" type="date" value="${esc(d.data)}"></label><label class="full">Categoria<select id="d-cat">${CATS.map(c=>`<option ${d.categoria===c?'selected':''}>${c}</option>`).join('')}</select></label></div>
  <div class="row" style="margin-top:16px;justify-content:space-between">${d.id?`<button class="btn danger" data-act="delDespesa" data-id="${esc(d.id)}">Excluir</button>`:'<span></span>'}<button class="btn" data-act="salvarDespesa" data-id="${esc(d.id||'')}">Salvar despesa</button></div>`);
}


// ===== 07-modelos.js
function vModelos(){
  $('#app').innerHTML=top('Modelos','Suas peças base, com horas, material e receita prontos para reaproveitar',`<button class="btn gold" data-act="novoModelo">${ic('plus')}Novo modelo</button>`)+
  (S.modelos.length?`<div class="cards">${S.modelos.map(m=>{const pr=preco({horasEst:m.horas,material:m.material});return `<div class="mc"><h3>${esc(m.nome)}</h3><div class="note">${esc(m.descricao||'')}</div><div class="note">${num(m.horas)?esc(m.horas)+' h':'horas a definir'} · material ${brl(m.material)}${m.nivel?' · '+esc(m.nivel):''}</div><div class="p">${brl(pr.total)}<span class="note" style="font:400 12px var(--sans)"> sugerido</span></div><div class="row"><button class="btn sm" data-act="pedidoModelo" data-id="${esc(m.id)}">Criar pedido</button><button class="btn ghost sm" data-act="editModelo" data-id="${esc(m.id)}">Editar</button></div></div>`}).join('')}</div>`:'<div class="panel empty"><b>Nenhum modelo ainda</b>Salve uma receita como modelo, ou cadastre suas peças mais pedidas.</div>');
}
function mModelo(id,base){
  const m=S.modelos.find(x=>x.id===id)||base||{};
  modal(`<div class="ph"><h2>${m.id?'Editar modelo':'Novo modelo'}</h2><button class="btn ghost icon" data-act="fechar" aria-label="Fechar">${ic('x')}</button></div>
  <div class="form"><label class="full">Nome<input id="mo-nome" value="${esc(m.nome)}" placeholder="Bolsa Camille"></label><label class="full">Descrição<input id="mo-desc" value="${esc(m.descricao)}" placeholder="Fio náutico, forro de cetim, 24 × 14 cm"></label><label>Horas<input id="mo-h" type="number" inputmode="decimal" value="${esc(m.horas??'')}"></label><label>Material (R$)<input id="mo-mat" type="number" inputmode="decimal" value="${esc(m.material??'')}"></label><label>Nível<select id="mo-niv">${['','Básico','Fácil','Intermediário','Experiente'].map(n=>`<option ${m.nivel===n?'selected':''}>${n}</option>`).join('')}</select></label><label class="full">Receita<textarea id="mo-rec" style="min-height:160px">${esc(m.receita)}</textarea></label></div>
  <div class="row" style="margin-top:16px;justify-content:space-between">${m.id?`<button class="btn danger" data-act="delModelo" data-id="${esc(m.id)}">Excluir</button>`:'<span></span>'}<button class="btn" data-act="salvarModelo2" data-id="${esc(m.id||'')}">Salvar modelo</button></div>`);
}


// ===== 08-em-alta.js
const TCOL=['--rosa','--tang','--menta','--azul','--lilas','--sol'];
const tcol=(t,i)=>`var(${t.cor&&TCOL.includes(t.cor)?t.cor:TCOL[i%TCOL.length]})`;
const novas=()=>S.tendencias.filter(t=>!t.status||t.status==='nova').sort((a,b)=>(b.criado||0)-(a.criado||0));
function hotPanel(){const n=novas().slice(0,3);if(!n.length)return '';return `<div class="panel"><div class="ph"><h2>Em alta agora</h2><a href="#tendencias" class="note">Ver todas</a></div>${n.map((t,i)=>`<div class="hot" data-act="tend" data-id="${esc(t.id)}" style="--tcol:${tcol(t,i)}"><div class="dot">${ic('flame')}</div><div><b style="font-weight:600">${esc(t.titulo)}</b><small class="note" style="display:block">${esc(t.categoria||'')}${t.nivel?' · '+esc(t.nivel):''}</small></div></div>`).join('')}</div>`}
const TFOTO={'bolsa-no-japones':'/fotos/a46088ad10109e4a12a5fcf95a31d24b.jpg','bucket-hat':'/fotos/571d3b82657fd5393cdce7fa22857349.jpg','chaveiro-margarida':'/fotos/9f08e79446e9bd91b1ec5333174d9c2e.jpg','bandana-croche':'/fotos/8ed5069dd90c52c92e267e6e22a1aad9.jpg','porta-copos-granny':'/fotos/80fad43b60e08ef4024b11f8655bdee8.jpg','bolsa-porta-celular':'/fotos/3b94c4053d27bbb88cf0583954eb2037.jpg'};
const fotoT=t=>urlFoto(t&&t.foto)||TFOTO[t&&t.id];
function capaTend(t){const f=S.recfotos.find(d=>d.id==='t-'+t.id),id=f&&Array.isArray(f.ids)&&f.ids.find(i=>/^[\w-]+$/.test(i));
 if(id)return {src:fotoSrc(id),real:true};if(fotoT(t))return {src:fotoT(t),real:false};return null}
function vTendencias(){
  const F={nova:t=>!t.status||t.status==='nova',quero:t=>t.status==='quero',nao:t=>t.status==='nao'};
  const l=S.tendencias.filter(F[tfil]).sort((a,b)=>(b.criado||0)-(a.criado||0));
  const at=tInfo.atualizadoEm?new Date(tInfo.atualizadoEm).toLocaleDateString('pt-BR',{day:'2-digit',month:'long'}):'';
  $('#app').innerHTML=top('Em alta',`O que está em alta no crochê, com receita pronta${at?' · atualizado em '+esc(at):''} · nova busca toda segunda`,false)+
  pesquisaHtml()+`<div class="tools"><div class="seg">${[['nova','Novidades'],['quero','Quero fazer'],['nao','Descartadas']].map(([k,t])=>`<button data-tfil="${k}" class="${tfil===k?'on':''}">${t} <span style="opacity:.6">${S.tendencias.filter(F[k]).length}</span></button>`).join('')}</div></div>`+
  (l.length?`<div class="posts">${l.map((t,i)=>{const pr=preco({horasEst:t.horas,material:t.material}),c=capaTend(t);return `<article class="post" style="--tcol:${tcol(t,i)}">
   <header><span class="av"><svg><use href="#logo"/></svg></span><div><b>${esc(t.categoria||'Tendência')}</b><small>${t.nivel?esc(t.nivel)+' · ':''}${num(t.horas)?esc(t.horas)+' h':'em alta'}</small></div></header>
   <figure class="pimg">${c?`<img src="${c.src}" alt="${esc(t.titulo)}" data-act="zoom" data-cap="${esc(t.titulo)}${c.real?'':' · imagem ilustrativa'}" loading="lazy">${c.real?'':`<span class="ilus">${t.fotoTipo==='desenho'?'Desenho ilustrativo':'Imagem ilustrativa'}</span>`}`:`<div class="semfoto2">${thumb(biblioteca().find(x=>x.key==='t-'+t.id)||{key:'',fotos:[],cores:t.cores||[],titulo:t.titulo})}<span class="ilus">Desenho da receita</span></div>`}</figure>${c?'':`<div class="row" style="gap:6px;margin-top:8px">${fotosLinks(t.titulo)}</div>`}
   <div class="pacts">${t.status==='quero'?`<span class="badge s-pronta">Virou modelo</span>`:t.status==='nao'?`<button class="btn ghost sm" data-act="tstatus" data-s="nova" data-id="${esc(t.id)}">Trazer de volta</button>`:`<button class="btn gold sm" data-act="quero" data-id="${esc(t.id)}">Quero fazer</button><button class="btn ghost sm" data-act="tstatus" data-s="nao" data-id="${esc(t.id)}">Não quero</button>`}<button class="btn ghost sm" data-act="tend" data-id="${esc(t.id)}">Ver receita</button></div>
   <div class="ptx"><h3>${esc(t.titulo)}</h3><p>${esc(t.resumo)}</p>${(t.status||"nova")==="nova"&&t.criado?(()=>{const d=28-Math.floor((Date.now()-t.criado)/864e5);return `<p class="note sai">${d>1?`Sai sozinha em ${d} dias se você não marcar “Quero fazer”.`:"Sai na próxima limpeza, se você não marcar “Quero fazer”."}</p>`})():""}</div></article>`}).join('')}</div>`:
   `<div class="panel empty"><b>${tfil==='nova'?'Nenhuma novidade agora':tfil==='quero'?'Nada escolhido ainda':'Nada descartado'}</b>${tfil==='nova'?'Toda segunda chegam novas tendências com receita.':'As tendências que você marcar aparecem aqui.'}</div>`);
}
const VHOST={'youtube.com':'YouTube','m.youtube.com':'YouTube','youtu.be':'YouTube','tiktok.com':'TikTok','vm.tiktok.com':'TikTok','instagram.com':'Instagram'};
function vRede(u){try{const x=new URL(u);if(x.protocol!=='https:')return '';return VHOST[x.hostname.replace(/^www\./,'')]||''}catch(_){return ''}}
const vidsDe=t=>(Array.isArray(t&&t.videos)?t.videos:[]).filter(v=>v&&typeof v.url==='string'&&vRede(v.url)).slice(0,4);
const tagIG=t=>String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
function videosHtml(t,full){const l=vidsDe(t),q=`${t.titulo} crochê passo a passo`;
 return `<div class="vids"><p class="vh">${ic('play')}Vídeos de tutorial</p>${l.length?`<ul>${l.map(v=>`<li><a href="${esc(v.url)}" target="_blank" rel="noopener"><span class="rede r-${vRede(v.url).toLowerCase()}">${vRede(v.url)}</span><b>${esc(v.titulo||'Tutorial')}</b>${v.canal?`<small>${esc(v.canal)}${v.duracao?' · '+esc(v.duracao):''}</small>`:''}</a></li>`).join('')}</ul>`:`<p class="note" style="margin:0 0 6px">${full?'O agente ainda vai buscar vídeos para esta peça. Enquanto isso, procure direto:':'Ainda sem vídeos escolhidos. Procure direto:'}</p>`}
 <div class="row" style="gap:6px"><a class="btn ghost sm" href="https://www.youtube.com/results?search_query=${encodeURIComponent(q)}" target="_blank" rel="noopener">YouTube</a><a class="btn ghost sm" href="https://www.tiktok.com/search?q=${encodeURIComponent(t.titulo+' crochê tutorial')}" target="_blank" rel="noopener">TikTok</a><a class="btn ghost sm" href="https://www.instagram.com/explore/tags/${encodeURIComponent(tagIG(t.titulo)+'croche')}/" target="_blank" rel="noopener">Instagram</a></div></div>`}
function fontesDe(t){const l=(Array.isArray(t&&t.fontes)?t.fontes:[]).filter(f=>f&&typeof f.url==='string'&&/^https:\/\//.test(f.url));
 if(t&&typeof t.fonteUrl==='string'&&/^https:\/\//.test(t.fonteUrl)&&!l.some(f=>f.url===t.fonteUrl))l.unshift({nome:t.fonte||'',url:t.fonteUrl});return l.slice(0,5)}
const hostDe=u=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch(_){return ''}};
function fontesHtml(t,full){const l=fontesDe(t),ru=t&&typeof t.receitaUrl==='string'&&/^https:\/\//.test(t.receitaUrl)?t.receitaUrl:'',rf=full&&t&&typeof t.referencia==='string'?t.referencia:'';if(!l.length&&!ru&&!rf)return '';
 return `<div class="fontes">${rf?`<p class="vh">${ic('img')}Como é a peça de verdade</p><p class="refp">${esc(rf)}</p>`:''}${ru?`<a class="btn ghost sm ro" href="${esc(ru)}" target="_blank" rel="noopener">${ic('book')}Ver a receita original (${esc(hostDe(ru))})</a>`:''}${l.length?`<p class="vh">${ic('search')}De onde veio</p>`:''}<ul>${l.map(f=>`<li><a href="${esc(f.url)}" target="_blank" rel="noopener"><b>${esc(f.nome||hostDe(f.url))}</b><small>${esc(hostDe(f.url))}${f.data?' · '+esc(f.data):''}</small></a></li>`).join('')}</ul></div>`}
function pesquisaHtml(){const l=(Array.isArray(tInfo&&tInfo.fontes)?tInfo.fontes:[]).filter(f=>f&&typeof f.url==='string'&&/^https:\/\//.test(f.url)).slice(0,20),b=(Array.isArray(tInfo&&tInfo.buscas)?tInfo.buscas:[]).filter(x=>typeof x==='string').slice(0,12);
 return `<details class="pesq panel"><summary><span class="vh">${ic('search')}Pesquisa da semana</span><small>${l.length?l.length+' sites consultados':'as fontes de cada tendência aparecem no post'}</small></summary>
 ${l.length?`<ul class="pl">${l.map(f=>`<li><a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.nome||hostDe(f.url))}</a><small>${esc(hostDe(f.url))}</small></li>`).join('')}</ul>`:'<p class="note">A lista completa de sites aparece aqui depois da próxima busca do agente, na segunda.</p>'}
 ${b.length?`<p class="note" style="margin:10px 0 4px">O que o agente pesquisou:</p><div class="row" style="gap:6px">${b.map(q=>`<a class="chip" href="https://www.google.com/search?q=${encodeURIComponent(q)}" target="_blank" rel="noopener">${esc(q)}</a>`).join('')}</div>`:''}</details>`}
const qFoto=t=>`${t} crochê`;
const fotosLinks=(t,sm=true)=>`<a class="btn ghost${sm?' sm':''}" href="https://www.google.com/search?tbm=isch&q=${encodeURIComponent(qFoto(t))}" target="_blank" rel="noopener">${ic('img')}Fotos no Google</a><a class="btn ghost${sm?' sm':''}" href="https://br.pinterest.com/search/pins/?q=${encodeURIComponent(qFoto(t))}" target="_blank" rel="noopener">${ic('img')}Pinterest</a>`;
function mTend(id){
  const t=S.tendencias.find(x=>x.id===id);if(!t)return;
  modal(`<div class="ph"><div><div class="note">${esc(t.categoria||'Tendência')}</div><h2>${esc(t.titulo)}</h2></div><button class="btn ghost icon" data-act="fechar" aria-label="Fechar">${ic('x')}</button></div>
  <p style="margin-top:0">${esc(t.resumo)}</p>${t.porque?`<p class="note">${esc(t.porque)}</p>`:""}<p class="note">Material ${brl(t.material)} · sugerido ${brl(preco({horasEst:t.horas,material:t.material}).total)}${t.horas?" · "+esc(t.horas)+" h":""}</p><div class="row" style="gap:6px;margin-bottom:10px"><button class="plink" data-act="tFoto" data-id="${esc(t.id)}">${ic("img")}Pôr a foto da minha peça</button><span class="note">Ver fotos reais de peças assim:</span>${fotosLinks(t.titulo)}</div>${fontesHtml(t,true)}${videosHtml(t,true)}${t.corNomes?`<p class="note">Cores sugeridas: ${esc(t.corNomes)}</p>`:''}
  <div class="out" id="t-rec">${esc(t.receita||'Receita ainda não disponível.')}</div>
  <div class="row" style="margin-top:12px;justify-content:space-between"><button class="btn ghost" data-act="adaptar" data-id="${esc(t.id)}" ${sample?'':'disabled'}>${ic('spark')}Adaptar com o assistente</button><div class="row">${t.status!=='quero'?`<button class="btn gold" data-act="quero" data-id="${esc(t.id)}">Quero fazer</button>`:''}<button class="btn" data-act="tpedido" data-id="${esc(t.id)}">Criar pedido</button></div></div>`);
}
async function queroFazer(t){try{const d={titulo:t.titulo,categoria:catDe(t.categoria),nivel:t.nivel||'',horas:num(t.horas),material:num(t.material),receita:t.receita||'',resumo:t.resumo||'',cores:Array.isArray(t.cores)?t.cores:[],corNomes:t.corNomes||'',fonte:t.fonte||'',fonteUrl:t.fonteUrl||'',fontes:Array.isArray(t.fontes)?t.fontes:[],videos:Array.isArray(t.videos)?t.videos:[],referencia:t.referencia||'',receitaUrl:t.receitaUrl||'',foto:fotoT(t)||'',origem:'Em alta',tendId:t.id,criado:Date.now()};
  const ref=await col('receitas').add(d);const rf=S.recfotos.find(x=>x.id==='t-'+t.id);if(rf){await col('recfotos').doc('r-'+ref.id).set({ids:rf.ids||[]});await col('recfotos').doc('t-'+t.id).delete()}
  await col('tendencias').doc(t.id).delete();toast('Foi para as suas Receitas');if(modalOpen)fechar()}catch(e){toast('Não consegui salvar')}}



// ===== 09-receitas.js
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


// ===== 09b-pdf-e-links.js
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

// ===== 10-tela.js
/* ===== Tela (por aparelho) e conta ===== */
const TELA_DEF={fonte:'100',dens:'normal',larg:'auto',tema:'auto',menu:'aberto'};
let tela={...TELA_DEF},quem=null;
try{tela={...TELA_DEF,...JSON.parse(localStorage.getItem('noe-tela')||'{}')}}catch(_){}
function aplicarTela(){
  const b=document.body;b.style.zoom=(+tela.fonte||100)/100;
  b.classList.toggle('d-compacta',tela.dens==='compacta');b.classList.toggle('d-espacosa',tela.dens==='espacosa');
  b.classList.toggle('w-full',tela.larg==='cheia');b.classList.toggle('w-lim',tela.larg==='limitada');b.classList.toggle('side-mini',tela.menu==='recolhido');
  if(tela.tema==='auto')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=tela.tema;
  const t=document.querySelector('button.sidetog span');if(t)t.textContent=tela.menu==='recolhido'?'Expandir menu':'Recolher menu';
}
function setTela(k,v){tela={...tela,[k]:v};try{localStorage.setItem('noe-tela',JSON.stringify(tela))}catch(_){}aplicarTela();if((location.hash||'')==='#ajustes')render()}
aplicarTela();
const opt=(k,v,l)=>`<button class="chip ${tela[k]===v?'on':''}" data-tela="${k}" data-v="${v}">${l}</button>`;
function painelTela(){
  const res=`${screen.width}×${screen.height}`,jan=`${innerWidth}×${innerHeight}`;
  return `<div class="panel"><h2>Tela e resolução</h2><p class="note" style="margin-top:-6px">Vale só para este aparelho. Seu monitor: ${esc(res)} · janela: ${esc(jan)}.</p>
  <label>Tamanho do texto e da tela<div class="opts">${opt('fonte','90','90%')}${opt('fonte','100','100%')}${opt('fonte','110','110%')}${opt('fonte','125','125%')}${opt('fonte','140','140%')}</div></label>
  <label style="margin-top:12px">Espaçamento<div class="opts">${opt('dens','compacta','Compacto')}${opt('dens','normal','Normal')}${opt('dens','espacosa','Espaçoso')}</div></label>
  <label style="margin-top:12px">Largura do conteúdo<div class="opts">${opt('larg','auto','Tela inteira')}${opt('larg','limitada','Limitada')}</div></label>
  <label style="margin-top:12px">Tema<div class="opts">${opt('tema','auto','Igual ao aparelho')}${opt('tema','light','Claro')}${opt('tema','dark','Escuro')}</div></label>
  <label style="margin-top:12px">Menu lateral<div class="opts">${opt('menu','aberto','Expandido')}${opt('menu','recolhido','Só ícones')}</div></label>
  <div class="row" style="margin-top:14px"><button class="btn ghost sm" data-act="telaReset">Voltar ao padrão</button></div></div>`;
}

// ===== 11-custos-e-mensagens.js
/* ===== Extras (dez/2026): o que as crocheteiras mais pedem, segundo a pesquisa da Paula =====
   receita carreira a carreira, lembrete de pausa, ferramentas (amostra, fio, tradutor),
   custos escondidos, mensagens para a cliente e ideias de post. */

/* --- receita carreira a carreira --- */
function passos(txt){const out=[];if(!txt)return out;
 for(const raw of String(txt).split('\n')){const l=raw.trim().replace(/^[-•*]\s*/,'');if(!l)continue;
  const cont=(l.match(/\((\d+)\s*(?:pontos?|pts?|p|correntes?|corr)?\)\s*[.;]?\s*$/i)||[])[1]||'';
  const rg=l.match(/(?:carreiras|voltas|carr\.?)\s*(\d+)\s*(?:a|até|ate|-|–|e)\s*(\d+)/i);
  if(rg){const a=+rg[1],b=+rg[2];if(b>=a&&b-a<150){for(let k=a;k<=b;k++)out.push({n:k,txt:l,cont,rep:`${k-a+1} de ${b-a+1}`});continue}}
  const one=l.match(/^(?:\d+[.)]\s*)?(?:carreira|volta|carr\.?)\s*(\d+)/i);
  if(one){out.push({n:+one[1],txt:l,cont});continue}
  if(/^\d+[.)]\s+/.test(l)&&cont)out.push({n:out.length+1,txt:l,cont});
 }return out}
const passoTxt=t=>t.replace(/^\d+[.)]\s*/,'');
function agoraHtml(p){const gp=guiaDe(p);if(gp)return agoraPdf(p,gp);const ps=passos(p.receita);if(!ps.length)return '';
 const i=Math.min(num(p.carreira),ps.length),cur=ps[i],nx=ps[i+1],f=horasFeitas(p);
 const por=i&&f?f/i:0,falta=por?por*(ps.length-i):0;
 if(!cur)return `<div class="agora fim"><small>Receita</small><b>Todas as ${ps.length} carreiras feitas. Hora do acabamento!</b></div>`;
 return `<div class="agora"><small>Agora · passo ${i+1} de ${ps.length}${cur.rep?' · repetição '+esc(cur.rep):''}</small><b>${esc(passoTxt(cur.txt))}</b>${cur.cont?`<span class="cntx">Feche com <strong>${esc(cur.cont)}</strong> pontos. Conte antes de seguir.</span>`:''}${nx?`<small class="nx">Depois: ${esc(passoTxt(nx.txt)).slice(0,110)}</small>`:''}${falta?`<small class="nx">No seu ritmo, faltam uns ${hm(falta)} de crochê.</small>`:''}</div>`}
function passosLista(p){const ps=passos(p.receita);if(!ps.length)return '';const i=Math.min(num(p.carreira),ps.length);
 return `<div class="panel seguir"><div class="ph"><h2>Seguir carreira a carreira</h2><span class="note">${i} de ${ps.length} feitas</span></div><p class="note" style="margin-top:-4px">Toque numa carreira para dizer onde você parou. O + da bancada marca a atual como feita.</p>
 <ol class="pl2">${ps.map((s,k)=>`<li class="${k<i?'ok':k===i?'cur':''}" data-act="irPasso" data-i="${k}" data-id="${esc(p.id)}" tabindex="0"><span class="ck">${k<i?'✓':k+1}</span><span class="tx">${esc(passoTxt(s.txt))}${s.rep?` <em>(${esc(s.rep)})</em>`:''}</span>${s.cont?`<b>${esc(s.cont)}</b>`:''}</li>`).join('')}</ol></div>`}

/* --- lembrete de pausa --- */
let pausaDesde=0;
const pmin=()=>cfg.pausaMin===undefined||cfg.pausaMin===''||cfg.pausaMin===null?45:num(cfg.pausaMin);
function checaPausa(p){const m=pmin();if(!m||!p||!p.timerStart||modalOpen)return;
 if(!pausaDesde||pausaDesde<p.timerStart)pausaDesde=p.timerStart;
 if(Date.now()-pausaDesde>m*60000){pausaDesde=Date.now();mPausa(p)}}
function mPausa(p){modal(`<div class="ph"><h2>Hora de uma pausa</h2><button class="btn ghost icon" data-act="fechar" aria-label="Fechar">${ic('x')}</button></div>
 <p style="margin-top:-4px">Você está crochetando há ${pmin()} minutos. Tire uns 3 minutos para as mãos:</p>
 <ol class="along"><li>Abra e feche as mãos devagar, 10 vezes.</li><li>Gire os punhos devagar, 5 vezes para cada lado.</li><li>Estique um braço com a palma para cima e puxe os dedos de leve com a outra mão, por 15 segundos. Troque de mão. Sem forçar.</li><li>Solte os ombros, mexa o pescoço devagar e olhe para longe por alguns segundos.</li></ol>
 <p class="note">Se a dor, o formigamento ou a dormência continuarem ou voltarem todo dia, vale procurar um médico.</p>
 <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn ghost" data-act="pausaTimer" data-id="${esc(p.id)}">${ic('pause')}Pausar o cronômetro</button><button class="btn gold" data-act="fechar">Fiz a pausa</button></div>`)}

/* --- custos escondidos --- */
const horasMes=()=>Math.max(num(cfg.horasSemana),1)*4.3;
const contasMes=()=>num(cfg.luz)+num(cfg.internet)+num(cfg.outrosMes);
const fixoHora=()=>contasMes()/horasMes();
function painelCustos(){const f=(k,l,h='')=>`<label>${l}<input data-cfg="${k}" type="number" inputmode="decimal" value="${esc(cfg[k]??'')}">${h?`<span class="note" style="font-weight:400">${h}</span>`:''}</label>`;
 const hs=horasMes(),fh=fixoHora(),meta=num(cfg.metaMes),hSug=meta?meta/hs:0;
 return `<div class="panel"><h2>Custos escondidos</h2><p class="note" style="margin-top:-6px">O erro mais comum é cobrar só o fio. Coloque aqui o que você gasta por mês para crochetar e vender. O site divide pelas suas horas e põe uma parte em cada peça.</p>
 <div class="form">${f('luz','Luz (R$ por mês)','A parte da conta que vai para o crochê')}${f('internet','Internet e celular (R$ por mês)','A parte usada para divulgar e atender')}${f('outrosMes','Outros (R$ por mês)','Agulhas, marcadores, tesoura, transporte')}${f('embalagem','Embalagem por peça (R$)','Saquinho, etiqueta, cartão, fita')}</div>
 <p style="margin:12px 0 0">Você crocheta umas <b>${Math.round(hs)} h por mês</b>. Cada hora carrega <b>${brl(fh)}</b> de contas${num(cfg.embalagem)?`, e cada peça leva <b>${brl(cfg.embalagem)}</b> de embalagem`:''}.</p>
 <h3 style="margin:18px 0 6px">Valor da hora pela sua meta</h3><div class="form">${f('metaMes','Quanto quer ganhar por mês com o crochê (R$)')}<div style="align-self:end">${hSug?`<p style="margin:0 0 6px">Para chegar lá, sua hora precisa valer <b>${brl(hSug)}</b>${num(cfg.hora)?` (hoje: ${brl(cfg.hora)})`:''}.</p><button class="btn ghost sm" data-act="usarHora" data-v="${hSug.toFixed(2)}">Usar ${brl(hSug)} como valor da hora</button>`:'<span class="note">Preencha a meta para ver a hora sugerida.</span>'}</div></div></div>`}

/* --- mensagens para a cliente --- */
const cop=async(t,ok='Copiado')=>{try{await navigator.clipboard.writeText(t);toast(ok);return true}catch(_){toast('Selecione o texto e copie');return false}};
const waTxt=(p,t)=>wa(p.contato)?wa(p.contato)+'?text='+encodeURIComponent(t):'';
function comprovante(p){const pr=preco(p),ent=entregaDe(p)||iso(prazo(p).sab),L=(l,v)=>v?`• ${l}: ${v}\n`:'';
 return `📌 Combinado da encomenda · Nó e Artes\n${new Date().toLocaleDateString('pt-BR')}\n\n`+L('Cliente',p.cliente)+L('Peça',p.peca)+L('Formato e medidas',p.formato)+L('Cores',p.cores)+L('Fio',p.fio)+L('Ponto',p.ponto)+L('Ferragens',p.ferragens)+L('Fecho',p.fecho)+L('Forro',p.forro)+L('Alça',p.alca)+L('Detalhes',p.detalhes)+
 `\n🖼️ Modelo aprovado: a foto que te mandei junto com esta mensagem.\n💰 Valor total: ${brl(pr.final)}${p.pagamento==='cartao'?' (no cartão)':' (no Pix)'}\n💳 Sinal de 50%: ${brl(pr.sinal)}${p.sinalPago?' (recebido ✅)':''}\n📅 Entrega: sábado, ${br(ent)}, em Governador Valadares\n\n${cfg.regras||''}\n\nSe estiver tudo certo, me responde "ok, combinado" para eu guardar. Qualquer mudança depois disso recalcula o preço e o prazo 💛`}
function andamento(p,k){const n=p.cliente?', '+p.cliente:'',ent=entregaDe(p)?br(entregaDe(p)):'';
 return {comecei:`Oi${n}! Passando para avisar que comecei a sua ${p.peca||'peça'} hoje 🧶 Te mando notícias pelo caminho!`,
  metade:`Oi${n}! Sua ${p.peca||'peça'} já está na metade e está ficando linda 😍 Segue firme para a entrega${ent?' de '+ent:''}.`,
  pronta:`Oi${n}! Sua ${p.peca||'peça'} ficou pronta 🎉 Vamos combinar a entrega${ent?' de sábado, '+ent:' no sábado'}? Falta o restante de ${brl(preco(p).final-(p.sinalPago?preco(p).sinal:0))}.`,
  entrega:`Oi${n}! Amanhã é o dia da entrega da sua ${p.peca||'peça'} 💛 Me confirma o endereço e um horário bom para você?`,
  atraso:`Oi${n}, tudo bem? Quero ser sincera com você: a sua ${p.peca||'peça'} vai precisar de mais alguns dias para ficar do jeito que você merece. Consigo entregar até [nova data]. Se esse prazo não servir para você, me fala que a gente resolve juntas 🙏`}[k]}
function respostas(p){const pr=preco(p),hrs=num(p.horasEst);
 return [['Tá caro',`Entendo! Para você ver de onde vem o valor: são${hrs?' cerca de '+hrs+' horas':' muitas horas'} de trabalho feito à mão, ponto por ponto,${pr.mat?' mais '+brl(pr.mat)+' só de material':''}, com acabamento caprichado. Se ficar puxado agora, posso te mostrar uma versão menor ou mais simples que cabe melhor no seu bolso 😊`],
  ['Faz desconto?',`Eu entendo! O valor já é o mais justo que consigo para as horas e o material dessa peça, então não consigo baixar. O que eu posso fazer é dividir: ${brl(pr.sinal)} de sinal agora e o restante só na entrega 💛`],
  ['Achei mais barato',`Faz sentido comparar! Cada peça minha é feita sob medida, do seu jeito, com${p.fio?' '+p.fio:' fio de qualidade'} e acabamento à mão. Peças prontas de fábrica costumam usar outro material. Se quiser, te mando fotos de detalhes para você comparar com calma.`],
  ['Vou pensar',`Claro, pensa com calma! Só te aviso que trabalho com uma encomenda por vez, então a data de entrega depende de quando você confirmar. Posso te chamar daqui a alguns dias para saber o que decidiu?`]]}
const retomarTxt=p=>`Oi${p.cliente?', '+p.cliente:''}! Tudo bem? Passando para saber se você pensou na ${p.peca||'peça'} que a gente conversou 🧶 Se quiser, posso ajustar alguma coisa (tamanho, cor ou modelo) para ficar do jeito que você imaginou. Se preferir deixar para outra hora, sem problema também!`;
const orcParado=p=>p.status==='orcamento'&&!p.clienteAprovou&&Date.now()-(p.retomadoEm||p.orcEnviadoEm||p.criado||Date.now())>3*864e5;
function tabMensagens(p){const fotos=(p.fotoModelo||[]).filter(i=>/^[\w-]+$/.test(i)),b=(k,l)=>`<button class="btn ghost sm" data-act="msgAnd" data-k="${k}" data-id="${esc(p.id)}">${l}</button>`;
 return `<div class="msgs">
 ${p.status==='orcamento'?`<div class="panel"><h2>Retomar o orçamento</h2><p class="note" style="margin-top:-6px">${orcParado(p)?'Este orçamento está parado há mais de 3 dias.':'Se a cliente sumir, espere de 2 a 5 dias e mande esta mensagem.'}</p><div class="out">${esc(retomarTxt(p))}</div><div class="row" style="margin-top:10px"><button class="btn" data-act="msgRetomar" data-id="${esc(p.id)}">${ic('copy')}Copiar e marcar como retomado</button>${waTxt(p,retomarTxt(p))?`<a class="btn ghost" href="${esc(waTxt(p,retomarTxt(p)))}" target="_blank" rel="noopener">${ic('chat')}Abrir no WhatsApp</a>`:''}</div></div>`:''}
 <div class="panel"><h2>Comprovante do combinado</h2><p class="note" style="margin-top:-6px">Mande antes de começar, junto com a foto do modelo aprovado. Assim fica tudo por escrito: modelo, medidas, valor, prazo e regras.</p>
 <div class="row" style="gap:10px;margin-bottom:10px">${fotos.map(i=>`<img class="mini" src="${esc(fotoSrc(i))}" alt="Foto do modelo aprovado" data-act="zoom" data-cap="Modelo aprovado">`).join('')}<label class="btn ghost sm">${ic('img')}${fotos.length?'Trocar a foto do modelo':'Pôr a foto do modelo aprovado'}<input id="ped-foto" type="file" accept="image/*" hidden ${assets?'':'disabled'}></label></div>
 <div class="out">${esc(comprovante(p))}</div><div class="row" style="margin-top:10px"><button class="btn gold" data-act="msgComb" data-id="${esc(p.id)}">${ic('copy')}Copiar e marcar como enviado</button>${waTxt(p,comprovante(p))?`<a class="btn ghost" href="${esc(waTxt(p,comprovante(p)))}" target="_blank" rel="noopener">${ic('chat')}Abrir no WhatsApp</a>`:''}<span class="note">${p.combinadoEm?'Enviado em '+new Date(p.combinadoEm).toLocaleDateString('pt-BR'):''}</span></div></div>
 <div class="panel"><h2>Avisos de andamento</h2><p class="note" style="margin-top:-6px">Cliente avisada não fica ansiosa. Toque para copiar; fica anotado no histórico.</p><div class="row" style="gap:8px">${b('comecei','Comecei')}${b('metade','Metade pronta')}${b('pronta','Ficou pronta')}${b('entrega','Entrega amanhã')}${b('atraso','Vai atrasar')}</div>${p.ultimoAviso?`<p class="note" style="margin-bottom:0">Último aviso: ${esc(p.ultimoAviso)}</p>`:''}</div>
 <div class="panel"><h2>Respostas prontas</h2><p class="note" style="margin-top:-6px">Para quando a cliente acha caro ou pede desconto, sem baixar o seu preço.</p>${respostas(p).map(([t,m],k)=>`<details class="resp"><summary>${esc(t)}</summary><div class="out">${esc(m)}</div><button class="btn ghost sm" data-act="msgResp" data-k="${k}" data-id="${esc(p.id)}" style="margin-top:8px">${ic('copy')}Copiar</button></details>`).join('')}</div></div>`}
async function pedFoto(files){const p=S.pedidos.find(x=>x.id===sel);if(!p||!assets||!files.length)return;toast('Enviando a foto…');
 try{const r=await assets.upload(await encolher(files[0]));await save(p.id,{fotoModelo:[r.id],historico:hist(p,'Foto do modelo aprovado anexada')})}catch(_){toast('A foto não foi enviada')}}


// ===== 12-ferramentas.js
/* --- ferramentas --- */
let ftab='amostra';
function vFerramentas(){const T=[['amostra','Amostra e tamanho'],['fio','Quanto fio'],['tradutor','Tradutor de receita']];
 const inp=(id,l,v='',h='')=>`<label>${l}<input id="${id}" type="number" inputmode="decimal" step="any" value="${esc(v)}">${h?`<span class="note" style="font-weight:400">${h}</span>`:''}</label>`;
 let b='';
 if(ftab==='amostra')b=`<div class="grid2"><div class="col"><div class="panel" id="calc"><h2>Sua amostra</h2><p class="note" style="margin-top:-6px">Faça um quadrado de uns 12 cm com o fio, a agulha e o ponto da peça. Conte o que cabe em 10 cm, no meio.</p>
  <div class="form">${inp('a-p','Pontos em 10 cm',cfg.amostraPontos)}${inp('a-c','Carreiras em 10 cm',cfg.amostraCarreiras)}${inp('a-l','Largura que a peça precisa ter (cm)')}${inp('a-h','Altura (cm)')}${inp('a-m','Múltiplo de pontos do desenho','', 'Opcional. Ex.: o ponto repete a cada 4')}${inp('a-rp','Pontos em 10 cm que a receita pede','', 'Opcional. Está na receita, em "amostra"')}</div>
  <button class="btn ghost sm" data-act="salvarAmostra" style="margin-top:12px">Guardar como minha amostra</button></div></div>
  <div class="col"><div class="panel"><h2>Resultado</h2><div id="a-out" class="calcout"></div></div></div></div>`;
 if(ftab==='fio')b=`<div class="grid2"><div class="col"><div class="panel" id="calc"><h2>Quanto fio comprar</h2><p class="note" style="margin-top:-6px">Pese a sua amostra de 10 × 10 cm na balança de cozinha. O site faz a conta pela área da peça.</p>
  <div class="form">${inp('f-g','Peso da amostra de 10 × 10 cm (g)')}${inp('f-l','Largura da peça (cm)')}${inp('f-h','Altura da peça (cm)')}<label>Quantas faces<select id="f-f"><option value="2">Frente e costas (bolsa)</option><option value="1">Uma face (tapete, capa)</option></select></label>${inp('f-x','Extras: alça, fundo, aplicações (g)','0')}${inp('f-r','Peso de cada rolo (g)','500')}${inp('f-pr','Preço do rolo (R$)')}
  <label class="full">Comparar com o estoque<select id="f-m"><option value="">Não comparar</option>${S.materiais.map(m=>`<option value="${esc(m.id)}">${esc(m.nome)}${m.cor?' '+esc(m.cor):''} (${esc(m.qtd)} ${esc(m.unidade||'')})</option>`).join('')}</select></label></div></div></div>
  <div class="col"><div class="panel"><h2>Resultado</h2><div id="f-out" class="calcout"></div></div></div></div>`;
 if(ftab==='tradutor')b=`<div class="panel"><h2>Tradutor de receita</h2><p class="note" style="margin-top:-6px">Cole uma receita em inglês ou espanhol. O assistente descobre se é americana ou britânica (o "dc" muda de ponto!), troca para os nossos termos e converte polegadas, jardas e agulhas para cm, metros e mm.</p>
  <textarea id="tr-in" style="min-height:180px" placeholder="Ex.: Rnd 1: 6 sc in magic ring (6)&#10;Rnd 2: 2 sc in each st around (12)"></textarea>
  <div class="row" style="margin-top:10px"><label style="margin:0">Origem<select id="tr-o" style="width:auto"><option value="auto">Descobrir sozinho</option><option value="EUA">Inglês dos EUA</option><option value="Reino Unido">Inglês do Reino Unido</option><option value="espanhol">Espanhol</option></select></label><button class="btn gold" data-act="traduzir" ${sample?'':'disabled'}>${ic('spark')}Traduzir</button></div>
  <div class="out hide" id="tr-out" style="margin-top:14px"></div><div class="row hide" id="tr-acts" style="margin-top:10px"><button class="btn ghost" data-act="trCopiar">${ic('copy')}Copiar</button><button class="btn ghost" data-act="trSalvar">${ic('book')}Salvar nas receitas</button></div>
  <details class="resp" style="margin-top:16px"><summary>Tabela rápida de pontos</summary><table class="tbl2"><tr><th>EUA</th><th>Reino Unido</th><th>Brasil</th></tr><tr><td>ch</td><td>ch</td><td>correntinha</td></tr><tr><td>sl st</td><td>ss / sl st</td><td>pb baixíssimo</td></tr><tr><td>sc</td><td>dc</td><td>ponto baixo (pb)</td></tr><tr><td>hdc</td><td>htr</td><td>meio ponto alto (mpa)</td></tr><tr><td>dc</td><td>tr</td><td>ponto alto (pa)</td></tr><tr><td>tr</td><td>dtr</td><td>ponto alto duplo</td></tr><tr><td>inc / dec</td><td>inc / dec</td><td>aumento / diminuição</td></tr></table></details></div>`;
 $('#app').innerHTML=top('Ferramentas','Contas e ajudas para a peça sair do tamanho certo, com o fio certo',false)+`<div class="tabs">${T.map(([k,l])=>`<button data-ftab="${k}" class="${ftab===k?'on':''}">${l}</button>`).join('')}</div>`+b;
 calc()}
const v$=id=>num(($('#'+id)||{}).value);
function calc(){
 if($('#a-out')){const p=v$('a-p'),c=v$('a-c'),l=v$('a-l'),h=v$('a-h'),m=Math.round(v$('a-m')),rp=v$('a-rp'),o=[];
  if(!p){$('#a-out').innerHTML='<p class="note">Preencha quantos pontos cabem em 10 cm.</p>';}else{
   if(l){let n=Math.round(l*p/10);const raw=n;if(m>1)n=Math.max(m,Math.round(n/m)*m);o.push(`<div class="big2"><b>${n}</b><span>pontos de largura${m>1&&n!==raw?` (arredondado para múltiplo de ${m}; a conta deu ${raw})`:''}</span></div><p class="note">Correntinha de base: ${n} correntes, mais as de subida do ponto (1 para pb, 2 para mpa, 3 para pa).</p>`)}
   if(h&&c)o.push(`<div class="big2"><b>${Math.round(h*c/10)}</b><span>carreiras de altura</span></div>`);else if(h)o.push('<p class="note">Preencha as carreiras em 10 cm para saber a altura.</p>');
   if(rp){const d=(p-rp)/rp*100;o.push(Math.abs(d)<3?`<p class="ok2">Sua amostra bate com a da receita. Pode seguir as contagens dela.</p>`:d>0?`<p class="warn">Você faz ${p} pontos onde a receita faz ${rp}: seus pontos estão ${Math.round(d)}% menores. Seguindo a receita, a peça sai uns ${Math.round(d)}% menor. Suba meio ou um número de agulha e faça outra amostra.</p>`:`<p class="warn">Você faz ${p} pontos onde a receita faz ${rp}: seus pontos estão ${Math.round(-d)}% maiores. Seguindo a receita, a peça sai uns ${Math.round(-d)}% maior e gasta mais fio. Desça meio ou um número de agulha e faça outra amostra.</p>`)}
   if(!l&&!h&&!rp)o.push('<p class="note">Preencha a medida da peça para ver quantos pontos e carreiras fazer.</p>');
   $('#a-out').innerHTML=o.join('')}}
 if($('#f-out')){const g=v$('f-g'),l=v$('f-l'),h=v$('f-h'),fc=v$('f-f')||2,x=v$('f-x'),r=v$('f-r')||500,pr=v$('f-pr'),mid=($('#f-m')||{}).value;
  if(!g||!l||!h){$('#f-out').innerHTML='<p class="note">Preencha o peso da amostra e as medidas da peça.</p>';}else{
   const base=g*(l*h*fc)/100+x,tot=base*1.15,rolos=Math.ceil(tot/r),o=[`<div class="big2"><b>${Math.round(tot)} g</b><span>de fio, já com 15% de folga</span></div><p class="note">Sem folga daria uns ${Math.round(base)} g.</p><div class="big2"><b>${rolos}</b><span>rolo${rolos>1?'s':''} de ${r} g${pr?` · ${brl(rolos*pr)}`:''}</span></div>`];
   const m=S.materiais.find(z=>z.id===mid);if(m){const un=String(m.unidade||'').toLowerCase(),q=num(m.qtd);let tem=null;if(/^g|grama/.test(un))tem=q;else if(/kg/.test(un))tem=q*1000;else if(/rolo|novelo|un/.test(un))tem=q*r;
    o.push(tem==null?`<p class="note">Não sei comparar "${esc(m.unidade||'')}" com gramas. Anote o estoque em gramas ou em rolos.</p>`:tem>=tot?`<p class="ok2">Você tem ${Math.round(tem)} g de ${esc(m.nome)}. Dá para fazer a peça.</p>`:`<p class="warn">Você tem ${Math.round(tem)} g de ${esc(m.nome)}. Faltam uns ${Math.round(tot-tem)} g (${Math.ceil((tot-tem)/r)} rolo${Math.ceil((tot-tem)/r)>1?'s':''}). Compre do mesmo lote de tingimento, se der.</p>`)}
   $('#f-out').innerHTML=o.join('')}}}
const PROMPT_TR=(t,o)=>`${BASE}\n\nTarefa: traduza esta receita de crochê para o português do Brasil, para a Paula seguir.\nOrigem informada: ${o==='auto'?'descubra você':o}.\nRegras:\n1. Na primeira linha, diga se a receita usa termos dos EUA ou do Reino Unido (ou espanhol) e por quê (por exemplo: tem "sc", então é dos EUA; tem "htr", então é do Reino Unido).\n2. Termos: EUA sc = ponto baixo (pb); hdc = meio ponto alto (mpa); dc = ponto alto (pa); tr = ponto alto duplo. Reino Unido dc = ponto baixo (pb); htr = meio ponto alto (mpa); tr = ponto alto (pa); dtr = ponto alto duplo. ch = correntinha; sl st = pb baixíssimo; inc = aumento; dec = diminuição; magic ring = anel mágico; st/sts = ponto(s); rnd = volta; row = carreira; FLO/BLO = só na alça da frente/de trás.\n3. Converta medidas: polegadas para cm, jardas para metros, e agulhas em letras ou números americanos para mm. Converta o peso do fio (DK, worsted, aran etc.) para a espessura aproximada e diga um fio brasileiro parecido.\n4. Mantenha todas as contagens de pontos e a numeração das carreiras. Escreva cada carreira numa linha, começando por "Carreira N:" (ou "Volta N:") e terminando com a contagem entre parênteses, como (12).\n5. Não acrescente passos que não estão na receita. Se algo não estiver claro, avise numa linha "Atenção:".\n6. No fim, faça uma pequena lista com os termos que apareceram e a tradução de cada um.\n\nReceita:\n${t.slice(0,12000)}`;

/* --- ideias de post --- */
function mPost(id){const pc=PECAS.find(x=>x.id===id);if(!pc)return;
 modal(`<div class="ph"><h2>Ideia de post: ${esc(pc.nome)}</h2><button class="btn ghost icon" data-act="fechar" aria-label="Fechar">${ic('x')}</button></div><p class="note" style="margin-top:-6px">O assistente sugere legendas, um roteiro de Reels e como fotografar, com base nas fotos que você já tem desta peça.</p><div class="out" id="post-out">Pensando…</div><div class="row" style="margin-top:10px;justify-content:flex-end"><button class="btn ghost" data-act="postCopiar">${ic('copy')}Copiar</button></div>`);
 askAssistente(`${BASE}\n\nTarefa: a Paula quer postar esta peça no Instagram da Nó e Artes (@noeartes.croche), para conseguir encomendas em Governador Valadares.\nPeça: ${pc.nome} (${pc.cat}). Descrição: ${pc.txt}\nFotos que ela já tem: ${pc.fotos.length} (${pc.fotos.join(', ')}).\n\nResponda com:\n1. Três legendas curtas, cada uma com um objetivo: (a) chamar encomenda, com chamada para o direct ou WhatsApp; (b) mostrar o processo e as horas de trabalho, para valorizar o preço; (c) uma para Reels, com gancho na primeira frase.\n2. Um roteiro de Reels de 15 a 30 segundos, em 4 a 6 cenas, dizendo o que filmar em cada cena (mãos crochetando, detalhe do ponto, a peça em uso, a peça no ambiente). Diga quais fotos que ela já tem podem entrar.\n3. Uma dica de foto em ambiente real para esta peça (onde e com que luz), porque foto em uso vende mais do que em fundo branco.\n4. Oito hashtags em português, misturando de crochê e de Governador Valadares.\nSeja direto, sem exagero de emoji. Não invente preço nem prazo.`,{},$('#post-out'))}


// ===== 13-ajustes-e-novo-pedido.js
function vAjustes(){
  const f=(k,l,h='',t='number')=>`<label>${l}<input data-cfg="${k}" type="${t}" inputmode="decimal" value="${esc(cfg[k])}">${h?`<span class="note" style="font-weight:400">${h}</span>`:''}</label>`;
  $('#app').innerHTML=top('Ajustes','Preço, prazo, receitas, tela e conta',false)+
  `<div class="grid2"><div class="col"><div class="panel"><h2>Preço</h2><div class="form">${f('hora','Valor da hora (R$)')}${f('lucro','Lucro (%)')}${f('fixos','Custos fixos por peça (R$)')}${f('taxaCartao','Taxa do cartão (%)','Aproximação e link; repassada à cliente')}${f('urgencia','Taxa de urgência (%)')}${f('entrega','Entrega padrão (R$)')}</div></div>
  <div class="panel"><h2>Regras para a cliente</h2><p class="note" style="margin-top:-6px">Entram no resumo que a cliente aprova antes do sinal.</p><textarea data-cfg="regras" style="min-height:200px">${esc(cfg.regras)}</textarea></div>${painelCustos()}</div>
  <div class="col"><div class="panel"><h2>Prazo</h2><div class="form">${f('horasSemana','Horas de crochê por semana','Terça e quinta à noite, sábado e domingo')}<label>Lembrete de pausa (minutos)<input data-cfg="pausaMin" type="number" inputmode="numeric" value="${esc(pmin())}"><span class="note" style="font-weight:400">Aparece enquanto o cronômetro roda. 0 desliga; o indicado é de 30 a 60.</span></label></div></div>
  ${painelConta()}${painelAparelhos()}${painelBackup()}${painelTela()}</div></div>`;
}

function modal(html){modalOpen=true;$('#modal').innerHTML=`<div class="modal" data-act="fundo"><div class="box" role="dialog" aria-modal="true">${html}</div></div>`;setTimeout(()=>$('#modal input,#modal textarea')?.focus(),40)}
function fechar(){if(busy)return;modalOpen=false;imgs=[];$('#modal').innerHTML='';render()}
function mMais(){modal(`<div class="ph"><h2>Mais</h2><button class="btn ghost icon" data-act="fechar" aria-label="Fechar">${ic('x')}</button></div><div class="lst">${[['receitas','Receitas e ferramentas','chart'],['pecas','Portfólio','img'],['vitrine','Peças da vitrine','users'],['agenda','Calendário de entregas','cal'],['clientes','Clientes','users'],['materiais','Materiais e caixa','yarn'],['ajustes','Ajustes','set']].map(([k,l,i])=>`<div class="r click" data-go="#${k}"><div class="row">${ic(i)}<b style="font-weight:500">${l}</b></div>${ic('next')}</div>`).join('')}<a class="r click" href="/" style="color:inherit;text-decoration:none"><div class="row">${ic('img')}<b style="font-weight:500">Sair para a vitrine</b></div>${ic('next')}</a></div>`)}
function mNovo(base){
  modal(`<div class="ph"><h2>Novo pedido</h2><button class="btn ghost icon" data-act="fechar" aria-label="Fechar">${ic('x')}</button></div>
  <p class="note" style="margin-top:-6px">Cole a conversa da cliente e anexe os prints. O assistente preenche a ficha e lista o que falta combinar.</p>
  <label>Conversa ou descrição<textarea id="n-txt" style="min-height:140px" placeholder="Ex.: Oi! Queria uma bolsa igual à da foto, em preto e roxo, com zíper…"></textarea></label>
  <label class="drop" style="margin-top:12px">${ic('img')}<br><span id="n-imgs">${imgOk?'Toque para anexar prints e fotos de referência':'Envio de imagens indisponível nesta visualização'}</span><input id="n-img" type="file" accept="image/*" multiple ${imgOk?'':'disabled'}></label>
  <div class="row" style="margin-top:14px;justify-content:flex-end"><button class="btn ghost" id="n-manual">Ficha em branco</button><button class="btn gold" id="n-go" ${sample?'':'disabled'}>${ic('spark')}Analisar com o assistente</button></div>
  ${sample?'':'<p class="note">A análise com o assistente funciona com o site aberto pelo assistente.</p>'}<div id="n-out" class="out hide" style="margin-top:12px"></div>`);
}

const col=n=>db.collection(n);
async function save(id,data){try{await col('pedidos').doc(id).update(data);toast('Salvo')}catch(e){toast('Não consegui salvar')}}
async function saveCfg(k,v){cfg={...cfg,[k]:v};try{await db.doc('config/geral').set(cfg);toast('Ajuste salvo')}catch(e){toast('Não consegui salvar')}}
const hist=(p,t)=>[...(p.historico||[]),{em:Date.now(),t}].slice(-60);
async function setStatus(p,s){if(p.status===s)return;const d={status:s,historico:hist(p,`Etapa: ${stLabel(s)}`)};if(s==='entregue'&&!p.entregaData)d.entregaData=iso(today());await save(p.id,d)}
async function upsert(c,id,data){try{if(id)await col(c).doc(id).set(data);else await col(c).add(data);toast('Salvo');fechar()}catch(e){toast('Não consegui salvar')}}
async function del(c,id){try{await col(c).doc(id).delete();toast('Excluído');fechar()}catch(e){toast('Não consegui excluir')}}

const fichaTxt=p=>FIELDS.map(([k,l])=>p[k]?`${l}: ${p[k]}`:'').filter(Boolean).join('\n')+(p.nivel?`\nNível: ${p.nivel}`:'')+(p.horasEst?`\nHoras estimadas: ${p.horasEst}`:'');
const amostra=()=>cfg.amostraPontos?`Amostra da artesã: ${cfg.amostraPontos} pontos e ${cfg.amostraCarreiras||'?'} carreiras em 10 cm.`:'A artesã ainda não informou a amostra; diga no início que ela deve fazer uma amostra e conferir as medidas.';
const estoqueTxt=()=>S.materiais.length?'Materiais em estoque: '+S.materiais.map(m=>`${m.nome}${m.cor?' '+m.cor:''} (${m.qtd} ${m.unidade||''})`).join('; ')+'.':'';
const BASE='Você é o assistente da Nó e Artes, ateliê de crochê sob encomenda da Paula, em Governador Valadares (MG). Ela crocheta há cerca de 5 meses, faz principalmente bolsas, e costuma usar fio náutico. Escreva em português do Brasil, com termos de crochê brasileiros (correntinha, ponto baixo, ponto baixíssimo, meio ponto alto, ponto alto, aumento, diminuição, carreira, volta). Seja claro e direto. Nunca invente o que a cliente não disse: se faltar informação, diga que falta.';
async function askAssistente(input,opts,out){
  busy=true;out.classList.remove('hide');out.textContent='Esperando a resposta do assistente…';$('#rec-empty')?.classList.add('hide');
  try{const r=await pedirAoAssistente(input,opts);if(r===null){out.textContent='Cancelado.';return null}out.textContent=r;return r}
  catch(e){out.textContent=e&&e.code==='rate_limited'?'Muitos pedidos ao assistente agora. Espere um pouco e tente de novo.':e&&e.code==='not_granted'?'O assistente não foi liberado para este site.':'Não deu certo agora: '+(e&&e.message||'erro');return null}finally{busy=false}
}
async function novo(useAssistente){
  const txt=$('#n-txt').value.trim(),out=$('#n-out');let d={};
  if(useAssistente){
    if(!txt&&!imgs.length){out.classList.remove('hide');out.textContent='Cole a conversa ou anexe um print primeiro.';return}
    const r=await askAssistente(`${BASE}\n${estoqueTxt()}\n\nTarefa: leia a conversa e as imagens da cliente e preencha a ficha da encomenda. Responda SOMENTE com um objeto JSON, sem texto antes ou depois, com as chaves: ${FIELDS.map(f=>f[0]).join(', ')}, nivel (Básico, Fácil, Intermediário ou Experiente), horasEst (número estimado de horas de crochê para uma artesã iniciante), material (custo estimado em reais de fio, ferragens, forro e embalagem; número), perguntas (texto com uma pergunta por linha, só o que realmente falta combinar com a cliente antes do sinal). Use "" para o que não souber.\n\nConversa da cliente:\n${txt||'(só imagens)'}`,imgs.length?{images:imgs}:{},out);
    if(!r)return;try{d=JSON.parse(r.slice(r.indexOf('{'),r.lastIndexOf('}')+1))}catch(e){out.textContent='O assistente respondeu, mas não consegui ler a ficha. Tente de novo.\n\n'+r;return}
  }
  const p={status:'orcamento',criado:Date.now(),pagamento:'pix',conversa:txt,historico:[{em:Date.now(),t:useAssistente?'Pedido criado com o assistente':'Pedido criado'}]};
  for(const [k] of FIELDS)p[k]=typeof d[k]==='string'?d[k]:'';
  p.nivel=['Básico','Fácil','Intermediário','Experiente'].includes(d.nivel)?d.nivel:'';p.horasEst=num(d.horasEst)||'';p.material=num(d.material)||'';p.perguntas=typeof d.perguntas==='string'?d.perguntas:Array.isArray(d.perguntas)?d.perguntas.join('\n'):'';
  await criarPedido(p,out);
}
async function criarPedido(p,out){try{const ref=await col('pedidos').add(p);imgs=[];sel=ref.id;tab='ficha';modalOpen=false;$('#modal').innerHTML='';location.hash='#pedido';render();toast('Pedido criado')}catch(e){if(out){out.classList.remove('hide');out.textContent='Não consegui criar o pedido: '+(e&&e.message||'erro')}else toast('Não consegui criar o pedido')}}


// ===== 14-acoes.js
document.addEventListener('click',async e=>{
  if(e.target.id==='n-go')return novo(true);if(e.target.id==='n-manual')return novo(false);
  const go=e.target.closest('[data-go]');if(go){modalOpen=false;$('#modal').innerHTML='';location.hash=go.dataset.go;return}
  const tb=e.target.closest('[data-tab]');if(tb){tab=tb.dataset.tab;render();return}
  const fl=e.target.closest('[data-filtro]');if(fl){filtro=fl.dataset.filtro;render();return}
  const tl=e.target.closest('[data-tela]');if(tl){setTela(tl.dataset.tela,tl.dataset.v);return}
  const rc=e.target.closest('[data-rcat]');if(rc){rcat=rc.dataset.rcat;render();return}
  const rn=e.target.closest('[data-rniv]');if(rn){rniv=rn.dataset.rniv;render();return}
  const rt=e.target.closest('[data-rtab]');if(rt){recTab=rt.dataset.rtab;render();return}
  const tf=e.target.closest('[data-tfil]');if(tf){tfil=tf.dataset.tfil;render();return}
  const mo=e.target.closest('[data-modo]');if(mo){modo=mo.dataset.modo;render();return}
  const ft=e.target.closest('[data-ftab]');if(ft){ftab=ft.dataset.ftab;render();return}
  const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,id=b.dataset.id;
  if(a==='fundo'){if(e.target===b)fechar();return}
  if(busy&&b.tagName==='BUTTON')return;
  if(['novo','mais'].includes(a))e.preventDefault();
  const M={fechar,novo:()=>mNovo(),mais:mMais,cliente:()=>mCliente(id),novoCliente:()=>mCliente(''),novoMaterial:()=>mMaterial(''),editMaterial:()=>mMaterial(id),novaDespesa:()=>mDespesa(''),editDespesa:()=>mDespesa(id),novoModelo:()=>mModelo(''),editModelo:()=>mModelo(id)};
  if(M[a])return M[a]();if(EXTRA_ACT[a])return EXTRA_ACT[a](b,id);
  if(a==='sidetog'){setTela('menu',tela.menu==='recolhido'?'aberto':'recolhido');return}
  if(a==='telaReset'){tela={...TELA_DEF};try{localStorage.removeItem('noe-tela')}catch(_){}aplicarTela();render();return}
  if(['novaReceita','abrirRec','nrAssistente','nrSalvar','delReceita','recPedido','recAdaptar','delFoto','tFoto'].includes(a))return recAct(a,b);
  if(a==='tend')return mTend(id);
  if(a==='quero'){const t=S.tendencias.find(x=>x.id===id);if(t)queroFazer(t);return}
  if(a==='tstatus'){try{await col('tendencias').doc(id).update({status:b.dataset.s});toast(b.dataset.s==='nao'?'Descartada. Sai na próxima limpeza de segunda.':'Voltou para novidades')}catch(_){toast('Não consegui salvar')}return}
  if(a==='tpedido'){const t=S.tendencias.find(x=>x.id===id);if(!t)return;return criarPedido({status:'orcamento',criado:Date.now(),pagamento:'pix',peca:t.titulo,detalhes:t.resumo||'',cores:t.corNomes||'',horasEst:num(t.horas)||'',material:num(t.material)||'',nivel:t.nivel||'',receita:t.receita||'',historico:[{em:Date.now(),t:`Pedido criado a partir da tendência ${t.titulo}`}]})}
  if(a==='adaptar'){const t=S.tendencias.find(x=>x.id===id);if(!t)return;const r=await askAssistente(`${BASE}\n${estoqueTxt()}\n${amostra()}\n\nTarefa: adapte esta receita de tendência para a Paula fazer com o fio náutico e as ferragens que ela costuma usar, para vender sob encomenda. Mantenha o passo a passo numerado com a contagem de pontos por carreira, diga a metragem com margem de 10% a 15% e sugira 3 combinações de cores que vendem bem.\n\nTendência: ${t.titulo}\n${t.resumo||''}\n\nReceita original:\n${t.receita||''}`,{modelTier:'complex'},$('#t-rec'));if(r){try{await col('tendencias').doc(t.id).update({receita:r})}catch(_){}}return}
  if(a==='abrir'){if(drag)return;sel=id;tab='ficha';modalOpen=false;$('#modal').innerHTML='';location.hash='#pedido';render();scrollTo(0,0);return}
  if(a==='mes'){const b0=calM||new Date(today().getFullYear(),today().getMonth(),1);calM=new Date(b0.getFullYear(),b0.getMonth()+num(b.dataset.d),1);render();return}
  if(a==='salvarCliente'){const nome=$('#c-nome').value.trim();if(!nome)return toast('Escreva o nome');const nid=id||slug(nome);return upsert('clientes',nid,{nome,contato:$('#c-contato').value.trim(),aniversario:$('#c-niver').value,cidade:$('#c-cid').value.trim(),obs:$('#c-obs').value})}
  if(a==='salvarMaterial'){const nome=$('#mt-nome').value.trim();if(!nome)return toast('Escreva o nome');return upsert('materiais',id,{nome,tipo:$('#mt-tipo').value,cor:$('#mt-cor').value.trim(),qtd:num($('#mt-qtd').value),unidade:$('#mt-un').value.trim(),minimo:num($('#mt-min').value),custo:num($('#mt-custo').value),loja:$('#mt-loja').value.trim()})}
  if(a==='delMaterial'){if(b.dataset.ok)return del('materiais',id);b.dataset.ok=1;b.textContent='Confirmar exclusão';return}
  if(a==='qtd'){const m=S.materiais.find(x=>x.id===id);if(m)try{await col('materiais').doc(id).update({qtd:Math.max(0,num(m.qtd)+num(b.dataset.d))})}catch(_){toast('Não consegui salvar')}return}
  if(a==='copiarCompras'){try{await navigator.clipboard.writeText('Lista de compras · Nó e Artes\n'+baixos().map(m=>`- ${m.nome}${m.cor?' '+m.cor:''}`).join('\n'));toast('Lista copiada')}catch(_){toast('Selecione o texto e copie')}return}
  if(a==='salvarDespesa'){const v=num($('#d-val').value);if(!v)return toast('Informe o valor');return upsert('despesas',id,{desc:$('#d-desc').value.trim(),valor:v,data:$('#d-data').value||iso(today()),categoria:$('#d-cat').value})}
  if(a==='delDespesa'){if(b.dataset.ok)return del('despesas',id);b.dataset.ok=1;b.textContent='Confirmar exclusão';return}
  if(a==='salvarModelo2'){const nome=$('#mo-nome').value.trim();if(!nome)return toast('Escreva o nome');return upsert('modelos',id,{nome,descricao:$('#mo-desc').value.trim(),horas:num($('#mo-h').value),material:num($('#mo-mat').value),nivel:$('#mo-niv').value,receita:$('#mo-rec').value})}
  if(a==='delModelo'){if(b.dataset.ok)return del('modelos',id);b.dataset.ok=1;b.textContent='Confirmar exclusão';return}
  if(a==='pedidoModelo'){const m=S.modelos.find(x=>x.id===id);if(!m)return;return criarPedido({status:'orcamento',criado:Date.now(),pagamento:'pix',peca:m.nome,detalhes:m.descricao||'',horasEst:num(m.horas)||'',material:num(m.material)||'',nivel:m.nivel||'',receita:m.receita||'',historico:[{em:Date.now(),t:`Pedido criado a partir do modelo ${m.nome}`}]})}
  if(a==='usarHora'){await saveCfg('hora',num(b.dataset.v));render();return}
  if(a==='salvarAmostra'){cfg={...cfg,amostraPontos:String(v$('a-p')||''),amostraCarreiras:String(v$('a-c')||'')};try{await db.doc('config/geral').set(cfg);toast('Amostra guardada')}catch(_){toast('Não consegui salvar')}return}
  if(a==='traduzir'){const t=$('#tr-in').value.trim(),o=$('#tr-out');if(!t){o.classList.remove('hide');o.textContent='Cole a receita primeiro.';return}const r=await askAssistente(PROMPT_TR(t,$('#tr-o').value),{},o);if(r)$('#tr-acts').classList.remove('hide');return}
  if(a==='trCopiar')return cop($('#tr-out').textContent);
  if(a==='trSalvar'){const r=$('#tr-out').textContent.trim();if(!r)return;const tit='Receita traduzida · '+new Date().toLocaleDateString('pt-BR');try{const ref=await col('receitas').add({titulo:tit,categoria:'Traduzida',nivel:'',horas:0,material:0,receita:r,resumo:'Traduzida com o assistente',criado:Date.now()});selRec='r-'+ref.id;recTab='passos';location.hash='#receita';toast('Receita salva')}catch(_){toast('Não consegui salvar')}return}
  if(a==='postIdeia')return mPost(id);
  if(a==='postCopiar')return cop($('#post-out').textContent);
  // daqui para baixo, tudo age sobre um pedido: o do botão ou o que está aberto
  const p=S.pedidos.find(x=>x.id===(id||sel));if(!p)return;
  if(a==='salvarModelo')return mModelo('',{nome:p.peca,descricao:[p.formato,p.fio].filter(Boolean).join(' · '),horas:p.horasEst,material:p.material,nivel:p.nivel,receita:p.receita});
  if(a==='timer'){if(p.timerStart)await save(p.id,{timerStart:null,horasFeitas:+horasFeitas(p).toFixed(3),historico:hist(p,`Crochetou até ${hm(horasFeitas(p))}`)});else{const d={timerStart:Date.now()};if(['orcamento','aprovado','fila'].includes(p.status)){d.status='fazendo';d.historico=hist(p,'Etapa: Fazendo')}await save(p.id,d)}return}
  if(a==='carr'){const L=passos(p.receita).length;return save(p.id,{carreira:Math.max(0,Math.min(L||1e6,num(p.carreira)+num(b.dataset.d)))})}
  if(a==='irPasso')return save(p.id,{carreira:num(b.dataset.i)});
  if(a==='pausaTimer'){modalOpen=false;$('#modal').innerHTML='';await save(p.id,{timerStart:null,horasFeitas:+horasFeitas(p).toFixed(3),historico:hist(p,`Pausa: crochetou até ${hm(horasFeitas(p))}`)});return}
  if(a==='msgRetomar'){await cop(retomarTxt(p));return save(p.id,{retomadoEm:Date.now(),historico:hist(p,'Orçamento retomado com a cliente')})}
  if(a==='msgComb'){await cop(comprovante(p));return save(p.id,{combinadoEm:Date.now(),historico:hist(p,'Comprovante do combinado enviado')})}
  if(a==='msgAnd'){const k=b.dataset.k,L={comecei:'Comecei',metade:'Metade pronta',pronta:'Ficou pronta',entrega:'Entrega amanhã',atraso:'Vai atrasar'}[k];await cop(andamento(p,k));return save(p.id,{ultimoAviso:`${L} · ${new Date().toLocaleDateString('pt-BR')}`,historico:hist(p,`Aviso enviado: ${L}`)})}
  if(a==='msgResp')return cop(respostas(p)[num(b.dataset.k)][1]);
  if(a==='usarSab')return save(p.id,{entregaData:iso(prazo(p).sab)});
  if(a==='copiar'||a==='copiarRec'){try{await navigator.clipboard.writeText(a==='copiar'?resumo(p,preco(p)):p.receita);toast('Copiado')}catch(_){toast('Selecione o texto e copie')}if(a==='copiar'&&p.status==='orcamento'&&!p.orcEnviadoEm)save(p.id,{orcEnviadoEm:Date.now()});return}
  if(a==='apagar'){if(b.dataset.ok){soltarPdfs('pedidos',p.id,pdfsDe(p));await col('pedidos').doc(p.id).delete();sel=null;location.hash='#pedidos';toast('Pedido apagado')}else{b.dataset.ok=1;b.textContent='Confirmar?'}return}
  if(a==='agenda'){const d=entregaDe(p)||iso(prazo(p).sab),m=$('#ag-msg');m.textContent='Abrindo o Google Agenda…';
    try{await mcp.callTool('Google Calendar','create_event',{summary:`Entrega Nó e Artes: ${p.peca||'peça'} · ${p.cliente||''}`,startTime:d+'T09:00:00',endTime:d+'T10:00:00',description:`Valor: ${brl(preco(p).final)} · Sinal: ${brl(preco(p).sinal)}${p.sinalPago?' (pago)':' (não pago)'}\nContato: ${p.contato||'—'}`});await save(p.id,{eventoCriado:true});toast('Confira e salve no Google Agenda')}
    catch(err){const c=err&&err.code;m.textContent=c==='approval_required'||c==='not_in_manifest'?'É preciso permitir o Google Agenda para este site.':'Não consegui criar o evento: '+(err&&err.message||'erro')}return}
  if(a==='receita'){const r=await askAssistente(`${BASE}\n${estoqueTxt()}\n\nTarefa: monte a receita completa desta peça para a artesã seguir.\n${amostra()}\n\nFicha:\n${fichaTxt(p)}\n${p.notas?'Anotações: '+p.notas:''}\n\nFormato da resposta:\n1. Nível da receita e tempo estimado.\n2. Materiais: fio com metragem estimada e margem de 10% a 15%, agulha, ferragens, forro, aviamentos. Diga quantos rolos comprar e o que já há em estoque.\n3. Medidas finais.\n4. Passo a passo numerado, carreira por carreira, com a contagem de pontos no fim de cada carreira entre parênteses.\n5. Montagem e acabamento.\n6. Pontos de atenção para iniciante.\nConfira se as contagens de cada carreira batem com os aumentos e diminuições.`,{modelTier:'complex'},$('#rec'));if(r)save(p.id,{receita:r,historico:hist(p,'Receita montada com o assistente')});return}
  if(a==='mudanca'){const t=$('#m-txt').value.trim(),fs=[...($('#m-img').files||[])];if(!t&&!fs.length){const o=$('#mud');o.classList.remove('hide');o.textContent='Escreva a mudança ou anexe o print.';return}const pr=preco(p);
    const r=await askAssistente(`${BASE}\n\nTarefa: a cliente pediu uma mudança numa encomenda. Regra da Paula: mudança não tem taxa extra, só recalcula preço e prazo. Valor da hora: R$${cfg.hora}. Lucro: ${cfg.lucro}%.\n\nFicha atual:\n${fichaTxt(p)}\nMaterial atual: R$${pr.mat}. Horas já feitas: ${hm(horasFeitas(p))}. Valor atual: ${brl(pr.final)}.\n${p.receita?'Receita atual:\n'+p.receita.slice(0,6000):''}\n\nPedido de mudança da cliente:\n${t||'(ver imagens)'}\n\nResponda com:\n1. O que muda na ficha (campo: antes → depois).\n2. O que muda na receita, a partir de qual etapa, e se algo já feito precisa ser desmanchado.\n3. Horas e material a mais (ou a menos), com valor estimado.\n4. Novo preço estimado e quanto o prazo aumenta.\n5. Uma mensagem curta e gentil para a cliente confirmando a mudança, o novo valor e o novo prazo.`,fs.length?{images:fs}:{},$('#mud'));
    if(r)save(p.id,{ultimaMudanca:r,historico:hist(p,`Mudança pedida: ${(t||'print').slice(0,80)}`),notas:(p.notas?p.notas+'\n':'')+`[${new Date().toLocaleDateString('pt-BR')}] Mudança pedida: ${t||'(print)'}`});return}
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('[data-act][tabindex]'))e.target.click();if(e.key==='Escape'&&modalOpen)fechar()});
document.addEventListener('input',e=>{if(e.target.closest&&e.target.closest('#calc')){calc();return}if(e.target.id==='rq'){rq=e.target.value;const pos=e.target.selectionStart;render();const i=$('#rq');i.focus();i.setSelectionRange(pos,pos);return}if(e.target.id==='busca'){busca=e.target.value;const pos=e.target.selectionStart;render();const i=$('#busca');i.focus();i.setSelectionRange(pos,pos)}});
document.addEventListener('change',async e=>{
  const t=e.target;if(EXTRA_CHANGE(t))return;
  if(t.id==='n-img'){imgs=[...t.files];$('#n-imgs').textContent=imgs.length+' imagem(ns) anexada(s) · usadas só na análise';return}
  if(t.id==='rec-foto'){recFotos([...t.files]);return}
  if(t.id==='ped-foto'){pedFoto([...t.files]);return}
  if(t.closest&&t.closest('#calc')){calc();return}
  if(t.id==='m-img'){$('#m-n').textContent=t.files.length+' print(s)';return}
  if(t.dataset.cfg){saveCfg(t.dataset.cfg,t.type==='number'?num(t.value):t.value);return}
  const p=S.pedidos.find(x=>x.id===sel);if(!p)return;
  if(t.id==='st')return setStatus(p,t.value);
  if(t.dataset.pay){const k=t.dataset.pay,v=t.checked,d={[k]:v,[k+'Em']:v?iso(today()):'',historico:hist(p,v?(k==='pago'?'Pagamento completo recebido':'Sinal recebido'):(k==='pago'?'Pagamento desmarcado':'Sinal desmarcado'))};if(k==='pago'&&v&&!p.sinalPago){}if(k==='sinalPago'&&v&&['orcamento','aprovado'].includes(p.status)){d.status='fila';d.historico=[...d.historico,{em:Date.now(),t:'Etapa: Na fila'}]}return save(p.id,d)}
  if(t.dataset.f){const v=t.type==='checkbox'?t.checked:t.type==='number'?(t.value===''?'':num(t.value)):t.value;const d={[t.dataset.f]:v};if(t.dataset.f==='clienteAprovou'&&v){d.historico=hist(p,'A cliente aprovou o resumo');if(p.status==='orcamento'){d.status='aprovado';d.historico.push({em:Date.now(),t:'Etapa: Aguardando sinal'})}}save(sel,d)}
});
document.addEventListener('dragstart',e=>{const c=e.target.closest?.('.kc');if(!c)return;drag=c.dataset.id;e.dataTransfer.setData('text/plain',drag);e.dataTransfer.effectAllowed='move'});
document.addEventListener('dragend',()=>{setTimeout(()=>drag=null,50);document.querySelectorAll('.colk.over').forEach(x=>x.classList.remove('over'))});
document.addEventListener('dragover',e=>{const c=e.target.closest?.('.colk');if(!c||!drag)return;e.preventDefault();document.querySelectorAll('.colk.over').forEach(x=>x!==c&&x.classList.remove('over'));c.classList.add('over')});
document.addEventListener('drop',e=>{const c=e.target.closest?.('.colk');if(!c||!drag)return;e.preventDefault();const p=S.pedidos.find(x=>x.id===drag);drag=null;if(p)setStatus(p,c.dataset.col)});
addEventListener('hashchange',()=>{if(modalOpen){modalOpen=false;$('#modal').innerHTML=''}render();scrollTo(0,0)});


// ===== 15-dados-e-fotos.js
// ===== Versão própria (Firebase): login, dados, fotos, vitrine e cópia de segurança =====
let impMsg='',fs=null,uid=null,instalarEvt=null,viFoto='',viEdit=null;const FOTOS_UP={};S.vitrine=[];S.receitas=S.receitas||[];S.recfotos=S.recfotos||[];S.loja=null;
const linkVitrine=()=>location.origin+'/';
function fire(pr){pr.catch(e=>toast('Não consegui salvar'+(e&&e.code?' ('+e.code+')':'')));return Promise.resolve()}
function wDoc(r){return{id:r.id,set:(d,o)=>fire(o?r.set(d,o):r.set(d)),update:d=>fire(r.update(d)),delete:()=>fire(r.delete()),onSnapshot:(a,b)=>r.onSnapshot(a,b),get:()=>r.get()}}
function wCol(c){return{doc:id=>wDoc(id?c.doc(id):c.doc()),add:d=>{const r=c.doc();fire(r.set(d));return Promise.resolve(wDoc(r))},onSnapshot:(a,b)=>c.onSnapshot(a,b),get:()=>c.get()}}
const base=()=>'usuarios/'+uid;

// Fotos: reduzidas no aparelho e guardadas no próprio banco (plano grátis)
function reduzir(file,max=1280,q=.8){return new Promise((ok,no)=>{const u=URL.createObjectURL(file),im=new Image();im.onerror=()=>{URL.revokeObjectURL(u);no(new Error('foto'))};im.onload=()=>{let k=Math.min(1,max/Math.max(im.width,im.height)),d='';for(let i=0;i<6;i++){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);d=c.toDataURL('image/jpeg',q);if(d.length<800000)break;k*=.8;q=Math.max(.55,q-.08)}URL.revokeObjectURL(u);ok(d)};im.src=u})}
const assetsFB={async upload(file){const data=await reduzir(file);const r=fs.collection(base()+'/fotos').doc();FOTOS_UP[r.id]=data;fire(r.set({data,criado:Date.now()}));return{id:r.id}},async delete(id){delete FOTOS_UP[id];if(/^[0-9a-f]{32}$/.test(id))return;return fire(fs.collection(base()+'/fotos').doc(id).delete())}};

// Copia o pedido pronto, abre o assistente de IA que a dona escolheu e recebe a resposta de volta
function pedirAoAssistente(input,opts={}){return new Promise(ok=>{
  const n=(opts.images||[]).length,copiar=()=>navigator.clipboard.writeText(input).then(()=>true).catch(()=>false);
  const d=document.createElement('div');d.className='modal';d.id='cl-dlg';d.style.zIndex=65;
  d.innerHTML=`<div class="box" role="dialog" aria-modal="true" aria-label="Pedir ao assistente"><div class="ph"><h2>Pedir ao assistente</h2></div>
   <ol class="along"><li id="cl-c">Copiando o pedido…</li><li>Abra o assistente, cole numa conversa nova${n?` e anexe ${n>1?'os '+n+' prints':'o print'}`:''} e envie.</li><li>Copie a resposta inteira e cole aqui embaixo.</li></ol>
   <div class="row">${/^https:\/\/[^\s"<>]+$/.test(cfg.linkIA||'')?`<a class="btn gold" href="${esc(cfg.linkIA)}" target="_blank" rel="noopener">Abrir o assistente</a>`:''}<button class="btn ghost" id="cl-again">Copiar de novo</button></div>
   <details style="margin-top:12px" ${cfg.linkIA?'':'open'}><summary class="note" style="cursor:pointer">Endereço do seu assistente</summary><input id="cl-l" type="url" inputmode="url" placeholder="https://… (guarda para abrir com um toque)" value="${esc(cfg.linkIA||'')}"></details>
   <label style="margin-top:14px;display:block">Resposta do assistente<textarea id="cl-r" style="min-height:130px"></textarea></label>
   <div class="row" style="margin-top:12px;justify-content:flex-end"><button class="btn ghost" id="cl-x">Cancelar</button><button class="btn gold" id="cl-ok">Usar resposta</button></div></div>`;
  document.body.appendChild(d);const q=s=>d.querySelector(s),fim=v=>{d.remove();ok(v)};
  const st=r=>{q('#cl-c').textContent=r?'O pedido já está copiado.':'Toque em "Copiar de novo" para copiar o pedido.'};
  copiar().then(st);q('#cl-l').onchange=async()=>{const v=q('#cl-l').value.trim();if(v&&!/^https:\/\/[^\s"<>]+$/.test(v))return toast('O endereço começa com https://');await saveCfg('linkIA',v)};q('#cl-again').onclick=()=>copiar().then(r=>{st(r);toast(r?'Pedido copiado':'Não consegui copiar')});
  q('#cl-x').onclick=()=>fim(null);q('#cl-ok').onclick=()=>{const t=q('#cl-r').value.trim();if(!t){q('#cl-r').focus();return toast('Cole a resposta primeiro')}fim(t)};
})}

// ---- Fotos inteiras, em fileiras: escolhe quantas por linha para fechar a largura sem cortar nada
const RAZAO=new Map();
function justificar(){document.querySelectorAll('.just').forEach(g=>{
  const F=[...g.children],W=g.clientWidth-1;if(!F.length||W<60)return;
  const cs=getComputedStyle(g),gap=parseFloat(cs.columnGap)||0,alvo=Math.min(+g.dataset.alvo||320,W<500?250:999);
  const it=F.map(f=>{const im=f.querySelector('img'),c=getComputedStyle(f);if(im&&im.naturalWidth)RAZAO.set(im.src,im.naturalWidth/im.naturalHeight);else if(im&&!im.dataset.jj){im.dataset.jj=1;im.loading='eager';im.addEventListener('load',justificar,{once:true})}
    return{f,r:im&&RAZAO.get(im.src)||1,p:parseFloat(c.paddingLeft)+parseFloat(c.paddingRight)}});
  const n=it.length,alt=(i,j)=>{let s=0,p=(j-i-1)*gap;for(let k=i;k<j;k++){s+=it[k].r;p+=it[k].p}return(W-p)/s};
  const custo=(i,j)=>{const h=alt(i,j);if(h<=0)return 1e6;let c=Math.abs(Math.log(h/alvo));for(let k=i;k<j;k++)if(it[k].r*h<150)c+=.35;return c+.08};
  const C=[0],V=[0];for(let j=1;j<=n;j++){C[j]=1e9;for(let i=0;i<j;i++){const c=C[i]+custo(i,j);if(c<C[j]){C[j]=c;V[j]=i}}}
  for(let j=n;j>0;j=V[j]){const h=Math.min(alt(V[j],j),alvo*1.9);for(let k=V[j];k<j;k++)it[k].f.style.width=Math.floor((it[k].r*h+it[k].p)*100)/100+'px'}
})}
new ResizeObserver(()=>justificar()).observe(document.querySelector('main'));


// ===== 16-conta-e-copia.js
// ---- Ajustes: conta, loja e cópia de segurança
function painelConta(){
  return `<div class="panel"><h2>Sua conta</h2><div class="acct"><div class="av">P</div><div><b style="font-weight:600">${esc(quem?.nome||'Paula')}</b><div class="note">${esc(quem?.email||'')}</div></div></div>
  <p class="note" style="margin:14px 0 0">Só esta conta abre o ateliê. O login fica salvo neste aparelho até você sair.</p>
  <div class="row" style="margin-top:12px"><button class="btn ghost sm" data-act="trocarSenha">Trocar senha</button><button class="btn ghost sm" data-act="sair">Sair da conta</button>${instalarEvt?'<button class="btn gold sm" data-act="instalar">Instalar como aplicativo</button>':''}</div>
  ${instalarEvt||matchMedia('(display-mode:standalone)').matches?'':'<p class="note" style="margin-top:12px">Para ter o ícone no celular: menu do navegador, depois "Adicionar à tela inicial" ou "Instalar aplicativo".</p>'}</div>`;
}
// ---- Aparelhos onde a conta está aberta
S.aparelhos=[];
const APARELHO=(()=>{let i='';try{i=localStorage.getItem('noe-aparelho')||'';if(!/^[a-z0-9]{12,40}$/.test(i)){i=[...crypto.getRandomValues(new Uint8Array(12))].map(x=>x.toString(36).padStart(2,'0')).join('').slice(0,20);localStorage.setItem('noe-aparelho',i)}}catch(_){i='semmemoria000'}return i})();
const nomeAparelho=()=>{const u=navigator.userAgentData,tipo=matchMedia('(max-width:900px)').matches?'Celular':'Computador';return tipo+(u&&u.platform?' '+u.platform:'')+(matchMedia('(display-mode:standalone)').matches?' (aplicativo)':'')};
function registrarAparelho(){
  if(!window.NOE_EXEMPLO)try{localStorage.setItem('noe-dona','1')}catch(_){}
  const r=fs.doc(base()+'/aparelhos/'+APARELHO);let primeiro=true;
  r.onSnapshot(s=>{if(s.metadata.fromCache)return;const d=s.exists?s.data():{};if(d.desconectar){EXTRA_ACT.sair();return}
    if(primeiro){primeiro=false;fire(r.set({nome:nomeAparelho(),desde:d.desde||Date.now(),visto:Date.now()},{merge:true}))}},()=>{});
  fs.collection(base()+'/aparelhos').onSnapshot(s=>{S.aparelhos=s.docs.map(d=>({id:d.id,...d.data()}));if(loaded&&!modalOpen&&!busy&&location.hash==='#ajustes'&&!/INPUT|TEXTAREA/.test(document.activeElement?.tagName||''))render()},()=>{});
}
function painelAparelhos(){
  const L=[...S.aparelhos].sort((a,b)=>(b.visto||0)-(a.visto||0));
  return `<div class="panel"><h2>Aparelhos conectados</h2><p class="note" style="margin-top:-6px">Cada um continua logado até você sair nele ou desconectar aqui.</p><div class="lst">${L.map(a=>`<div class="r"><div><b style="font-weight:600">${esc(a.nome||'Aparelho')}</b><small>${a.id===APARELHO?'Este aparelho':a.desconectar?'Sai assim que abrir o ateliê':'Visto em '+esc(new Date(num(a.visto)).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}))}</small></div>${a.id===APARELHO||a.desconectar?'':`<button class="btn ghost sm" data-act="desconectar" data-id="${esc(a.id)}">Desconectar</button>`}</div>`).join('')||'<div class="note">Registrando este aparelho…</div>'}</div>
  <p class="note" style="margin-top:10px">Perdeu um aparelho? Desconecte aqui e troque a senha também.</p></div>`;
}
function painelLoja(){
  const L=S.loja||{},u=linkVitrine();
  return `<div class="panel loja2"><div><h2>Contato da vitrine</h2><p class="note" style="margin-top:-6px">Sem número, o botão da vitrine leva para o Instagram.</p>
  <div class="form"><label>WhatsApp que recebe os pedidos<input id="lj-wa" type="tel" inputmode="tel" placeholder="33 99999-9999" value="${esc(L.whatsapp||'')}"></label><label>Instagram<input id="lj-ig" value="${esc(L.instagram||'@noeartes.croche')}"></label>
  <label class="full">Recado no topo da vitrine<textarea id="lj-txt" style="min-height:80px">${esc(L.texto||TXT_LOJA)}</textarea></label></div>
  <div class="row" style="margin-top:12px"><button class="btn gold sm" data-act="salvarLoja">Salvar</button><button class="btn ghost sm" data-act="copiarLink">${ic('copy')}Copiar link</button><a class="btn ghost sm" href="/" target="_blank">Abrir vitrine</a></div></div>
  <div><h2>QR code</h2><div class="row" style="align-items:center"><img alt="QR code da vitrine" width="150" height="150" style="background:#fff;padding:6px;border-radius:6px" src="/icones/qr.svg"><span class="note">${esc(u)}<br>Este QR code abre a vitrine. Dá para imprimir na etiqueta.</span></div></div></div>`;
}
function painelBackup(){
  return `<div class="panel"><h2>Cópia de segurança</h2><p class="note" style="margin-top:-6px">Baixe uma cópia de vez em quando. "Importar" traz de volta uma cópia ou os dados do sistema antigo.</p>
  <div class="row"><button class="btn ghost sm" data-act="exportar">Baixar cópia</button><label class="btn ghost sm" style="cursor:pointer">Importar arquivo<input id="imp-file" type="file" accept=".json,application/json" hidden></label></div><p class="note" id="imp-msg">${esc(impMsg)}</p></div>`;
}
const COLS=['pedidos','clientes','materiais','despesas','modelos','tendencias','receitas','recfotos'];
async function exportar(){
  const out={app:'noeartes',versao:2,exportadoEm:new Date().toISOString(),colecoes:{},vitrine:{},loja:S.loja||{}};
  for(const c of COLS){out.colecoes[c]={};for(const d of S[c]||[]){const {id,...r}=d;out.colecoes[c][id]=r}}
  out.colecoes.fotos={};for(const [k,v] of Object.entries(FOTOS_UP))out.colecoes.fotos[k]={data:v};
  out.colecoes.pdfs={};if([...S.pedidos,...S.receitas].some(d=>pdfsDe(d).length))try{toast('Juntando os PDFs…');for(const d of (await fs.collection(base()+'/pdfs').get()).docs)out.colecoes.pdfs[d.id]=d.data()}catch(_){return toast('Sem internet para copiar os PDFs. Tente de novo conectada.')}
  out.colecoes.config={geral:cfg,tendencias:tInfo};for(const {id,...r} of S.vitrine)out.vitrine[id]=r;
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(out)],{type:'application/json'}));a.download='noeartes-copia-'+iso(today())+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);saveCfg('copiaEm',Date.now());
}
const VIT_CAMPOS=['nome','cat','cor','preco','prazo','desc','ativo','ordem','foto','fotos','atualizado'];
const so=(d,L)=>Object.fromEntries(Object.entries(d||{}).filter(([k])=>L.includes(k)));
async function importar(file){
  const diz=v=>{impMsg=v;document.querySelectorAll('#imp-msg').forEach(e=>e.textContent=v)};diz('Lendo o arquivo…');
  try{const j=JSON.parse(await file.text());if(j.app!=='noeartes'||!j.colecoes)throw new Error('este arquivo não é do Nó e Artes');
    const L=[];for(const [c,docs] of Object.entries(j.colecoes)){if(![...COLS,'config','fotos','pdfs'].includes(c))continue;for(const [id,d] of Object.entries(docs||{}))if(/^[\w.~:@+-]{1,200}$/.test(id))L.push([base()+'/'+c+'/'+id,d])}
    for(const [id,d] of Object.entries(j.vitrine||{}))if(/^[\w-]{1,200}$/.test(id))L.push(['vitrine/'+id,so(d,VIT_CAMPOS)]);
    if(j.loja&&Object.keys(j.loja).length)L.push(['loja/info',so(j.loja,['whatsapp','instagram','texto'])]);
    let b=fs.batch(),k=0,peso=0;
    for(const [p,d] of L){const t=JSON.stringify(d).length;if(k&&(k>=300||peso+t>4e6)){await b.commit();b=fs.batch();k=peso=0}b.set(fs.doc(p),d);k++;peso+=t}
    if(k)await b.commit();diz(L.length+' itens importados.');toast('Dados importados')}
  catch(e){diz('Não consegui importar: '+(e&&e.message||'arquivo inválido'))}
}
const convite=()=>{let n;try{n=localStorage.getItem('noe-sem-app')}catch(_){}return instalarEvt&&!n?`<div class="panel" style="margin-bottom:26px"><h2>Nó e Artes como aplicativo</h2><p style="margin:6px 0 14px">Fica com ícone na tela inicial e abre sem internet.</p><div class="row"><button class="btn gold" data-act="instalar">Instalar</button><button class="btn ghost" data-act="semApp">Agora não</button></div></div>`:''};
const avisoCopia=()=>S.pedidos.length&&cfg.copiaEm&&Date.now()-cfg.copiaEm>30*864e5?`<div class="panel" style="margin-bottom:26px"><h2>Hora de guardar uma cópia</h2><p style="margin:6px 0 14px">Faz mais de 30 dias desde a última. O arquivo fica no seu computador.</p><button class="btn gold" data-act="exportar">Baixar cópia</button></div>`:'';
const boasVindas=()=>!ehDona({email:quem?.email})||cfg.semAviso||S.pedidos.length||S.receitas.length?'':`<div class="panel" style="margin-bottom:26px"><h2>Traga seus dados do sistema antigo</h2><p style="margin:6px 0 14px">Escolha o arquivo <b>noeartes-dados.json</b> que o assistente te mandou. Seus pedidos, receitas e tendências aparecem aqui na hora.</p><label class="btn gold" style="cursor:pointer;display:inline-flex">Escolher arquivo<input id="imp-file" type="file" accept=".json,application/json" hidden></label> <button class="btn ghost" data-act="semAviso">Não preciso importar</button><p class="note" style="margin-top:10px">Só você vê este aviso.</p><p class="note" id="imp-msg">${esc(impMsg)}</p></div>`;


// ===== 17-vitrine.js
// ---- Vitrine (gestão)
const TXT_LOJA='Bolsas, acessórios e peças para a casa, feitos um a um em Governador Valadares. Escolha o que gostou e me chame para combinar cor, tamanho e prazo.';
const VCORES=[['#2f3d86','Azul'],['#7a2e3a','Vinho'],['#e0563f','Coral'],['#f3c02e','Amarelo'],['#8fcc34','Verde-limão'],['#1f5148','Verde-escuro'],['#bba3e3','Lilás'],['#f0a7b8','Rosa']];
const vSrc=x=>x.foto||(x.fotos||[])[0]||'';
function vVitrine(){
  const L=[...S.vitrine].sort((a,b)=>(a.ordem||0)-(b.ordem||0)),on=L.filter(x=>x.ativo).length;
  $('#app').innerHTML=top('Vitrine',L.length?`${on} de ${L.length} peças aparecendo para as clientes.`:'O que as clientes veem pelo link.',`<div class="row"><button class="btn ghost" data-act="copiarLink">${ic('copy')}Copiar link</button><button class="btn gold" data-act="novaVitrine">${ic('plus')}Nova peça</button></div>`)+
  `<div class="just mural">${L.map(x=>`<figure>${vSrc(x)?`<img src="${esc(vSrc(x))}" alt="${esc(x.nome)}" loading="lazy" style="${x.ativo?'':'opacity:.45'}">`:''}<h3 style="display:flex;gap:8px;align-items:center"><i style="width:14px;height:14px;border-radius:50%;flex:none;background:${esc(x.cor||VCORES[0][0])}"></i>${esc(x.nome)}</h3><p>${x.preco?'A partir de '+brl(x.preco):'Preço sob consulta'}</p>
   <label class="chk" style="color:#3b2a2a"><input type="checkbox" data-vit="${esc(x.id)}" ${x.ativo?'checked':''}>Aparece na vitrine</label><button class="plink" data-act="editVitrine" data-id="${esc(x.id)}">Editar peça</button></figure>`).join('')}</div>
  <div style="margin-top:34px">${painelLoja()}</div>`;
}
function mVitrine(id){
  const x=S.vitrine.find(v=>v.id===id)||{ativo:true,cor:VCORES[S.vitrine.length%8][0]};viEdit=id||null;viFoto='';
  modal(`<div class="ph"><h2>${id?'Editar peça':'Nova peça na vitrine'}</h2><button class="btn ghost icon" data-act="fechar" aria-label="Fechar">${ic('x')}</button></div>
  <div class="form"><label class="full">Nome<input id="vi-nome" value="${esc(x.nome||'')}"></label>
  <label>Categoria<select id="vi-cat">${['Bolsa','Acessório','Casa','Presente','Outro'].map(c=>`<option ${x.cat===c?'selected':''}>${c}</option>`).join('')}</select></label>
  <label>Preço a partir de (R$)<input id="vi-preco" type="number" inputmode="decimal" value="${esc(x.preco||'')}" placeholder="Vazio: sob consulta"></label>
  <label>Prazo<input id="vi-prazo" value="${esc(x.prazo||'2 a 3 semanas')}"></label>
  <label>Cor da faixa<select id="vi-cor">${VCORES.map(([v,l])=>`<option value="${v}" ${x.cor===v?'selected':''}>${l}</option>`).join('')}</select></label>
  <label class="full">Descrição<textarea id="vi-desc" style="min-height:80px">${esc(x.desc||'')}</textarea></label>
  <div class="full"><label class="drop">${vSrc(x)?'Trocar a foto':'Escolher a foto'}<input id="vi-foto" type="file" accept="image/*"></label><img id="vi-prev" alt="" style="max-width:160px;margin-top:8px;${vSrc(x)?'':'display:none'}" src="${esc(vSrc(x))}"></div>
  <label class="chk full"><input type="checkbox" id="vi-ativo" ${x.ativo?'checked':''}>Aparece na vitrine</label></div>
  <div class="row" style="margin-top:16px;justify-content:space-between">${id?`<button class="btn danger sm" data-act="delVitrine" data-id="${esc(id)}">Excluir</button>`:'<span></span>'}<button class="btn gold" data-act="salvarVitrine">Salvar</button></div>`);
}
const vitCol=()=>fs.collection('vitrine');
const semearVitrine=()=>PECAS.forEach((p,i)=>fire(vitCol().doc(p.id).set({nome:p.nome,cat:p.cat,desc:p.txt,cor:p.cor,preco:p.id==='camille'?150:0,prazo:'2 a 3 semanas',foto:fsrc(p.fotos[0]),fotos:p.fotos.map(fsrc),ativo:true,ordem:i,atualizado:Date.now()})));
const EXTRA_ACT={...PDF_ACT,
  desconectar:(b,id)=>{if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Confirmar?';return}fire(fs.doc(base()+'/aparelhos/'+id).set({desconectar:true},{merge:true}));toast('Vai sair assim que abrir')},
  semApp:()=>{try{localStorage.setItem('noe-sem-app','1')}catch(_){}render()},
  semAviso:async()=>{await saveCfg('semAviso',true);render()},
  sair:async()=>{ // sai e apaga deste aparelho a cópia dos dados
    const u0=uid;uid=null;try{localStorage.removeItem('noe-dona')}catch(_){}try{if(u0)await Promise.race([fs.doc('usuarios/'+u0+'/aparelhos/'+APARELHO).delete(),new Promise(r=>setTimeout(r,1500))])}catch(_){}try{await firebase.auth().signOut();await fs.terminate();await fs.clearPersistence()}catch(_){}location.replace('/atelie')},
  trocarSenha:()=>firebase.auth().sendPasswordResetEmail(quem.email).then(()=>toast('Mandei um link para '+quem.email)).catch(()=>toast('Não consegui mandar o e-mail agora')),
  instalar:async()=>{if(!instalarEvt)return;instalarEvt.prompt();await instalarEvt.userChoice;instalarEvt=null;render()},
  novaVitrine:()=>mVitrine(''),editVitrine:(b,id)=>mVitrine(id),
  salvarVitrine:()=>{const nome=$('#vi-nome').value.trim();if(!nome)return toast('Escreva o nome');
    const d={nome,cat:$('#vi-cat').value,cor:$('#vi-cor').value,preco:num($('#vi-preco').value),prazo:$('#vi-prazo').value.trim(),desc:$('#vi-desc').value.trim(),ativo:$('#vi-ativo').checked,atualizado:Date.now()};
    if(viFoto){d.foto=viFoto;d.fotos=[]}if(!viEdit)d.ordem=S.vitrine.length;
    fire((viEdit?vitCol().doc(viEdit):vitCol().doc()).set(d,{merge:true}));toast('Salvo');fechar()},
  delVitrine:(b,id)=>{if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Confirmar exclusão';return}fire(vitCol().doc(id).delete());toast('Excluída');fechar()},
  copiarLink:()=>cop(linkVitrine()),
  salvarLoja:()=>{const w=$('#lj-wa').value.trim(),n=w.replace(/\D/g,'').length;if(w&&(n<10||n>13))return toast('Confira o número com DDD');const d={whatsapp:w,instagram:$('#lj-ig').value.trim(),texto:$('#lj-txt').value.trim()};S.loja=d;fire(fs.doc('loja/info').set(d));toast('Vitrine salva')},
  exportar:()=>exportar()
};
function EXTRA_CHANGE(t){
  if(pdfChange(t))return true;
  if(t.id==='vi-foto'){if(t.files[0])reduzir(t.files[0],1100,.8).then(d=>{viFoto=d;const p=$('#vi-prev');p.src=d;p.style.display=''}).catch(()=>toast('Não consegui ler a foto'));return true}
  if(t.id==='imp-file'){if(t.files[0])importar(t.files[0]);return true}
  if(t.dataset.vit){fire(vitCol().doc(t.dataset.vit).update({ativo:t.checked}));return true}
  return false;
}


// ===== 18-novidades-e-limpeza.js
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


// ===== 19-entrada.js
// ---- Entrada
const ERROS={'auth/invalid-action-code':'Este link já foi usado ou não vale mais. Tente entrar; se não der, peça um novo e use o e-mail mais recente.','auth/expired-action-code':'Este link venceu. Peça um novo.','auth/invalid-credential':'E-mail ou senha não conferem. Se esqueceu, peça um link em "Esqueci a senha".','auth/wrong-password':'A senha não confere.','auth/user-not-found':'Ainda não há conta com este e-mail. Use "Criar minha senha".','auth/email-already-in-use':'Esta conta já existe. Entre com a sua senha ou peça uma nova em "Esqueci a senha".','auth/weak-password':'A senha precisa ter pelo menos 10 caracteres.','auth/too-many-requests':'Muitas tentativas seguidas. Espere alguns minutos.','auth/network-request-failed':'Sem internet agora. Conecte e tente de novo.','auth/invalid-email':'Confira o e-mail.','auth/configuration-not-found':'O login ainda não foi ligado no Firebase.','auth/operation-not-allowed':'O login por e-mail e senha ainda não foi ligado no Firebase.'};
const erroTxt=e=>ERROS[e&&e.code]||'Não deu certo agora ('+(e&&e.code||'erro')+').';
const codigo=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].map(b=>b.toString(16).padStart(2,'0')).join('');
const ehDona=async u=>!!window.NOE_EXEMPLO||await codigo(String(u&&u.email||'').toLowerCase())===window.NOE_DONA;
// Lê o link do e-mail, colado inteiro ou aberto direto neste endereço
function lerLink(txt,n=0){try{const q=new URL(String(txt).trim()).searchParams;if(q.get('oobCode'))return{modo:q.get('mode'),cod:q.get('oobCode')};for(const k of ['link','q','url'])if(q.get(k)&&n<3)return lerLink(q.get(k),n+1)}catch(_){}return null}
let codSenha='';
async function usarLink(l){const A=firebase.auth();
  if(l.modo==='resetPassword'){await A.verifyPasswordResetCode(l.cod);codSenha=l.cod;return telaLogin('nova')}
  if(l.modo!=='verifyEmail')throw{code:'auth/invalid-action-code'};
  await A.applyActionCode(l.cod);const u=A.currentUser;if(u){await u.reload();await A.currentUser.getIdToken(true);if(A.currentUser.emailVerified&&await ehDona(A.currentUser))return abrir(A.currentUser)}
  telaLogin('entrar','E-mail confirmado. Agora é só entrar.',true)}
const campoLink=()=>`<label>Link do e-mail<input id="lg-link" type="url" inputmode="url" autocomplete="off" placeholder="Cole o link aqui"><small>Se o link abrir com erro, copie o endereço dele e cole aqui.</small></label>`;
function telaLogin(modo='entrar',msg='',ok=false){
  let el=$('#login');if(!el){el=document.createElement('div');el.id='login';document.body.appendChild(el)}
  const mail=esc($('#lg-mail')?.value||'');
  const T={entrar:['Entrar no ateliê','Entrar'],criar:['Criar minha senha','Criar conta'],esqueci:['Esqueci a senha','Mandar link'],nova:['Nova senha','Salvar senha']}[modo]||['Confirme sua conta','Já confirmei'];
  el.innerHTML=`<div class="lg-foto"><img src="/fotos/19ad285bd8148eff6d2afb2fd554917c.jpg" alt=""></div>
  <form class="lg-form" novalidate><a class="lg-marca" href="/"><svg><use href="#logo"/></svg><b>Nó e Artes</b></a><h1>${T[0]}</h1>
  ${modo==='verificar'?`<p>Mandei um link para <b>${esc(firebase.auth().currentUser?.email||'')}</b>. Abra o e-mail, toque no link e volte aqui. Se não achar, olhe no spam.</p>${campoLink()}`:modo==='nova'?'':`<label>E-mail<input id="lg-mail" type="email" autocomplete="username" required value="${mail}"></label>`}
  ${modo==='esqueci'?campoLink():''}${['entrar','criar','nova'].includes(modo)?`<label>Senha<input id="lg-senha" type="password" autocomplete="${modo!=='entrar'?'new-password':'current-password'}" minlength="${modo==='entrar'?6:10}" required>${modo!=='entrar'?'<small>Pelo menos 10 caracteres.</small>':''}</label>`:''}
  <p class="lg-msg ${ok?'ok':''}" role="status">${esc(msg)}</p><button class="btn gold" type="submit">${T[1]}</button>
  <div class="lg-alt">${modo==='entrar'?'<button type="button" data-lg="esqueci">Esqueci a senha</button>':modo==='verificar'?'<button type="button" data-lg="reenviar">Mandar o link de novo</button><button type="button" data-lg="sair">Usar outra conta</button>':'<button type="button" data-lg="entrar">Voltar para entrar</button>'}</div></form>`;
  const A=firebase.auth(),diz=(m,o)=>{const p=el.querySelector('.lg-msg');p.textContent=m;p.className='lg-msg'+(o?' ok':'')};
  el.querySelectorAll('[data-lg]').forEach(b=>b.onclick=async()=>{const k=b.dataset.lg;
    if(k==='sair')return A.signOut();
    if(k==='reenviar'){try{await A.currentUser.sendEmailVerification({url:location.origin+'/atelie'});diz('Link enviado de novo.',true)}catch(e){diz(erroTxt(e))}return}
    telaLogin(k)});
  el.querySelector('form').onsubmit=async ev=>{ev.preventDefault();const bt=el.querySelector('[type=submit]');bt.disabled=true;
    try{
      const colado=$('#lg-link')?.value.trim();if(colado){const l=lerLink(colado);if(!l)return diz('Não reconheci este link. Copie o endereço inteiro, desde o https.');return await usarLink(l)}
      if(modo==='nova'){const s=$('#lg-senha').value;if(s.length<10)return diz(ERROS['auth/weak-password']);await A.confirmPasswordReset(codSenha,s);codSenha='';return telaLogin('entrar','Senha trocada. Agora é só entrar.',true)}
      if(modo==='verificar'){const u=A.currentUser;await u.reload();if(!A.currentUser.emailVerified)return diz('Ainda não recebi a confirmação. Toque no link do e-mail primeiro.');await u.getIdToken(true);return abrir(A.currentUser)}
      const m=$('#lg-mail').value.trim().toLowerCase(),s=$('#lg-senha')?.value||'';if(!m)return diz('Escreva o e-mail.');
      // acesso de teste: abre só o modo de exemplo, com dados inventados; não existe conta no banco
      if(modo==='entrar'&&m==='teste123'&&s==='teste123')return location.assign('/atelie?exemplo');
      if(modo==='esqueci'){await A.sendPasswordResetEmail(m);return diz('Se houver conta com este e-mail, o link chega em alguns minutos.',true)}
      if(modo==='criar'){if(!await ehDona({email:m}))return diz('Este ateliê é particular: só o e-mail da dona pode criar conta.');if(s.length<10)return diz(ERROS['auth/weak-password']);
        const c=await A.createUserWithEmailAndPassword(m,s);await c.user.sendEmailVerification({url:location.origin+'/atelie'}).catch(()=>{});return}
      if(!s)return diz('Escreva a senha.');await A.signInWithEmailAndPassword(m,s);
    }catch(e){diz(erroTxt(e))}finally{bt.disabled=false}};
}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();instalarEvt=e;if(loaded&&!modalOpen&&!busy&&['','#painel','#ajustes'].includes(location.hash))render()});

function abrir(u){
  $('#login')?.remove();if(uid)return;uid=u.uid;
  quem={nome:'Paula Bretas',email:u.email||''};
  db={collection:n=>wCol(fs.collection(base()+'/'+n)),doc:p=>wDoc(fs.doc(base()+'/'+p))};
  registrarAparelho();assets=assetsFB;sample=true;imgOk=true;
  mcp={callTool:(s,t,a)=>{const f=x=>x.replace(/[-:]/g,'');const u=new URL('https://calendar.google.com/calendar/render');u.search=new URLSearchParams({action:'TEMPLATE',text:a.summary,dates:f(a.startTime)+'/'+f(a.endTime),ctz:'America/Sao_Paulo'});window.open(u,'_blank','noopener');return Promise.resolve()}};
  const quiet=()=>{const ae=document.activeElement;return busy||modalOpen||pdfV.ed||(ae&&(ae.dataset?.f||ae.dataset?.cfg||['m-txt','busca','rq','lj-wa','lj-ig','lj-txt'].includes(ae.id))&&ae.tagName!=='SELECT')};
  const timer=setTimeout(()=>{if(!loaded)$('#app').innerHTML='<div class="empty"><b>Os dados ainda não chegaram</b>Confira a internet e abra de novo.</div>'},12000);
  const rr=()=>{if(loaded&&!quiet())render()};
  const erro=err=>{clearTimeout(timer);$('#app').innerHTML='<div class="empty"><b>Não consegui abrir os pedidos</b>'+esc(err.code)+'</div>'};
  db.doc('config/geral').onSnapshot(s=>{cfg={...DEF,...(s.exists?s.data():{})};rr()},()=>{});
  db.doc('config/tendencias').onSnapshot(s=>{tInfo=s.exists?s.data():{};rr()},()=>{});
  for(const c of ['clientes','materiais','despesas','modelos','receitas','recfotos'])col(c).onSnapshot(s=>{S[c]=s.docs.map(d=>({id:d.id,...d.data()}));if(!s.metadata.fromCache)LIDAS.add(c);rr()},()=>{});
  let leu=false;col('tendencias').onSnapshot(s=>{S.tendencias=s.docs.map(d=>({id:d.id,...d.data()}));if(!leu&&!s.metadata.fromCache){leu=true;setTimeout(buscarNovidades,1500);setTimeout(limparFotos,9000)}if(!s.metadata.fromCache)LIDAS.add('tendencias');rr()},()=>{});
  fs.collection(base()+'/fotos').onSnapshot(s=>{S.fotos=s.docs.map(d=>{const x=d.data();FOTOS_UP[d.id]=x.data;return{id:d.id,criado:x.criado}});if(!s.metadata.fromCache)LIDAS.add('fotos');rr()},()=>{});
  let semeou=false;vitCol().onSnapshot(s=>{S.vitrine=s.docs.map(d=>({id:d.id,...d.data()}));if(!s.metadata.fromCache)LIDAS.add('vitrine');
    if(!semeou&&!s.metadata.fromCache){semeou=true;if(s.empty)fs.doc('loja/info').get().then(l=>{if(!l.exists){semearVitrine();fire(fs.doc('loja/info').set({whatsapp:'',instagram:'@noeartes.croche',texto:TXT_LOJA}))}}).catch(()=>{})}rr()},()=>{});
  fs.doc('loja/info').onSnapshot(s=>{S.loja=s.exists?s.data():{};rr()},()=>{});
  col('pedidos').onSnapshot(s=>{clearTimeout(timer);loaded=true;S.pedidos=s.docs.map(d=>({id:d.id,...d.data()}));if(!s.metadata.fromCache)LIDAS.add('pedidos');if(!quiet())render()},erro);
}
(async()=>{
  render();
  if(!window.NOE_EXEMPLO&&'serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js',{scope:'/'}).catch(()=>{});
  firebase.initializeApp(window.NOE_FIREBASE);fs=firebase.firestore();
  if(window.NOE_EMULADOR){firebase.auth().useEmulator('http://127.0.0.1:9099');fs.useEmulator('127.0.0.1',8080)}
  try{await fs.enablePersistence({synchronizeTabs:true})}catch(_){}
  firebase.auth().languageCode='pt-BR';
  let doLink=/[?&]oobCode=/.test(location.search)?lerLink(location.href):null;if(doLink)history.replaceState(null,'','/atelie');
  firebase.auth().onAuthStateChanged(async u=>{
    if(doLink){const l=doLink;doLink=null;telaLogin('entrar','Conferindo o link…',true);try{return await usarLink(l)}catch(e){return telaLogin(u&&!u.emailVerified?'verificar':'entrar',erroTxt(e))}}
    if(!u){if(uid)return location.reload();if(!loaded)telaLogin();return}
    if(!await ehDona(u)){await firebase.auth().signOut();return telaLogin('entrar','Esta conta não tem acesso a este ateliê.')}
    if(!u.emailVerified)return telaLogin('verificar');
    abrir(u);if(window.NOE_EXEMPLO){const f=document.createElement('div');f.className='fx-ex';f.textContent='Modo de exemplo: dados inventados, nada fica salvo';document.body.appendChild(f)}
  });
})();

}
