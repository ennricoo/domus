// Strumenti per disegnare i punti e le trame in SVG.
export function sfuma(hex, quanto) {
  const n = parseInt(hex.slice(1), 16)
  const verso = quanto < 0 ? 0 : 255
  const q = Math.abs(quanto)
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (verso - v) * q))
  return `rgb(${c.join(' ')})`
}

export function caso(seme) {
  let s = [...String(seme)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Mezzo punto (la foglia sinistra della V), in una cella larga s.
export const foglia = (s, x = 0, y = 0) => {
  const p = (a, b) => `${(x + a * s).toFixed(1)} ${(y + b * s).toFixed(1)}`
  return `M${p(0.05, 0)}C${p(0.2, -0.16)} ${p(0.5, 0.24)} ${p(0.5, 0.92)}C${p(0.3, 1.02)} ${p(-0.02, 0.62)} ${p(0.05, 0)}Z`
}
export const fogliaDestra = (s, x = 0, y = 0) => {
  const p = (a, b) => `${(x + (1 - a) * s).toFixed(1)} ${(y + b * s).toFixed(1)}`
  return `M${p(0.05, 0)}C${p(0.2, -0.16)} ${p(0.5, 0.24)} ${p(0.5, 0.92)}C${p(0.3, 1.02)} ${p(-0.02, 0.62)} ${p(0.05, 0)}Z`
}
