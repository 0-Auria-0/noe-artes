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
const EXTRA_ACT={...PDF_ACT,
  desconectar:(b,id)=>{if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Confirmar?';return}fire(fs.doc(base()+'/aparelhos/'+id).set({desconectar:true},{merge:true}));toast('Vai sair assim que abrir')},
  semApp:()=>{try{localStorage.setItem('noe-sem-app','1')}catch(_){}render()},
  semAviso:async()=>{await saveCfg('semAviso',true);render()},
  sair:async()=>{ // sai e apaga deste aparelho a cópia dos dados
    const u0=uid;uid=null;try{localStorage.removeItem('noe-dona')}catch(_){}try{if(u0)await Promise.race([fs.doc('usuarios/'+u0+'/aparelhos/'+APARELHO).delete(),new Promise(r=>setTimeout(r,1500))])}catch(_){}try{await firebase.auth().signOut();await fs.terminate();await fs.clearPersistence()}catch(_){}location.replace('/atelie')},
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
  if(pdfChange(t))return true;
  if(t.id==='vi-foto'){if(t.files[0])reduzir(t.files[0],1100,.8).then(d=>{viFoto=d;const p=$('#vi-prev');p.src=d;p.style.display=''}).catch(()=>toast('Não consegui ler a foto'));return true}
  if(t.id==='imp-file'){if(t.files[0])importar(t.files[0]);return true}
  if(t.dataset.vit){fire(vitCol().doc(t.dataset.vit).update({ativo:t.checked}));return true}
  return false;
}

