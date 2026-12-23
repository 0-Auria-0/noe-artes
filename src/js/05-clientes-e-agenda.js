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

