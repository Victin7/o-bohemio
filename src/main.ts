import '@fontsource/bebas-neue'
import '@fontsource/kaushan-script'
import '@fontsource-variable/manrope'
import '@fontsource/bungee'
import '@fontsource/kanit/900-italic.css'
import './style.css'
import * as THREE from 'three'
import { buildScene, stage, newRenderer, frameFor } from './engine'
import { parseScene } from './types'
import scenesRaw from './scenes.json'
import { drawLogo, loadLogoFonts } from './logo'
import { medallion, coffeeCup, beerMug, bokeh } from './objects'

/* ============================== dados ============================== */
type Item = { nome: string; precos?: (number | null)[]; desc?: string; dia?: string; esgotado?: boolean }
type Secao = { titulo: string; grupo: string; nota?: string; colunas?: string[]; itens: Item[] }
type Cardapio = {
  restaurante: { nome: string; subtitulo: string; telefone: string; telefoneLink: string; instagram?: string; cartoes?: string[]; avisos?: string[] }
  notasDoDia?: Record<string, string>
  secoes: Secao[]
}
const data = (window as unknown as { CARDAPIO: Cardapio }).CARDAPIO
const R = data.restaurante

const CHAPTERS = [
  { grupo: 'Cafés e lanches', titulo: 'Cafés & lanches', frase: 'Do primeiro café ao lanche da tarde', obj: 'coffee' },
  { grupo: 'Pratos', titulo: 'Pratos', frase: 'Prato do dia, executivos, milanesas e parmegianas', obj: 'bife-de-contrafile-a-milanesa' },
  { grupo: 'Porções e lanches', titulo: 'Porções & lanches', frase: 'Pra dividir com a mesa toda', obj: 'picanha-grelhada' },
  { grupo: 'Sobremesas', titulo: 'Sobremesas', frase: 'Pra fechar com chave de ouro', obj: 'petit-gateau' },
  { grupo: 'Bebidas', titulo: 'Bebidas', frase: 'Chopp gelado, caipirinhas e drinks', obj: 'beer' },
]

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
const esc = (s: string) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const slug = (s: string) => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
const money = (v: number) => v.toFixed(2).replace('.', ',')
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const isMobile = () => innerWidth <= 860

const weekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', timeZone: 'America/Sao_Paulo' }).format(new Date())
const isToday = (dia: string) => norm(dia).includes(norm(weekday).replace('-feira', ''))

/* ============================== cardápio (HTML) ============================== */
function priceCells(s: Secao, it: Item) {
  const n = s.colunas?.length ?? 1
  if (it.esgotado) return '<span class="price">esgotado</span>'
  const ps = it.precos ?? []
  let out = ''
  for (let i = 0; i < n; i++) {
    const v = ps.length === 1 && n > 1 ? (i === n - 1 ? ps[0] : null) : ps[i]
    out += '<span class="price">' + (v == null ? '' : '<small>R$</small>' + money(v)) + '</span>'
  }
  return out
}

function renderMenu() {
  let html = ''
  CHAPTERS.forEach((ch, ci) => {
    const id = slug(ch.grupo)
    html += `<section class="chapter" id="${id}" data-ch="${ci}">
      <span class="num">${String(ci + 1).padStart(2, '0')} / ${String(CHAPTERS.length).padStart(2, '0')}</span>
      <h2>${esc(ch.titulo)}</h2><p>${esc(ch.frase)}</p><span class="line"></span></section>`
    html += `<div class="list" data-list="${ci}"><div class="cards">`
    data.secoes.forEach((s, si) => {
      if (s.grupo !== ch.grupo) return
      const n = s.colunas?.length ?? 1
      html += `<article class="card" id="s-${slug(s.titulo)}" data-cols="${n}"><h3>${esc(s.titulo)}</h3>`
      if (s.nota) html += `<p class="note">${esc(s.nota)}</p>`
      if (s.colunas) html += `<div class="cols">${s.colunas.map((c) => `<span>${esc(c)}</span>`).join('')}</div>`
      html += '<ul class="items">'
      let lastDay: string | null = null
      s.itens.forEach((it, ii) => {
        if (it.dia && it.dia !== lastDay) {
          html += `</ul><p class="day">${esc(it.dia)}${isToday(it.dia) ? '<i>hoje</i>' : ''}</p>`
          const dn = data.notasDoDia?.[it.dia]
          if (dn) html += `<p class="day-note">${esc(dn)}</p>`
          html += '<ul class="items">'
          lastDay = it.dia
        }
        html += `<li class="item${it.esgotado ? ' sold' : ''}" id="i-${si}-${ii}"><div class="row"><span class="name">${esc(it.nome)}</span><span class="dots"></span>${priceCells(s, it)}</div>${it.desc ? `<p class="desc">${esc(it.desc)}</p>` : ''}</li>`
      })
      html += '</ul></article>'
    })
    html += '</div></div>'
  })
  $('chapters').innerHTML = html
  $('tabs').innerHTML = CHAPTERS.map((ch) => `<a href="#${slug(ch.grupo)}" data-g="${slug(ch.grupo)}">${esc(ch.titulo)}</a>`).join('')
}

