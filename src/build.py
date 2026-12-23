import re,pathlib
R=pathlib.Path(__file__).resolve().parent.parent
s=(R/'src/base.html').read_text(encoding='utf-8')
def t(a,b,n=1):
    global s
    c=s.count(a)
    assert c==n,(c,a[:90]); s=s.replace(a,b)
HEAD='''<link rel="manifest" href="/manifest.webmanifest"><link rel="icon" href="/icones/icone-192.png" type="image/png"><link rel="apple-touch-icon" href="/icones/icone-180.png"><meta name="theme-color" content="#fbf3e6"><meta name="robots" content="noindex">'''
t('<title>Nó e Artes · Ateliê</title>','<title>Ateliê Nó e Artes</title>'+HEAD)
s=s.replace('fonts/','/fonts/')
t('</style>\n</head>','''/* Largura: o conteúdo sempre ocupa tudo, com a mesma margem dos dois lados */
html{overflow-y:scroll;scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--coral) 55%,transparent) transparent}
body main,body.w-full main{max-width:none;width:100%}body.w-lim main{max-width:1320px;margin-inline:auto}
@media(min-width:901px){.shell{transition:grid-template-columns .28s ease}}
@media(min-width:2200px){body main{padding-inline:max(44px,calc((100% - 2000px)/2))}}
.top:after{flex:0 0 100%;margin-top:6px}
.board{grid-auto-columns:minmax(150px,1fr)}.colk h3{white-space:normal;line-height:1.2;align-items:flex-start}.colk h3:before{margin-top:4px}
/* Fotos: inteiras, em fileiras que fecham a largura */
.just{display:flex;flex-wrap:wrap;gap:18px;columns:auto;margin-top:26px}.just>figure{box-sizing:border-box;margin:0;flex:none;width:260px}.just img{width:100%;height:auto;aspect-ratio:auto;object-fit:contain}
.feat{display:block}.feat .just>figure{background:#fff;padding:9px;box-shadow:var(--shadow)}.capa .ph1 img{aspect-ratio:auto;height:auto}
.just .chk{font-size:14px}.just h3{overflow-wrap:anywhere}
.fx-ex{position:fixed;z-index:60;top:0;left:50%;transform:translateX(-50%);background:#2f3d86;color:#fff;font:600 13px var(--sans);padding:5px 14px;border-radius:0 0 8px 8px;white-space:nowrap}
.loja2{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:clamp(20px,4vw,56px);align-items:start}@media(max-width:900px){.loja2{grid-template-columns:1fr}}
@media(max-width:900px){.board{grid-auto-flow:row;grid-auto-columns:auto;grid-template-columns:minmax(0,1fr);overflow:visible}.colk{min-height:0;border-top-width:14px;padding-bottom:12px}.colk:before{top:-14px}.colk h3{padding-bottom:6px}.modal .box{max-height:88dvh}.tabs{overflow:visible;flex-wrap:wrap}.tabs button{white-space:normal}}
@media(prefers-reduced-motion:reduce){.shell{transition:none}}
.s-orcamento{--c:light-dark(#a87414,#e9c46a);--cb:light-dark(#fbeecf,#3d3115)}.s-aprovado{--c:light-dark(#bf4a35,#f2917c);--cb:light-dark(#fbe3dd,#42241d)}.s-fila{--c:light-dark(#7550b8,#b59cec);--cb:light-dark(#eee6fa,#2d2342)}.s-fazendo{--c:light-dark(#2f5fb0,#7fb0f0);--cb:light-dark(#e2ebf9,#1b2b45)}.s-entregue{--c:light-dark(#6b625c,#c3b8ad);--cb:light-dark(#eee9e3,#36302b)}.s-cancelado{--c:light-dark(#7a2e3a,#f4a7b2);--cb:light-dark(#f6e3e6,#41212a)}
.kc .f{gap:4px 10px;flex-wrap:wrap}
#login{position:fixed;inset:0;z-index:70;background:var(--paper);display:grid;grid-template-columns:1fr 1fr;overflow:auto}
.lg-foto{background:#c43f2a;display:grid;place-items:center;padding:clamp(20px,5vw,72px)}.lg-foto img{max-width:100%;max-height:100%;width:auto;height:auto;border-radius:4px;display:block}
.lg-form{align-self:center;justify-self:center;width:min(400px,100% - 48px);padding:32px 0;display:grid;gap:16px}.lg-form h1{font-size:40px}.lg-form p{margin:0}
.lg-form label{display:grid;gap:6px;font-weight:600}.lg-form input{min-height:48px;font-size:16px;padding:0 14px}.lg-form label small{font-weight:400;color:var(--mute)}
.lg-marca{display:flex;align-items:center;gap:10px;color:var(--ink);text-decoration:none;--lk-gap:var(--paper);--lk-ink:var(--ink);--lk-gold:var(--coral)}.lg-marca svg{width:38px;height:44px}.lg-marca b{font:400 21px var(--serif)}
.lg-msg{color:var(--red);min-height:1.5em}.lg-msg.ok{color:var(--green)}.lg-form .btn{min-height:50px;width:100%;justify-content:center}
.lg-alt{display:flex;flex-direction:column;align-items:flex-start;gap:4px}.lg-alt button{background:none;border:0;padding:8px 0;color:var(--ink);font:500 15px var(--sans);text-decoration:underline;text-underline-offset:4px;cursor:pointer}
@media(max-width:760px){#login{grid-template-columns:1fr;grid-template-rows:auto 1fr}.lg-foto{padding:20px}.lg-foto img{max-height:24vh}.lg-form{align-self:start}}
</style>
</head>''')
t('</nav>\n<div id="modal">','</nav>\n<div id="modal">') if '</nav>\n<div id="modal">' in s else None
# scripts
i=s.index("<script>\n{\nconst $=s=>"); s=s[:i]+'<script src="/lib/carregar.js"></script><script src="/firebase-config.js"></script>\n'+s[i:]
t('@media(min-width:1700px){body:not(.w-lim) main{max-width:1560px}}','')
# imagens
s=re.sub(r"'/_blob/([0-9a-f]{32})'",r"'/fotos/\1.jpg'",s)
t("const fsrc=k=>FOTO[k]||k;","const fsrc=k=>FOTO[k]||k;\nconst fotoSrc=id=>FOTOS_UP[id]||(/^[0-9a-f]{32}$/.test(id)?'/fotos/'+id+'.jpg':'/icones/icone-192.png');\nconst urlFoto=u=>typeof u!=='string'?null:/^\\/_blob\\/[\\w-]+$/.test(u)?fotoSrc(u.slice(7)):/^(\\/fotos\\/[\\w-]+\\.jpg|https:\\/\\/raw\\.githubusercontent\\.com\\/0-Auria-0\\/[\\w.\\/-]+\\.jpg)$/i.test(u)?u:null;")
t("const fotoT=t=>t&&typeof t.foto==='string'&&/^\\/_blob\\/[\\w-]+$/.test(t.foto)?t.foto:TFOTO[t&&t.id];","const fotoT=t=>urlFoto(t&&t.foto)||TFOTO[t&&t.id];")
t("{src:'/_blob/'+id,real:true}","{src:fotoSrc(id),real:true}")
t("if(!x.fotos.length&&typeof x.foto==='string'&&/^\\/_blob\\/[\\w-]+$/.test(x.foto))return `<img src=\"${x.foto}\"","if(!x.fotos.length&&urlFoto(x.foto))return `<img src=\"${urlFoto(x.foto)}\"")
t('src="/_blob/${esc(x.fotos[0])}"','src="${esc(fotoSrc(x.fotos[0]))}"')
t('src="/_blob/${esc(id)}"','src="${esc(fotoSrc(id))}"')
t('src="/_blob/${i}"','src="${esc(fotoSrc(i))}"')
assert "/_blob/" not in s.replace("\\/_blob\\/",""),re.findall(r'.{60}/_blob/.{30}',s)
# peças com cor de fio
for k,c in dict(camille='#2f3d86',sapo='#8fcc34',girassois='#f3c02e',xuxinha='#bba3e3',porta='#1f5148').items(): t("{id:'%s',nome:"%k,"{id:'%s',cor:'%s',nome:"%(k,c))
# fotos do portfólio inteiras
a=s.index('`<article class="feat"><figure class="main"');b=s.index('<div class="txt"><div><h2>${esc(f.nome)}</h2>')
s=s[:a]+'''`<article class="feat"><div class="just" data-alvo="380">${f.fotos.map((k,i)=>`<figure><img src="${fsrc(k)}" alt="${esc(f.nome)}, foto ${i+1}" data-act="zoom" data-cap="${esc(f.nome)}"></figure>`).join('')}</div>
 '''+s[b:]
