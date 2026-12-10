import '@fontsource/bebas-neue'
import '@fontsource/kaushan-script'
import '@fontsource-variable/manrope'
import './style.css'
import * as THREE from 'three'
import { buildScene, stage, newRenderer, frameFor } from './engine'
import { parseScene } from './types'
import scenesRaw from './scenes.json'
import { medallion, coffeeCup, beerMug, bokeh, halo } from './objects'

/* ============================== dados ============================== */
type Item = { nome: string; precos?: (number | null)[]; desc?: string; dia?: string; esgotado?: boolean }
type Secao = { titulo: string; grupo: string; nota?: string; colunas?: string[]; itens: Item[] }
type Cardapio = {
  restaurante: { nome: string; subtitulo: string; telefone: string; telefoneLink: string; instagram?: string; cartoes?: string[]; avisos?: string[]
    endereco?: string; mapa?: string; horarios?: { texto: string; dias: number[]; abre: string; fecha: string }[] }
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
/** Telas até tablet: cardápio centralizado e objeto 3D escurecido atrás (sem dividir a tela). */
const isStacked = () => innerWidth < 1100

const weekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', timeZone: 'America/Sao_Paulo' }).format(new Date())
const isToday = (dia: string) => norm(dia).includes(norm(weekday).replace('-feira', ''))
const DAY_NAMES = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']
const DAY_KEYS = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado']
/** Dias da semana (0–6) citados num texto como "Quarta-feira e sábado". */
const daysOf = (dia: string) => DAY_KEYS.map((k, i) => (norm(dia).includes(k) ? i : -1)).filter((i) => i >= 0)
const todayIdx = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'America/Sao_Paulo' }).format(new Date()))

/* ============================== aberto agora? ============================== */
function openStatus() {
  const hs = R.horarios
  if (!hs?.length) return null
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map((p) => [p.type, p.value]))
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday)
  const now = +parts.hour * 60 + +parts.minute
  const mins = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m }
  const hh = (t: string) => { const [h, m] = t.split(':').map(Number); return h + 'h' + (m ? String(m).padStart(2, '0') : '') }
  const today = hs.find((h) => h.dias.includes(day))
  if (today && now >= mins(today.abre) && now < mins(today.fecha)) return { open: true, text: `Aberto agora · fecha às ${hh(today.fecha)}` }
  if (today && now < mins(today.abre)) return { open: false, text: `Fechado agora · abre hoje às ${hh(today.abre)}` }
  const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']
  for (let k = 1; k <= 7; k++) {
    const d = (day + k) % 7
    const h = hs.find((x) => x.dias.includes(d))
    if (h) return { open: false, text: `Fechado agora · abre ${k === 1 ? 'amanhã' : DIAS[d]} às ${hh(h.abre)}` }
  }
  return null
}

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
          html += `</ul><p class="day${isToday(it.dia) ? ' is-today' : ''}">${esc(it.dia)}${isToday(it.dia) ? '<i>hoje</i>' : ''}</p>`
          const dn = data.notasDoDia?.[it.dia]
          if (dn) html += `<p class="day-note">${esc(dn)}</p>`
          html += '<ul class="items">'
          lastDay = it.dia
        }
        html += `<li class="item${it.esgotado ? ' sold' : ''}${it.dia && isToday(it.dia) ? ' is-today' : ''}" id="i-${si}-${ii}"><div class="row"><span class="name">${esc(it.nome)}</span><span class="dots"></span>${priceCells(s, it)}</div>${it.desc ? `<p class="desc">${esc(it.desc)}</p>` : ''}</li>`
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
  $<HTMLAnchorElement>('dockCall').href = 'tel:' + R.telefoneLink
  const st = openStatus()
  if (st) {
    const el = $('status')
    el.innerHTML = `<i class="${st.open ? 'on' : ''}"></i>${esc(st.text)}`
    el.hidden = false
  }
  if (R.endereco) {
    const a = $<HTMLAnchorElement>('addr')
    a.href = R.mapa || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(R.endereco)
    a.querySelector('span')!.textContent = R.endereco.replace(/,\s*São Paulo$/, '')
    a.hidden = false
  }
  if (R.instagram) {
    const ig = $<HTMLAnchorElement>('igLink')
    ig.href = 'https://instagram.com/' + R.instagram
    ig.querySelector('span')!.textContent = '@' + R.instagram
    ig.hidden = false
  }
  // Prato do dia de hoje
  const pd = data.secoes.find((s) => norm(s.titulo).includes('prato do dia') || norm(s.titulo).includes('pratos do dia'))
  const hoje = pd?.itens.filter((it) => it.dia && isToday(it.dia)) ?? []
  if (pd && hoje.length) {
    const el = $('today')
    el.innerHTML = `<b>Hoje</b> ${hoje.map((h) => esc(h.nome)).join(' · ')}`
    el.hidden = false
    el.style.cursor = 'pointer'
    el.onclick = () => goTo($('prato-do-dia'), 'center')
  }
}


