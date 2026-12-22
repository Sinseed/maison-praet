'use client'

/**
 * CourtierOS : « Aujourd'hui ». Une seule question : qu'est-ce que je fais maintenant ?
 * Les acquéreurs ont leur page (/app/acquereurs), les outils aussi (/app/outils).
 */

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Sparkles } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { diagnostiquer, type SuiviMandat } from '@/lib/mandats/suivi'
import type { TacheRow } from '@/lib/supabase/rows'
import { VueAujourdhui, type AlerteMandat } from './VueAujourdhui'

const supabase = createClient()

interface LigneBien { id: string; commune: string; adresse: string | null; reference: string | null; diagnostic: { suivi?: SuiviMandat } | null }

/** Date à 8h, dans n jours. */
const dansJours = (n: number) => {
  const d = new Date()
  d.setDate(d.getDate() + n)
  d.setHours(8, 0, 0, 0)
  return d.toISOString()
}

export default function AujourdhuiPage() {
  const [taches, setTaches] = useState<TacheRow[]>([])
  const [biens, setBiens] = useState<LigneBien[]>([])
  const [charge, setCharge] = useState(true)
  const [erreur, setErreur] = useState<string | null>(null)
  const [question, setQuestion] = useState('')
  const [reponse, setReponse] = useState<string | null>(null)
  const [demande, setDemande] = useState(false)
  const [dateDuJour, setDateDuJour] = useState('')

  const charger = useCallback(async () => {
    const [t, b] = await Promise.all([
      supabase.from('taches').select('*').in('statut', ['a_faire', 'en_cours']).order('echeance', { ascending: true, nullsFirst: false }),
      supabase.from('biens').select('id, commune, adresse, reference, diagnostic'),
    ])
    const err = t.error || b.error
    if (err) setErreur(`Chargement impossible : ${err.message}`)
    else {
      setTaches((t.data as unknown as TacheRow[]) ?? [])
      setBiens((b.data as unknown as LigneBien[]) ?? [])
    }
    setCharge(false)
  }, [])

  useEffect(() => {
    const d = new Date().toLocaleDateString('fr-CH', { weekday: 'long', day: 'numeric', month: 'long' })
    setDateDuJour(d.charAt(0).toUpperCase() + d.slice(1))
    charger()
  }, [charger])

  const modifier = async (ids: string[], patch: Record<string, unknown>) => {
    setErreur(null)
    const { data, error } = await supabase.from('taches').update(patch).in('id', ids).select('id')
    if (error || !data?.length) setErreur(`La tâche n'a pas été modifiée : ${error?.message ?? 'reconnecte-toi puis réessaie.'}`)
    await charger()
  }

  const actions = {
    terminer: (id: string) => modifier([id], { statut: 'faite' }),
    reporter: (id: string, jours: number) => modifier([id], { echeance: dansJours(jours) }),
    ecarter: (ids: string[]) => modifier(ids, { statut: 'annulee' }),
    ajouter: async (titre: string, date: string) => {
      setErreur(null)
      const echeance = date ? new Date(`${date}T08:00:00`).toISOString() : dansJours(0)
      const { error } = await supabase.from('taches').insert({ titre, echeance })
      if (error) { setErreur(`La tâche n'a pas été ajoutée : ${error.message}`); return false }
      await charger()
      return true
    },
  }

  const vue = useMemo(() => {
    const fin = new Date(); fin.setHours(23, 59, 59, 999)
    const libelles: Record<string, string> = {}
    for (const b of biens) libelles[b.id] = b.diagnostic?.suivi?.titre || b.reference || [b.commune.trim(), b.adresse].filter(Boolean).join(', ')
    const mandats: AlerteMandat[] = biens.flatMap((b) => {
      const s = b.diagnostic?.suivi
      if (!s?.actif) return []
      const { couleur, alertes } = diagnostiquer(s)
      if (couleur === 'vert') return []
      return [{ id: b.id, titre: libelles[b.id], proprietaire: s.proprietaire || 'Propriétaire à compléter', couleur, alerte: alertes[0] ?? '' }]
    }).sort((a, b) => (a.couleur === b.couleur ? a.titre.localeCompare(b.titre, 'fr') : a.couleur === 'rouge' ? -1 : 1))
    return {
      libelles, mandats,
      dues: taches.filter((t) => t.echeance && new Date(t.echeance) <= fin),
      aVenir: taches.filter((t) => t.echeance && new Date(t.echeance) > fin),
      aTrier: taches.filter((t) => !t.echeance),
    }
  }, [taches, biens])

  const demander = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!question.trim()) return
    setDemande(true)
    setReponse(null)
    try {
      const res = await fetch('/api/app/demander', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question }) })
      const data = await res.json()
      setReponse(res.ok ? (data.reponse ?? 'Pas de réponse.') : (data.error ?? 'Réponse impossible.'))
    } catch {
      setReponse('Réponse impossible. Réessaie.')
    } finally {
      setDemande(false)
    }
  }

  return (
    <div className="min-h-screen bg-brand-dark">
      <div className="max-w-[860px] mx-auto px-4 sm:px-6 py-6 space-y-8">
        <header>
          <h1 className="font-display text-3xl text-white">Aujourd&apos;hui</h1>
          <p className="font-body text-sm text-brand-muted min-h-[1.25rem]">{dateDuJour}</p>
        </header>
        {erreur && <p role="alert" className="border border-red-500/40 bg-red-500/10 text-red-300 font-body text-sm px-4 py-3">{erreur}</p>}
        {charge ? <p className="font-body text-sm text-brand-muted">Chargement…</p> : <VueAujourdhui {...vue} actions={actions} />}

        <form onSubmit={demander} className="border-t border-brand-border pt-6">
          <label htmlFor="question" className="block font-display text-xl text-white mb-3">Chercher dans mes dossiers</label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input id="question" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ex. : quand ai-je écrit au notaire de Prilly ?" className="flex-1 bg-brand-card border border-brand-border px-3 py-2.5 font-body text-base sm:text-sm text-white placeholder:text-brand-muted focus:outline-none focus:border-brand-gold/50" />
            <button type="submit" disabled={demande || !question.trim()} className="inline-flex items-center justify-center gap-2 border border-brand-gold/40 text-brand-goldLight px-5 py-2.5 font-body text-sm disabled:opacity-60"><Sparkles size={15} /> {demande ? 'Recherche…' : 'Demander'}</button>
          </div>
          {reponse && <p className="mt-3 border-l-2 border-brand-gold/40 pl-3 font-body text-base text-brand-text whitespace-pre-line">{reponse}</p>}
        </form>
      </div>
    </div>
  )
}