function renderIntro() {
  $('phone').textContent = R.telefone
  $<HTMLAnchorElement>('callBtn').href = 'tel:' + R.telefoneLink
  // Prato do dia de hoje
  const pd = data.secoes.find((s) => norm(s.titulo).includes('prato do dia') || norm(s.titulo).includes('pratos do dia'))
  const hoje = pd?.itens.filter((it) => it.dia && isToday(it.dia)) ?? []
  if (pd && hoje.length) {
    const el = $('today')
    el.innerHTML = `<b>Hoje</b> ${hoje.map((h) => esc(h.nome)).join(' · ')}`
    el.hidden = false
    el.style.cursor = 'pointer'
    el.onclick = () => document.getElementById('s-' + slug(pd.titulo))?.scrollIntoView({ behavior: 'smooth' })
  }
}

function renderFooter(logoUrl: string) {
  const ig = R.instagram ? `<a class="btn btn-line" href="https://instagram.com/${esc(R.instagram)}" target="_blank" rel="noopener">@${esc(R.instagram)}</a>` : ''
  $('foot').innerHTML = `<img src="${logoUrl}" alt="${esc(R.nome)}">
    <div class="links"><a class="btn btn-gold" href="tel:${esc(R.telefoneLink)}">Delivery ${esc(R.telefone)}</a>${ig}</div>
    ${R.cartoes?.length ? `<h4>Aceitamos</h4><div class="chips">${R.cartoes.map((c) => `<span>${esc(c)}</span>`).join('')}</div>` : ''}
    ${(R.avisos ?? []).map((a) => `<p class="warn">${esc(a)}</p>`).join('')}`
}

/* ============================== busca ============================== */
function setupSearch() {
  const box = $('search')
  const q = $<HTMLInputElement>('q')
  const out = $('results')
  const all = data.secoes.flatMap((s, si) => s.itens.map((it, ii) => ({ s, it, id: `i-${si}-${ii}`, key: norm(it.nome + ' ' + (it.desc ?? '') + ' ' + s.titulo) })))
  const hl = (text: string, k: string) => {
    const i = norm(text).indexOf(k)
    return i < 0 || !k ? esc(text) : esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + k.length)) + '</mark>' + esc(text.slice(i + k.length))
  }
  const run = () => {
    const k = norm(q.value.trim())
    if (!k) { out.innerHTML = ''; return }
    const hits = all.filter((h) => h.key.includes(k)).slice(0, 60)
    out.innerHTML = hits.length
      ? hits.map((h) => {
          const ps = (h.it.precos ?? []).filter((v): v is number => v != null)
          return `<li><button data-id="${h.id}"><span class="r-name">${hl(h.it.nome, k)}<span class="r-sec">${esc(h.s.titulo)}</span></span><span class="r-price">${h.it.esgotado ? '—' : ps.length ? 'R$ ' + money(Math.min(...ps)) : ''}</span></button></li>`
        }).join('')
      : '<li class="empty">Nada encontrado. Tente outro nome.</li>'
  }
  const open = () => { box.hidden = false; q.value = ''; out.innerHTML = ''; setTimeout(() => q.focus(), 30) }
  const close = () => { box.hidden = true }
  $('searchBtn').onclick = open
  $('searchClose').onclick = close
  q.oninput = run
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close() })
  out.onclick = (e) => {
    const b = (e.target as HTMLElement).closest('button')
    if (!b) return
    close()
    const el = document.getElementById(b.dataset.id!)
    if (!el) return
    el.closest('.card')?.classList.add('in')
    el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' })
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash')
  }
}

