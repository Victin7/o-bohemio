import * as THREE from 'three'

/** Medalhão 3D com o logo na face, aro dourado e lateral vermelho-vinho. */
export function medallion(face: HTMLCanvasElement) {
  const tex = new THREE.CanvasTexture(face)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  tex.center.set(0.5, 0.5)
  tex.rotation = Math.PI / 2
  const group = new THREE.Group()
  const side = new THREE.MeshStandardMaterial({ color: '#5e0f0b', metalness: 0.7, roughness: 0.3 })
  // Face sem iluminação: o logo aparece com as cores reais (preto profundo, dourado e vermelho), sem "lavar" de luz
  const faceMat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })
  const coin = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.16, 128, 1), [side, faceMat, faceMat])
  coin.rotation.x = Math.PI / 2
  coin.castShadow = true
  group.add(coin)
  const gold = new THREE.MeshStandardMaterial({ color: '#e3a92f', metalness: 1, roughness: 0.18 })
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.06, 32, 180), gold)
  rim.position.z = 0.085
  group.add(rim)
  const rimBack = rim.clone()
  rimBack.position.z = -0.085
  group.add(rimBack)
  // Verniz por cima da face: só reflete o brilho que passa, sem clarear o logo
  const gloss = new THREE.Mesh(
    new THREE.CircleGeometry(0.985, 96),
    new THREE.MeshPhysicalMaterial({ color: '#000', metalness: 0, roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.18, depthWrite: false }),
  )
  gloss.position.z = 0.0815
  group.add(gloss)
  return group
}

/** Halo quente atrás do medalhão, para destacar o logo do fundo. */
export function halo() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')!
  const grd = g.createRadialGradient(128, 128, 30, 128, 128, 128)
  grd.addColorStop(0, 'rgba(255,190,90,0.85)')
  grd.addColorStop(0.35, 'rgba(230,110,40,0.45)')
  grd.addColorStop(0.7, 'rgba(160,30,20,0.15)')
  grd.addColorStop(1, 'rgba(120,20,10,0)')
  g.fillStyle = grd
  g.fillRect(0, 0, 256, 256)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }),
  )
  m.renderOrder = -1
  return m
}

const lathe = (pts: [number, number][], seg = 96) =>
  new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg)

/** Xícara de cappuccino com pires e arte de leite. */
export function coffeeCup() {
  const g = new THREE.Group()
  const porcelain = new THREE.MeshPhysicalMaterial({ color: '#f4f1ec', roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08 })
  const saucer = new THREE.Mesh(
    lathe([[0, 0.02], [0.95, 0.02], [1.18, 0.1], [1.22, 0.13], [1.15, 0.12], [0.9, 0.06], [0.45, 0.07], [0, 0.07]]),
    porcelain,
  )
  saucer.castShadow = saucer.receiveShadow = true
  g.add(saucer)
  const cup = new THREE.Mesh(
    lathe([[0, 0.08], [0.32, 0.08], [0.36, 0.12], [0.55, 0.3], [0.66, 0.6], [0.7, 0.86], [0.66, 0.86], [0.62, 0.62], [0.52, 0.34], [0.3, 0.16], [0, 0.16]]),
    porcelain,
  )
  cup.castShadow = true
  g.add(cup)
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.045, 16, 48, Math.PI * 1.3), porcelain)
  handle.position.set(0.72, 0.52, 0)
  handle.rotation.z = -Math.PI * 0.65
  g.add(handle)
  // Superfície do café com arte em coração
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const x = c.getContext('2d')!
  const rg = x.createRadialGradient(256, 256, 40, 256, 256, 256)
  rg.addColorStop(0, '#b57a45')
  rg.addColorStop(0.75, '#8a4f22')
  rg.addColorStop(1, '#5a2e12')
  x.fillStyle = rg
  x.fillRect(0, 0, 512, 512)
  x.fillStyle = '#f3e6d2'
  x.beginPath()
  x.moveTo(256, 380)
  x.bezierCurveTo(120, 290, 140, 150, 256, 200)
  x.bezierCurveTo(372, 150, 392, 290, 256, 380)
  x.fill()
  x.strokeStyle = '#a86c3a'
  x.lineWidth = 7
  for (let k = 0; k < 4; k++) {
    x.beginPath()
    x.ellipse(256, 250 + k * 22, 70 - k * 12, 26 - k * 4, 0, Math.PI * 0.1, Math.PI * 0.9)
    x.stroke()
  }
  const coffeeTex = new THREE.CanvasTexture(c)
  coffeeTex.colorSpace = THREE.SRGBColorSpace
  const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.645, 64), new THREE.MeshPhysicalMaterial({ map: coffeeTex, roughness: 0.35, clearcoat: 0.6 }))
  coffee.rotation.x = -Math.PI / 2
  coffee.rotation.z = -0.4
  coffee.position.y = 0.8
  g.add(coffee)
  // Grãos de café ao redor
  const beanMat = new THREE.MeshStandardMaterial({ color: '#3a1f10', roughness: 0.45 })
  const beanGeo = new THREE.SphereGeometry(0.07, 16, 12)
  beanGeo.scale(1, 0.55, 1.4)
  ;[[1.45, 0.4], [1.6, -0.2], [-1.4, 0.6], [-1.55, -0.1], [1.25, -0.75], [-1.2, -0.7], [0.3, 1.4], [-0.4, 1.38]].forEach(([bx, bz], k) => {
    const b = new THREE.Mesh(beanGeo, beanMat)
    b.position.set(bx, 0.045, bz)
    b.rotation.y = k * 1.3
    b.castShadow = true
    g.add(b)
  })
  return g
}

