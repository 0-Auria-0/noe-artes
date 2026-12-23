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


