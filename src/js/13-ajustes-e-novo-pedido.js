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