/* ============================== destaque: prato do dia ============================== */
function renderPratoDoDia() {
  const pd = data.secoes.find((s) => /pratos? do dia/.test(norm(s.titulo)))
  if (!pd) return
  const byDay: Record<number, Item[]> = {}
  pd.itens.forEach((it) => it.dia && daysOf(it.dia).forEach((d) => (byDay[d] ??= []).push(it)))
  const days = [1, 2, 3, 4, 5, 6].filter((d) => byDay[d]?.length)
  if (!days.length) return
  const closedToday = !byDay[todayIdx]
  let sel = closedToday ? days.find((d) => d > todayIdx) ?? days[0] : todayIdx
  const cols = pd.colunas ?? []
  const el = $('prato-do-dia')
  el.hidden = false

  const draw = () => {
    const items = byDay[sel] ?? []
    const isT = sel === todayIdx
    const note = items.map((it) => data.notasDoDia?.[it.dia!]).find(Boolean) ?? pd.nota
    const label = isT ? `Hoje · ${DAY_NAMES[sel]}` : closedToday && sel === days.find((d) => d > todayIdx) ? `Amanhã · ${DAY_NAMES[sel]}` : DAY_NAMES[sel]
    el.innerHTML = `<div class="pdd-card">
      <div class="pdd-top"><span class="pdd-badge${isT ? ' live' : ''}"><i></i>${esc(label)}</span>
      ${closedToday && todayIdx === 0 ? '<span class="pdd-closed">Domingo estamos fechados</span>' : ''}</div>
      <h2>Prato do dia</h2>
      <div class="pdd-days" role="tablist" aria-label="Dias da semana">${days
        .map((d) => `<button role="tab" aria-selected="${d === sel}" data-d="${d}" class="${d === sel ? 'on' : ''}${d === todayIdx ? ' today' : ''}">${DAY_NAMES[d].slice(0, 3)}</button>`)
        .join('')}</div>
      <ul class="pdd-list">${items
        .map((it) => {
          const ps = it.precos ?? []
          const prices = it.esgotado
            ? '<span class="pdd-sold">Esgotado hoje</span>'
            : ps.map((v, i) => (v == null ? '' : `<span class="pdd-price">${ps.length > 1 && cols[i] ? `<small>${esc(cols[i])}</small>` : ''}<b><em>R$</em>${money(v)}</b></span>`)).join('')
          return `<li class="${it.esgotado ? 'sold' : ''}"><h3>${esc(it.nome)}</h3>${it.desc ? `<p>${esc(it.desc)}</p>` : ''}<div class="pdd-prices">${prices}</div></li>`
        })
        .join('')}</ul>
      ${note ? `<p class="pdd-note"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 9.2 8.6 2 9.2l5.5 4.7L5.8 21 12 17.3 18.2 21l-1.7-7.1L22 9.2l-7.2-.6z"/></svg>${esc(note)}</p>` : ''}
      <div class="pdd-cta"><a class="btn btn-gold" href="tel:${esc(R.telefoneLink)}">Reservar mesa</a><a class="btn btn-line" href="#s-${slug(pd.titulo)}">Ver a semana toda</a></div>
    </div>`
  }
  draw()
  el.onclick = (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-d]')
    if (b) { sel = +b.dataset.d!; draw(); el.querySelector('.pdd-card')!.classList.add('in') }
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('.pdd-cta .btn-line')
    if (a) { e.preventDefault(); goTo(document.getElementById(`s-${slug(pd.titulo)}`)) }
  }
}

const VOUCHER = /ticket|sodexo|pluxee|vr|alelo|ben |vale/i
const PIX = /^pix$/i
const ICON = {
  clock: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm.5-13H11v6l5.2 3.2.8-1.3-4.5-2.7z"/>',
  pin: '<path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/>',
  card: '<path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 14H4v-6h16zm0-10H4V6h16z"/>',
  meal: '<path d="M11 9H9V2H7v7H5V2H3v7a4 4 0 0 0 3 3.9V22h2v-9.1A4 4 0 0 0 11 9V2H9zm5-3v8h2.5v8H21V2a5 5 0 0 0-5 4z"/>',
  pix: '<path d="M12 1.6 7.4 6.2l2.2 2.2L12 6l2.4 2.4 2.2-2.2zM6.2 7.4 1.6 12l4.6 4.6 2.2-2.2L6 12l2.4-2.4zm11.6 0-2.2 2.2L18 12l-2.4 2.4 2.2 2.2 4.6-4.6zM12 9.8 9.8 12l2.2 2.2 2.2-2.2zm-2.4 5.8-2.2 2.2 4.6 4.6 4.6-4.6-2.2-2.2L12 18z"/>',
  phone: '<path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/>',
}
const svg = (k: keyof typeof ICON) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`

function renderFooter(logoUrl: string) {
  const ig = R.instagram ? `<a class="btn btn-line" href="https://instagram.com/${esc(R.instagram)}" target="_blank" rel="noopener">@${esc(R.instagram)}</a>` : ''
  const pix = (R.cartoes ?? []).some((c) => PIX.test(c))
  const cards = (R.cartoes ?? []).filter((c) => !VOUCHER.test(c) && !PIX.test(c))
  const vouchers = (R.cartoes ?? []).filter((c) => VOUCHER.test(c))
  const st = openStatus()
  const tiles: string[] = []
  if (R.horarios?.length)
    tiles.push(`<article class="tile"><div class="tile-ic">${svg('clock')}</div><h4>Horário</h4>
      ${st ? `<p class="tile-status"><i class="${st.open ? 'on' : ''}"></i>${esc(st.text)}</p>` : ''}
      <ul class="hours">${R.horarios.map((h) => `<li>${esc(h.texto)}</li>`).join('')}<li class="off">Domingo fechado</li></ul></article>`)
  if (R.cartoes?.length)
    tiles.push(`<article class="tile tile-pay"><div class="tile-ic">${svg('card')}</div><h4>Pagamento</h4>
      ${pix ? `<div class="pix">${svg('pix')}<span><b>Pix</b><small>Pague na hora pelo celular</small></span></div>` : ''}
      ${cards.length ? `<p class="pay-label">${svg('card')}Crédito e débito</p><div class="pay">${cards.map((c) => `<span class="paycard">${esc(c)}</span>`).join('')}</div>` : ''}
      ${vouchers.length ? `<p class="pay-label">${svg('meal')}Vale-refeição</p><div class="pay">${vouchers.map((c) => `<span class="paycard vr">${esc(c)}</span>`).join('')}</div>` : ''}
    </article>`)
  if (R.endereco)
    tiles.push(`<a class="tile tile-addr" href="${esc(R.mapa || '')}" target="_blank" rel="noopener"><div class="tile-ic">${svg('pin')}</div><h4>Endereço</h4>
      <p>${esc(R.endereco)}</p><span class="tile-go">Como chegar ›</span></a>`)
  tiles.push(`<a class="tile tile-resv" href="tel:${esc(R.telefoneLink)}"><div class="tile-ic">${svg('phone')}</div><h4>Reservas</h4>
    <p class="big">${esc(R.telefone)}</p><p>Reservas pelo telefone. Não fazemos delivery.</p><span class="tile-go">Ligar agora ›</span></a>`)

  $('foot').innerHTML = `<section class="info" id="info" aria-label="Informações da casa">
      <p class="info-kicker">Informações da casa</p>
      <div class="tiles">${tiles.join('')}</div>
    </section>
    <img class="foot-logo" src="${logoUrl}" alt="${esc(R.nome)}">
    <div class="links">${ig}</div>
    ${(R.avisos ?? []).map((a) => `<p class="warn">${esc(a)}</p>`).join('')}`
}

/* ============================== navegação e busca ============================== */
const SHORT: Record<string, string> = { 'Cafés e lanches': 'Cafés', Pratos: 'Pratos', 'Porções e lanches': 'Porções', Sobremesas: 'Sobremesas', Bebidas: 'Bebidas' }
const minPrice = (it: Item) => { const ps = (it.precos ?? []).filter((v): v is number => v != null); return ps.length ? Math.min(...ps) : null }

/** Rola até um elemento, já revelando o card para não esperar a animação. */
function goTo(el: Element | null, block: ScrollLogicalPosition = 'start') {
  if (!el) return
  el.closest('.card')?.classList.add('in')
  el.classList.contains('card') && el.classList.add('in')
  el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block })
}
function flash(el: Element | null) {
  if (!el) return
  el.classList.remove('flash'); void (el as HTMLElement).offsetWidth; el.classList.add('flash')
}

