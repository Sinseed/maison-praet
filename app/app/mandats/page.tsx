'use client'

/**
 * CourtierOS : vue « Mandats ». Un propriétaire appelle, tout est là :
 * où on en est, les chiffres, ce qui cloche, quoi proposer.
 */

import { useCallback, useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { SuiviMandat } from '@/lib/mandats/suivi'
import { ListeMandats, type Mandat } from './ListeMandats'

const supabase = createClient()

interface LigneBien {
  id: string
  commune: string
  adresse: string | null
  reference: string | null
  statut: string
  vendeur_id: string | null
  diagnostic: { suivi?: SuiviMandat } | null
}

const nomDuBien = (b: LigneBien) => b.diagnostic?.suivi?.titre || b.reference || [b.commune.trim(), b.adresse].filter(Boolean).join(', ')

export default function MandatsPage() {
  const [biens, setBiens] = useState<LigneBien[]>([])
  const [charge, setCharge] = useState(true)
  const [erreur, setErreur] = useState<string | null>(null)
  const [ouvertId, setOuvertId] = useState<string | null>(null)
  const [editerId, setEditerId] = useState<string | null>(null)

  const charger = useCallback(async () => {
    const { data, error } = await supabase.from('biens').select('id, commune, adresse, reference, statut, vendeur_id, diagnostic').order('created_at', { ascending: false })
    if (error) setErreur(`Chargement impossible : ${error.message}`)
    else {
      setErreur(null)
      setBiens((data as unknown as LigneBien[]) ?? [])
    }
    setCharge(false)
  }, [])

  useEffect(() => {
    setOuvertId(new URLSearchParams(window.location.search).get('id'))
    charger()
  }, [charger])

  const enregistrer = async (id: string, suivi: SuiviMandat): Promise<string | null> => {
    const { data, error: e1 } = await supabase.from('biens').select('diagnostic').eq('id', id).single()
    if (e1) return `Enregistrement impossible : ${e1.message}`
    const actuel = (data as unknown as { diagnostic: Record<string, unknown> | null }).diagnostic ?? {}
    const { data: lignes, error } = await supabase.from('biens').update({ diagnostic: { ...actuel, suivi } }).eq('id', id).select('id')
    if (error || !lignes?.length) return `Rien n'a été enregistré : ${error?.message ?? 'reconnecte-toi puis réessaie.'}`
    setEditerId(null)
    await charger()
    return null
  }

  const suivre = async (id: string) => {
    const b = biens.find((x) => x.id === id)
    if (!b) return
    let proprietaire: string | null = null
    let telephone: string | null = null
    if (b.vendeur_id) {
      const { data } = await supabase.from('contacts').select('prenom, nom, societe, telephone').eq('id', b.vendeur_id).maybeSingle()
      const c = data as { prenom: string | null; nom: string | null; societe: string | null; telephone: string | null } | null
      proprietaire = [c?.prenom, c?.nom].filter(Boolean).join(' ') || c?.societe || null
      telephone = c?.telephone ?? null
    }
    const err = await enregistrer(id, { phase: 'en_vente', titre: nomDuBien(b), proprietaire, telephone, ...b.diagnostic?.suivi, actif: true })
    if (err) setErreur(err)
    else setEditerId(id)
  }

  const mandats = useMemo<Mandat[]>(() => biens.filter((b) => b.diagnostic?.suivi?.actif).map((b) => ({ id: b.id, titre: nomDuBien(b), suivi: b.diagnostic!.suivi! })), [biens])
  const disponibles = biens.filter((b) => !b.diagnostic?.suivi?.actif && !['vendu', 'perdu'].includes(b.statut))

  return (
    <div className="min-h-screen bg-brand-dark max-w-[860px] mx-auto px-4 sm:px-6 py-6 space-y-6">
      <h1 className="font-display text-3xl text-white">Mandats</h1>
      {erreur && <p role="alert" className="font-body text-sm text-red-400">{erreur}</p>}
      {charge ? <p className="font-body text-sm text-brand-muted">Chargement…</p> : (
        <>
          <ListeMandats mandats={mandats} ouvertId={ouvertId} editerId={editerId} onEnregistrer={enregistrer} />
          <label className="block border-t border-brand-border pt-5">
            <span className="block font-body text-sm text-brand-muted mb-2">Ajouter un mandat à partir d&apos;un dossier</span>
            <select value="" onChange={(e) => suivre(e.target.value)} className="w-full bg-brand-card border border-brand-border px-3 py-2.5 font-body text-base sm:text-sm text-white focus:outline-none focus:border-brand-gold/50">
              <option value="">Choisir un dossier</option>
              {disponibles.map((b) => <option key={b.id} value={b.id}>{nomDuBien(b)}</option>)}
            </select>
          </label>
        </>
      )}
    </div>
  )
}
