'use client'

import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { diagnostiquer, type SuiviMandat } from '@/lib/mandats/suivi'
import { FicheMandat } from './FicheMandat'

export interface Mandat { id: string; titre: string; suivi: SuiviMandat }

const RANG = { rouge: 0, orange: 1, vert: 2 } as const
const normaliser = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export function ListeMandats({ mandats, ouvertId = null, editerId = null, onEnregistrer }: {
  mandats: Mandat[]
  /** Fiche à ouvrir d'emblée (lien depuis l'accueil). */
  ouvertId?: string | null
  /** Fiche à ouvrir en saisie (mandat qu'on vient d'ajouter). */
  editerId?: string | null
  onEnregistrer: (id: string, s: SuiviMandat) => Promise<string | null>
}) {
  const [q, setQ] = useState('')
  const { enCours, acte } = useMemo(() => {
    const mots = normaliser(q).split(/\s+/).filter(Boolean)
    const visibles = mandats
      .filter((m) => {
        const texte = normaliser(`${m.suivi.proprietaire ?? ''} ${m.titre}`)
        return mots.every((mot) => texte.includes(mot))
      })
      .sort((a, b) => Number(b.id === (editerId ?? ouvertId)) - Number(a.id === (editerId ?? ouvertId)) || RANG[diagnostiquer(a.suivi).couleur] - RANG[diagnostiquer(b.suivi).couleur] || a.titre.localeCompare(b.titre, 'fr'))
    return { enCours: visibles.filter((m) => m.suivi.phase !== 'acte'), acte: visibles.filter((m) => m.suivi.phase === 'acte') }
  }, [mandats, q, ouvertId, editerId])
  const seul = q.trim() !== '' && enCours.length + acte.length === 1

  const bloc = (titre: string, liste: Mandat[]) => liste.length > 0 && (
    <section>
      <h2 className="font-display text-xl text-white mb-3">{titre} <span className="font-body text-sm text-brand-muted">{liste.length}</span></h2>
      <div className="space-y-3">
        {liste.map((m) => <FicheMandat key={`${m.id}-${seul}-${m.id === editerId}`} id={m.id} titre={m.titre} suivi={m.suivi} ouvertParDefaut={seul || m.id === ouvertId || m.id === editerId} editerParDefaut={m.id === editerId} onEnregistrer={onEnregistrer} />)}
      </div>
    </section>
  )

  return (
    <div className="space-y-6">
      <label className="flex items-center gap-3 border border-brand-gold/40 bg-brand-card px-4 focus-within:border-brand-gold">
        <Search size={18} className="text-brand-gold shrink-0" />
        <span className="sr-only">Chercher un propriétaire ou un bien</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Qui appelle ? Nom ou commune" className="w-full bg-transparent py-3.5 font-body text-base text-white placeholder:text-brand-muted focus:outline-none" />
      </label>
      {bloc('En cours', enCours)}
      {bloc('Chez le notaire', acte)}
      {enCours.length + acte.length === 0 && <p className="font-body text-sm text-brand-muted">Aucun mandat ne correspond.</p>}
    </div>
  )
}
