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
  if(a==='apagar'){if(b.dataset.ok){await col('pedidos').doc(p.id).delete();sel=null;location.hash='#pedidos';toast('Pedido apagado')}else{b.dataset.ok=1;b.textContent='Confirmar?'}return}
  if(a==='agenda'){const d=entregaDe(p)||iso(prazo(p).sab),m=$('#ag-msg');m.textContent='Abrindo o Google Agenda…';
    try{await mcp.callTool('Google Calendar','create_event',{summary:`Entrega Nó e Artes: ${p.peca||'peça'} · ${p.cliente||''}`,startTime:d+'T09:00:00',endTime:d+'T10:00:00',description:`Valor: ${brl(preco(p).final)} · Sinal: ${brl(preco(p).sinal)}${p.sinalPago?' (pago)':' (não pago)'}\nContato: ${p.contato||'—'}`});await save(p.id,{eventoCriado:true});toast('Confira e salve no Google Agenda')}
    catch(err){const c=err&&err.code;m.textContent=c==='server_not_connected'?'Conecte o Google Agenda em o assistente → Configurações → Conectores.':c==='needs_reauth'?'Reconecte o Google Agenda em o assistente → Configurações → Conectores.':c==='approval_required'||c==='not_in_manifest'?'É preciso permitir o Google Agenda para este site.':'Não consegui criar o evento: '+(err&&err.message||'erro')}return}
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

