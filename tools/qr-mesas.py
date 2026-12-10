# Gera os cartões de mesa com QR Code (A6, 4 por folha A4) e um QR avulso em PNG.
# Uso: python3 tools/qr-mesas.py 20   (número de mesas). Precisa: pip install segno playwright
import base64, io, segno, asyncio, sys
from playwright.async_api import async_playwright
BASE = 'https://o-bohemio.vercel.app/'
MESAS = int(sys.argv[1]) if len(sys.argv) > 1 else 20
NM = '/home/claude/o-bohemio/node_modules/'
def b64(path): return base64.b64encode(open(path,'rb').read()).decode()
fonts = {
  'Bebas': NM+'@fontsource/bebas-neue/files/bebas-neue-latin-400-normal.woff2',
  'Kaushan': NM+'@fontsource/kaushan-script/files/kaushan-script-latin-400-normal.woff2',
  'Manrope': NM+'@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2',
}
ff = ''.join(f"@font-face{{font-family:'{k}';src:url(data:font/woff2;base64,{b64(v)}) format('woff2');font-weight:100 900}}" for k,v in fonts.items())
logo = b64('/home/claude/o-bohemio/public/logo-1024.webp')
def qr_svg(url):
  q = segno.make(url, error='h')
  buf = io.BytesIO(); q.save(buf, kind='svg', scale=10, border=0, dark='#120806', light=None, xmldecl=False, svgns=True, omitsize=True)
  return buf.getvalue().decode()
def card(n):
  url = BASE + (f'?mesa={n}' if n else '')
  mesa = f'<div class="mesa"><small>Mesa</small><b>{n:02d}</b></div>' if n else '<div class="mesa gen"><b>Cardápio</b></div>'
  return f'''<section class="card"><div class="glow"></div>
    <img class="logo" src="data:image/webp;base64,{logo}">
    <p class="kick">Cardápio digital</p>
    <div class="qr">{qr_svg(url)}</div>
    <p class="how">Aponte a câmera do celular</p>
    {mesa}
    <p class="foot">Reservas <b>(11) 2673-6747</b><br>Aceitamos Pix, cartões e vale-refeição</p>
  </section>'''
CSS = ff + '''
@page{size:A4;margin:0} *{box-sizing:border-box;margin:0;padding:0}
body{font-family:Manrope;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.sheet{width:210mm;height:297mm;display:grid;grid-template-columns:105mm 105mm;grid-template-rows:148.5mm 148.5mm;page-break-after:always;position:relative}
.sheet:last-child{page-break-after:auto}
.sheet::before,.sheet::after{content:'';position:absolute;background:repeating-linear-gradient(90deg,#999 0 2mm,transparent 2mm 4mm);z-index:3}
.sheet::before{left:0;right:0;top:148.5mm;height:.2mm}
.sheet::after{top:0;bottom:0;left:105mm;width:.2mm;background:repeating-linear-gradient(180deg,#999 0 2mm,transparent 2mm 4mm)}
.card{position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:center;padding:8mm 8mm 7mm;color:#f6eee3;
 background:radial-gradient(90% 60% at 50% 30%,#4a160d 0%,#1c0b07 55%,#0f0705 100%)}
.card::after{content:'';position:absolute;inset:3.5mm;border:.5mm solid #c9973f;border-radius:5mm;pointer-events:none}
.glow{position:absolute;width:70mm;height:70mm;top:-12mm;left:17.5mm;border-radius:50%;background:radial-gradient(circle,rgba(255,170,70,.35),transparent 65%)}
.logo{position:relative;width:34mm;height:34mm;filter:drop-shadow(0 1.5mm 3mm rgba(0,0,0,.6))}
.kick{position:relative;font-family:Kaushan;font-size:6.2mm;color:#f6dc9c;margin:1.5mm 0 2.5mm}
.qr{position:relative;width:46mm;height:46mm;padding:3.5mm;background:#fff;border-radius:4mm;box-shadow:0 0 0 .8mm #e7bd6a}
.qr svg{width:100%;height:100%;display:block}
.how{position:relative;font-size:3mm;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#e7bd6a;margin-top:3mm}
.mesa{position:relative;display:flex;align-items:baseline;gap:2mm;margin-top:2mm}
.mesa small{font-family:Bebas;font-size:5mm;letter-spacing:.2em;color:#bfa99a}
.mesa b{font-family:Bebas;font-size:11mm;line-height:1;color:#fff;letter-spacing:.04em}
.mesa.gen b{font-size:8mm}
.foot{position:relative;margin-top:auto;text-align:center;font-size:2.7mm;line-height:1.45;color:#d9c7b4}
.foot b{color:#f6dc9c}
'''
def html(ns):
  pages = [ns[i:i+4] for i in range(0,len(ns),4)]
  body = ''.join('<div class="sheet">'+''.join(card(n) for n in p)+''.join('<section></section>' for _ in range(4-len(p)))+'</div>' for p in pages)
  return f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>{body}</body></html>'
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(); pg = await b.new_page()
    await pg.set_content(html(list(range(1, MESAS+1)))); await pg.evaluate('document.fonts.ready')
    await pg.pdf(path='/mnt/user-data/outputs/obohemio-qr-mesas.pdf', format='A4', print_background=True, prefer_css_page_size=True)
    await pg.set_content(html([0,0,0,0])); await pg.evaluate('document.fonts.ready')
    await pg.pdf(path='/mnt/user-data/outputs/obohemio-qr-geral.pdf', format='A4', print_background=True, prefer_css_page_size=True)
    # prévia em imagem da 1ª folha
    await pg.set_content(html([1,2,3,0])); await pg.evaluate('document.fonts.ready')
    await pg.set_viewport_size({'width':794,'height':1123}); await pg.screenshot(path='/tmp/qr-preview.png', full_page=True)
    await b.close()
asyncio.run(main())
# QR avulso em alta resolução (para Instagram, balcão, porta)
segno.make(BASE, error='h').save('/mnt/user-data/outputs/obohemio-qr.png', scale=40, border=4, dark='#120806')
print('ok')
