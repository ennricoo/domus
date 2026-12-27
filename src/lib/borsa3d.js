// La clutch Panna in 3D, costruita un punto alla volta. Contorno e giri sono misurati sulla foto borsa_4;
// retro e spessore, che nella foto non si vedono, sono ricostruiti a somiglianza.
// Unità: la borsa è larga circa 9 e alta 5. y = 0 è il fondo.
import {
  BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, DirectionalLight, DoubleSide, Euler, Group,
  HalfFloatType, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, NeutralToneMapping, PCFShadowMap, PerspectiveCamera,
  PlaneGeometry, PMREMGenerator, Quaternion, RepeatWrapping, Scene, ShadowMaterial, SphereGeometry, SRGBColorSpace, TorusGeometry, Vector3, WebGLRenderer, WebGLRenderTarget,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

const V = (x, y, z) => new Vector3(x, y, z)
const lerp = (a, b, t) => a + (b - a) * t
const stretto = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x))
function tabella(righe) {
  return (x) => {
    let i = 1
    while (i < righe.length - 1 && righe[i][0] < x) i++
    const [a, b] = [righe[i - 1], righe[i]]
    return lerp(a[1], b[1], stretto((x - a[0]) / (b[0] - a[0])))
  }
}
// Mezza larghezza a ogni altezza, e mezzo spessore dal fondo (0) all'apertura (1)
const larga = tabella([[0.05, 3.5], [0.22, 4.18], [0.4, 4.42], [0.75, 4.55], [0.95, 4.53], [1.37, 4.43], [1.79, 4.24], [2.2, 4.05], [2.6, 3.92], [3.05, 3.78], [3.47, 3.66], [3.9, 3.46], [4.3, 3.2]])
const spessa = tabella([[0, 1.4], [0.12, 1.7], [0.4, 1.58], [0.7, 1.2], [1, 0.72], [1.1, 0.66]])
const orlo = (x) => 3.95 + 0.045 * x * x // l'apertura è più bassa al centro
const FONDO = 0.24
const GIRI = 13
const COLONNE = 50

let seme = 7
const caso = () => (seme = (seme * 16807) % 2147483647) / 2147483647
const circa = (q) => (caso() - 0.5) * 2 * q

// Costruire la borsa tutta d'un fiato bloccherebbe la pagina mentre il titolo sta entrando:
// si lavora per pochi millisecondi alla volta e in mezzo si lascia disegnare il browser. Uso: if (stanco()) await respira()
let ripreso = 0
const stanco = () => performance.now() - ripreso > 9
async function respira() {
  await new Promise((r) => requestAnimationFrame(() => setTimeout(r))) // subito dopo il prossimo fotogramma
  ripreso = performance.now()
}

// Un giro della borsa all'altezza v (0-1), percorso a passi uguali partendo dal centro del retro
function giro(v, dentro = 0) {
  const W = larga(lerp(FONDO, 4.12, v)) - dentro
  const D = spessa(v) - dentro
  const p = []
  const lung = [0]
  for (let i = 0; i <= 360; i++) {
    const a = -Math.PI / 2 + (i / 360) * Math.PI * 2
    const c = Math.cos(a)
    const s = Math.sin(a)
    const x = W * Math.sign(c) * Math.abs(c) ** 0.86
    p.push(V(x, lerp(FONDO, orlo(x), v), D * Math.sign(s) * Math.abs(s) ** 0.86))
    if (i) lung.push(lung[i - 1] + p[i].distanceTo(p[i - 1]))
  }
  const tot = lung[360]
  const punto = (f) => {
    const m = (((f % 1) + 1) % 1) * tot
    let i = 1
    for (let fine = 360; i < fine;) {
      const meta = (i + fine) >> 1
      if (lung[meta] < m) i = meta + 1
      else fine = meta
    }
    return p[i - 1].clone().lerp(p[i], (m - lung[i - 1]) / (lung[i] - lung[i - 1] || 1))
  }
  return { punto, tot }
}

