/**
 * Logo do O Bohemio redesenhado em vetor (canvas 2D): círculo preto com aro
 * vermelho, garfo e colher, caneca de chopp com espuma, "O BOHEMIO" e
 * "Bar e Restaurante" em arco. Vira textura do medalhão 3D e imagem do site.
 */

const TAU = Math.PI * 2

export async function loadLogoFonts() {
  await Promise.all([
    document.fonts.load('400 100px "Bungee"'),
    document.fonts.load('italic 900 100px "Kanit"'),
  ])
}

type Opts = { face?: boolean } // face: só o disco (para o medalhão), sem o arco de fora

export function drawLogo(size: number, opts: Opts = {}) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')!
  const S = size
  const cx = S / 2
  const cy = S / 2
  const R = S * (opts.face ? 0.5 : 0.4)
  g.lineJoin = 'round'
  g.lineCap = 'round'

  // Disco preto com leve volume
  const bg = g.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R)
  bg.addColorStop(0, '#2b2b2e')
  bg.addColorStop(0.7, '#111113')
  bg.addColorStop(1, '#050506')
  g.fillStyle = bg
  g.beginPath()
  g.arc(cx, cy, R, 0, TAU)
  g.fill()

  // Aro dourado fino por fora + aro vermelho por dentro
  const gold = g.createLinearGradient(cx - R, cy - R, cx + R, cy + R)
  gold.addColorStop(0, '#f7dc9a')
  gold.addColorStop(0.35, '#b8862f')
  gold.addColorStop(0.55, '#fbe6ae')
  gold.addColorStop(1, '#8a5a1a')
  g.strokeStyle = gold
  g.lineWidth = R * 0.035
  g.beginPath()
  g.arc(cx, cy, R * 0.982, 0, TAU)
  g.stroke()
  g.strokeStyle = '#c0261d'
  g.lineWidth = R * 0.03
  g.beginPath()
  g.arc(cx, cy, R * 0.9, 0, TAU)
  g.stroke()

  const u = R / 100 // unidade: 100 = raio
  const at = (x: number, y: number) => [cx + x * u, cy + y * u] as const

  // Garfo (atrás, inclinado à esquerda)
  g.save()
  g.translate(...at(-26, -8))
  g.rotate(-0.62)
  g.fillStyle = '#f4f4f4'
  roundRect(g, -4 * u, -10 * u, 8 * u, 72 * u, 4 * u)
  g.fill()
  roundRect(g, -12 * u, -26 * u, 24 * u, 20 * u, 6 * u)
  g.fill()
  for (let k = 0; k < 4; k++) {
    roundRect(g, (-11 + k * 6.6) * u, -62 * u, 3.6 * u, 40 * u, 1.8 * u)
    g.fill()
  }
  g.restore()

  // Colher (atrás, inclinada à direita)
  g.save()
  g.translate(...at(28, -10))
  g.rotate(0.55)
  const sp = g.createLinearGradient(-16 * u, -60 * u, 16 * u, -20 * u)
  sp.addColorStop(0, '#ffffff')
  sp.addColorStop(1, '#cfcfcf')
  g.fillStyle = sp
  g.beginPath()
  g.ellipse(0, -42 * u, 17 * u, 24 * u, 0, 0, TAU)
  g.fill()
  roundRect(g, -4 * u, -22 * u, 8 * u, 84 * u, 4 * u)
  g.fill()
  g.restore()

  // Caneca: alça
  g.lineWidth = 7 * u
  g.strokeStyle = '#1a1206'
  g.beginPath()
  g.ellipse(...at(31, 6), 15 * u, 19 * u, 0, -1.35, 1.35)
  g.stroke()
  g.lineWidth = 4.6 * u
  g.strokeStyle = '#f2b51b'
  g.stroke()

  // Caneca: corpo com faixas de vidro
  const [mx, my] = at(-24, -8)
  const mw = 52 * u
  const mh = 48 * u
  const beer = g.createLinearGradient(mx, my, mx + mw, my)
  beer.addColorStop(0, '#d98a06')
  beer.addColorStop(0.25, '#ffc928')
  beer.addColorStop(0.6, '#f5b10f')
  beer.addColorStop(1, '#c97a04')
  g.fillStyle = '#1a1206'
  roundRect(g, mx - 2 * u, my - 2 * u, mw + 4 * u, mh + 4 * u, 6 * u)
  g.fill()
  g.fillStyle = beer
  roundRect(g, mx, my, mw, mh, 5 * u)
  g.fill()
  g.fillStyle = 'rgba(255,255,255,0.28)'
  for (let k = 0; k < 4; k++) {
    roundRect(g, mx + (7 + k * 11.5) * u, my + 8 * u, 4.2 * u, mh - 14 * u, 2 * u)
    g.fill()
  }
  // bolhas
  g.fillStyle = 'rgba(255,255,255,0.55)'
  ;[[8, 30], [20, 38], [33, 26], [44, 36], [14, 18], [40, 14]].forEach(([x, y]) => {
    g.beginPath()
    g.arc(mx + x * u, my + y * u, 1.4 * u, 0, TAU)
    g.fill()
  })

  // Espuma transbordando
  const foam: [number, number, number][] = [
    [-26, -12, 9], [-15, -18, 11], [-2, -21, 12], [12, -18, 11], [24, -13, 9],
    [-20, -6, 8], [20, -5, 7], [-8, -10, 9], [6, -9, 9], [-27, -2, 5], [27, 1, 4],
    [-9, -28, 8], [5, -29, 7],
  ]
  g.fillStyle = '#1a1a1a'
  foam.forEach(([x, y, r]) => {
    g.beginPath()
    g.arc(...at(x, y), (r + 1.6) * u, 0, TAU)
    g.fill()
  })
  foam.forEach(([x, y, r]) => {
    const [fx, fy] = at(x, y)
    const fg = g.createRadialGradient(fx - r * u * 0.4, fy - r * u * 0.5, r * u * 0.1, fx, fy, r * u)
    fg.addColorStop(0, '#ffffff')
    fg.addColorStop(1, '#d9d9d9')
    g.fillStyle = fg
    g.beginPath()
    g.arc(fx, fy, r * u, 0, TAU)
    g.fill()
  })
  // gota escorrendo
  g.fillStyle = '#ececec'
  g.beginPath()
  g.ellipse(...at(-22, 6), 3 * u, 6 * u, 0, 0, TAU)
  g.fill()

  // O BOHEMIO
  const name = 'O BOHEMIO'
  let fs = 25 * u
  g.font = `400 ${fs}px "Bungee", "Arial Black", sans-serif`
  const maxW = 176 * u
  const w = g.measureText(name).width
  if (w > maxW) {
    fs *= maxW / w
    g.font = `400 ${fs}px "Bungee", "Arial Black", sans-serif`
  }
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  const ty = cy + (opts.face ? 42 : 52) * u
  g.lineWidth = fs * 0.34
  g.strokeStyle = '#ffffff'
  g.strokeText(name, cx, ty)
  g.lineWidth = fs * 0.2
  g.strokeStyle = '#0b0b0b'
  g.strokeText(name, cx, ty)
  const tg = g.createLinearGradient(0, ty - fs / 2, 0, ty + fs / 2)
  tg.addColorStop(0, '#ffffff')
  tg.addColorStop(0.55, '#f0f0f0')
  tg.addColorStop(1, '#c9c9c9')
  g.fillStyle = tg
  g.fillText(name, cx, ty)

  // Bar e Restaurante em arco
  arcText(g, 'Bar e Restaurante', cx, cy, opts.face ? 74 * u : 112 * u, opts.face ? 10 * u : 17 * u, opts.face)

  return c
}

function arcText(g: CanvasRenderingContext2D, text: string, cx: number, cy: number, r: number, fs: number, inner?: boolean) {
  g.save()
  g.font = `italic 900 ${fs}px "Kanit", "Arial Black", sans-serif`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  const widths = [...text].map((ch) => g.measureText(ch).width * 1.1 + (ch === ' ' ? fs * 0.18 : 0))
  const total = widths.reduce((a, b) => a + b, 0)
  let a = Math.PI / 2 + total / r / 2 // começa à esquerda embaixo, corre no sentido anti-horário
  ;[...text].forEach((ch, i) => {
    const half = widths[i] / 2 / r
    a -= half
    g.save()
    g.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
    g.rotate(a - Math.PI / 2)
    g.lineWidth = fs * 0.32
    g.strokeStyle = inner ? '#0b0b0b' : '#ffffff'
    g.strokeText(ch, 0, 0)
    g.fillStyle = inner ? '#f3c040' : '#141414'
    g.fillText(ch, 0, 0)
    g.restore()
    a -= half
  })
  g.restore()
}

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath()
  g.roundRect(x, y, w, h, r)
}
