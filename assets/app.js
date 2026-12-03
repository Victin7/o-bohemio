(function () {
  'use strict'
  const data = window.CARDAPIO
  const R = data.restaurante
  const $ = (id) => document.getElementById(id)
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  const money = (v) => v.toFixed(2).replace('.', ',')
  const slug = (s) => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

  // Contato vem do arquivo de dados
  $('phone').textContent = R.telefone
  $('callBtn').href = 'tel:' + R.telefoneLink
  $('igBtn').href = 'https://instagram.com/' + R.instagram
  $('igBtn').querySelector('span').textContent = '@' + R.instagram

  // Dia de hoje em São Paulo, para destacar o prato do dia
  const weekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', timeZone: 'America/Sao_Paulo' }).format(new Date())
  const isToday = (dia) => norm(dia).includes(norm(weekday))

  const groups = []
  data.secoes.forEach((s) => {
    s.id = slug(s.titulo)
    if (!groups.includes(s.grupo)) groups.push(s.grupo)
  })

  function highlight(text, q) {
    if (!q) return esc(text)
    const n = norm(text)
    const i = n.indexOf(q)
    if (i < 0) return esc(text)
    return esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + q.length)) + '</mark>' + esc(text.slice(i + q.length))
  }

  function priceCells(s, it) {
    const ncols = s.colunas ? s.colunas.length : 1
    if (it.esgotado) return '<span class="price">esgotado</span>'
    const ps = it.precos || []
    let cells = ''
    for (let i = 0; i < ncols; i++) {
      // item com um só preço numa seção de várias colunas: preço na última coluna
      const v = ps.length === 1 && ncols > 1 ? (i === ncols - 1 ? ps[0] : null) : ps[i]
      cells += '<span class="price">' + (v == null ? '' : '<small>R$</small>' + money(v)) + '</span>'
    }
    return cells
  }

  function render(q) {
    const query = norm(q.trim())
    let html = ''
    let shown = 0
    let lastGroup = null
    data.secoes.forEach((s) => {
      const items = s.itens.filter((it) => !query || norm(it.nome + ' ' + (it.desc || '') + ' ' + s.titulo).includes(query))
      if (!items.length) return
      shown += items.length
      if (s.grupo !== lastGroup) {
        html += '<h2 class="group-title" id="g-' + slug(s.grupo) + '" data-group="' + esc(s.grupo) + '">' + esc(s.grupo) + '</h2>'
        lastGroup = s.grupo
      }
      const ncols = s.colunas ? s.colunas.length : 1
      html += '<section class="sec" id="' + s.id + '" data-group="' + esc(s.grupo) + '" data-cols="' + ncols + '">'
      html += '<div class="sec-head"><h2>' + esc(s.titulo) + '</h2></div>'
      if (s.nota) html += '<p class="note">' + esc(s.nota) + '</p>'
      if (s.colunas) html += '<div class="cols">' + s.colunas.map((c) => '<span>' + esc(c) + '</span>').join('') + '</div>'
      html += '<ul class="items">'
      let lastDay = null
      items.forEach((it) => {
        if (it.dia && it.dia !== lastDay) {
          html += '</ul><p class="day">' + esc(it.dia) + (isToday(it.dia) ? '<span class="today">hoje</span>' : '') + '</p>'
          const dn = data.notasDoDia && data.notasDoDia[it.dia]
          if (dn) html += '<p class="day-note">' + esc(dn) + '</p>'
          html += '<ul class="items">'
          lastDay = it.dia
        }
        html += '<li class="item' + (it.esgotado ? ' sold' : '') + '"><div class="row"><span class="name">' + highlight(it.nome, query) +
          '</span><span class="dots"></span>' + priceCells(s, it) + '</div>' +
          (it.desc ? '<p class="desc">' + highlight(it.desc, query) + '</p>' : '') + '</li>'
      })
      html += '</ul></section>'
    })
    $('menu').innerHTML = html
    $('empty').hidden = shown > 0
    buildChips()
  }

  // Abas de grupo + atalhos das seções do grupo ativo
  let activeGroup = groups[0]
  function buildGroups() {
    $('groups').innerHTML = groups.map((g) => '<button role="tab" data-g="' + esc(g) + '">' + esc(g) + '</button>').join('')
  }
  function buildChips() {
    const secs = [...document.querySelectorAll('.sec')].filter((s) => s.dataset.group === activeGroup)
    $('chips').innerHTML = secs.map((s) => '<button data-s="' + s.id + '">' + esc(s.querySelector('h2').textContent) + '</button>').join('')
    markGroups()
  }
  function markGroups() {
    $('groups').querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.g === activeGroup))
  }
  $('groups').addEventListener('click', (e) => {
    const b = e.target.closest('button')
    if (!b) return
    activeGroup = b.dataset.g
    buildChips()
    const el = document.getElementById('g-' + slug(activeGroup))
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  })
  $('chips').addEventListener('click', (e) => {
    const b = e.target.closest('button')
    if (b) document.getElementById(b.dataset.s).scrollIntoView({ behavior: 'smooth' })
  })

  // Acompanha a rolagem: atualiza grupo e seção ativos
  let ticking = false
  window.addEventListener('scroll', () => {
    if (ticking) return
    ticking = true
    requestAnimationFrame(() => {
      ticking = false
      $('topBtn').hidden = window.scrollY < 800
      const line = $('nav').getBoundingClientRect().bottom + 20
      let cur = null
      document.querySelectorAll('.sec').forEach((s) => {
        if (s.getBoundingClientRect().top <= line) cur = s
      })
      if (!cur) return
      if (cur.dataset.group !== activeGroup) {
        activeGroup = cur.dataset.group
        buildChips()
        const gb = $('groups').querySelector('.on')
        if (gb) gb.scrollIntoView({ inline: 'center', block: 'nearest' })
      }
      $('chips').querySelectorAll('button').forEach((b) => {
        const on = b.dataset.s === cur.id
        if (on && !b.classList.contains('on')) b.scrollIntoView({ inline: 'center', block: 'nearest' })
        b.classList.toggle('on', on)
      })
    })
  }, { passive: true })
  $('topBtn').onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' })

  let t
  $('search').addEventListener('input', (e) => {
    clearTimeout(t)
    t = setTimeout(() => render(e.target.value), 120)
  })

  // Rodapé
  $('foot').innerHTML =
    '<h3>Aceitamos os cartões</h3><div class="cards">' + R.cartoes.map((c) => '<span>' + esc(c) + '</span>').join('') + '</div>' +
    R.avisos.map((a) => '<p class="warn">' + esc(a) + '</p>').join('') +
    '<p class="credit">' + esc(R.nome) + ' · ' + esc(R.subtitulo) + '</p>'

  buildGroups()
  render('')
})()