// Mezzo punto: una goccia di fettuccia, tonda in basso e a punta in alto, con le pieghe per il lungo
function goccia(fine) {
  const g = new SphereGeometry(0.5, fine ? 20 : 15, fine ? 12 : 8)
  const pos = g.attributes.position
  const tinta = new Float32Array(pos.count * 3)
  for (let i = 0; i < pos.count; i++) {
    const [x, y, z] = [pos.getX(i), pos.getY(i), pos.getZ(i)]
    const t = y + 0.5
    const a = Math.atan2(z, x)
    const piega = Math.cos(a * 5 + t * 3.4) // le pieghe della fettuccia, un po' attorcigliate
    const grasso = lerp(1.12, 0.5, t ** 1.5) * (1 + 0.075 * piega)
    pos.setXYZ(i, x * grasso, y, z * grasso)
    // Ombra finta: scuro dove la goccia si infila sotto le altre
    const buio = stretto(0.36 + 0.92 * (z * 1.1 + 0.42), 0.3, 1) * lerp(1, 0.72, stretto((t - 0.62) / 0.38)) * (0.91 + 0.09 * piega)
    tinta.set([buio, buio ** 1.13, buio ** 1.42], i * 3)
  }
  g.setAttribute('color', new BufferAttribute(tinta, 3))
  g.computeVertexNormals()
  return g
}
function fascia(fine) {
  const g = new TorusGeometry(0.165, 0.085, fine ? 10 : 7, fine ? 22 : 16)
  g.scale(1, 1, 1.15)
  const pos = g.attributes.position
  const tinta = new Float32Array(pos.count * 3)
  for (let i = 0; i < pos.count; i++) {
    const r = Math.hypot(pos.getX(i), pos.getY(i))
    const buio = stretto((r - 0.15) / 0.085, 0.4, 1)
    tinta.set([buio, buio ** 1.13, buio ** 1.42], i * 3)
  }
  g.setAttribute('color', new BufferAttribute(tinta, 3))
  return g
}
// La grana della maglina: righine sottili e qualche piega
function grana() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const x = c.getContext('2d')
  x.fillStyle = '#808080'
  x.fillRect(0, 0, 128, 128)
  for (let i = 0; i < 128; i += 2) for (let j = 0; j < 128; j += 4) {
    const l = 110 + caso() * 70
    x.fillStyle = `rgb(${l},${l},${l})`
    x.fillRect(i, j + (i % 4), 1, 3)
  }
  for (let i = 0; i < 9; i++) {
    const l = caso() > 0.5 ? 190 : 60
    x.fillStyle = `rgba(${l},${l},${l},.35)`
    x.fillRect(caso() * 128, 0, 1 + caso() * 3, 128)
  }
  const t = new CanvasTexture(c)
  t.wrapS = t.wrapT = RepeatWrapping
  return t
}