type Quick = 'hoje' | 'barato' | 'dividir' | null
let openSearch: (opts?: { group?: string; quick?: Quick }) => void = () => {}

function setupSearch() {
  const box = $('search')
  const q = $<HTMLInputElement>('q')
  const out = $('results')
  const count = $('count')
  const filters = $('filters')
  const all = data.secoes.flatMap((s, si) => s.itens.map((it, ii) => ({ s, it, id: `i-${si}-${ii}`, key: norm(it.nome + ' ' + (it.desc ?? '') + ' ' + s.titulo) })))
  let group: string | null = null
  let quick: Quick = null
  const QUICK: { id: Exclude<Quick, null>; label: string; test: (h: (typeof all)[number]) => boolean }[] = [
    { id: 'hoje', label: '★ Prato de hoje', test: (h) => !!h.it.dia && isToday(h.it.dia) },
    { id: 'barato', label: 'Até R$ 25', test: (h) => { const m = minPrice(h.it); return m != null && m <= 25 && !h.it.esgotado } },
    { id: 'dividir', label: 'Pra dividir', test: (h) => h.s.grupo === 'Porções e lanches' || !!h.s.colunas?.some((c) => /2 pessoas|inteira/i.test(c)) },
  ]
  const drawFilters = () => {
    filters.innerHTML =
      `<button data-g="" class="${group ? '' : 'on'}">Tudo</button>` +
      CHAPTERS.map((c) => `<button data-g="${esc(c.grupo)}" class="${group === c.grupo ? 'on' : ''}">${esc(SHORT[c.grupo] ?? c.grupo)}</button>`).join('') +
      '<span class="sep"></span>' +
      QUICK.map((f) => `<button data-q="${f.id}" class="${quick === f.id ? 'on' : ''}">${f.label}</button>`).join('')
  }
  const hl = (text: string, k: string) => {
    const i = norm(text).indexOf(k)
    return i < 0 || !k ? esc(text) : esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + k.length)) + '</mark>' + esc(text.slice(i + k.length))
  }
  const run = () => {
    drawFilters()
    const k = norm(q.value.trim())
    if (!k && !group && !quick) {
      out.innerHTML = ''
      count.textContent = 'Digite um nome ou toque num filtro acima.'
      return
    }
    const qf = QUICK.find((f) => f.id === quick)
    const hits = all.filter((h) => (!k || h.key.includes(k)) && (!group || h.s.grupo === group) && (!qf || qf.test(h)))
    count.textContent = hits.length ? `${hits.length} ${hits.length === 1 ? 'item' : 'itens'}` : ''
    let html = ''
    let last = ''
    hits.forEach((h) => {
      if (h.s.titulo !== last) { html += `<li class="r-head">${esc(h.s.titulo)}</li>`; last = h.s.titulo }
      const n = h.s.colunas?.length ?? 1
      const ps = h.it.precos ?? []
      let price = ''
      if (h.it.esgotado) price = 'esgotado'
      else if (n > 1 && ps.filter((v) => v != null).length > 1)
        price = ps.map((v, i) => (v == null ? '' : `R$ ${money(v)}<span>${esc(h.s.colunas![i])}</span>`)).join('')
      else { const m = minPrice(h.it); price = m == null ? '' : 'R$ ' + money(m) }
      html += `<li><button data-id="${h.id}"><span class="r-name">${hl(h.it.nome, k)}${h.it.dia ? `<span class="r-sec">${esc(h.it.dia)}</span>` : h.it.desc ? `<span class="r-sec">${esc(h.it.desc)}</span>` : ''}</span><span class="r-price r-prices">${price}</span></button></li>`
    })
    out.innerHTML = html || '<li class="empty">Nada encontrado. Tente outro nome ou tire um filtro.</li>'
  }
  openSearch = (opts = {}) => {
    group = opts.group ?? null
    quick = opts.quick ?? null
    box.hidden = false
    q.value = ''
    document.body.style.overflow = 'hidden'
    run()
    if (!opts.group && !opts.quick && matchMedia('(pointer: fine)').matches) setTimeout(() => q.focus(), 30)
  }
  const close = () => { box.hidden = true; document.body.style.overflow = '' }
  $('searchBtn').onclick = () => openSearch()
  $('searchBtn2').onclick = () => openSearch()
  $('searchClose').onclick = close
  q.oninput = run
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close() })
  filters.onclick = (e) => {
    const b = (e.target as HTMLElement).closest('button')
    if (!b) return
    if (b.dataset.g !== undefined) group = b.dataset.g || null
    if (b.dataset.q) quick = quick === b.dataset.q ? null : (b.dataset.q as Quick)
    run()
  }
  out.onclick = (e) => {
    const b = (e.target as HTMLElement).closest('button')
    if (!b) return
    close()
    const el = document.getElementById(b.dataset.id!)
    goTo(el, 'center')
    flash(el)
  }
}

