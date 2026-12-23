// ===== Versão própria (Firebase): login, dados, fotos, vitrine e cópia de segurança =====
let impMsg='',fs=null,uid=null,instalarEvt=null,viFoto='',viEdit=null,FEED=[];const FOTOS_UP={};S.vitrine=[];S.receitas=S.receitas||[];S.recfotos=S.recfotos||[];S.loja=null;
const linkVitrine=()=>location.origin+'/';
function fire(pr){pr.catch(e=>toast('Não consegui salvar'+(e&&e.code?' ('+e.code+')':'')));return Promise.resolve()}
function wDoc(r){return{id:r.id,set:(d,o)=>fire(o?r.set(d,o):r.set(d)),update:d=>fire(r.update(d)),delete:()=>fire(r.delete()),onSnapshot:(a,b)=>r.onSnapshot(a,b),get:()=>r.get()}}
function wCol(c){return{doc:id=>wDoc(id?c.doc(id):c.doc()),add:d=>{const r=c.doc();fire(r.set(d));return Promise.resolve(wDoc(r))},onSnapshot:(a,b)=>c.onSnapshot(a,b),get:()=>c.get()}}
const base=()=>'usuarios/'+uid;

// Fotos: reduzidas no aparelho e guardadas no próprio banco (plano grátis)
function reduzir(file,max=1280,q=.8){return new Promise((ok,no)=>{const u=URL.createObjectURL(file),im=new Image();im.onerror=()=>{URL.revokeObjectURL(u);no(new Error('foto'))};im.onload=()=>{let k=Math.min(1,max/Math.max(im.width,im.height)),d='';for(let i=0;i<6;i++){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);d=c.toDataURL('image/jpeg',q);if(d.length<800000)break;k*=.8;q=Math.max(.55,q-.08)}URL.revokeObjectURL(u);ok(d)};im.src=u})}
const assetsFB={async upload(file){const data=await reduzir(file);const r=fs.collection(base()+'/fotos').doc();FOTOS_UP[r.id]=data;fire(r.set({data,criado:Date.now()}));return{id:r.id}},async delete(id){delete FOTOS_UP[id];if(/^[0-9a-f]{32}$/.test(id))return;return fire(fs.collection(base()+'/fotos').doc(id).delete())}};

