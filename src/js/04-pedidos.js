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

