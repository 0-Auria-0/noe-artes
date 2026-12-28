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

