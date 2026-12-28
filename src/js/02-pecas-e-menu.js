const FOTO={bolsaOmbro:'/fotos/0c0b5280cd6c25894e40d20584f3d402.jpg',bolsaMesa:'/fotos/19ad285bd8148eff6d2afb2fd554917c.jpg',bolsaDet:'/fotos/20a08f3ee7b8d110717a0ae4c79ffe24.jpg',bolsaLook:'/fotos/586c7529fffd81522ba27bc8c550f587.jpg',xuxinha:'/fotos/6759090209ce6a23766a18bb5c375e9a.jpg',portaCopos:'/fotos/1a6dd2f799735a570df71e91fd9cede0.jpg',girassois:'/fotos/71b99e22f43cb1634bf269d4361c4371.jpg',sapoCima:'/fotos/0fd02deed8c69b94afd6bf8b6497806e.jpg',sapo:'/fotos/d09f342e914db2c21c4d28ff7ba3f17c.jpg'};
const PECAS=[
 {id:'camille',cor:'#2f3d86',nome:'Bolsa Camille',cat:'Bolsa',txt:'Fio de malha azul-noite, fecho dourado e pompom de tiras. A peça que abriu as encomendas da Nó e Artes.',fotos:['bolsaOmbro','bolsaLook','bolsaMesa','bolsaDet']},
 {id:'sapo',cor:'#8fcc34',nome:'Porta-trecos sapinho',cat:'Casa',txt:'Pratinho em espiral com olhos bordados e língua vermelha.',fotos:['sapo','sapoCima']},
 {id:'girassois',cor:'#f3c02e',nome:'Centro de mesa girassóis',cat:'Casa',txt:'Miolo branco, borda caramelo e uma roda de girassóis.',fotos:['girassois']},
 {id:'xuxinha',cor:'#bba3e3',nome:'Xuxinha lilás e verde',cat:'Acessório',txt:'Base lilás com babado verde de fio brilhante.',fotos:['xuxinha']},
 {id:'porta',cor:'#1f5148',nome:'Porta-copos coração',cat:'Casa',txt:'Verde com brilho dourado e acabamento lilás.',fotos:['portaCopos']}];
