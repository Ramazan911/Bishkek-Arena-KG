const root = document.documentElement
const theme = document.createElement('button')
theme.id = 'theme'
$('#language').before(theme)

function nightView() {
  const dark = root.classList.contains('night')
  const path = dark
    ? 'M12 7a5 5 0 1 0 .01 0M12 1v4m0 14v4M1 12h4m14 0h4M4 4l3 3m10 10 3 3M4 20l3-3M17 7l3-3'
    : 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z'
  theme.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>'
  theme.title = dark ? t('Светлая тема','Жарык тема',"Light theme") : t('Тёмная тема','Караңгы тема',"Dark theme")
  theme.setAttribute('aria-label', theme.title)
}

theme.onclick = () => {
  save('darkPalette', root.classList.toggle('night'))
  nightView()
}
root.classList.toggle('night', read('darkPalette') !== false)
render()

