'use client'

/** Affichage de l'accueil, sans accès aux données : testable avec des exemples. */

import { useState } from 'react'
import Link from 'next/link'
import { Check, ChevronRight, Plus, X } from 'lucide-react'
import { formatDate } from '@/lib/format'
import type { TacheRow } from '@/lib/supabase/rows'

export interface AlerteMandat { id: string; proprietaire: string; titre: string; couleur: 'rouge' | 'orange'; alerte: string }
export interface ActionsTaches {
  terminer: (id: string) => void
  reporter: (id: string, jours: number) => void
  ecarter: (ids: string[]) => void
  ajouter: (titre: string, date: string) => Promise<boolean>
}

const bouton = 'inline-flex items-center gap-1.5 border border-brand-border px-3 py-2 font-body text-sm text-brand-text hover:text-white hover:border-brand-gold/40'

export function VueAujourdhui({ dues, aVenir, aTrier, mandats, libelles, actions, maintenant = new Date() }: {
  dues: TacheRow[]
  aVenir: TacheRow[]
  aTrier: TacheRow[]
  mandats: AlerteMandat[]
  libelles: Record<string, string>
  actions: ActionsTaches
  maintenant?: Date
}) {
  const [titre, setTitre] = useState('')
  const [date, setDate] = useState('')
  const debut = new Date(maintenant); debut.setHours(0, 0, 0, 0)

  const ajouter = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!titre.trim()) return
    if (await actions.ajouter(titre.trim(), date)) { setTitre(''); setDate('') }
  }
  const lienDossier = (t: TacheRow) => t.bien_id && libelles[t.bien_id]
    ? <Link href={`/app/biens/${t.bien_id}`} className="font-body text-sm text-brand-gold hover:text-brand-goldLight">{libelles[t.bien_id]}</Link>
    : null

  return (
    <div className="space-y-8">
      <section>
        <h2 className="font-display text-xl text-white mb-3">À faire <span className="font-body text-sm text-brand-muted">{dues.length}</span></h2>
        {dues.length === 0 ? (
          <p className="border border-brand-border bg-brand-card p-4 font-body text-base text-brand-text">Rien à faire aujourd&apos;hui.</p>
        ) : (
          <ul className="space-y-3">
            {dues.map((t) => {
              const retard = t.echeance != null && new Date(t.echeance) < debut
              return (
                <li key={t.id} className="border border-brand-border bg-brand-card p-4">
                  <p className="font-body text-base text-white leading-snug">{t.titre}</p>
                  {t.description && <p className="font-body text-sm text-brand-text mt-1">{t.description}</p>}
                  <div className="flex flex-wrap items-center gap-x-3 mt-1">
                    {lienDossier(t)}
                    {retard && <span className="font-body text-sm text-red-400">prévu le {formatDate(t.echeance!)}</span>}
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    <button type="button" onClick={() => actions.terminer(t.id)} className="inline-flex items-center gap-1.5 bg-brand-gold text-brand-dark px-4 py-2 font-body text-sm font-medium"><Check size={15} /> Fait</button>
                    <button type="button" onClick={() => actions.reporter(t.id, 1)} className={bouton}>Demain</button>
                    <button type="button" onClick={() => actions.reporter(t.id, 7)} className={bouton}>Dans 7 jours</button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
        <form onSubmit={ajouter} className="mt-3 flex flex-wrap sm:flex-nowrap gap-2">
          <input aria-label="Nouvelle tâche" value={titre} onChange={(e) => setTitre(e.target.value)} placeholder="Ajouter une tâche" className="w-full sm:flex-1 bg-brand-card border border-brand-border px-3 py-2.5 font-body text-base sm:text-sm text-white placeholder:text-brand-muted focus:outline-none focus:border-brand-gold/50" />
          <input aria-label="Date de la tâche (vide : aujourd'hui)" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="flex-1 sm:flex-none bg-brand-card border border-brand-border px-3 py-2.5 font-body text-base sm:text-sm text-brand-text focus:outline-none focus:border-brand-gold/50 [color-scheme:dark]" />
          <button type="submit" className={bouton}><Plus size={15} /> Ajouter</button>
        </form>
      </section>

      {mandats.length > 0 && (
        <section>
          <h2 className="font-display text-xl text-white mb-3">Mandats à regarder <span className="font-body text-sm text-brand-muted">{mandats.length}</span></h2>
          <div className="border border-brand-border divide-y divide-brand-border bg-brand-card">
            {mandats.map((m) => (
              <Link key={m.id} href={`/app/mandats?id=${m.id}`} className="flex items-center gap-3 p-4 hover:bg-brand-gold/5">
                <span className={`h-3 w-3 rounded-full shrink-0 ${m.couleur === 'rouge' ? 'bg-red-500' : 'bg-amber-400'}`} />
                <span className="flex-1 min-w-0">
                  <span className="block font-body text-base text-white">{m.titre}</span>
                  <span className="block font-body text-sm text-brand-muted">{m.proprietaire}</span>
                  <span className="block font-body text-sm text-amber-300">{m.alerte}</span>
                </span>
                <ChevronRight size={18} className="text-brand-muted shrink-0" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {aTrier.length > 0 && (
        <details className="border border-brand-border bg-brand-card">
          <summary className="cursor-pointer p-4 font-body text-base text-white">Suggestions tirées de tes mails <span className="text-sm text-brand-muted">{aTrier.length}</span></summary>
          <ul className="divide-y divide-brand-border border-t border-brand-border">
            {aTrier.map((t) => (
              <li key={t.id} className="p-4">
                <p className="font-body text-sm text-brand-text">{t.titre}</p>
                {lienDossier(t)}
                <div className="flex gap-2 mt-2">
                  <button type="button" onClick={() => actions.reporter(t.id, 0)} className={bouton}><Plus size={15} /> À faire</button>
                  <button type="button" onClick={() => actions.ecarter([t.id])} className={bouton}><X size={15} /> Écarter</button>
                </div>
              </li>
            ))}
          </ul>
          {aTrier.length > 1 && <div className="p-4 border-t border-brand-border"><button type="button" onClick={() => actions.ecarter(aTrier.map((t) => t.id))} className={bouton}>Tout écarter</button></div>}
        </details>
      )}

      {aVenir.length > 0 && (
        <details className="border border-brand-border bg-brand-card">
          <summary className="cursor-pointer p-4 font-body text-base text-white">À venir <span className="text-sm text-brand-muted">{aVenir.length}</span></summary>
          <ul className="divide-y divide-brand-border border-t border-brand-border">
            {aVenir.map((t) => (
              <li key={t.id} className="flex items-baseline justify-between gap-4 p-4">
                <span className="min-w-0">
                  <span className="block font-body text-sm text-brand-text">{t.titre}</span>
                  {lienDossier(t)}
                </span>
                <span className="font-body text-sm text-brand-muted shrink-0">{formatDate(t.echeance!)}</span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  )
}
