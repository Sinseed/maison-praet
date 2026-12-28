'use client'

/** Sur la fiche d'un mandat : cocher ce qui est fait et noter un appel, sans quitter la page. */

import { useCallback, useEffect, useState } from 'react'
import { Check, PhoneCall } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { formatDate } from '@/lib/format'
import type { EchangeRow, TacheRow } from '@/lib/supabase/rows'

const supabase = createClient()

export function ActionsMandat({ bienId }: { bienId: string }) {
  const [taches, setTaches] = useState<TacheRow[]>([])
  const [appel, setAppel] = useState<EchangeRow | null>(null)
  const [saisie, setSaisie] = useState(false)
  const [texte, setTexte] = useState('')
  const [envoi, setEnvoi] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)

  const charger = useCallback(async () => {
    const [t, e] = await Promise.all([
      supabase.from('taches').select('*').eq('bien_id', bienId).in('statut', ['a_faire', 'en_cours']).order('echeance', { ascending: true }),
      supabase.from('echanges').select('*').eq('bien_id', bienId).eq('canal', 'appel').order('date_echange', { ascending: false }).limit(1),
    ])
    const err = t.error || e.error
    if (err) { setErreur(`Chargement impossible : ${err.message}`); return }
    // Sans échéance = simple suggestion : elle se trie depuis l'accueil.
    setTaches(((t.data as unknown as TacheRow[]) ?? []).filter((x) => x.echeance))
    setAppel((e.data as unknown as EchangeRow[])?.[0] ?? null)
  }, [bienId])

  useEffect(() => { charger() }, [charger])

  const terminer = async (id: string) => {
    setErreur(null)
    const { data, error } = await supabase.from('taches').update({ statut: 'faite' }).eq('id', id).select('id')
    if (error || !data?.length) setErreur(`La tâche n'a pas été modifiée : ${error?.message ?? 'reconnecte-toi puis réessaie.'}`)
    else await charger()
  }

  const noterAppel = async (e: React.FormEvent) => {
    e.preventDefault()
    setErreur(null)
    setEnvoi(true)
    const { data, error } = await supabase.from('echanges').insert({ bien_id: bienId, canal: 'appel', contenu: texte.trim() || 'Appel avec le propriétaire.' }).select('id')
    setEnvoi(false)
    if (error || !data?.length) { setErreur(`L'appel n'a pas été noté : ${error?.message ?? 'reconnecte-toi puis réessaie.'}`); return }
    setTexte('')
    setSaisie(false)
    await charger()
  }

  return (
    <div className="space-y-3">
      {taches.length > 0 && (
        <div>
          <p className="font-body text-xs text-brand-gold mb-1.5">À faire</p>
          <ul className="border border-brand-border divide-y divide-brand-border">
            {taches.map((t) => (
              <li key={t.id} className="flex items-center gap-3 px-3 py-2.5">
                <span className="flex-1 min-w-0">
                  <span className="block font-body text-base text-white leading-snug">{t.titre}</span>
                  <span className="block font-body text-sm text-brand-muted">{formatDate(t.echeance!)}</span>
                </span>
                <button type="button" onClick={() => terminer(t.id)} aria-label={`Fait : ${t.titre}`} className="inline-flex items-center gap-1.5 border border-brand-gold/40 text-brand-goldLight px-3 py-2 font-body text-sm hover:bg-brand-gold/10 shrink-0"><Check size={15} /> Fait</button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {saisie ? (
        <form onSubmit={noterAppel} className="border border-brand-border p-3 space-y-2">
          <label className="block">
            <span className="block font-body text-sm text-white mb-1">Ce qui s&apos;est dit (facultatif)</span>
            <textarea autoFocus rows={2} value={texte} onChange={(e) => setTexte(e.target.value)} placeholder="Ex. : d'accord pour la baisse" className="w-full bg-brand-dark border border-brand-border px-3 py-2 font-body text-base sm:text-sm text-white placeholder:text-brand-muted focus:outline-none focus:border-brand-gold/50" />
          </label>
          <div className="flex gap-2">
            <button type="submit" disabled={envoi} className="bg-brand-gold text-brand-dark px-4 py-2 font-body text-sm font-medium disabled:opacity-60">{envoi ? 'Enregistrement…' : 'Enregistrer l’appel'}</button>
            <button type="button" onClick={() => setSaisie(false)} className="border border-brand-border text-brand-text px-4 py-2 font-body text-sm">Annuler</button>
          </div>
        </form>
      ) : (
        <button type="button" onClick={() => setSaisie(true)} className="inline-flex items-center gap-2 border border-brand-gold/40 text-brand-goldLight px-4 py-2.5 font-body text-sm hover:bg-brand-gold/10"><PhoneCall size={15} /> Appel fait</button>
      )}
      {appel && <p className="font-body text-sm text-brand-muted">Dernier appel noté, {formatDate(appel.date_echange)} : {appel.contenu}</p>}
      {erreur && <p role="alert" className="font-body text-sm text-red-400">{erreur}</p>}
    </div>
  )
}