/* ============================== revelar ao rolar ============================== */
function setupReveal() {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { rootMargin: '0px 0px -12% 0px' })
  document.querySelectorAll('.chapter, .card').forEach((el) => io.observe(el))
}

/* ============================== palco 3D ============================== */
type Pose = { pos: THREE.Vector3; look: THREE.Vector3 }
type Station = { obj: THREE.Object3D; c: THREE.Vector3; r: number; tick?: (dt: number) => void; spin: number }
const SPACING = 9
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)

function build3D(faceCanvas: HTMLCanvasElement) {
  let renderer: THREE.WebGLRenderer
  try {
    renderer = newRenderer(false)
  } catch {
    return null
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile() ? 1.5 : 1.75))
  renderer.setSize(innerWidth, innerHeight)
  renderer.toneMappingExposure = 1.12
  $('stage').appendChild(renderer.domElement)

  const { scene3, ground } = stage(renderer)
  ground.scale.set(4, 1, 1)
  ground.position.x = SPACING * 2.5
  let key: THREE.DirectionalLight | undefined
  scene3.traverse((o) => { if ((o as THREE.DirectionalLight).isDirectionalLight && o.castShadow) key = o as THREE.DirectionalLight })
  scene3.add(key!.target)
  scene3.add(new THREE.HemisphereLight('#ffd7a8', '#2a0d06', 0.35))
  // Luz quente que "varre" o medalhão
  const sweep = new THREE.PointLight('#ffe2a8', 0, 6, 1.6)
  scene3.add(sweep)

  const cam = new THREE.PerspectiveCamera(32, innerWidth / innerHeight, 0.1, 120)

  // Medalhão do logo
  const medal = medallion(faceCanvas)
  const medalPivot = new THREE.Group()
  medalPivot.add(medal)
  medalPivot.position.set(0, 1.55, 0)
  scene3.add(medalPivot)

  // Estações: um objeto por capítulo
  const stations: Station[] = []
  const scenes = scenesRaw as Record<string, unknown>
  CHAPTERS.forEach((ch, i) => {
    let obj: THREE.Object3D
    let tick: ((dt: number) => void) | undefined
    if (ch.obj === 'coffee') obj = coffeeCup()
    else if (ch.obj === 'beer') { const b = beerMug(); obj = b.group; tick = b.tick }
    else obj = buildScene({ ...parseScene(scenes[ch.obj])!, placemat: false }).root
    const holder = new THREE.Group()
    const box = new THREE.Box3().setFromObject(obj).getCenter(new THREE.Vector3())
    obj.position.x -= box.x
    obj.position.z -= box.z
    holder.add(obj)
    holder.position.x = SPACING * (i + 1)
    scene3.add(holder)
    holder.updateMatrixWorld(true)
    const f = frameFor(holder)
    const c = ch.obj === 'beer' ? V(holder.position.x, 1.15, 0) : V(f.target.x, Math.max(f.target.y, 0.3), f.target.z)
    stations.push({ obj: holder, c, r: ch.obj === 'beer' ? 2.3 : f.radius, tick, spin: ch.obj === 'beer' ? 0.18 : 0.1 })
  })

  const dust = bokeh(isMobile() ? 120 : 220, V(SPACING * 6 + 10, 7, 9), V(SPACING * 2.5, 2.6, -2.5))
  scene3.add(dust.points)

  return { renderer, scene3, cam, key: key!, sweep, medal, medalPivot, stations, dust }
}

/* ---------- poses da câmera ---------- */
function introPose(): Pose {
  const m = isMobile()
  return { pos: V(0, 1.75, m ? 10.5 : 6.9), look: V(0, m ? 0.15 : 0.95, 0) }
}
function heroPose(s: Station): Pose {
  const { c, r } = s
  const m = isMobile()
  const d = r * (m ? 4.4 : 3.4)
  return { pos: V(c.x + r * 0.35, c.y + d * 0.5, c.z + d * 0.86), look: V(c.x, c.y - r * (m ? 0.55 : 0.4), c.z) }
}
function sidePose(s: Station): Pose {
  const { c, r } = s
  const d = r * (isMobile() ? 4.6 : 4.2)
  return { pos: V(c.x - r * 0.25, c.y + d * 0.5, c.z + d * 0.86), look: V(c.x, c.y + r * 0.05, c.z) }
}

