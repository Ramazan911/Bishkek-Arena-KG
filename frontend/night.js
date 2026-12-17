const root = document.documentElement
const theme = document.createElement('button')
theme.id = 'theme'
$('#language').before(theme)

function nightView() {
  const dark = root.classList.contains('night')
  const icon = dark
    ? '<g fill="currentColor" stroke="none"><circle cx="12" cy="12" r="5.25"/>' +
      Array.from({length:8}, (_,i) =>
        '<path transform="rotate('+i*45+' 12 12)" d="M12 1Q14.9 5 12 5Q9.1 5 12 1Z"/>'
      ).join('') + '</g>'
    : '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>'
  theme.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24">'+icon+'</svg>'
  theme.title = dark ? t('Светлая тема','Жарык тема',"Light theme") : t('Тёмная тема','Караңгы тема',"Dark theme")
  theme.setAttribute('aria-label', theme.title)
}

theme.onclick = () => {
  save('darkPalette', root.classList.toggle('night'))
  nightView()
}
root.classList.toggle('night', read('darkPalette') !== false)
render()

