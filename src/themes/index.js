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
}

export const theme =
  HOTES[window.location.hostname] ?? (import.meta.env.DEV ? import.meta.env.VITE_THEME : null) ?? null

export function appliquerTheme() {
  if (!theme) return
  document.documentElement.dataset.theme = theme
  const police = document.createElement('link')
  police.rel = 'stylesheet'
  police.href = 'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&display=swap'
  document.head.appendChild(police)
}
