// Każdy wers Pod-fraszki jest osobnym akapitem. Objaśnienia mają zwykły skład.
function fitPoem(poem) {
  const verses = []
  for (const p of poem.children) {
    const text = p.textContent.trim()
    if (/^(legenda|mapa podróży)\s*:?$/i.test(text)) break
    if (p.tagName !== 'P' || p.childElementCount || !text || text === '.') continue
    p.classList.add('verse')
    verses.push(p)
  }
  if (!verses.length) return

  const mobile = window.matchMedia('(max-width: 800px)')
  let lastWidth = 0
  function fit() {
    if (!mobile.matches) {
      lastWidth = 0
      return
    }
    const width = poem.getBoundingClientRect().width
    if (!width || width === lastWidth) return
    lastWidth = width

    // Mierzymy rzeczywisty krój pisma, bez odstępów dodanych przez justowanie.
    poem.classList.add('measuring')
    const longest = verses.reduce((max, p) => Math.max(max, p.getBoundingClientRect().width), 1)
    // Jeden rozmiar dla całego utworu, wyliczony z szerokości najdłuższego wersu.
    const common = Math.min(43, 20 * (width - 2) / longest)
    poem.style.setProperty('--verse-size', common + 'px')
    poem.classList.add('sized')
    const gaps = verses.map(p => {
      const room = Math.max(0, width - p.getBoundingClientRect().width - 1)
      const text = p.textContent.trim().replace(/[ \t\n\r]+/g, ' ')
      const spaces = (text.match(/[ \u00a0]/g) || []).length
      // Odstępy między literami łagodzą zbyt duże przerwy w krótkich wersach.
      const tracking = Math.min(common * 0.06, room * 0.35 / text.length)
      return [tracking, (room - tracking * text.length) / Math.max(1, spaces)]
    })
    verses.forEach((p, i) => {
      p.style.setProperty('--verse-tracking', gaps[i][0] + 'px')
      p.style.setProperty('--verse-gap', gaps[i][1] + 'px')
    })
    poem.classList.remove('measuring', 'sized')
    poem.style.setProperty('--verse-height', Math.max(24, common * 1.65) + 'px')
  }
  fit()
  if ('ResizeObserver' in window) {
    new ResizeObserver(fit).observe(poem)
  } else {
    window.addEventListener('resize', fit)
  }
  mobile.addEventListener?.('change', fit)
  document.fonts?.ready.then(() => {
    lastWidth = 0
    fit()
  })
}
const poem = document.querySelector('.entry .reader.fraszka')
if (poem) fitPoem(poem)