// Elenco di tutti i pezzetti, nell'ordine in cui vengono lavorati
async function progetto() {
  const gocce = []
  const fasce = []
  const m = new Matrix4()
  const gira = (x, y, z, e) => new Quaternion().setFromRotationMatrix(m.makeBasis(x, y, z)).multiply(new Quaternion().setFromEuler(e))
  const asse = (p, X, Y, Z, a, b, c) => p.clone().addScaledVector(X, a).addScaledVector(Y, b).addScaledVector(Z, c)

  // Un punto: due gocce che si toccano in basso e si aprono in alto
  function punto(p, X, Y, Z, w, h, quando) {
    for (const lato of [-1, 1]) {
      const k = 1 + circa(0.05)
      gocce.push({
        quando: quando + (lato + 1) * 0.0002,
        pos: asse(p, X, Y, Z, lato * w * 0.23, 0, circa(0.012)),
        rot: gira(X, Y, Z, new Euler(-0.34 + circa(0.05), lato * 0.22, -lato * (0.43 + circa(0.07)))),
        dim: V(w * (lato < 0 ? 0.7 : 0.62) * k, h * 1.04 * k, 0.5 * k),
        fuori: Z,
      })
    }
  }
  // Una treccina lungo una linea: "su" è il lato verso cui guarda
  function treccia(linea, quanti, quando, durata, misura = 1) {
    for (let i = 0; i < quanti; i++) {
      const { p, avanti, su } = linea((i + 0.5) / quanti)
      const lato = new Vector3().crossVectors(avanti, su).normalize()
      su.crossVectors(lato, avanti)
      for (const l of [-1, 1]) gocce.push({
        quando: quando + (durata * (i + (l + 1) * 0.2)) / quanti,
        pos: asse(p, lato, avanti, su, l * 0.105 * misura, l * 0.05, 0),
        rot: gira(lato, avanti, su, new Euler(0.12, 0, l * 0.46 + circa(0.05))),
        dim: V(0.25 * misura, 0.6 * misura, 0.27 * misura),
        fuori: su,
      })
    }
  }

  // Fondo: tre giri verso l'interno, rivolti in basso
  const giu = V(0, -1, 0)
  for (let k = 3; k >= 1; k--) {
    if (stanco()) await respira()
    const g = giro(0, 0.36 * k)
    const n = COLONNE - 6
    for (let i = 0; i < n; i++) {
      const p = g.punto(i / n)
      const t = g.punto(i / n + 0.004).sub(g.punto(i / n - 0.004)).normalize()
      const verso = new Vector3().crossVectors(giu, t).normalize()
      p.y = 0.17
      punto(p, new Vector3().crossVectors(verso, giu), verso, giu, g.tot / n, 0.5, ((3 - k + i / n) / 3) * 0.07)
    }
  }
  // Corpo: tredici giri dal basso in alto, con le colonne allineate come nella foto
  for (let r = 0; r < GIRI; r++) {
    if (stanco()) await respira()
    const v = (r + 0.3) / GIRI
    const [qui, sotto, sopra] = [giro(v), giro(Math.max(0, v - 0.03)), giro(v + 0.03)]
    for (let i = 0; i < COLONNE; i++) {
      const f = (i + 0.5) / COLONNE
      const p = qui.punto(f)
      const X = qui.punto(f - 0.004).sub(qui.punto(f + 0.004)).normalize()
      const Y = sopra.punto(f).sub(sotto.punto(f)).normalize()
      const Z = new Vector3().crossVectors(X, Y).normalize()
      Y.crossVectors(Z, X)
      const alto = (orlo(p.x) - FONDO) / GIRI
      punto(p, X, Y, Z, qui.tot / COLONNE, alto * 1.72, 0.07 + ((r + i / COLONNE) / GIRI) * 0.63)
    }
  }
  // La treccina intorno all'apertura
  const bocca = giro(1.02)
  const centro = V(0, 0, 0)
  treccia((s) => {
    const p = bocca.punto(s)
    const avanti = bocca.punto(s + 0.004).sub(bocca.punto(s - 0.004)).normalize()
    const fuori = new Vector3().crossVectors(V(0, 1, 0), avanti)
    if (fuori.dot(centro.set(p.x, 0, p.z)) < 0) fuori.negate()
    p.y += 0.02
    return { p, avanti, su: fuori.multiplyScalar(0.8).add(V(0, 0.6, 0)).normalize() }
  }, 38, 0.7, 0.07)
  // Manico e bordo in cima, davanti e dietro
  for (const z of [0.44, -0.44]) {
    if (stanco()) await respira()
    const verso = Math.sign(z)
    const q0 = verso > 0 ? 0.77 : 0.8
    const arco = new CatmullRomCurve3([[-3.05, 4.22], [-2.62, 4.5], [-1.9, 4.63], [0, 4.66], [1.9, 4.63], [2.62, 4.5], [3.05, 4.22]].map(([x, y]) => V(x, y, z * (Math.abs(x) > 2.8 ? 0.75 : 1))))
    const n = 46
    for (let i = 0; i < n; i++) {
      const s = (i + 0.5) / n
      const p = arco.getPointAt(s)
      const T = arco.getTangentAt(s)
      const lato = Math.abs(p.x) > 1.5 // sulle spalle le fasce sono più larghe e storte
      const Y = new Vector3().crossVectors(V(0, 0, 1), T).normalize()
      fasce.push({
        quando: q0 + (i / n) * 0.12,
        pos: p,
        rot: gira(new Vector3().crossVectors(Y, T).normalize(), Y, T, new Euler(circa(0.06) + (lato ? 0.25 * Math.sign(p.x) : 0), circa(0.06), 0)),
        dim: V(0.96, lato ? 1.18 : 1, 1.05).multiplyScalar(1 + circa(0.04)),
        fuori: V(0, 0, verso),
      })
    }
    const cima = new CatmullRomCurve3([[-3.32, 4.02], [-3.0, 4.5], [-2.5, 4.8], [-1.8, 4.93], [0, 4.96], [1.8, 4.93], [2.5, 4.8], [3.0, 4.5], [3.32, 4.02]].map(([x, y]) => V(x, y, z * (Math.abs(x) > 2.9 ? 0.6 : 0.9))))
    treccia((s) => {
      const avanti = cima.getTangentAt(s)
      const su = V(0, 0, 1).cross(avanti)
      if (su.y < 0) su.negate()
      return { p: cima.getPointAt(s), avanti, su: su.multiplyScalar(0.75).add(V(0, 0, verso * 0.65)).normalize() }
    }, 21, q0 + 0.1, 0.09, 1.02)
  }
  return { gocce, fasce }
}