// O assistente fora do assistente: copia o pedido pronto, abre o assistente e recebe a resposta de volta
function pedirAoAssistente(input,opts={}){return new Promise(ok=>{
  const n=(opts.images||[]).length,copiar=()=>navigator.clipboard.writeText(input).then(()=>true).catch(()=>false);
  const d=document.createElement('div');d.className='modal';d.id='cl-dlg';d.style.zIndex=65;
  d.innerHTML=`<div class="box" role="dialog" aria-modal="true" aria-label="Pedir ao assistente"><div class="ph"><h2>Pedir ao assistente</h2></div>
   <ol class="along"><li id="cl-c">Copiando o pedido…</li><li>Abra o assistente, cole numa conversa nova${n?` e anexe ${n>1?'os '+n+' prints':'o print'}`:''} e envie.</li><li>Copie a resposta inteira e cole aqui embaixo.</li></ol>
   <div class="row"><a class="btn gold" href="https://assistente.example" target="_blank" rel="noopener">Abrir o assistente</a><button class="btn ghost" id="cl-again">Copiar de novo</button></div>
   <label style="margin-top:14px;display:block">Resposta do assistente<textarea id="cl-r" style="min-height:130px"></textarea></label>
   <div class="row" style="margin-top:12px;justify-content:flex-end"><button class="btn ghost" id="cl-x">Cancelar</button><button class="btn gold" id="cl-ok">Usar resposta</button></div></div>`;
  document.body.appendChild(d);const q=s=>d.querySelector(s),fim=v=>{d.remove();ok(v)};
  const st=r=>{q('#cl-c').textContent=r?'O pedido já está copiado.':'Toque em "Copiar de novo" para copiar o pedido.'};
  copiar().then(st);q('#cl-again').onclick=()=>copiar().then(r=>{st(r);toast(r?'Pedido copiado':'Não consegui copiar')});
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

// ---- Ajustes: conta, loja e cópia de segurança
function painelConta(){
  return `<div class="panel"><h2>Sua conta</h2><div class="acct"><div class="av">P</div><div><b style="font-weight:600">${esc(quem?.nome||'Paula')}</b><div class="note">${esc(quem?.email||'')}</div></div></div>
  <p class="note" style="margin:14px 0 0">Só esta conta abre o ateliê. O login fica salvo neste aparelho até você sair.</p>
  <div class="row" style="margin-top:12px"><button class="btn ghost sm" data-act="trocarSenha">Trocar senha</button><button class="btn ghost sm" data-act="sair">Sair</button>${instalarEvt?'<button class="btn gold sm" data-act="instalar">Instalar como aplicativo</button>':''}</div>
  ${instalarEvt||matchMedia('(display-mode:standalone)').matches?'':'<p class="note" style="margin-top:12px">Para ter o ícone no celular: menu do navegador, depois "Adicionar à tela inicial" ou "Instalar aplicativo".</p>'}</div>`;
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
  out.colecoes.config={geral:cfg,tendencias:tInfo};for(const {id,...r} of S.vitrine)out.vitrine[id]=r;
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(out)],{type:'application/json'}));a.download='noeartes-copia-'+iso(today())+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}
async function importar(file){
  const diz=v=>{impMsg=v;document.querySelectorAll('#imp-msg').forEach(e=>e.textContent=v)};diz('Lendo o arquivo…');
  try{const j=JSON.parse(await file.text());if(j.app!=='noeartes'||!j.colecoes)throw new Error('este arquivo não é do Nó e Artes');
    const L=[];for(const [c,docs] of Object.entries(j.colecoes)){if(![...COLS,'config','fotos'].includes(c))continue;for(const [id,d] of Object.entries(docs||{}))if(/^[\w.~:@+-]{1,200}$/.test(id))L.push([base()+'/'+c+'/'+id,d])}
    for(const [id,d] of Object.entries(j.vitrine||{}))if(/^[\w-]{1,200}$/.test(id))L.push(['vitrine/'+id,d]);
    let b=fs.batch(),k=0,peso=0;
    for(const [p,d] of L){const t=JSON.stringify(d).length;if(k&&(k>=300||peso+t>4e6)){await b.commit();b=fs.batch();k=peso=0}b.set(fs.doc(p),d);k++;peso+=t}
    if(k)await b.commit();diz(L.length+' itens importados.');toast('Dados importados')}
  catch(e){diz('Não consegui importar: '+(e&&e.message||'arquivo inválido'))}
}
const convite=()=>{let n;try{n=localStorage.getItem('noe-sem-app')}catch(_){}return instalarEvt&&!n?`<div class="panel" style="margin-bottom:26px"><h2>Nó e Artes como aplicativo</h2><p style="margin:6px 0 14px">Fica com ícone na tela inicial e abre sem internet.</p><div class="row"><button class="btn gold" data-act="instalar">Instalar</button><button class="btn ghost" data-act="semApp">Agora não</button></div></div>`:''};
const boasVindas=()=>!ehDona({email:quem?.email})||cfg.semAviso||S.pedidos.length||S.receitas.length?'':`<div class="panel" style="margin-bottom:26px"><h2>Traga seus dados do sistema antigo</h2><p style="margin:6px 0 14px">Escolha o arquivo <b>noeartes-dados.json</b> que o assistente te mandou. Seus pedidos, receitas e tendências aparecem aqui na hora.</p><label class="btn gold" style="cursor:pointer;display:inline-flex">Escolher arquivo<input id="imp-file" type="file" accept=".json,application/json" hidden></label> <button class="btn ghost" data-act="semAviso">Não preciso importar</button><p class="note" style="margin-top:10px">Só você vê este aviso.</p><p class="note" id="imp-msg">${esc(impMsg)}</p></div>`;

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
const EXTRA_ACT={
  semApp:()=>{try{localStorage.setItem('noe-sem-app','1')}catch(_){}render()},
  semAviso:async()=>{await saveCfg('semAviso',true);render()},
  sair:()=>firebase.auth().signOut().then(()=>location.reload()),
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
  if(t.id==='vi-foto'){if(t.files[0])reduzir(t.files[0],1100,.8).then(d=>{viFoto=d;const p=$('#vi-prev');p.src=d;p.style.display=''}).catch(()=>toast('Não consegui ler a foto'));return true}
  if(t.id==='imp-file'){if(t.files[0])importar(t.files[0]);return true}
  if(t.dataset.vit){fire(vitCol().doc(t.dataset.vit).update({ativo:t.checked}));return true}
  return false;
}

