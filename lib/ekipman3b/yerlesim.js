// 3B işaret kartlarının iki yana dizilişi (three içermez). Kart: { px, py } noktanın ekrandaki yeri, h kart boyu (px),
// sag önceki karedeki yanı; sonuçta sag, x, y (kartın orta noktası) yazılır.
// Noktası soldaki kart sola, sağdaki sağa (ortada 24 px kararlılık payı: model dönerken kart yan değiştirip titremesin);
// bir yana sığmayan kart öbür yana geçer (noktası ortaya en yakın olan önce); her yanda noktasının hizasına en yakın, üst üste binmeden.
export function yanlaraDiz(kartlar, { W, H, mx, KW, KH, ARA, UST, ALT, KENAR }) {
  const boy = s => s.h || KH
  const yanlar = [[], []]
  for (const s of kartlar) {
    s.sag = s.sag ? s.px >= mx - 24 : s.px > mx + 24
    yanlar[+s.sag].push(s)
  }
  const sigar = grup => grup.reduce((t, s) => t + boy(s) + ARA, -ARA) <= H - UST - ALT
  for (const [a, b] of [[0, 1], [1, 0]]) {
    while (yanlar[a].length > yanlar[b].length + 1 && !sigar(yanlar[a])) {
      const k = yanlar[a].reduce((en, s, j, g) => Math.abs(s.px - mx) < Math.abs(g[en].px - mx) ? j : en, 0)
      const [s] = yanlar[a].splice(k, 1)
      s.sag = !s.sag
      yanlar[b].push(s)
    }
  }
  for (const grup of yanlar) {
    grup.sort((a, b) => a.py - b.py)
    grup.forEach((s, k) => { s.y = Math.max(s.py, k ? grup[k - 1].y + (boy(grup[k - 1]) + boy(s)) / 2 + ARA : UST + boy(s) / 2) })
    for (let k = grup.length - 1; k >= 0; k--) {
      const s = grup[k]
      s.y = Math.min(s.y, k < grup.length - 1 ? grup[k + 1].y - (boy(grup[k + 1]) + boy(s)) / 2 - ARA : H - ALT - boy(s) / 2)
    }
    for (const s of grup) s.x = s.sag ? W - KW - KENAR : KENAR
  }
}

// Kart sayısına göre sahnenin en az yüksekliği: kartların yarısı bir yanda alt alta sığar (az kartta sınır yok)
export function enAzYukseklik(kartlar, { KH, ARA, UST, ALT }) {
  const yan = Math.ceil(kartlar.length / 2), enUzun = Math.max(KH, ...kartlar.map(s => s.h || 0))
  return yan > 1 ? UST + yan * (enUzun + ARA) - ARA + ALT : 0
}
