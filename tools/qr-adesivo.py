# Uso: python3 tools/qr-adesivo.py 20   (adesivo quadrado 9x9 cm para colar na mesa; 6 por A4)
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from qr_mesas import ff, logo, qr_svg, BASE
from playwright.async_api import async_playwright
MESAS = int(sys.argv[1]) if len(sys.argv) > 1 else 20
S = 90  # mm
def sticker(n):
  if n is None: return '<div class="cell"></div>'
  url = BASE + (f'?mesa={n}' if n else '')
  mesa = f'<div class="mesa"><small>Mesa</small><b>{n:02d}</b></div>' if n else '<div class="mesa"><b>Cardápio</b></div>'
  return f'''<div class="cell"><div class="st">
    <div class="top"><img src="data:image/webp;base64,{logo}"><p>Cardápio<br>digital</p></div>
    <div class="qr">{qr_svg(url)}</div>
    <div class="bot">{mesa}<span>Aponte a câmera<br>do celular</span></div></div></div>'''
CSS = ff + f'''
@page{{size:A4;margin:0}} *{{box-sizing:border-box;margin:0;padding:0}}
body{{font-family:Manrope;-webkit-print-color-adjust:exact;print-color-adjust:exact}}
.sheet{{width:210mm;height:297mm;display:grid;grid-template-columns:repeat(2,{S}mm);grid-auto-rows:{S}mm;gap:6mm;justify-content:center;align-content:center;page-break-after:always}}
.sheet:last-child{{page-break-after:auto}}
.cell{{position:relative;outline:.25mm dashed #999;outline-offset:0}}
.st{{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;padding:5mm 6mm 4.5mm;color:#f6eee3;border-radius:0;
 background:radial-gradient(90% 70% at 30% 10%,#4a160d 0%,#1c0b07 55%,#0f0705 100%)}}
.st::after{{content:'';position:absolute;inset:2.8mm;border:.45mm solid #c9973f;border-radius:4mm;pointer-events:none}}
.top{{display:flex;align-items:center;gap:3mm;height:15mm}}
.top img{{width:15mm;height:15mm}}
.top p{{font-family:Kaushan;font-size:4.6mm;line-height:1.05;color:#f6dc9c}}
.qr{{width:47mm;height:47mm;margin-top:2mm;padding:2.8mm;background:#fff;border-radius:3mm;box-shadow:0 0 0 .6mm #e7bd6a}}
.qr svg{{width:100%;height:100%;display:block}}
.bot{{display:flex;align-items:center;gap:4mm;margin-top:auto}}
.mesa{{display:flex;align-items:baseline;gap:1.4mm}}
.mesa small{{font-family:Bebas;font-size:4.2mm;letter-spacing:.18em;color:#bfa99a}}
.mesa b{{font-family:Bebas;font-size:9.5mm;line-height:1;color:#fff}}
.bot span{{font-size:2.3mm;line-height:1.3;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:#e7bd6a;border-left:.3mm solid rgba(231,189,106,.5);padding-left:3mm}}
'''
def html(ns):
  pages=[ns[i:i+6] for i in range(0,len(ns),6)]
  body=''.join('<div class="sheet">'+''.join(sticker(n) for n in p+[None]*(6-len(p)))+'</div>' for p in pages)
  return f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>{body}</body></html>'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page()
    for path, ns in [('/mnt/user-data/outputs/obohemio-adesivo-mesa.pdf', list(range(1,MESAS+1))), ('/mnt/user-data/outputs/obohemio-adesivo-balcao.pdf',[0,0])]:
      await pg.set_content(html(ns)); await pg.evaluate('document.fonts.ready')
      await pg.pdf(path=path, format='A4', print_background=True, prefer_css_page_size=True)
    await b.close()
asyncio.run(main()); print('ok')
