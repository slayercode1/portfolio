// Miroir en hex des jetons HSL de app/globals.css, pour les contextes qui ne lisent pas
// les variables CSS (manifeste, meta theme-color, image Open Graph, valeurs de repli WebGL).
// À mettre à jour en même temps que app/globals.css.

// Thème clair (:root)
export const LIGHT_THEME_COLORS = {
  background: '#FAFAFA', // --background: 0 0% 98%
  foreground: '#171717', // --foreground: 0 0% 9%
  highlight: '#337153', // --highlight: 151 38% 32%
} as const

// Thème sombre (.dark), thème par défaut du site
export const DARK_THEME_COLORS = {
  background: '#1C1C1C', // --background: 0 0% 11%
  foreground: '#F5F5F5', // --foreground: 0 0% 96%
  mutedForeground: '#B3B3B3', // --muted-foreground: 0 0% 70%
  border: '#3D3D3D', // --border: 0 0% 24%
  highlight: '#5DAC86', // --highlight: 151 32% 52%
} as const
