/* ===== Tela (por aparelho) e conta ===== */
const TELA_DEF={fonte:'100',dens:'normal',larg:'auto',tema:'auto',menu:'aberto'};
let tela={...TELA_DEF},quem=null;
try{tela={...TELA_DEF,...JSON.parse(localStorage.getItem('noe-tela')||'{}')}}catch(_){}
function aplicarTela(){
  const b=document.body;b.style.zoom=(+tela.fonte||100)/100;
  b.classList.toggle('d-compacta',tela.dens==='compacta');b.classList.toggle('d-espacosa',tela.dens==='espacosa');
  b.classList.toggle('w-full',tela.larg==='cheia');b.classList.toggle('w-lim',tela.larg==='limitada');b.classList.toggle('side-mini',tela.menu==='recolhido');
  if(tela.tema==='auto')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=tela.tema;
  const t=document.querySelector('button.sidetog span');if(t)t.textContent=tela.menu==='recolhido'?'Expandir menu':'Recolher menu';
}
function setTela(k,v){tela={...tela,[k]:v};try{localStorage.setItem('noe-tela',JSON.stringify(tela))}catch(_){}aplicarTela();if((location.hash||'')==='#ajustes')render()}
aplicarTela();
const opt=(k,v,l)=>`<button class="chip ${tela[k]===v?'on':''}" data-tela="${k}" data-v="${v}">${l}</button>`;
function painelTela(){
  const res=`${screen.width}×${screen.height}`,jan=`${innerWidth}×${innerHeight}`;
  return `<div class="panel"><h2>Tela e resolução</h2><p class="note" style="margin-top:-6px">Vale só para este aparelho. Seu monitor: ${esc(res)} · janela: ${esc(jan)}.</p>
  <label>Tamanho do texto e da tela<div class="opts">${opt('fonte','90','90%')}${opt('fonte','100','100%')}${opt('fonte','110','110%')}${opt('fonte','125','125%')}${opt('fonte','140','140%')}</div></label>
  <label style="margin-top:12px">Espaçamento<div class="opts">${opt('dens','compacta','Compacto')}${opt('dens','normal','Normal')}${opt('dens','espacosa','Espaçoso')}</div></label>
  <label style="margin-top:12px">Largura do conteúdo<div class="opts">${opt('larg','auto','Tela inteira')}${opt('larg','limitada','Limitada')}</div></label>
  <label style="margin-top:12px">Tema<div class="opts">${opt('tema','auto','Igual ao aparelho')}${opt('tema','light','Claro')}${opt('tema','dark','Escuro')}</div></label>
  <label style="margin-top:12px">Menu lateral<div class="opts">${opt('menu','aberto','Expandido')}${opt('menu','recolhido','Só ícones')}</div></label>
  <div class="row" style="margin-top:14px"><button class="btn ghost sm" data-act="telaReset">Voltar ao padrão</button></div></div>`;
}
