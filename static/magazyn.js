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
