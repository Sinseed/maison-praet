/**
 * Suivi commercial d'un mandat : stocké dans biens.diagnostic.suivi (jsonb),
 * donc sans migration. Les seuils ci-dessous sont des repères de travail,
 * pas des normes de marché : à ajuster avec l'expérience.
 */

export type PhaseMandat = 'a_lancer' | 'en_vente' | 'offre' | 'en_pause' | 'acte'

/** Réponse préparée à une objection du propriétaire, à lire pendant l'appel. */
export interface ReponsePrete {
  objection: string
  reponse: string
}

export interface SuiviMandat {
  actif?: boolean
  phase?: PhaseMandat
  titre?: string | null
  proprietaire?: string | null
  telephone?: string | null
  prix?: number | null
  en_ligne_depuis?: string | null
  vues?: number | null
  demandes?: number | null
  favoris?: number | null
  position?: number | null
  visites?: number | null
  source_chiffres?: string | null
  chiffres_le?: string | null
  situation?: string | null
  lecture?: string | null
  proposition?: string | null
  prochaine_etape?: string | null
  attention?: string | null
  reponses?: ReponsePrete[] | null
  /** État d'avant la dernière mise à jour automatique (retour en arrière). */
  precedent?: { situation: string | null; prochaine_etape: string | null; le: string } | null
}

export const PHASE_LABELS: Record<PhaseMandat, string> = {
  a_lancer: 'À lancer',
  en_vente: 'En vente',
  offre: 'Offres reçues',
  en_pause: 'En pause',
  acte: 'Chez le notaire',
}

export const SEUILS = { joursSansOffre: 45, position: 30, demandesMin: 2, fraicheurJours: 14 }

export type Couleur = 'rouge' | 'orange' | 'vert'

/** Nombre de jours pleins depuis une date AAAA-MM-JJ (null si absente ou invalide). */
export function joursDepuis(date?: string | null, maintenant = new Date()): number | null {
  if (!date) return null
  const [a, m, j] = date.slice(0, 10).split('-').map(Number)
  const debut = Date.UTC(a, (m || 1) - 1, j || 1)
  if (!Number.isFinite(debut)) return null
  const jour = Date.UTC(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate())
  return Math.max(0, Math.round((jour - debut) / 86400000))
}

/** Ce qui cloche, du plus important au moins important. */
export function diagnostiquer(s: SuiviMandat, maintenant = new Date()): { couleur: Couleur; alertes: string[] } {
  const alertes: string[] = []
  let couleur: Couleur = 'vert'
  const monter = (c: Couleur) => {
    if (c === 'rouge' || (c === 'orange' && couleur === 'vert')) couleur = c
  }
  if (s.phase === 'en_vente') {
    const jours = joursDepuis(s.en_ligne_depuis, maintenant)
    if (jours != null && jours >= SEUILS.joursSansOffre) {
      alertes.push(`${jours} jours en ligne sans offre`)
      monter('rouge')
    }
    if (s.vues != null && s.demandes != null && s.demandes < SEUILS.demandesMin && s.vues >= 30) {
      alertes.push('Vue, mais presque pas de demandes : regarder le prix')
      monter('orange')
    }
    if (s.position != null && s.position > SEUILS.position) {
      alertes.push(`Annonce mal placée sur le portail (position ${s.position})`)
      monter('orange')
    }
    const age = joursDepuis(s.chiffres_le, maintenant)
    if (s.vues == null || age == null) {
      alertes.push('Chiffres du portail à compléter')
      monter('orange')
    } else if (age > SEUILS.fraicheurJours) {
      alertes.push(`Chiffres vieux de ${age} jours`)
      monter('orange')
    }
  }
  if (s.phase === 'en_pause') {
    alertes.push("Plus d'annonce en ligne : décider de la suite")
    monter('orange')
  }
  return { couleur, alertes }
}
