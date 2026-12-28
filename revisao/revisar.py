"""Revisão de proporção do Nó e Artes. Rode sempre que mudar uma tela:
    pip install playwright && playwright install chromium
    python revisao/revisar.py            (testa a pasta public)
    python revisao/revisar.py https://noeartes-croche.web.app   (testa o site no ar)
Usa o modo de exemplo (/atelie?exemplo): dados inventados, sem login, sem tocar no banco.
Aponta: sobra de espaço ao lado, rolagem para o lado, foto cortada ou esticada, texto vazando e erro de código."""
import http.server, json, os, sys, threading
from playwright.sync_api import sync_playwright
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public")
TELAS = "painel pedidos agenda clientes tendencias receitas modelos ferramentas pecas vitrine materiais financeiro ajustes".split()
TAMANHOS = [(1920, 950), (1354, 640), (1024, 768), (768, 1024), (390, 844), (360, 740)]
MEDIR = """()=>{const W=document.documentElement.clientWidth,P=[],m=document.querySelector('main'),app=document.querySelector('#app');
 if(document.documentElement.scrollWidth>W+1)P.push('rola para o lado '+(document.documentElement.scrollWidth-W)+'px');
 if(app){const c=getComputedStyle(m),mr=m.getBoundingClientRect(),dir=mr.right-parseFloat(c.paddingRight),esq=parseFloat(c.paddingLeft);
  if(W-dir-esq>6)P.push('sobra '+Math.round(W-dir-esq)+'px do lado da rolagem');
  for(const e of app.children){const r=e.getBoundingClientRect();if(r.width&&dir-r.right>6)P.push('bloco curto .'+(e.className||e.tagName)+' '+Math.round(dir-r.right)+'px')}
  for(const g of app.querySelectorAll('.grid2'))if(g.children.length<2)P.push('coluna vazia em .grid2');
  const topos={};for(const g of app.querySelectorAll('.just')){for(const f of g.children){const r=f.getBoundingClientRect(),k=Math.round(f.offsetTop/12);topos[k]=Math.max(topos[k]||0,f.offsetLeft+f.offsetWidth-g.offsetLeft);}
   for(const k in topos)if(g.children.length>1&&g.clientWidth-topos[k]>g.clientWidth*.12)P.push('fileira de fotos com buraco');for(const k in topos)delete topos[k]}}
 // vazio em cima ou embaixo de um bloco que divide a linha com outro mais alto
 for(const g of document.querySelectorAll('#app section,#app .capa,#app .det,#app .loja2,.dentro')){const c=[...g.children].filter(e=>e.offsetHeight);if(c.length<2)continue;const r=c.map(e=>e.getBoundingClientRect());
  for(let i=1;i<r.length;i++)if((r[i].left>=r[i-1].right-4||r[i].right<=r[i-1].left+4)&&Math.abs(r[i].top-r[i-1].top)>200)P.push('vazio de '+Math.round(Math.abs(r[i].top-r[i-1].top))+'px em cima de um bloco em .'+g.className)}
 for(const i of document.images){if(!i.offsetWidth||i.offsetWidth<50)continue;if(!i.naturalWidth){P.push('foto não abre '+i.src.slice(-40));continue}
  const a=i.offsetWidth/i.offsetHeight,n=i.naturalWidth/i.naturalHeight,x=1-Math.min(a/n,n/a),of=getComputedStyle(i).objectFit;if(x>.04&&of!=='contain')P.push((of==='cover'?'foto cortada ':'foto esticada ')+Math.round(x*100)+'% '+(i.alt||'').slice(0,30))}
 for(const e of document.querySelectorAll('main h1,main h2,main h3,main button,main .btn'))if(e.offsetWidth&&e.scrollWidth>e.clientWidth+3&&getComputedStyle(e).display!=='inline')P.push('texto vazando: '+e.textContent.trim().slice(0,30));
 return [...new Set(P)]}"""
CSP = [k["value"] for g in json.load(open(os.path.join(RAIZ, "..", "firebase.json"), encoding="utf-8"))["hosting"]["headers"] for k in g["headers"] if k["key"] == "Content-Security-Policy"][0]
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=RAIZ, **k)
    def do_GET(s):
        if s.path.split("?")[0] == "/atelie": s.path = "/atelie.html"
        return super().do_GET()
    def end_headers(s):
        s.send_header("Content-Security-Policy", CSP); super().end_headers()
    def log_message(s, *a): pass
if len(sys.argv) > 1: B = sys.argv[1].rstrip("/")
else:
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start(); B = "http://127.0.0.1:%d" % srv.server_port
ruim = 0
def diz(onde, L):
    global ruim
    for x in L: ruim += 1; print("-", onde + ":", x)
with sync_playwright() as p:
    br = p.chromium.launch()
    for w, h in TAMANHOS:
        cx = br.new_context(viewport={"width": w, "height": h}, service_workers="block", locale="pt-BR", reduced_motion="reduce"); pg = cx.new_page(); er = []
        pg.on("pageerror", lambda e: er.append("erro: " + str(e)[:120])); pg.on("console", lambda m: er.append("bloqueado: " + m.text[:160]) if "Content Security" in m.text else None)
        pg.goto(B + "/"); pg.wait_for_timeout(1200); diz(f"{w}px vitrine das clientes", pg.evaluate(MEDIR))
        pg.goto(B + "/atelie?exemplo"); pg.wait_for_selector("#app h1", timeout=15000)
        for menu in (["aberto", "fechado"] if w > 900 else ["celular"]):
            if menu == "fechado": pg.click("button.sidetog")
            for t in TELAS:
                pg.evaluate("t=>{location.hash=t}", t); pg.evaluate("()=>document.querySelectorAll('img').forEach(i=>i.loading='eager')"); pg.wait_for_timeout(500)
                diz(f"{w}px {menu} {t}", pg.evaluate(MEDIR))
            # receita em PDF: na biblioteca, no pedido e com o marcador aberto
            for nome, tela, cartao, aba in (("receita em PDF", "receitas", ".rcard:has-text('coração em pixels')", "[data-rtab=anexos]"), ("pedido com PDF", "pedidos", ".kc:has-text('Lia')", "[data-tab=receita]")):
                pg.evaluate("t=>{location.hash=t}", tela); pg.wait_for_timeout(300); pg.click(cartao); pg.click(aba)
                try: pg.wait_for_selector(".gatual", timeout=15000)
                except Exception: diz(f"{w}px {menu} {nome}", ["o PDF não abriu"]); continue
                pg.wait_for_timeout(300); diz(f"{w}px {menu} {nome}", pg.evaluate(MEDIR))
                if not pg.evaluate("()=>{const s=document.querySelector('#pdfst').getBoundingClientRect(),g=document.querySelector('.gatual').getBoundingClientRect();return g.top>=s.top-1&&g.bottom<=s.bottom+1}"): diz(f"{w}px {menu} {nome}", ["carreira atual fora da vista"])
                pg.click("[data-act=edAbrir]"); pg.wait_for_selector(".gquadro"); diz(f"{w}px {menu} {nome}, marcador", pg.evaluate(MEDIR)); pg.click("[data-act=edCancelar]")
        diz(f"{w}px", er); cx.close()
    br.close()
print("Tudo proporcional." if not ruim else f"{ruim} problema(s).")
sys.exit(1 if ruim else 0)