t('<div class="mural">${r.flatMap','<div class="just mural">${r.flatMap')
t('<div class="fotos">${x.fotos.map','<div class="just" data-alvo="240">${x.fotos.map')
t("${opt('larg','auto','Automática')}${opt('larg','limitada','Limitada')}${opt('larg','cheia','Tela inteira')}","${opt('larg','auto','Tela inteira')}${opt('larg','limitada','Limitada')}")
# menu
t("['pecas','Portfólio','img','--rosa'],null","['pecas','Portfólio','img','--rosa'],['vitrine','Vitrine','users','--sol'],null")
t("const VIEWS={","const VIEWS={vitrine:vVitrine,")
t("['pecas','Portfólio','img'],['agenda'","['pecas','Portfólio','img'],['vitrine','Vitrine das clientes','users'],['agenda'")
t("${['pecas','receitas','receita'","${['pecas','vitrine','receitas','receita'")
t("VIEWS[v]();const sn","VIEWS[v]();justificar();if(v==='painel'){const w=convite()+boasVindas();if(w)$('#app .top')?$('#app .top').insertAdjacentHTML('afterend',w):$('#app').insertAdjacentHTML('afterbegin',w)}const sn")
# conta antiga sai; painéis novos entram
a=s.index("function painelConta(){"); b=s.index("/* ===== Extras (dez/2026)"); s=s[:a]+s[b:]
t("${painelTela()}${painelConta()}</div></div>","${painelConta()}${painelBackup()}${painelTela()}</div></div>")
# assistente por copiar e colar
t("const r=await sample(input,{...opts,cache:false,onText:({text})=>{out.textContent=text}});out.textContent=r.text;return r.text","const r=await pedirAoAssistente(input,opts);if(r===null){out.textContent='Cancelado.';return null}out.textContent=r;return r")
t("out.textContent='Pensando…'","out.textContent='Esperando a resposta do assistente…'")
t("await mcp.callTool(","await mcp.callTool(",1)
t("toast('Entrega na agenda')","toast('Confira e salve no Google Agenda')")
t("m.textContent='Criando o evento…'","m.textContent='Abrindo o Google Agenda…'")
# ações extras
t("if(M[a])return M[a]();","if(M[a])return M[a]();if(EXTRA_ACT[a])return EXTRA_ACT[a](b,id);")
t("  const t=e.target;\n  if(t.id==='n-img')","  const t=e.target;if(EXTRA_CHANGE(t))return;\n  if(t.id==='n-img')")
# arranque
i=s.index("(async()=>{\n  render();\n  const assistente=window.assistente;"); s=s[:i]+(R/'src/extra.js').read_text(encoding='utf-8')+'</script>\n</body>\n</html>\n'
(R/'public/atelie.html').write_text(s,encoding='utf-8')
print('atelie.html',len(s),'sobras:',re.findall(r'.{50}(?:pelo assistente|window\.assistente|assistente\.use|conta do assistente).{40}',s))
