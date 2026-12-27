// Numeri a caso ma sempre uguali per lo stesso seme: i tagli e le cose che volano non cambiano a ogni visita.
export function caso(seme) {
  let s = [...String(seme)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
