/**
 * Thème propre à une boutique, choisi d'après le nom d'hôte.
 *
 * Toutes les boutiques partagent le même build : une boutique absente de cette
 * liste garde l'apparence par défaut, rien ne change pour elle.
 * En développement, VITE_THEME force un thème sur localhost.
 */
const HOTES = {
  'masterscreen.ma': 'masterscreen',
  'www.masterscreen.ma': 'masterscreen',
  'shop.teliphoni.o3app.ma': 'masterscreen',
  'shop.qualitools.o3app.ma': 'qualitools',
}

const POLICES = {
  masterscreen: 'family=Space+Grotesk:wght@400;500;700',
  qualitools: 'family=Barlow:wght@400;500;600;700&family=Barlow+Condensed:wght@600;700',
}

const TITRES = {
  qualitools: 'QualiTools — Outillage & quincaillerie',
}

export const theme =
  HOTES[window.location.hostname] ?? (import.meta.env.DEV ? import.meta.env.VITE_THEME : null) ?? null

export function appliquerTheme() {
  if (!theme) return
  document.documentElement.dataset.theme = theme
  if (TITRES[theme]) document.title = TITRES[theme]
  const police = document.createElement('link')
  police.rel = 'stylesheet'
  police.href = `https://fonts.googleapis.com/css2?${POLICES[theme]}&display=swap`
  document.head.appendChild(police)
}
