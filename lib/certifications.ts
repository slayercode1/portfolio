export interface CertificationTitleParts {
  name: string
  level: string | null
}

// Sépare « Intitulé (Bac+5) » en intitulé et niveau pour les afficher sur deux colonnes.
export function splitCertificationTitle(title: string): CertificationTitleParts {
  const match = title.match(/^(.*?)\s*\(([^)]+)\)$/)
  return match ? { name: match[1], level: match[2] } : { name: title, level: null }
}
