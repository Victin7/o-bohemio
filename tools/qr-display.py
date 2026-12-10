# Display de mesa tipo tenda (Λ): 2 por folha A4 deitada. Cada faixa = aba de colar + face A + face B.
# Uso: python3 tools/qr-display.py 20   (display em pé tipo tenda; precisa de tools/qr_mesas.py)
# Dobra no meio (topo da tenda); a aba vai por baixo e cola no fim da face B.
import asyncio, sys
from importlib import import_module as _im; import sys as _s, os as _o; _s.path.insert(0, _o.path.dirname(__file__))
from qr_mesas import ff, logo, qr_svg, BASE
from playwright.async_api import async_playwright
MESAS = int(sys.argv[1]) if len(sys.argv) > 1 else 20
FACE_W, FACE_H, FLAP = 90, 125, 28   # mm (face em pé: 90 de largura x 125 de altura)
def face(n, rot):
  url = BASE + (f'?mesa={n}' if n else '')
  mesa = f'<div class="mesa"><small>Mesa</small><b>{n:02d}</b></div>' if n else '<div class="mesa"><b>Cardápio</b></div>'
  return f'''<div class="face" style="transform:rotate({rot}deg)"><div class="glow"></div>
    <img class="logo" src="data:image/webp;base64,{logo}"><p class="kick">Cardápio digital</p>
    <div class="qr">{qr_svg(url)}</div><p class="how">Aponte a câmera do celular</p>{mesa}
    <p class="foot">Reservas <b>(11) 2673-6747</b> · Pix e cartões</p></div>'''
def strip(n):
  # faixa em pé: [face A de cabeça p/ baixo][DOBRA = topo da tenda][face B][dobra][aba]
  return f'''<div class="strip">
    <div class="slot">{face(n, 180)}</div><div class="slot">{face(n, 0)}</div>
    <div class="flap"><span>cole aqui · por dentro da outra ponta</span></div>
    <i class="fold" style="top:{FACE_H}mm"><em>dobra (topo)</em></i><i class="fold" style="top:{2*FACE_H}mm"><em>dobra</em></i></div>'''
CSS = ff + f'''
@page{{size:A4;margin:0}} *{{box-sizing:border-box;margin:0;padding:0}}
body{{font-family:Manrope;-webkit-print-color-adjust:exact;print-color-adjust:exact}}
.sheet{{width:210mm;height:297mm;display:flex;justify-content:space-evenly;align-items:center;page-break-after:always}}
.sheet:last-child{{page-break-after:auto}}
.strip{{position:relative;width:{FACE_W}mm;height:{2*FACE_H+FLAP}mm;outline:.25mm dashed #888}}
.flap{{height:{FLAP}mm;background:#2a1510;display:grid;place-items:center}}
.flap span{{font-size:2.6mm;letter-spacing:.2em;text-transform:uppercase;color:#bfa99a;white-space:nowrap}}
.slot{{position:relative;width:{FACE_W}mm;height:{FACE_H}mm}}
.face{{position:absolute;left:0;top:0;width:{FACE_W}mm;height:{FACE_H}mm;display:flex;flex-direction:column;align-items:center;padding:6mm 6mm 5mm;color:#f6eee3;overflow:hidden;
 background:radial-gradient(90% 60% at 50% 28%,#4a160d 0%,#1c0b07 55%,#0f0705 100%)}}
.face::after{{content:'';position:absolute;inset:3mm;border:.45mm solid #c9973f;border-radius:4mm}}
.glow{{position:absolute;width:60mm;height:60mm;top:-14mm;left:15mm;border-radius:50%;background:radial-gradient(circle,rgba(255,170,70,.35),transparent 65%)}}
.logo{{position:relative;width:25mm;height:25mm}}
.kick{{position:relative;font-family:Kaushan;font-size:5mm;color:#f6dc9c;margin:.8mm 0 2mm}}
.qr{{position:relative;width:44mm;height:44mm;padding:3mm;background:#fff;border-radius:3.5mm;box-shadow:0 0 0 .7mm #e7bd6a}}
.qr svg{{width:100%;height:100%;display:block}}
.how{{position:relative;font-size:2.6mm;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#e7bd6a;margin-top:2.4mm}}
.mesa{{position:relative;display:flex;align-items:baseline;gap:1.6mm;margin-top:1mm}}
.mesa small{{font-family:Bebas;font-size:4.4mm;letter-spacing:.2em;color:#bfa99a}}
.mesa b{{font-family:Bebas;font-size:10mm;line-height:1;color:#fff}}
.foot{{position:relative;margin-top:auto;font-size:2.4mm;color:#d9c7b4}} .foot b{{color:#f6dc9c}}
.fold{{position:absolute;left:-5mm;right:-5mm;height:0;border-top:.3mm dashed #e33}}
.fold em{{position:absolute;left:100%;top:-1.5mm;margin-left:.5mm;font-style:normal;font-size:2.2mm;color:#c33;white-space:nowrap;transform:rotate(90deg);transform-origin:0 0}}
'''
def html(ns):
  pages=[ns[i:i+2] for i in range(0,len(ns),2)]
  body=''.join('<div class="sheet">'+''.join(strip(n) for n in p)+'</div>' for p in pages)
  return f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>{body}</body></html>'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page()
    for path, ns in [('/mnt/user-data/outputs/obohemio-display-mesa.pdf', list(range(1,MESAS+1))), ('/mnt/user-data/outputs/obohemio-display-balcao.pdf',[0,0])]:
      await pg.set_content(html(ns)); await pg.evaluate('document.fonts.ready')
      await pg.pdf(path=path, format='A4', print_background=True, prefer_css_page_size=True)
    await b.close()
asyncio.run(main()); print('ok')
