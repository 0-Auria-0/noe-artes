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
