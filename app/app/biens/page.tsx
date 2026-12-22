'use client'

/**
 * CourtierOS : tous les dossiers (biens), rangés par utilité, et création.
 * À la création, la checklist de documents standard est pré-remplie selon le type.
 */

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ChevronRight, Plus, Search } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { checklistDefaut, STATUT_BIEN_LABELS } from '@/lib/dossier/checklist'
import { TYPE_BIEN_LABELS, type TypeBien } from '@/lib/estimation/types'
import { COMMUNES } from '@/lib/estimation/parametres-marche'
import { formatDate } from '@/lib/format'
import type { SuiviMandat } from '@/lib/mandats/suivi'
import type { BienRow } from '@/lib/supabase/rows'

const supabase = createClient()
const champ = 'w-full bg-brand-dark border border-brand-border px-3 py-2.5 font-body text-base sm:text-sm text-white focus:outline-none focus:border-brand-gold/50'
/** Sans échange depuis ce délai, un dossier hors mandat passe dans les anciens. */
const JOURS_ACTIF = 60
const normaliser = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

type Bien = BienRow & { diagnostic: { suivi?: SuiviMandat } | null }

export default function BiensPage() {
  const router = useRouter()
  const [biens, setBiens] = useState<Bien[]>([])
  const [dernier, setDernier] = useState<Record<string, string>>({})
  const [charge, setCharge] = useState(true)
  const [erreur, setErreur] = useState<string | null>(null)
  const [q, setQ] = useState('')
  const [ajout, setAjout] = useState(false)
  const [creation, setCreation] = useState(false)
  const [f, setF] = useState<{ type: TypeBien; commune: string; adresse: string; reference: string }>({ type: 'villa', commune: '', adresse: '', reference: '' })

  const charger = useCallback(async () => {
    const [b, e] = await Promise.all([
      supabase.from('biens').select('*').order('created_at', { ascending: false }),
      supabase.from('echanges').select('bien_id, date_echange').order('date_echange', { ascending: false }),
    ])
    const err = b.error || e.error
    if (err) setErreur(`Chargement impossible : ${err.message}`)
    else {
      const d: Record<string, string> = {}
      for (const x of (e.data as unknown as { bien_id: string | null; date_echange: string }[]) ?? []) if (x.bien_id && !d[x.bien_id]) d[x.bien_id] = x.date_echange
      setDernier(d)
      setBiens((b.data as unknown as Bien[]) ?? [])
    }
    setCharge(false)
  }, [])

  useEffect(() => { charger() }, [charger])

  const creerBien = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!f.commune.trim()) return setErreur('Indique au moins la commune.')
    setCreation(true)
    setErreur(null)
    const { data: bien, error } = await supabase.from('biens')
      .insert({ type: f.type, commune: f.commune.trim(), adresse: f.adresse.trim() || null, reference: f.reference.trim() || null, statut: 'prospection' })
      .select('id').single()
    if (error || !bien) {
      setCreation(false)
      return setErreur(`Le dossier n'a pas été créé : ${error?.message ?? 'réessaie.'}`)
    }
    const bienId = (bien as { id: string }).id
    const checklist = checklistDefaut(f.type).map((d) => ({ bien_id: bienId, type: d.type, nom: d.nom, statut: 'manquant' }))
    if (checklist.length > 0) await supabase.from('documents').insert(checklist)
    router.push(`/app/biens/${bienId}`)
  }

  const nom = (b: Bien) => b.diagnostic?.suivi?.titre || b.reference || [b.commune.trim(), b.adresse].filter(Boolean).join(', ')
  const groupes = useMemo(() => {
    const mots = normaliser(q).split(/\s+/).filter(Boolean)
    const limite = Date.now() - JOURS_ACTIF * 86400000
    const mandats: Bien[] = [], discussion: Bien[] = [], anciens: Bien[] = []
    for (const b of biens) {
      const texte = normaliser([nom(b), b.commune, b.adresse, b.diagnostic?.suivi?.proprietaire].filter(Boolean).join(' '))
      if (!mots.every((m) => texte.includes(m))) continue
      if (b.diagnostic?.suivi?.actif) mandats.push(b)
      else if (!['vendu', 'perdu'].includes(b.statut) && new Date(dernier[b.id] ?? b.created_at).getTime() > limite) discussion.push(b)
      else anciens.push(b)
    }
    return { mandats, discussion, anciens }
  }, [biens, dernier, q])

  const liste = (l: Bien[]) => (
    <div className="border border-brand-border divide-y divide-brand-border bg-brand-card">
      {l.map((b) => (
        <Link key={b.id} href={`/app/biens/${b.id}`} className="flex items-center gap-3 p-4 hover:bg-brand-gold/5">
          <span className="flex-1 min-w-0">
            <span className="block font-body text-base text-white">{nom(b)}</span>
            <span className="block font-body text-sm text-brand-muted">{TYPE_BIEN_LABELS[b.type as TypeBien] ?? b.type}, {(STATUT_BIEN_LABELS[b.statut] ?? b.statut).toLowerCase()}{dernier[b.id] ? `, dernier échange le ${formatDate(dernier[b.id])}` : ''}</span>
          </span>
          <ChevronRight size={18} className="text-brand-muted shrink-0" />
        </Link>
      ))}
    </div>
  )
  const titreGroupe = (t: string, n: number) => <>{t} <span className="font-body text-sm text-brand-muted">{n}</span></>
  const vide = groupes.mandats.length + groupes.discussion.length + groupes.anciens.length === 0

  return (
    <div className="min-h-screen bg-brand-dark max-w-[860px] mx-auto px-4 sm:px-6 py-6 space-y-6">
      <header className="flex items-center justify-between gap-3">
        <h1 className="font-display text-3xl text-white">Dossiers</h1>
        <button type="button" onClick={() => setAjout((v) => !v)} aria-expanded={ajout} className="inline-flex items-center gap-2 bg-brand-gold text-brand-dark px-4 py-2.5 font-body text-sm font-medium"><Plus size={16} /> Nouveau</button>
      </header>
      {erreur && <p role="alert" className="font-body text-sm text-red-400">{erreur}</p>}

      {ajout && (
        <form onSubmit={creerBien} className="border border-brand-gold/40 bg-brand-card p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label><span className="block font-body text-xs text-brand-muted mb-1">Type</span>
            <select value={f.type} onChange={(e) => setF({ ...f, type: e.target.value as TypeBien })} className={champ}>
              {(Object.keys(TYPE_BIEN_LABELS) as TypeBien[]).map((t) => <option key={t} value={t}>{TYPE_BIEN_LABELS[t]}</option>)}
            </select></label>
          <label><span className="block font-body text-xs text-brand-muted mb-1">Commune</span>
            <input list="communes-biens" value={f.commune} onChange={(e) => setF({ ...f, commune: e.target.value })} className={champ} />
            <datalist id="communes-biens">{COMMUNES.map((c) => <option key={c} value={c} />)}</datalist></label>
          <label><span className="block font-body text-xs text-brand-muted mb-1">Adresse (optionnel)</span>
            <input value={f.adresse} onChange={(e) => setF({ ...f, adresse: e.target.value })} className={champ} /></label>
          <label><span className="block font-body text-xs text-brand-muted mb-1">Libellé (optionnel)</span>
            <input value={f.reference} onChange={(e) => setF({ ...f, reference: e.target.value })} className={champ} /></label>
          <button type="submit" disabled={creation} className="sm:col-span-2 bg-brand-gold text-brand-dark py-2.5 font-body text-sm font-medium disabled:opacity-60">{creation ? 'Création…' : 'Créer le dossier'}</button>
        </form>
      )}

      <label className="flex items-center gap-3 border border-brand-gold/40 bg-brand-card px-4 focus-within:border-brand-gold">
        <Search size={18} className="text-brand-gold shrink-0" />
        <span className="sr-only">Chercher un dossier</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Commune, rue ou propriétaire" className="w-full bg-transparent py-3.5 font-body text-base text-white placeholder:text-brand-muted focus:outline-none" />
      </label>

      {charge ? <p className="font-body text-sm text-brand-muted">Chargement…</p> : vide ? <p className="font-body text-sm text-brand-muted">Aucun dossier ne correspond.</p> : (
        <>
          {groupes.mandats.length > 0 && <section><h2 className="font-display text-xl text-white mb-3">{titreGroupe('Mandats', groupes.mandats.length)}</h2>{liste(groupes.mandats)}</section>}
          {groupes.discussion.length > 0 && <section><h2 className="font-display text-xl text-white mb-3">{titreGroupe('En discussion', groupes.discussion.length)}</h2>{liste(groupes.discussion)}</section>}
          {groupes.anciens.length > 0 && (
            <details open={q.trim() !== ''}>
              <summary className="cursor-pointer font-display text-xl text-white mb-3">{titreGroupe('Vendus et anciens', groupes.anciens.length)}</summary>
              {liste(groupes.anciens)}
            </details>
          )}
        </>
      )}
    </div>
  )
}
