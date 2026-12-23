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
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(out)],{type:'application/json'}));a.download='noeartes-copia-'+iso(today())+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);saveCfg('copiaEm',Date.now());
}
async function importar(file){
  const diz=v=>{impMsg=v;document.querySelectorAll('#imp-msg').forEach(e=>e.textContent=v)};diz('Lendo o arquivo…');
  try{const j=JSON.parse(await file.text());if(j.app!=='noeartes'||!j.colecoes)throw new Error('este arquivo não é do Nó e Artes');
    const L=[];for(const [c,docs] of Object.entries(j.colecoes)){if(![...COLS,'config','fotos'].includes(c))continue;for(const [id,d] of Object.entries(docs||{}))if(/^[\w.~:@+-]{1,200}$/.test(id))L.push([base()+'/'+c+'/'+id,d])}
    for(const [id,d] of Object.entries(j.vitrine||{}))if(/^[\w-]{1,200}$/.test(id))L.push(['vitrine/'+id,d]);
    if(j.loja&&Object.keys(j.loja).length)L.push(['loja/info',j.loja]);
    let b=fs.batch(),k=0,peso=0;
    for(const [p,d] of L){const t=JSON.stringify(d).length;if(k&&(k>=300||peso+t>4e6)){await b.commit();b=fs.batch();k=peso=0}b.set(fs.doc(p),d);k++;peso+=t}
    if(k)await b.commit();diz(L.length+' itens importados.');toast('Dados importados')}
  catch(e){diz('Não consegui importar: '+(e&&e.message||'arquivo inválido'))}
}
const convite=()=>{let n;try{n=localStorage.getItem('noe-sem-app')}catch(_){}return instalarEvt&&!n?`<div class="panel" style="margin-bottom:26px"><h2>Nó e Artes como aplicativo</h2><p style="margin:6px 0 14px">Fica com ícone na tela inicial e abre sem internet.</p><div class="row"><button class="btn gold" data-act="instalar">Instalar</button><button class="btn ghost" data-act="semApp">Agora não</button></div></div>`:''};
const avisoCopia=()=>S.pedidos.length&&cfg.copiaEm&&Date.now()-cfg.copiaEm>30*864e5?`<div class="panel" style="margin-bottom:26px"><h2>Hora de guardar uma cópia</h2><p style="margin:6px 0 14px">Faz mais de 30 dias desde a última. O arquivo fica no seu computador.</p><button class="btn gold" data-act="exportar">Baixar cópia</button></div>`:'';
const boasVindas=()=>!ehDona({email:quem?.email})||cfg.semAviso||S.pedidos.length||S.receitas.length?'':`<div class="panel" style="margin-bottom:26px"><h2>Traga seus dados do sistema antigo</h2><p style="margin:6px 0 14px">Escolha o arquivo <b>noeartes-dados.json</b> que o assistente te mandou. Seus pedidos, receitas e tendências aparecem aqui na hora.</p><label class="btn gold" style="cursor:pointer;display:inline-flex">Escolher arquivo<input id="imp-file" type="file" accept=".json,application/json" hidden></label> <button class="btn ghost" data-act="semAviso">Não preciso importar</button><p class="note" style="margin-top:10px">Só você vê este aviso.</p><p class="note" id="imp-msg">${esc(impMsg)}</p></div>`;