// Il dentro della borsa: chiude gli spiragli tra un punto e l'altro e cresce insieme ai giri
async function fodera() {
  const [R, C] = [GIRI * 2, 64]
  const pos = []
  const idx = []
  for (let r = 0; r <= R; r++) {
    if (stanco()) await respira()
    const g = giro((r / R) * 0.99, 0.1)
    for (let i = 0; i < C; i++) pos.push(...g.punto(i / C).toArray())
  }
  pos.push(0, FONDO, 0)
  const cuore = (R + 1) * C
  for (let i = 0; i < C; i++) idx.push(cuore, i, (i + 1) % C)
  for (let r = 0; r < R; r++) for (let i = 0; i < C; i++) {
    const a = r * C + i
    const b = r * C + ((i + 1) % C)
    idx.push(a, b, a + C, b, b + C, a + C)
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return { g, base: C * 3, riga: C * 6, righe: R }
}

const DURATA = 3
const VOLO = 0.24 // quanto dura il viaggio di un pezzetto, in frazione della durata
const IN_VOLO = 0.08 // quanti pezzetti arrivano volando: gli altri spuntano al loro posto
const PANNA = '#ebdcc0'
const molla = (k) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2
const dolce = (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2)
const liscio = (k) => k * k * (3 - 2 * k)

export async function creaBorsa(tela, { fine = true } = {}) {
  ripreso = performance.now()
  const disegno = new WebGLRenderer({ canvas: tela, alpha: true, antialias: true, powerPreference: 'high-performance' })
  disegno.debug.checkShaderErrors = import.meta.env.DEV // sul sito pubblicato il controllo fa solo perdere tempo
  disegno.outputColorSpace = SRGBColorSpace
  disegno.toneMapping = NeutralToneMapping
  disegno.shadowMap.enabled = true
  disegno.shadowMap.type = PCFShadowMap
  const scena = new Scene()
  const camera = new PerspectiveCamera(24, 1, 1, 100)

  // Luce da stanza: rimbalza da pareti e soffitto, come in una foto fatta in casa. Il sole viene da una finestra a sinistra.
  const forno = new PMREMGenerator(disegno)
  const stanza = new RoomEnvironment()
  // I programmi della stanza li prepara la scheda video per conto suo: chiesti sul momento fermerebbero la pagina
  const prova = new WebGLRenderTarget(1, 1, { type: HalfFloatType })
  disegno.setRenderTarget(prova)
  const pronta = disegno.compileAsync(stanza, camera)
  disegno.setRenderTarget(null)
  await pronta
  prova.dispose()
  await respira()
  const ambiente = forno.fromScene(stanza, 0.05)
  await respira()
  stanza.dispose()
  forno.dispose()
  scena.environment = ambiente.texture
  scena.environmentIntensity = 0.5
  const sole = new DirectionalLight('#fff0dc', 1.75)
  sole.position.set(-7, 10, 7)
  sole.castShadow = true
  sole.shadow.mapSize.setScalar(fine ? 2048 : 1024)
  Object.assign(sole.shadow.camera, { left: -8, right: 9, top: 8, bottom: -7, near: 2, far: 34 })
  sole.shadow.radius = 5
  sole.shadow.bias = -0.0012
  sole.shadow.normalBias = 0.03
  scena.add(sole)

  const stoffa = { color: '#ffffff', vertexColors: true, roughness: 0.96, bumpMap: grana(), bumpScale: 1.6 }
  // Sul computer anche la peluria del cotone, che prende luce di taglio
  const lana = fine ? new MeshPhysicalMaterial({ ...stoffa, sheen: 0.35, sheenRoughness: 0.7, sheenColor: new Color('#fff4e2') }) : new MeshStandardMaterial(stoffa)
  const { gocce, fasce } = await progetto()
  const maglie = []
  for (const [g, lista] of [[goccia(fine), gocce], [fascia(fine), fasce]]) {
    const m = new InstancedMesh(g, lana, lista.length)
    m.castShadow = m.receiveShadow = true
    m.frustumCulled = false
    lista.sort((a, b) => a.quando - b.quando)
    for (const [i, e] of lista.entries()) {
      if (stanco()) await respira()
      const [a, r] = [Math.atan2(e.pos.z, e.pos.x), Math.hypot(e.pos.x, e.pos.z)]
      Object.assign(e, {
        a, r,
        vola: caso() < IN_VOLO, a0: a + 0.9 + caso() * 1.1, r0: r + 1.4 + caso() * 1.8, y0: e.pos.y + 0.2 + caso() * 0.9, // da dove parte
        perno: V(circa(1), circa(1), circa(1)).normalize(), giri: 0.4 + caso() * 1.4,
        u: stretto(e.pos.y / 5.1) * 0.78 + caso() * 0.06,
        luce: (0.8 + 0.2 * liscio(stretto(e.pos.y / 1.7))) * (1 + circa(0.045)), // sotto arriva meno luce
        da: new Color(PANNA), verso: new Color(PANNA), firma: 0,
      })
      m.setColorAt(i, e.da)
    }
    maglie.push({ m, lista })
  }
  const interno = await fodera()
  const dentro = new Mesh(interno.g, new MeshStandardMaterial({ color: '#8f8166', roughness: 1, side: DoubleSide }))
  dentro.receiveShadow = true

  const borsa = new Group() // il perno è al centro, così gira su se stessa
  const corpo = new Group()
  corpo.position.y = -2.5
  corpo.add(dentro, ...maglie.map((x) => x.m))
  borsa.add(corpo)
  scena.add(borsa)

  // Ombra a terra
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const x = c.getContext('2d')
  const sfuma = x.createRadialGradient(64, 64, 0, 64, 64, 64)
  sfuma.addColorStop(0, 'rgba(72,38,12,.6)')
  sfuma.addColorStop(0.55, 'rgba(72,38,12,.2)')
  sfuma.addColorStop(1, 'rgba(72,38,12,0)')
  x.fillStyle = sfuma
  x.fillRect(0, 0, 128, 128)
  const ombra = new Mesh(new PlaneGeometry(12.6, 6.4), new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false }))
  ombra.rotation.x = -Math.PI / 2
  ombra.position.y = -2.56
  scena.add(ombra)
  const terra = new Mesh(new PlaneGeometry(60, 40), new ShadowMaterial({ color: '#5a2c0a', opacity: 0.34 }))
  terra.rotation.x = -Math.PI / 2
  terra.position.y = -2.57
  terra.receiveShadow = true
  scena.add(terra)

  const m = new Matrix4()
  const p = V(0, 0, 0)
  const s = V(0, 0, 0)
  const q = new Quaternion()
  const storto = new Quaternion()
  const tinta = new Color()
  const pelle = { da: new Color(PANNA).multiplyScalar(0.36), verso: new Color(PANNA).multiplyScalar(0.36) }
  function componi(ora) {
    const { t, onda } = stato
    const strada = 1 - VOLO
    for (const { m: maglia, lista } of maglie) {
      let mosso = false
      lista.forEach((e, i) => {
        const k = stretto((t - e.quando * strada) / VOLO)
        const f = liscio(stretto((onda * 1.2 - e.u) / 0.2))
        const firma = k === 0 ? 3 : k === 1 && (f === 0 || f === 1) ? 1 + f : -1
        if (firma > 0 && firma === e.firma) return
        e.firma = firma
        mosso = true
        const va = dolce(k)
        let grande = 1
        p.copy(e.pos)
        q.copy(e.rot)
        if (k < 1 && e.vola) {
          // Arriva piano da poco lontano, con mezzo giro intorno alla borsa
          const a = lerp(e.a0, e.a, va)
          const r = lerp(e.r0, e.r, va)
          p.set(Math.cos(a) * r, lerp(e.y0, e.pos.y, va), Math.sin(a) * r)
          storto.setFromAxisAngle(e.perno, e.a0 + ora * e.giri)
          q.copy(storto).slerp(e.rot, va)
          grande = Math.max(0.001, liscio(stretto(k / 0.35)))
        } else if (k < 1) {
          const n = stretto((k - 0.62) / 0.38)
          p.addScaledVector(e.fuori, (1 - n) ** 2 * 0.35)
          grande = Math.max(0.001, molla(n))
        }
        const gonfia = Math.sin(f * Math.PI)
        if (gonfia > 0.001) p.addScaledVector(e.fuori, gonfia * 0.42)
        s.copy(e.dim).multiplyScalar(grande * (1 + gonfia * 0.28))
        maglia.setMatrixAt(i, m.compose(p, q, s))
        maglia.setColorAt(i, tinta.copy(e.da).lerp(e.verso, f).multiplyScalar(lerp(1, e.luce, va)))
      })
      if (mosso) maglia.instanceMatrix.needsUpdate = maglia.instanceColor.needsUpdate = true
    }
    const cresce = stretto(((t - VOLO) / strada - 0.07) / 0.63 - 0.02)
    interno.g.setDrawRange(0, interno.base + Math.floor(cresce * interno.righe) * interno.riga)
    dentro.visible = cresce > 0
    dentro.material.color.copy(pelle.da).lerp(pelle.verso, onda)
  }

  // Se il dispositivo fatica, si abbassa un po' la definizione invece di andare a scatti
  let nitido = Math.min(devicePixelRatio || 1, fine ? 2 : 1.75)
  let lenti = 0
  let area = [1, 1]
  function alleggerisci(dt) {
    lenti = stretto(lenti + (dt > 0.042 ? 1 : -1), 0, 40)
    if (lenti < 40 || nitido <= 1.25) return
    lenti = 0
    nitido = Math.max(1.25, nitido - 0.35)
    disegno.setPixelRatio(nitido)
    disegno.setSize(...area, false)
  }

  // t: quanto è composta. onda: il colore nuovo che sale dal fondo.
  const stato = { t: 0, giro: 0, spinta: 0, salto: 0, schiaccia: 0, onda: 1, mira: V(0, 0, 0) }
  let fermo = ''
  // Tutti i programmi pronti prima di cominciare, anche quello della fodera che entra in scena a metà: così l'animazione non inciampa
  await disegno.compileAsync(scena, camera)
  await respira()
  let inPosa = false // finché i punti non sono al loro posto non si disegna niente: si vedrebbe la fodera nuda
  return {
    stato,
    durata: DURATA,
    // Prepara un colore nuovo: poi basta portare stato.onda da 0 a 1
    tingi(hex) {
      for (const { lista } of maglie) for (const e of lista) {
        e.da.copy(e.verso)
        e.verso.set(hex)
        e.firma = 0
      }
      pelle.da.copy(pelle.verso)
      pelle.verso.set(hex).multiplyScalar(0.36)
      stato.onda = 0
      fermo = ''
    },
    // Sui dispositivi lenti si disegna con meno punti. Il gradino è quello di lib/potenza.js
    leggera(gradino) {
      const tetto = [Infinity, 1.25, 1, 1][gradino]
      if (nitido <= tetto) return
      nitido = tetto
      disegno.setPixelRatio(nitido)
      disegno.setSize(...area, false)
      if (inPosa) disegno.render(scena, camera)
    },
    // cx, cy: dove sta il centro della borsa nello schermo; largo, alto: lo spazio che può occupare
    misura(w, h, { cx, cy, largo, alto }) {
      area = [w, h]
      disegno.setPixelRatio(nitido)
      disegno.setSize(w, h, false)
      camera.aspect = w / h
      const scala = Math.min(largo / 9.9, alto / 6.2) // punti dello schermo per unità
      fermo = ''
      camera.position.set(0, 2.6, h / scala / (2 * Math.tan((camera.fov * Math.PI) / 360)))
      camera.lookAt(0, 0, 0)
      camera.setViewOffset(w, h, w / 2 - cx, h / 2 - cy, w, h)
      camera.updateProjectionMatrix()
    },
    fotogramma(dt, ora = 0) {
      alleggerisci(dt)
      borsa.rotation.set(stato.mira.x, stato.giro + stato.mira.y, 0)
      borsa.position.y = stato.salto
      borsa.scale.set(1 + stato.schiaccia * 0.5, 1 - stato.schiaccia, 1 + stato.schiaccia * 0.5)
      borsa.updateMatrixWorld()
      const adesso = `${stato.t} ${stato.onda}`
      if (stato.t < 1 || adesso !== fermo) componi(ora)
      inPosa = true
      fermo = adesso
      const pieno = liscio(stretto((stato.t - VOLO * 0.6) * 4))
      ombra.rotation.z = stato.giro + stato.mira.y
      ombra.scale.setScalar(1 - Math.min(stato.salto, 3) * 0.12)
      ombra.material.opacity = pieno * (1 - stretto(stato.salto / 2) * 0.75)
      terra.material.opacity = 0.34 * lerp(0.25, 1, pieno)
      disegno.render(scena, camera)
    },
    chiudi() {
      scena.traverse((o) => {
        o.geometry?.dispose()
        o.material?.map?.dispose()
        o.material?.bumpMap?.dispose()
        o.material?.dispose()
      })
      ambiente.dispose()
      disegno.dispose()
      disegno.forceContextLoss() // libera subito la memoria della scheda video
    },
  }
}