// Tendências novas do agente semanal: arquivo público que entra no ateliê sozinho
// Uma vez por dia: apaga fotos enviadas que nenhum pedido, receita ou peça usa mais (com 2 dias de folga)
const LIDAS=new Set();S.fotos=[];
function limparFotos(){
  if(!['pedidos','receitas','recfotos','tendencias','modelos','vitrine','fotos'].every(c=>LIDAS.has(c)))return;
  const hoje=iso(today());if(cfg.limpezaEm===hoje)return;
  const usado=JSON.stringify([S.pedidos,S.receitas,S.recfotos,S.tendencias,S.modelos,S.vitrine]);
  for(const f of S.fotos)if(f.criado&&Date.now()-f.criado>2*864e5&&!usado.includes(f.id)){delete FOTOS_UP[f.id];fire(fs.doc(base()+'/fotos/'+f.id).delete())}
  for(const r of S.recfotos)if(!(r.ids||[]).length)fire(fs.doc(base()+'/recfotos/'+r.id).delete());
  cfg={...cfg,limpezaEm:hoje};fire(fs.doc(base()+'/config/geral').set({limpezaEm:hoje},{merge:true}));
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

// ---- Entrada
const ERROS={'auth/invalid-action-code':'Este link já foi usado ou não vale mais. Tente entrar; se não der, peça um novo e use o e-mail mais recente.','auth/expired-action-code':'Este link venceu. Peça um novo.','auth/invalid-credential':'E-mail ou senha não conferem. Se é o seu primeiro acesso, use "Criar minha senha".','auth/wrong-password':'A senha não confere.','auth/user-not-found':'Ainda não há conta com este e-mail. Use "Criar minha senha".','auth/email-already-in-use':'Esta conta já existe. Entre com a sua senha ou peça uma nova em "Esqueci a senha".','auth/weak-password':'A senha precisa ter pelo menos 8 caracteres.','auth/too-many-requests':'Muitas tentativas seguidas. Espere alguns minutos.','auth/network-request-failed':'Sem internet agora. Conecte e tente de novo.','auth/invalid-email':'Confira o e-mail.','auth/configuration-not-found':'O login ainda não foi ligado no Firebase.','auth/operation-not-allowed':'O login por e-mail e senha ainda não foi ligado no Firebase.'};
const erroTxt=e=>ERROS[e&&e.code]||'Não deu certo agora ('+(e&&e.code||'erro')+').';
const ehDona=u=>String(u&&u.email||'').toLowerCase()===window.NOE_DONA;
// Lê o link do e-mail, colado inteiro ou aberto direto neste endereço
function lerLink(txt,n=0){try{const q=new URL(String(txt).trim()).searchParams;if(q.get('oobCode'))return{modo:q.get('mode'),cod:q.get('oobCode')};for(const k of ['link','q','url'])if(q.get(k)&&n<3)return lerLink(q.get(k),n+1)}catch(_){}return null}
let codSenha='';
async function usarLink(l){const A=firebase.auth();
  if(l.modo==='resetPassword'){await A.verifyPasswordResetCode(l.cod);codSenha=l.cod;return telaLogin('nova')}
  if(l.modo!=='verifyEmail')throw{code:'auth/invalid-action-code'};
  await A.applyActionCode(l.cod);const u=A.currentUser;if(u){await u.reload();await A.currentUser.getIdToken(true);if(A.currentUser.emailVerified&&ehDona(A.currentUser))return abrir(A.currentUser)}
  telaLogin('entrar','E-mail confirmado. Agora é só entrar.',true)}
const campoLink=()=>`<label>Link do e-mail<input id="lg-link" type="url" inputmode="url" autocomplete="off" placeholder="Cole o link aqui"><small>Se o link abrir com erro, copie o endereço dele e cole aqui.</small></label>`;
function telaLogin(modo='entrar',msg='',ok=false){
  let el=$('#login');if(!el){el=document.createElement('div');el.id='login';document.body.appendChild(el)}
  const mail=esc($('#lg-mail')?.value||'');
  const T={entrar:['Entrar no ateliê','Entrar'],criar:['Criar minha senha','Criar conta'],esqueci:['Esqueci a senha','Mandar link'],nova:['Nova senha','Salvar senha']}[modo]||['Confirme sua conta','Já confirmei'];
  el.innerHTML=`<div class="lg-foto"><img src="/fotos/19ad285bd8148eff6d2afb2fd554917c.jpg" alt=""></div>
  <form class="lg-form" novalidate><a class="lg-marca" href="/"><svg><use href="#logo"/></svg><b>Nó e Artes</b></a><h1>${T[0]}</h1>
  ${modo==='verificar'?`<p>Mandei um link para <b>${esc(firebase.auth().currentUser?.email||'')}</b>. Abra o e-mail, toque no link e volte aqui. Se não achar, olhe no spam.</p>${campoLink()}`:modo==='nova'?'':`<label>E-mail<input id="lg-mail" type="email" autocomplete="username" required value="${mail}"></label>`}
  ${modo==='esqueci'?campoLink():''}${['entrar','criar','nova'].includes(modo)?`<label>Senha<input id="lg-senha" type="password" autocomplete="${modo!=='entrar'?'new-password':'current-password'}" minlength="8" required>${modo!=='entrar'?'<small>Pelo menos 8 caracteres.</small>':''}</label>`:''}
  <p class="lg-msg ${ok?'ok':''}" role="status">${esc(msg)}</p><button class="btn gold" type="submit">${T[1]}</button>
  <div class="lg-alt">${modo==='entrar'?'<button type="button" data-lg="criar">Primeiro acesso: criar minha senha</button><button type="button" data-lg="esqueci">Esqueci a senha</button>':modo==='verificar'?'<button type="button" data-lg="reenviar">Mandar o link de novo</button><button type="button" data-lg="sair">Usar outra conta</button>':'<button type="button" data-lg="entrar">Voltar para entrar</button>'}</div></form>`;
  const A=firebase.auth(),diz=(m,o)=>{const p=el.querySelector('.lg-msg');p.textContent=m;p.className='lg-msg'+(o?' ok':'')};
  el.querySelectorAll('[data-lg]').forEach(b=>b.onclick=async()=>{const k=b.dataset.lg;
    if(k==='sair')return A.signOut();
    if(k==='reenviar'){try{await A.currentUser.sendEmailVerification({url:location.origin+'/atelie'});diz('Link enviado de novo.',true)}catch(e){diz(erroTxt(e))}return}
    telaLogin(k)});
  el.querySelector('form').onsubmit=async ev=>{ev.preventDefault();const bt=el.querySelector('[type=submit]');bt.disabled=true;
    try{
      const colado=$('#lg-link')?.value.trim();if(colado){const l=lerLink(colado);if(!l)return diz('Não reconheci este link. Copie o endereço inteiro, desde o https.');return await usarLink(l)}
      if(modo==='nova'){const s=$('#lg-senha').value;if(s.length<8)return diz(ERROS['auth/weak-password']);await A.confirmPasswordReset(codSenha,s);codSenha='';return telaLogin('entrar','Senha trocada. Agora é só entrar.',true)}
      if(modo==='verificar'){const u=A.currentUser;await u.reload();if(!A.currentUser.emailVerified)return diz('Ainda não recebi a confirmação. Toque no link do e-mail primeiro.');await u.getIdToken(true);return abrir(A.currentUser)}
      const m=$('#lg-mail').value.trim().toLowerCase(),s=$('#lg-senha')?.value||'';if(!m)return diz('Escreva o e-mail.');
      if(modo==='esqueci'){await A.sendPasswordResetEmail(m);return diz('Se houver conta com este e-mail, o link chega em alguns minutos.',true)}
      if(modo==='criar'){if(m!==window.NOE_DONA)return diz('Este ateliê é particular: só o e-mail da dona pode criar conta.');if(s.length<8)return diz(ERROS['auth/weak-password']);
        const c=await A.createUserWithEmailAndPassword(m,s);await c.user.sendEmailVerification({url:location.origin+'/atelie'}).catch(()=>{});return}
      if(!s)return diz('Escreva a senha.');await A.signInWithEmailAndPassword(m,s);
    }catch(e){diz(erroTxt(e))}finally{bt.disabled=false}};
}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();instalarEvt=e;if(loaded&&!modalOpen&&!busy&&['','#painel','#ajustes'].includes(location.hash))render()});

