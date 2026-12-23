// ===== Versão própria (Firebase): login, dados, fotos, vitrine e cópia de segurança =====
let impMsg='',fs=null,uid=null,instalarEvt=null,viFoto='',viEdit=null;const FOTOS_UP={};S.vitrine=[];S.receitas=S.receitas||[];S.recfotos=S.recfotos||[];S.loja=null;
const linkVitrine=()=>location.origin+'/';
function fire(pr){pr.catch(e=>toast('Não consegui salvar'+(e&&e.code?' ('+e.code+')':'')));return Promise.resolve()}
function wDoc(r){return{id:r.id,set:(d,o)=>fire(o?r.set(d,o):r.set(d)),update:d=>fire(r.update(d)),delete:()=>fire(r.delete()),onSnapshot:(a,b)=>r.onSnapshot(a,b),get:()=>r.get()}}
function wCol(c){return{doc:id=>wDoc(id?c.doc(id):c.doc()),add:d=>{const r=c.doc();fire(r.set(d));return Promise.resolve(wDoc(r))},onSnapshot:(a,b)=>c.onSnapshot(a,b),get:()=>c.get()}}
const base=()=>'usuarios/'+uid;

// Fotos: reduzidas no aparelho e guardadas no próprio banco (plano grátis)
function reduzir(file,max=1280,q=.8){return new Promise((ok,no)=>{const u=URL.createObjectURL(file),im=new Image();im.onerror=()=>{URL.revokeObjectURL(u);no(new Error('foto'))};im.onload=()=>{let k=Math.min(1,max/Math.max(im.width,im.height)),d='';for(let i=0;i<6;i++){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);d=c.toDataURL('image/jpeg',q);if(d.length<800000)break;k*=.8;q=Math.max(.55,q-.08)}URL.revokeObjectURL(u);ok(d)};im.src=u})}
const assetsFB={async upload(file){const data=await reduzir(file);const r=fs.collection(base()+'/fotos').doc();FOTOS_UP[r.id]=data;fire(r.set({data,criado:Date.now()}));return{id:r.id}},async delete(id){delete FOTOS_UP[id];if(/^[0-9a-f]{32}$/.test(id))return;return fire(fs.collection(base()+'/fotos').doc(id).delete())}};

// Copia o pedido pronto, abre o assistente de IA que a dona escolheu e recebe a resposta de volta
function pedirAoAssistente(input,opts={}){return new Promise(ok=>{
  const n=(opts.images||[]).length,copiar=()=>navigator.clipboard.writeText(input).then(()=>true).catch(()=>false);
  const d=document.createElement('div');d.className='modal';d.id='cl-dlg';d.style.zIndex=65;
  d.innerHTML=`<div class="box" role="dialog" aria-modal="true" aria-label="Pedir ao assistente"><div class="ph"><h2>Pedir ao assistente</h2></div>
   <ol class="along"><li id="cl-c">Copiando o pedido…</li><li>Abra o assistente, cole numa conversa nova${n?` e anexe ${n>1?'os '+n+' prints':'o print'}`:''} e envie.</li><li>Copie a resposta inteira e cole aqui embaixo.</li></ol>
   <div class="row">${/^https:\/\/[^\s"<>]+$/.test(cfg.linkIA||'')?`<a class="btn gold" href="${esc(cfg.linkIA)}" target="_blank" rel="noopener">Abrir o assistente</a>`:''}<button class="btn ghost" id="cl-again">Copiar de novo</button></div>
   <details style="margin-top:12px" ${cfg.linkIA?'':'open'}><summary class="note" style="cursor:pointer">Endereço do seu assistente</summary><input id="cl-l" type="url" inputmode="url" placeholder="https://… (guarda para abrir com um toque)" value="${esc(cfg.linkIA||'')}"></details>
   <label style="margin-top:14px;display:block">Resposta do assistente<textarea id="cl-r" style="min-height:130px"></textarea></label>
   <div class="row" style="margin-top:12px;justify-content:flex-end"><button class="btn ghost" id="cl-x">Cancelar</button><button class="btn gold" id="cl-ok">Usar resposta</button></div></div>`;
  document.body.appendChild(d);const q=s=>d.querySelector(s),fim=v=>{d.remove();ok(v)};
  const st=r=>{q('#cl-c').textContent=r?'O pedido já está copiado.':'Toque em "Copiar de novo" para copiar o pedido.'};
  copiar().then(st);q('#cl-l').onchange=async()=>{const v=q('#cl-l').value.trim();if(v&&!/^https:\/\/[^\s"<>]+$/.test(v))return toast('O endereço começa com https://');await saveCfg('linkIA',v)};q('#cl-again').onclick=()=>copiar().then(r=>{st(r);toast(r?'Pedido copiado':'Não consegui copiar')});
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