/* ---------- índice que sobe de baixo ---------- */
function setupSheet() {
  const sheet = $('sheet')
  const body = $('sheetBody')
  const pd = data.secoes.find((s) => /pratos? do dia/.test(norm(s.titulo)))
  const hoje = pd?.itens.filter((it) => it.dia && isToday(it.dia)) ?? []
  const payShort = R.cartoes?.length ? `<button class="sheet-info" data-info>${svg('card')}<span><b>Pagamento, horário e endereço</b><small>${esc(R.cartoes.slice(0, 4).join(', '))}${R.cartoes.length > 4 ? '…' : ''}</small></span>›</button>` : ''
  body.innerHTML =
    (hoje.length ? `<button class="sheet-today" data-today><b>Hoje</b><span>${hoje.map((h) => esc(h.nome)).join(' · ')}</span>›</button>` : '') +
    CHAPTERS.map((ch, ci) => {
      const secs = data.secoes.filter((s) => s.grupo === ch.grupo)
      const total = secs.reduce((n, s) => n + s.itens.length, 0)
      return `<div class="sheet-group"><h3>${String(ci + 1).padStart(2, '0')} · ${esc(ch.titulo)} <i>${total} itens</i></h3><div class="sheet-grid">${secs
        .map((s) => `<button data-s="s-${slug(s.titulo)}">${esc(s.titulo)}<small>${s.itens.length} ${s.itens.length === 1 ? 'item' : 'itens'}</small></button>`)
        .join('')}</div></div>`
    }).join('') + payShort
  const close = () => { sheet.hidden = true; document.body.style.overflow = '' }
  $('menuBtn').onclick = () => { sheet.hidden = false; document.body.style.overflow = 'hidden'; body.scrollTop = 0 }
  sheet.onclick = (e) => {
    const t = e.target as HTMLElement
    if (t.closest('[data-close]')) return close()
    const b = t.closest('button')
    if (!b) return
    if (b.dataset.info !== undefined) { close(); goTo($('info')); return }
    if (b.dataset.today !== undefined) { close(); goTo($('prato-do-dia'), 'center'); return }
    if (b.dataset.s) { close(); goTo(document.getElementById(b.dataset.s)) }
  }
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close() })
}

