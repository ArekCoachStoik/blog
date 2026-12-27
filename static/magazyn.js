const menuButton = document.querySelector('.menu-toggle')
if (menuButton) {
  const menu = document.getElementById(menuButton.getAttribute('aria-controls'))
  const isOpen = () => menuButton.getAttribute('aria-expanded') === 'true'
  const setOpen = open => menuButton.setAttribute('aria-expanded', String(open))
  menuButton.addEventListener('click', () => setOpen(!isOpen()))
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && isOpen()) {
      setOpen(false)
      menuButton.focus()
    }
  })
  function closeOutside(event) {
    if (isOpen() && !menuButton.contains(event.target) && !menu.contains(event.target)) setOpen(false)
  }
  document.addEventListener('click', closeOutside)
  document.addEventListener('focusin', closeOutside)
  menu.addEventListener('click', () => setOpen(false))
  window.addEventListener('pageshow', () => setOpen(false))
  const mobile = window.matchMedia('(max-width: 800px)')
  mobile.addEventListener?.('change', () => setOpen(false))
  menuButton.hidden = false
}

const poemGrid = document.querySelector('.poem-grid, .home-poems')
// Mierzymy tytuł razem z miejscem, zachowując proporcję 2:1.
function fitCaptions() {
  const lines = [...poemGrid.querySelectorAll('.poem-caption')]
  if (!lines.length) return
  lines.forEach(line => line.style.removeProperty('font-size'))
  const singleLine = !poemGrid.classList.contains('home-poems') || window.matchMedia('(min-width: 1000px)').matches
  poemGrid.classList.toggle('fitted', singleLine)
  if (!singleLine) return
  const sizes = lines.map(line => {
    const available = line.parentElement.getBoundingClientRect().width
    const natural = line.getBoundingClientRect().width
    return available && natural > available - 1
      ? parseFloat(getComputedStyle(line).fontSize) * (available - 1) / natural
      : null
  })
  lines.forEach((line, i) => {
    if (sizes[i]) line.style.fontSize = sizes[i] + 'px'
  })
}
if (poemGrid) {
  window.addEventListener('resize', fitCaptions)
  document.fonts?.ready.then(fitCaptions)
  if (poemGrid.classList.contains('home-poems')) fitCaptions()
}

const grid = document.querySelector('#results')
if (grid) {
  const tiles = Array.from(grid.children)
  const texts = JSON.parse(document.querySelector('#texts').textContent)
  const search = document.querySelector('input[type=search]')
  const order = document.querySelector('select')
  function filter() {
    const query = search.value.toLowerCase().trim()
    const matches = tiles.filter((tile, i) =>
      (tile.textContent + ' ' + texts[i]).toLowerCase().includes(query))
    if (order.value === 'old') matches.reverse()
    if (order.value === 'az') matches.sort((a,b) => a.dataset.title.localeCompare(b.dataset.title, 'pl'))
    grid.replaceChildren(...matches)
    if (grid.classList.contains('poem-grid')) fitCaptions()
    document.querySelector('#empty').hidden = matches.length > 0
  }
  search.oninput = order.onchange = filter
  filter()
}
const first = document.querySelector('.reader.post > p:first-child')
if (first && first.textContent.toUpperCase().includes('DROGI CZYTELNIKU')) {
  const details = document.createElement('details')
  details.innerHTML = '<summary>Wprowadzenie</summary>'
  const second = first.nextElementSibling
  first.before(details)
  details.append(first)
  if (second?.textContent.includes('PREAMBUŁA')) details.append(second)
}
for (const p of document.querySelectorAll('.reader p:has(> strong:only-child)')) {
  const t = p.textContent
  if (t.length > 4 && t.length < 65 && t === t.toUpperCase()) {
    const heading = document.createElement('h3')
    heading.append(...p.childNodes)
    p.replaceWith(heading)
  }
}
const dialog = document.querySelector('dialog')
document.querySelector('main').onclick = event => {
  const el = event.target.closest('.vector,.reader img,.cover')
  if (!el || el.closest('a')) return
  const pic = dialog.querySelector('img')
  pic.src = el.src || '/vectors/' + el.dataset.vector + '.svg'
  pic.alt = el.alt || el.querySelector('title')?.textContent || ''
  dialog.classList.toggle('enlarged', !!el.dataset.vector)
  dialog.showModal()
}
dialog.onclick = () => dialog.close()
function progress() {
  document.querySelector('#meter').style.width = 100 * scrollY / Math.max(1,document.documentElement.scrollHeight-innerHeight) + '%'
}
addEventListener('scroll',progress)
progress()