/* ---------- linha do tempo da rolagem ---------- */
type Key = { y: number; pose: Pose; shade: number; focus: number }
// shade também empurra o objeto para a direita da tela (desktop), deixando a esquerda para os cards
function buildKeys(stations: Station[]): Key[] {
  const vh = innerHeight
  const keys: Key[] = [
    { y: 0, pose: introPose(), shade: 0, focus: -1 },
    { y: vh * 0.15, pose: introPose(), shade: 0, focus: -1 },
  ]
  CHAPTERS.forEach((_, i) => {
    const ch = document.querySelector<HTMLElement>(`.chapter[data-ch="${i}"]`)!
    const list = document.querySelector<HTMLElement>(`.list[data-list="${i}"]`)!
    const top = ch.offsetTop
    const ls = list.offsetTop
    const le = ls + list.offsetHeight
    keys.push({ y: top - vh * 0.08, pose: heroPose(stations[i]), shade: 0, focus: i })
    keys.push({ y: top + vh * 0.12, pose: heroPose(stations[i]), shade: 0, focus: i })
    keys.push({ y: ls - vh * 0.25, pose: sidePose(stations[i]), shade: 1, focus: i })
    keys.push({ y: Math.max(ls - vh * 0.25, le - vh * 1.05), pose: sidePose(stations[i]), shade: 1, focus: i })
  })
  return keys
}
const ease = (t: number) => t * t * (3 - 2 * t)
function sample(keys: Key[], y: number) {
  if (y <= keys[0].y) return { ...keys[0], t: 0 }
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1]
    if (y <= b.y) {
      const t = b.y > a.y ? ease((y - a.y) / (b.y - a.y)) : 1
      return {
        pose: { pos: a.pose.pos.clone().lerp(b.pose.pos, t), look: a.pose.look.clone().lerp(b.pose.look, t) },
        shade: a.shade + (b.shade - a.shade) * t,
        focus: t < 0.5 ? a.focus : b.focus,
      }
    }
  }
  const last = keys[keys.length - 1]
  return { pose: last.pose, shade: last.shade, focus: last.focus }
}