/* ---------- seções da parte atual, acompanhando a rolagem ---------- */
function setupSubnav() {
  const nav = $('subnav')
  const lists = [...document.querySelectorAll<HTMLElement>('.list')]
  let shown = -1
  let activeId = ''
  nav.onclick = (e) => {
    const a = (e.target as HTMLElement).closest('a')
    if (!a) return
    e.preventDefault()
    goTo(document.getElementById(a.dataset.s!))
  }
  return () => {
    const line = 130
    const li = lists.findIndex((l) => { const r = l.getBoundingClientRect(); return r.top < line && r.bottom > line + 40 })
    document.body.classList.toggle('inlist', li >= 0)
    if (li < 0) return
    if (li !== shown) {
      shown = li
      activeId = ''
      nav.innerHTML = [...lists[li].querySelectorAll<HTMLElement>('.card')]
        .map((c) => `<a href="#${c.id}" data-s="${c.id}">${esc(c.querySelector('h3')!.textContent!)}</a>`).join('')
    }
    const cards = [...lists[li].querySelectorAll<HTMLElement>('.card')]
    let cur = cards[0]
    cards.forEach((c) => { if (c.getBoundingClientRect().top < line + 30) cur = c })
    if (cur && cur.id !== activeId) {
      activeId = cur.id
      nav.querySelectorAll('a').forEach((a) => {
        const on = a.dataset.s === activeId
        a.classList.toggle('on', on)
        if (on) nav.scrollTo({ left: a.offsetLeft - nav.clientWidth / 2 + a.offsetWidth / 2, behavior: 'smooth' })
      })
    }
  }
}

