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