function abrir(u){
  $('#login')?.remove();if(uid)return;uid=u.uid;
  quem={nome:'Paula Bretas',email:u.email||''};
  db={collection:n=>wCol(fs.collection(base()+'/'+n)),doc:p=>wDoc(fs.doc(base()+'/'+p))};
  assets=assetsFB;sample=true;imgOk=true;
  mcp={callTool:(s,t,a)=>{const f=x=>x.replace(/[-:]/g,'');const u=new URL('https://calendar.google.com/calendar/render');u.search=new URLSearchParams({action:'TEMPLATE',text:a.summary,dates:f(a.startTime)+'/'+f(a.endTime),ctz:'America/Sao_Paulo'});window.open(u,'_blank','noopener');return Promise.resolve()}};
  const quiet=()=>{const ae=document.activeElement;return busy||modalOpen||(ae&&(ae.dataset?.f||ae.dataset?.cfg||['m-txt','busca','rq','lj-wa','lj-ig','lj-txt'].includes(ae.id))&&ae.tagName!=='SELECT')};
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
    if(!u){if(uid)return location.reload();return telaLogin()}
    if(!ehDona(u)){await firebase.auth().signOut();return telaLogin('entrar','Esta conta não tem acesso a este ateliê.')}
    if(!u.emailVerified)return telaLogin('verificar');
    abrir(u);if(window.NOE_EXEMPLO){const f=document.createElement('div');f.className='fx-ex';f.textContent='Modo de exemplo: dados inventados, nada fica salvo';document.body.appendChild(f)}
  });
})();
}