/* ============================== revelar ao rolar ============================== */
function setupReveal() {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { rootMargin: '0px 0px -12% 0px' })
  document.querySelectorAll('.chapter, .card, .pdd-card').forEach((el) => io.observe(el))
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
  const glow = halo()
  glow.scale.setScalar(4.2)
  glow.position.z = -0.6
  medalPivot.add(glow)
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

  return { renderer, scene3, cam, key: key!, sweep, medal, medalPivot, glow, stations, dust }
}

/* ---------- poses da câmera ---------- */
function introPose(): Pose {
  if (isMobile()) return { pos: V(0, 1.75, 11.2), look: V(0, -0.65, 0) }
  // Em telas baixas (notebook, tablet deitado) afasta o medalhão para não cobrir o texto
  const d = 8.4 * Math.max(1, 900 / innerHeight)
  const half = d * Math.tan((16 * Math.PI) / 180)
  return { pos: V(0, 1.75, d), look: V(0, 1.55 - half * 0.52, 0) }
}
function featurePose(): Pose {
  return isMobile() ? { pos: V(0, 1.6, 9), look: V(0, 1.5, 0) } : isStacked() ? { pos: V(0, 1.6, 8.6), look: V(0, 1.55, 0) } : { pos: V(-1.3, 1.6, 8.6), look: V(-1.3, 1.55, 0) }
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
  const f = document.getElementById('prato-do-dia')
  if (f && !f.hidden) {
    keys.push({ y: f.offsetTop - vh * 0.35, pose: featurePose(), shade: 1, focus: -1 })
    keys.push({ y: f.offsetTop + f.offsetHeight - vh * 0.9, pose: featurePose(), shade: 1, focus: -1 })
  }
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
  renderPratoDoDia()
  setupSearch()
  setupSheet()
  const subnav = setupSubnav()

  const LOGO = '/logo-1024.webp'
  const LOGO_SM = '/logo-320.webp'
  const logoImg = await new Promise<HTMLImageElement | null>((res) => {
    const im = new Image()
    im.onload = () => res(im)
    im.onerror = () => res(null)
    im.src = LOGO
  })
  await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))])
  const miniUrl = LOGO_SM
  $<HTMLImageElement>('miniLogo').src = miniUrl
  const fav = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
  if (fav) fav.href = '/favicon.png'
  renderFooter(LOGO_SM)

  // Face do medalhão: o logo oficial sobre um disco preto
  const face = document.createElement('canvas')
  face.width = face.height = 1024
  const fg = face.getContext('2d')!
  fg.fillStyle = '#0a0605'
  fg.beginPath(); fg.arc(512, 512, 512, 0, Math.PI * 2); fg.fill()
  if (logoImg) fg.drawImage(logoImg, 0, 0, 1024, 1024)
  const s3 = logoImg ? build3D(face) : null
  if (!s3) {
    document.body.classList.add('no3d')
    $<HTMLImageElement>('logo2d').src = LOGO
  }
  setupReveal()
  requestAnimationFrame(() => document.body.classList.add('ready'))

  // Barra do topo e aba ativa
  const tabs = [...document.querySelectorAll<HTMLAnchorElement>('#tabs a')]
  const chapters = CHAPTERS.map((ch) => document.getElementById(slug(ch.grupo))!)
  let lastActive = -1
  // Veio do QR Code da mesa (?mesa=7): barra e atalhos já visíveis + boas-vindas
  const mesa = new URLSearchParams(location.search).get('mesa')
  const fromTable = mesa !== null
  if (fromTable) {
    const t = document.createElement('div')
    t.className = 'welcome'
    t.innerHTML = `<span><b>Bem-vindo${mesa ? ` · Mesa ${esc(mesa.slice(0, 4))}` : ''}</b>Veja o cardápio por seção ou busque um prato.</span><button>Abrir cardápio</button>`
    document.body.appendChild(t)
    const hide = () => t.classList.add('out')
    t.querySelector('button')!.onclick = () => { hide(); $('menuBtn').click() }
    setTimeout(() => t.classList.add('in'), 900)
    setTimeout(hide, 9000)
    addEventListener('scroll', () => scrollY > 200 && hide(), { passive: true, once: true })
  }
  let ticking = false
  const onScroll = () => {
    if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; subnav() }) }
    document.body.classList.toggle('scrolled', fromTable || scrollY > innerHeight * 0.6)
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
  const { renderer, scene3, cam, key, sweep, medal, medalPivot, glow, stations, dust } = s3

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
    if (isStacked()) cam.clearViewOffset()
    else cam.setViewOffset(w, h, -w * 0.27 * ease(shade), 0, w, h)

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
    sweep.intensity = since < 0.4 ? 0 : 14 * Math.sin(sw * Math.PI)
    ;(glow.material as THREE.MeshBasicMaterial).opacity = e * (0.75 + Math.sin(since * 1.3) * 0.12)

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