/** Caneca de chopp de vidro com cerveja, espuma e bolhas subindo. */
export function beerMug() {
  const g = new THREE.Group()
  const glass = new THREE.MeshPhysicalMaterial({
    color: '#ffffff', metalness: 0, roughness: 0.05, ior: 1.5,
    transparent: true, opacity: 0.18, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide,
  })
  const shell = new THREE.Mesh(lathe([[0, 0], [0.62, 0], [0.66, 0.04], [0.7, 1.9], [0.66, 1.9], [0.62, 0.16], [0, 0.16]]), glass)
  g.add(shell)
  const beerMat = new THREE.MeshPhysicalMaterial({ color: '#d0700a', roughness: 0.2, emissive: '#7a3000', emissiveIntensity: 0.55, clearcoat: 1, clearcoatRoughness: 0.1 })
  const beer = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.6, 1.5, 64), beerMat)
  beer.position.y = 0.92
  g.add(beer)
  const foamMat = new THREE.MeshStandardMaterial({ color: '#fbf6ec', roughness: 0.95 })
  const foamTop = new THREE.Mesh(new THREE.CylinderGeometry(0.69, 0.63, 0.3, 64), foamMat)
  foamTop.position.y = 1.8
  g.add(foamTop)
  const puff = new THREE.SphereGeometry(1, 24, 16)
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2
    const r = k % 2 ? 0.45 : 0.22
    const m = new THREE.Mesh(puff, foamMat)
    m.scale.setScalar(0.18 + (k % 3) * 0.05)
    m.position.set(Math.cos(a) * r, 1.98 + (k % 4) * 0.04, Math.sin(a) * r)
    g.add(m)
  }
  // Escorrendo pela borda
  const drip = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.35, 8, 16), foamMat)
  drip.position.set(0.68, 1.62, 0.18)
  g.add(drip)
  // Alça
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.09, 20, 64, Math.PI), glass)
  handle.position.set(0.7, 1.0, 0)
  handle.rotation.z = -Math.PI / 2
  g.add(handle)
  g.traverse((o) => ((o as THREE.Mesh).castShadow = true))

  // Bolhas subindo dentro da cerveja
  const N = 160
  const pos = new Float32Array(N * 3)
  const speed = new Float32Array(N)
  for (let i = 0; i < N; i++) {
    const a = Math.random() * Math.PI * 2
    const r = Math.sqrt(Math.random()) * 0.55
    pos.set([Math.cos(a) * r, 0.2 + Math.random() * 1.45, Math.sin(a) * r], i * 3)
    speed[i] = 0.15 + Math.random() * 0.35
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  const bubbles = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#fff3c4', size: 0.025, transparent: true, opacity: 0.85, depthWrite: false }))
  g.add(bubbles)
  const tick = (dt: number) => {
    for (let i = 0; i < N; i++) {
      let y = pos[i * 3 + 1] + speed[i] * dt
      if (y > 1.66) y = 0.2
      pos[i * 3 + 1] = y
    }
    geo.attributes.position.needsUpdate = true
  }
  return { group: g, tick }
}

/** Partículas douradas de bokeh flutuando pelo ambiente inteiro. */
export function bokeh(count: number, spread: THREE.Vector3, center: THREE.Vector3) {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const x = c.getContext('2d')!
  const rg = x.createRadialGradient(32, 32, 0, 32, 32, 32)
  rg.addColorStop(0, 'rgba(255,220,160,1)')
  rg.addColorStop(0.35, 'rgba(255,180,90,.55)')
  rg.addColorStop(1, 'rgba(255,140,60,0)')
  x.fillStyle = rg
  x.fillRect(0, 0, 64, 64)
  const tex = new THREE.CanvasTexture(c)
  const pos = new Float32Array(count * 3)
  const seed = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    pos.set([
      center.x + (Math.random() - 0.5) * spread.x,
      center.y + (Math.random() - 0.5) * spread.y,
      center.z + (Math.random() - 0.5) * spread.z,
    ], i * 3)
    seed[i] = Math.random() * 100
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  const mat = new THREE.PointsMaterial({ map: tex, size: 0.35, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true })
  const pts = new THREE.Points(geo, mat)
  const base = pos.slice()
  const tick = (t: number) => {
    for (let i = 0; i < count; i++) {
      pos[i * 3] = base[i * 3] + Math.sin(t * 0.0002 + seed[i]) * 0.4
      pos[i * 3 + 1] = base[i * 3 + 1] + Math.sin(t * 0.00031 + seed[i] * 2) * 0.3
    }
    geo.attributes.position.needsUpdate = true
  }
  return { points: pts, tick }
}