const fsrc=k=>FOTO[k]||k;
const fotoSrc=id=>FOTOS_UP[id]||(/^[0-9a-f]{32}$/.test(id)?'/fotos/'+id+'.jpg':'/icones/icone-192.png');
const urlFoto=u=>typeof u!=='string'?null:/^\/_blob\/[\w-]+$/.test(u)?fotoSrc(u.slice(7)):/^(\/fotos\/[\w-]+\.jpg|https:\/\/raw\.githubusercontent\.com\/0-Auria-0\/[\w.\/-]+\.jpg)$/i.test(u)?u:null;
function vPecas(){const [f,...r]=PECAS;
 $('#app').innerHTML=top('Feito no ateliê','As peças que já saíram das suas mãos, para mostrar às clientes e lembrar do que você já sabe fazer.',`<a class="btn ghost" href="#receitas">Ver receitas</a>`)+
 `<article class="feat"><div class="just" data-alvo="380">${f.fotos.map((k,i)=>`<figure><img src="${fsrc(k)}" alt="${esc(f.nome)}, foto ${i+1}" data-act="zoom" data-cap="${esc(f.nome)}"></figure>`).join('')}</div>
 <div class="txt"><div><h2>${esc(f.nome)}</h2><p>${esc(f.txt)}</p></div><div class="row" style="align-items:flex-start;gap:8px"><button class="btn gold" data-act="novo">${ic('plus')}Nova encomenda desta</button><button class="btn ghost" data-act="postIdeia" data-id="${esc(f.id)}">${ic('spark')}Ideia de post</button></div></div></article>
 <div class="sech"><h2>Outras peças</h2><span class="note">${r.length} peças · toque para ampliar</span></div>
 <div class="just mural">${r.flatMap(p=>p.fotos.map((k,i)=>`<figure data-act="zoom" data-src="${fsrc(k)}" data-cap="${esc(p.nome)}"><img src="${fsrc(k)}" alt="${esc(p.nome)}" loading="lazy">${i?'':`<h3>${esc(p.nome)}</h3><p>${esc(p.cat)} · ${esc(p.txt)}</p><button class="plink" data-act="postIdeia" data-id="${esc(p.id)}">${ic('spark')}Ideia de post</button>`}</figure>`)).join('')}</div>`;
}
function zoom(src,cap){const z=document.createElement('div');z.className='zoom';z.innerHTML=`<figure style="margin:0;text-align:center"><img src="${src}" alt="${esc(cap||'Foto da peça')}"><figcaption>${esc(cap||'')}</figcaption></figure>`;z.onclick=()=>z.remove();document.body.appendChild(z)}
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('.zoom').forEach(z=>z.remove())});
document.addEventListener('click',e=>{const t=e.target.closest('[data-act="zoom"]');if(t){e.stopPropagation();zoom(t.dataset.src||t.getAttribute('src')||t.querySelector('img').src,t.dataset.cap)}},true);
const NAV=[['painel','Painel','home','--lilas'],['pedidos','Pedidos','board','--tang'],['tendencias','Em alta','flame','--rosa'],['receitas','Receitas','chart','--tang'],['pecas','Portfólio','img','--rosa'],['vitrine','Vitrine','users','--sol'],null,['materiais','Materiais e caixa','yarn','--sol'],['ajustes','Ajustes','set','--azul']];
const GRP={pedidos:[['pedidos','Quadro e lista'],['agenda','Calendário'],['clientes','Clientes']],receitas:[['receitas','Receitas'],['modelos','Modelos'],['ferramentas','Ferramentas']],materiais:[['materiais','Materiais'],['financeiro','Caixa']]};
const PAI={agenda:'pedidos',clientes:'pedidos',pedido:'pedidos',modelos:'receitas',ferramentas:'receitas',receita:'receitas',financeiro:'materiais'};
const subnav=v=>{const g=GRP[PAI[v]||v];return g&&g.some(x=>x[0]===v)?`<nav class="subnav" aria-label="Seções">${g.map(([k,l])=>`<a href="#${k}" class="${k===v?'on':''}">${l}</a>`).join('')}</nav>`:''};
function nav(v){
  const on=k=>v===k||PAI[v]===k;
  const ct={pedidos:S.pedidos.filter(p=>ATIVOS.includes(p.status)).length,materiais:baixos().length,tendencias:S.tendencias.filter(t=>!t.status||t.status==='nova').length};
  $('#sidenav').innerHTML=NAV.map(n=>n?`<a href="#${n[0]}" title="${n[1]}" style="--nc:var(${n[3]})" class="${on(n[0])?'on':''}">${ic(n[2])}<span class="lbl">${n[1]}</span>${ct[n[0]]?`<span class="ct">${ct[n[0]]}</span>`:''}</a>`:'<div class="sep"></div>').join('');
  $('#bnav').innerHTML=`<a href="#painel" class="${on('painel')?'on':''}">${ic('home')}Painel</a><a href="#pedidos" class="${on('pedidos')?'on':''}">${ic('board')}Pedidos</a><a href="#" class="plus" data-act="novo" aria-label="Novo pedido"><span>${ic('plus')}</span></a><a href="#tendencias" class="${on('tendencias')?'on':''}">${ic('flame')}Em alta</a><a href="#" data-act="mais" class="${['pecas','vitrine','receitas','receita','agenda','clientes','materiais','financeiro','modelos','ajustes'].includes(v)?'on':''}">${ic('list')}Mais</a>`;
}
const VIEWS={vitrine:vVitrine,ferramentas:vFerramentas,pecas:vPecas,receitas:vReceitas,receita:vReceita,tendencias:vTendencias,painel:vPainel,pedidos:vPedidos,pedido:vPedido,clientes:vClientes,agenda:vAgenda,materiais:vMateriais,financeiro:vFinanceiro,modelos:vModelos,ajustes:vAjustes};
function render(){
  let v=(location.hash||'#painel').slice(1);if(v==='receita'&&!recItem(selRec))v='receitas';if(!VIEWS[v]||(v==='pedido'&&!S.pedidos.find(p=>p.id===sel)))v=v==='pedido'?'pedidos':'painel';
  nav(v);clearInterval(ticker);
  if(!loaded){$('#app').innerHTML='<div class="empty">Abrindo o ateliê…</div>';return}
  VIEWS[v]();justificar();montarPdf();if(v==='painel'){const w=convite()+avisoCopia()+boasVindas();if(w)$('#app .top')?$('#app .top').insertAdjacentHTML('afterend',w):$('#app').insertAdjacentHTML('afterbegin',w)}const sn=subnav(v);if(sn){const t=$('#app .top');if(t)t.insertAdjacentHTML('afterend',sn)}
}
const top=(t,s,btn=true)=>`<div class="top"><div><h1>${t}</h1>${s?`<p>${s}</p>`:''}</div>${btn===true?`<button class="btn gold" data-act="novo">${ic('plus')}Novo pedido</button>`:btn||''}</div>`;

