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