/* ============================== início ============================== */
async function main() {
  renderMenu()
  renderIntro()
  setupSearch()

  await Promise.race([loadLogoFonts().then(() => document.fonts.ready), new Promise((r) => setTimeout(r, 2500))])
  const miniUrl = drawLogo(128).toDataURL()
  $<HTMLImageElement>('miniLogo').src = miniUrl
  const fav = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
  if (fav) fav.href = drawLogo(64).toDataURL()
  renderFooter(drawLogo(360).toDataURL())

  const s3 = build3D(drawLogo(1024, { face: true }))
  if (!s3) {
    document.body.classList.add('no3d')
    $<HTMLImageElement>('logo2d').src = drawLogo(720).toDataURL()
  }
  setupReveal()
  requestAnimationFrame(() => document.body.classList.add('ready'))

  // Barra do topo e aba ativa
  const tabs = [...document.querySelectorAll<HTMLAnchorElement>('#tabs a')]
  const chapters = CHAPTERS.map((ch) => document.getElementById(slug(ch.grupo))!)
  let lastActive = -1
  const onScroll = () => {
    document.body.classList.toggle('scrolled', scrollY > innerHeight * 0.6)
    let a = -1
    chapters.forEach((c, i) => { if (c.offsetTop - innerHeight * 0.4 <= scrollY) a = i })
    if (a !== lastActive) {
      lastActive = a
      tabs.forEach((t, i) => t.classList.toggle('on', i === a))
      tabs[a]?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' })
    }
  }
  addEventListener('scroll', onScroll, { passive: true })
  onScroll()

  if (!s3) return
  const { renderer, scene3, cam, key, sweep, medal, medalPivot, stations, dust } = s3

  let keys = buildKeys(stations)
  const layout = () => {
    const w = innerWidth, h = innerHeight
    renderer.setSize(w, h)
    cam.aspect = w / h
    cam.fov = isMobile() ? 46 : 32
    cam.updateProjectionMatrix()
    keys = buildKeys(stations)
  }
  addEventListener('resize', layout)
  new ResizeObserver(() => { keys = buildKeys(stations) }).observe($('chapters'))
  layout()

  // Inclinação pelo ponteiro / giroscópio
  const tilt = { x: 0, y: 0, tx: 0, ty: 0 }
  addEventListener('pointermove', (e) => { tilt.tx = (e.clientX / innerWidth - 0.5) * 2; tilt.ty = (e.clientY / innerHeight - 0.5) * 2 }, { passive: true })
  addEventListener('deviceorientation', (e) => {
    if (e.gamma == null || e.beta == null) return
    tilt.tx = Math.max(-1, Math.min(1, e.gamma / 30)); tilt.ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30))
  }, { passive: true })

  let sY = scrollY
  let shade = 0
  const camPos = introPose().pos.clone()
  const camLook = introPose().look.clone()
  const t0 = performance.now()
  let prev = t0
  const shadeEl = document.documentElement

  const frame = (now: number) => {
    const raw = Math.min(0.5, (now - prev) / 1000)
    const dt = Math.min(0.05, raw)
    const lerpK = (rate: number) => (reduced ? 1 : 1 - Math.exp(-raw * rate))
    prev = now
    const since = (now - t0) / 1000
    sY += (scrollY - sY) * lerpK(4.2)
    const k = sample(keys, sY)
    const follow = lerpK(3)
    camPos.lerp(k.pose.pos, follow)
    camLook.lerp(k.pose.look, follow)
    tilt.x += (tilt.tx - tilt.x) * Math.min(1, dt * 3)
    tilt.y += (tilt.ty - tilt.y) * Math.min(1, dt * 3)
    cam.position.copy(camPos).add(V(tilt.x * 0.18, -tilt.y * 0.1, 0))
    cam.lookAt(camLook)

    shade += (k.shade - shade) * lerpK(5)
    shadeEl.style.setProperty('--shade', shade.toFixed(3))
    const w = innerWidth, h = innerHeight
    if (isMobile()) cam.clearViewOffset()
    else cam.setViewOffset(w, h, -w * 0.24 * ease(shade), 0, w, h)

    // Medalhão: gira entrando, depois balança com o ponteiro
    const intro = reduced ? 1 : Math.min(1, since / 2.4)
    const e = 1 - Math.pow(1 - intro, 4)
    medal.rotation.y = (1 - e) * -Math.PI * 3 + Math.sin(since * 0.7) * 0.12 + tilt.x * 0.35
    medal.rotation.x = tilt.y * 0.22 + Math.sin(since * 0.5) * 0.04
    medalPivot.scale.setScalar(0.55 + 0.45 * e)
    medalPivot.position.y = 1.55 + (1 - e) * -0.6 + Math.sin(since * 1.1) * 0.05
    // Brilho que passa pelo medalhão a cada 6 s
    const sw = ((since + 4) % 6) / 6
    sweep.position.set(-3.2 + sw * 6.4, 2.6, 1.6)
    sweep.intensity = since < 0.4 ? 0 : 22 * Math.sin(sw * Math.PI)

    // Luz principal acompanha a estação em foco
    const focusX = k.focus < 0 ? 0 : stations[k.focus].c.x
    key.target.position.x += (focusX - key.target.position.x) * lerpK(3)
    key.position.set(key.target.position.x + 2.5, 6, 3)

    stations.forEach((s) => {
      const near = Math.abs(s.c.x - camLook.x) < SPACING * 1.2
      s.obj.visible = near
      if (!near) return
      if (!reduced) s.obj.rotation.y += dt * s.spin
      s.tick?.(dt)
    })
    medalPivot.visible = camLook.x < SPACING * 1.2
    dust.tick(now)
    renderer.render(scene3, cam)
    raf = requestAnimationFrame(frame)
  }
  let raf = requestAnimationFrame(frame)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(raf)
    else { prev = performance.now(); raf = requestAnimationFrame(frame) }
  })
  ;(window as unknown as { __ready: number }).__ready = 1
}

main()
