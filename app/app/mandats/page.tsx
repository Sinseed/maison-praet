'use client'

/**
 * CourtierOS : vue « Mes mandats ». Un propriétaire appelle, tout est là :
 * où on en est, les chiffres, ce qui cloche, quoi proposer.
 */

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { SuiviMandat } from '@/lib/mandats/suivi'
import { ListeMandats, type Mandat } from './ListeMandats'

const supabase = createClient()

interface LigneBien { id: string; commune: string; adresse: string | null; diagnostic: { suivi?: SuiviMandat } | null }

export default function MandatsPage() {
  const [mandats, setMandats] = useState<Mandat[]>([])
  const [charge, setCharge] = useState(true)
  const [erreur, setErreur] = useState<string | null>(null)

  const charger = useCallback(async () => {
    const { data, error } = await supabase.from('biens').select('id, commune, adresse, diagnostic')
    if (error) setErreur(`Chargement impossible : ${error.message}`)
    else {
      setErreur(null)
      setMandats(((data as unknown as LigneBien[]) ?? [])
        .filter((b) => b.diagnostic?.suivi?.actif)
        .map((b) => ({ id: b.id, titre: b.diagnostic?.suivi?.titre || [b.commune, b.adresse].filter(Boolean).join(', '), suivi: b.diagnostic!.suivi! })))
    }
    setCharge(false)
  }, [])

  useEffect(() => { charger() }, [charger])

  const enregistrer = async (id: string, suivi: SuiviMandat): Promise<string | null> => {
    const { data, error: e1 } = await supabase.from('biens').select('diagnostic').eq('id', id).single()
    if (e1) return `Enregistrement impossible : ${e1.message}`
    const actuel = (data as unknown as { diagnostic: Record<string, unknown> | null }).diagnostic ?? {}
    const { error } = await supabase.from('biens').update({ diagnostic: { ...actuel, suivi } }).eq('id', id)
    if (error) return `Enregistrement impossible : ${error.message}`
    await charger()
    return null
  }

  return (
    <div className="min-h-screen bg-brand-dark">
      <header className="border-b border-brand-border bg-brand-dark/95 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-[860px] mx-auto px-4 sm:px-6 py-4 flex items-center gap-3">
          <Link href="/app" aria-label="Retour au tableau de bord" className="text-brand-muted hover:text-brand-gold transition-colors shrink-0"><ArrowLeft size={18} /></Link>
          <h1 className="font-display text-lg sm:text-xl text-white">Mes <span className="text-brand-gold">mandats</span></h1>
        </div>
      </header>
      <div className="max-w-[860px] mx-auto px-4 sm:px-6 py-6">
        {erreur && <p className="font-body text-sm text-red-400 mb-4">{erreur}</p>}
        {charge ? <p className="font-body text-sm text-brand-muted">Chargement…</p> : !erreur && <ListeMandats mandats={mandats} onEnregistrer={enregistrer} />}
      </div>
    </div>
  )
}
