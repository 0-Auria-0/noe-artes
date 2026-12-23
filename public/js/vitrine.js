(()=>{
const $=s=>document.querySelector(s),F=i=>'/fotos/'+i+'.jpg';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const brl=n=>(Number(n)||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL',minimumFractionDigits:n%1?2:0});
const CORES=['#2f3d86','#8fcc34','#f3c02e','#bba3e3','#1f5148','#e0563f','#7a2e3a','#f0a7b8'];
// Peças que aparecem até o ateliê mandar a lista dele
const PADRAO=[
 {id:'camille',nome:'Bolsa Camille',cor:'#2f3d86',preco:150,desc:'Fio de malha azul-noite, fecho dourado e pompom de tiras. A peça que abriu as encomendas da Nó e Artes.',fotos:['0c0b5280cd6c25894e40d20584f3d402','586c7529fffd81522ba27bc8c550f587','19ad285bd8148eff6d2afb2fd554917c','20a08f3ee7b8d110717a0ae4c79ffe24'].map(F)},
 {id:'sapo',nome:'Porta-trecos sapinho',cor:'#8fcc34',desc:'Pratinho em espiral com olhos bordados e língua vermelha.',fotos:['d09f342e914db2c21c4d28ff7ba3f17c','0fd02deed8c69b94afd6bf8b6497806e'].map(F)},
 {id:'girassois',nome:'Centro de mesa girassóis',cor:'#f3c02e',desc:'Miolo branco, borda caramelo e uma roda de girassóis.',fotos:['71b99e22f43cb1634bf269d4361c4371'].map(F)},
 {id:'xuxinha',nome:'Xuxinha lilás e verde',cor:'#bba3e3',desc:'Base lilás com babado verde de fio brilhante.',fotos:['6759090209ce6a23766a18bb5c375e9a'].map(F)},
 {id:'porta',nome:'Porta-copos coração',cor:'#1f5148',desc:'Verde com brilho dourado e acabamento lilás.',fotos:['1a6dd2f799735a570df71e91fd9cede0'].map(F)}];
let itens=[],pronta=false,loja={},sac=[];const vendo={};
// A lista fica guardada neste aparelho por 7 dias, contados da última mudança
let obs='';
try{const g=JSON.parse(localStorage.getItem('noe-sacola')||'[]'),L=Array.isArray(g)?g:g&&Date.now()-g.em<7*864e5?g.ids:[];sac=Array.isArray(L)?L.filter(x=>typeof x==='string'):[]}catch(_){}
const guarda=()=>{try{sac.length?localStorage.setItem('noe-sacola',JSON.stringify({ids:sac,em:Date.now()})):localStorage.removeItem('noe-sacola')}catch(_){}};
const claro=c=>{const n=parseInt(c.slice(1),16),l=(n>>16)*.299+(n>>8&255)*.587+(n&255)*.114;return l>140};
const figs=x=>{const f=(x.fotos||[]).filter(Boolean);return f.length?f:x.foto?[x.foto]:[]};
const msg=()=>'Olá! Vi a vitrine da Nó e Artes e tenho interesse em:\n'+itens.filter(x=>sac.includes(x.id)).map(x=>'• '+x.nome).join('\n')+(obs.trim()?'\n\n'+obs.trim():'')+'\n\nPode me passar o orçamento e o prazo?';
const igUser=()=>String(loja.instagram||'noeartes.croche').replace(/^@/,'').replace(/[^\w.]/g,'');
function destino(){const d=String(loja.whatsapp||'').replace(/\D/g,'');if(d.length<10)return null;return 'https://wa.me/'+(d.length<=11?'55'+d:d)+'?text='+encodeURIComponent(msg())}
function pecas(){
  if(!pronta){$('#pecas').innerHTML='<section class="como"><p role="status">Abrindo as peças…</p></section>';return}
  if(!itens.length){$('#pecas').innerHTML='<section class="como"><h2>Peças novas a caminho</h2><p>Me chame no Instagram para fazer a sua encomenda.</p></section>';return}
  $('#pecas').innerHTML=itens.map((x,i)=>{const c=/^#[0-9a-f]{6}$/i.test(x.cor||'')?x.cor:CORES[i%8],f=figs(x),v=Math.min(vendo[x.id]||0,Math.max(0,f.length-1)),q=sac.includes(x.id);
   return `<section class="faixa peca" style="--c:${c};--t:${claro(c)?'#241a1c':'#fff'}"><div class="dentro">
    <div class="fotos">${f.length?`<img src="${esc(f[v])}" alt="${esc(x.nome)}" >`:''}${f.length>1?`<div class="minis">${f.map((s,k)=>`<button data-foto="${k}" data-de="${esc(x.id)}" aria-label="Foto ${k+1} de ${f.length}" aria-current="${k===v}"><img src="${esc(s)}" alt=""></button>`).join('')}</div>`:''}</div>
    <div><h2>${esc(x.nome)}</h2>${x.desc?`<p>${esc(x.desc)}</p>`:''}<div class="preco">${Number(x.preco)?`A partir de<b>${brl(x.preco)}</b>`:'<b>Preço sob consulta</b>'}${x.prazo&&x.prazo!=='2 a 3 semanas'?`<span>Prazo: ${esc(x.prazo)}</span>`:''}</div>
    <button class="btn" data-quero="${esc(x.id)}" aria-pressed="${q}">${q?'Escolhida (tirar)':'Quero esta'}</button></div></div></section>`}).join('');
}
function medir(){document.querySelectorAll('.fotos>img').forEach(i=>{const f=()=>{if(i.naturalWidth&&!i.dataset.m){i.dataset.m=1;i.closest('.dentro').style.setProperty('--r',(i.naturalWidth/i.naturalHeight).toFixed(4))}};i.complete?f():i.addEventListener('load',f,{once:true})})}
const fala=t=>{const a=$('#aviso');a.textContent=t;a.hidden=false;clearTimeout(fala.t);fala.t=setTimeout(()=>a.hidden=true,5000)};
function lista(){const L=itens.filter(x=>sac.includes(x.id));
  $('#ls-itens').innerHTML=L.map(x=>{const f=figs(x)[0];return `<li>${f?`<img src="${esc(f)}" alt="">`:'<i></i>'}<div><b>${esc(x.nome)}</b><span>${Number(x.preco)?'A partir de '+brl(x.preco):'Preço sob consulta'}</span></div><button type="button" data-tirar="${esc(x.id)}" aria-label="Tirar ${esc(x.nome)}">Tirar</button></li>`}).join('');
  $('#ls-vazia').hidden=!!L.length;$('#ls-fim').hidden=!L.length}
function mudou(){guarda();document.querySelectorAll('[data-quero]').forEach(b=>{const on=sac.includes(b.dataset.quero);b.setAttribute('aria-pressed',on);b.textContent=on?'Escolhida (tirar)':'Quero esta'});barra()}
function barra(){if(pronta)sac=sac.filter(id=>itens.some(x=>x.id===id));const n=sac.length;$('#bar').hidden=!n;$('#bar-t').textContent=n===1?'Ver 1 peça escolhida':'Ver '+n+' peças escolhidas';lista();
  const w=destino(),g=$('#bar-go');g.href=w||'https://ig.me/m/'+igUser();const g2=$('#ls-go');g2.href=g.href;g2.textContent=g.textContent=w?'Pedir no WhatsApp':'Pedir no Instagram';$('#ig').href='https://www.instagram.com/'+igUser()}
document.addEventListener('click',e=>{
  const m=e.target.closest('[data-foto]');if(m){vendo[m.dataset.de]=+m.dataset.foto;const w=m.closest('.fotos');w.querySelector(':scope>img').src=m.querySelector('img').src;w.querySelectorAll('.minis button').forEach(b=>b.setAttribute('aria-current',b===m));return}
  const q=e.target.closest('[data-quero]');if(q){const id=q.dataset.quero,on=!sac.includes(id);sac=on?[...sac,id]:sac.filter(x=>x!==id);mudou();return}
  const t=e.target.closest('[data-tirar]');if(t){sac=sac.filter(x=>x!==t.dataset.tirar);mudou();(($('#ls-itens button'))||$('#ls-vazia button')).focus();return}
  const D=$('#lista'),ls=e.target.closest('[data-ls]')?.dataset.ls;
  if(ls==='fechar'||e.target===D)return D.close();
  if(ls==='todas'){sac=[];mudou();$('#ls-vazia button').focus();return}
  if(e.target.id==='bar-t'){lista();D.showModal();return}
  if((e.target.id==='bar-go'||e.target.id==='ls-go')&&!destino()&&navigator.clipboard)navigator.clipboard.writeText(msg()).then(()=>{$('#lista').close();fala('Mensagem copiada. É só colar na conversa do Instagram.')}).catch(()=>{})});
$('#ls-obs').addEventListener('input',e=>{obs=e.target.value;barra()});
pecas();medir();barra();
// Lê a vitrine direto do banco, sem carregar a biblioteca do Firebase (a página abre bem mais leve)
const API='https://firestore.googleapis.com/v1/projects/'+window.NOE_FIREBASE.projectId+'/databases/(default)/documents';
const valor=v=>'stringValue' in v?v.stringValue:'integerValue' in v?+v.integerValue:'doubleValue' in v?v.doubleValue:'booleanValue' in v?v.booleanValue:'arrayValue' in v?(v.arrayValue.values||[]).map(valor):null;
const campos=d=>Object.fromEntries(Object.entries(d.fields||{}).map(([k,v])=>[k,valor(v)]));
const pega=(u,b)=>fetch(API+u,b?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}:{}).then(async r=>r.ok?r.json():r.status===404?null:Promise.reject(r.status));
let antes='',lido=0;
function ler(){lido=Date.now();Promise.all([pega('/loja/info'),pega(':runQuery',{structuredQuery:{from:[{collectionId:'vitrine'}],where:{fieldFilter:{field:{fieldPath:'ativo'},op:'EQUAL',value:{booleanValue:true}}}}})]).then(([l,r])=>{
  if(l){loja=campos(l);if(loja.texto)$('#txt').textContent=loja.texto}
  const docs=(r||[]).filter(x=>x.document).map(x=>({id:x.document.name.split('/').pop(),...campos(x.document)}));
  const novo=JSON.stringify(docs);if(pronta&&novo===antes)return barra();pronta=true;antes=novo;itens=l||docs.length?docs.sort((a,b)=>(a.ordem||0)-(b.ordem||0)):PADRAO;pecas();medir();barra()}).catch(()=>{if(!pronta)$('#pecas').innerHTML='<section class="como"><h2>As peças não carregaram</h2><p>Confira a internet e abra de novo, ou me chame no Instagram.</p></section>'});}
ler();
// tirou ou pôs uma peça no ateliê: quem está com a vitrine aberta vê ao voltar para ela, ou em até 2 minutos
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-lido>5000)ler()});setInterval(()=>{if(!document.hidden)ler()},120000);
try{if(localStorage.getItem('noe-dona'))$('#volta').hidden=false}catch(_){}

})();
