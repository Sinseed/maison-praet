'use client'

/** Acquéreurs en recherche : retrouver vite qui cherche quoi, et à quel prix. */

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Bell, Phone, Plus, Search, Trash2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { formatCHF } from '@/lib/format'
import type { AcquereurRow, ContactRow } from '@/lib/supabase/rows'

const supabase = createClient()
const champ = 'w-full bg-brand-dark border border-brand-border px-3 py-2.5 font-body text-base sm:text-sm text-white placeholder:text-brand-muted focus:outline-none focus:border-brand-gold/50'
const VIDE = { prenom: '', nom: '', telephone: '', budget: '', communes: '', cherche: '' }
const CHAMPS: Array<[keyof typeof VIDE, string, boolean]> = [
  ['prenom', 'Prénom', false], ['nom', 'Nom', false], ['telephone', 'Téléphone', false], ['budget', 'Budget (CHF)', false],
  ['communes', 'Communes, séparées par des virgules', true], ['cherche', 'Ce qu’il cherche (ex. 4,5 pièces avec jardin)', true],
]
const normaliser = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

function nomAcquereur(a: AcquereurRow): string {
  return [a.contact?.prenom, a.contact?.nom].filter(Boolean).join(' ').trim() || a.contact?.societe || 'Acquéreur sans nom'
}

export default function AcquereursPage() {
  const [acquereurs, setAcquereurs] = useState<AcquereurRow[]>([])
  const [charge, setCharge] = useState(true)
  const [message, setMessage] = useState<{ texte: string; erreur: boolean } | null>(null)
  const [q, setQ] = useState('')
  const [ajout, setAjout] = useState(false)
  const [f, setF] = useState(VIDE)

  const echec = (texte: string) => setMessage({ texte, erreur: true })

  const charger = useCallback(async () => {
    const [a, c] = await Promise.all([
      supabase.from('acquereurs').select('*').order('created_at', { ascending: false }),
      supabase.from('contacts').select('*'),
    ])
    const err = a.error || c.error
    if (err) setMessage({ texte: `Chargement impossible : ${err.message}`, erreur: true })
    else {
      const parId = new Map(((c.data as unknown as ContactRow[]) ?? []).map((x) => [x.id, x]))
      setAcquereurs(((a.data as unknown as AcquereurRow[]) ?? []).map((x) => ({ ...x, contact: x.contact_id ? parId.get(x.contact_id) ?? null : null })))
    }
    setCharge(false)
  }, [])

  useEffect(() => { charger() }, [charger])

  const visibles = useMemo(() => {
    const mots = normaliser(q).split(/\s+/).filter(Boolean)
    return acquereurs.filter((a) => {
      const t = normaliser([nomAcquereur(a), a.contact?.societe, a.contact?.notes, a.contact?.email, ...(a.communes_recherchees ?? [])].filter(Boolean).join(' '))
      return mots.every((m) => t.includes(m))
    })
  }, [acquereurs, q])

  const ajouter = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!f.prenom.trim() && !f.nom.trim()) return echec('Indique au moins un prénom ou un nom.')
    const { data: contact, error: e1 } = await supabase.from('contacts')
      .insert({ type: 'acquereur', prenom: f.prenom.trim() || null, nom: f.nom.trim() || null, telephone: f.telephone.trim() || null, notes: f.cherche.trim() || null })
      .select('id').single()
    if (e1 || !contact) return echec(`L'acquéreur n'a pas été enregistré : ${e1?.message ?? 'réessaie.'}`)
    const budget = parseFloat(f.budget.replace(/[^0-9.]/g, ''))
    const { error: e2 } = await supabase.from('acquereurs').insert({
      contact_id: (contact as { id: string }).id,
      budget_valide: Number.isFinite(budget) ? budget : null,
      communes_recherchees: f.communes.split(',').map((x) => x.trim()).filter(Boolean),
    })
    if (e2) return echec(`Le contact est créé, mais pas sa recherche : ${e2.message}`)
    setF(VIDE)
    setAjout(false)
    setMessage({ texte: 'Acquéreur enregistré.', erreur: false })
    charger()
  }

  const rappeler = async (a: AcquereurRow) => {
    const d = new Date()
    d.setDate(d.getDate() + 7)
    d.setHours(8, 0, 0, 0)
    const { error } = await supabase.from('taches').insert({ titre: `Relancer ${nomAcquereur(a)}`, echeance: d.toISOString() })
    if (error) echec(`Le rappel n'a pas été créé : ${error.message}`)
    else setMessage({ texte: `Rappel créé dans 7 jours pour ${nomAcquereur(a)}.`, erreur: false })
  }

  const retirer = async (a: AcquereurRow) => {
    if (!window.confirm(`Retirer ${nomAcquereur(a)} des acquéreurs ? Son contact reste dans ton répertoire.`)) return
    const { data, error } = await supabase.from('acquereurs').delete().eq('id', a.id).select('id')
    if (error || !data?.length) echec(`Il n'a pas été retiré : ${error?.message ?? 'reconnecte-toi puis réessaie.'}`)
    else setMessage({ texte: `${nomAcquereur(a)} est retiré des acquéreurs.`, erreur: false })
    charger()
  }

  return (
    <div className="min-h-screen bg-brand-dark max-w-[860px] mx-auto px-4 sm:px-6 py-6 space-y-5">
      <header className="flex items-center justify-between gap-3">
        <h1 className="font-display text-3xl text-white">Acquéreurs</h1>
        <button type="button" onClick={() => setAjout((v) => !v)} aria-expanded={ajout} className="inline-flex items-center gap-2 bg-brand-gold text-brand-dark px-4 py-2.5 font-body text-sm font-medium"><Plus size={16} /> Ajouter</button>
      </header>

      {ajout && (
        <form onSubmit={ajouter} className="border border-brand-gold/40 bg-brand-card p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {CHAMPS.map(([k, label, large]) => (
            <label key={k} className={large ? 'sm:col-span-2' : ''}>
              <span className="block font-body text-xs text-brand-muted mb-1">{label}</span>
              <input value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} className={champ} />
            </label>
          ))}
          <div className="sm:col-span-2 flex gap-2">
            <button type="submit" className="bg-brand-gold text-brand-dark px-5 py-2.5 font-body text-sm font-medium">Enregistrer</button>
            <button type="button" onClick={() => setAjout(false)} className="border border-brand-border text-brand-text px-5 py-2.5 font-body text-sm">Annuler</button>
          </div>
        </form>
      )}
      {message && <p role="status" className={`font-body text-sm ${message.erreur ? 'text-red-400' : 'text-emerald-400'}`}>{message.texte}</p>}

      <label className="flex items-center gap-3 border border-brand-gold/40 bg-brand-card px-4 focus-within:border-brand-gold">
        <Search size={18} className="text-brand-gold shrink-0" />
        <span className="sr-only">Chercher un acquéreur</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nom, commune ou critère" className="w-full bg-transparent py-3.5 font-body text-base text-white placeholder:text-brand-muted focus:outline-none" />
      </label>

      {charge ? <p className="font-body text-sm text-brand-muted">Chargement…</p> : (
        <>
          <p className="font-body text-sm text-brand-muted">{visibles.length} acquéreur{visibles.length > 1 ? 's' : ''}</p>
          <ul className="border border-brand-border divide-y divide-brand-border bg-brand-card">
            {visibles.map((a) => (
              <li key={a.id} className="p-4">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="font-body text-base text-white">{nomAcquereur(a)}</p>
                  {a.budget_valide != null && <p className="font-body text-sm text-brand-gold shrink-0">{formatCHF(a.budget_valide)}</p>}
                </div>
                {a.communes_recherchees?.length > 0 && <p className="font-body text-sm text-brand-text">{a.communes_recherchees.join(', ')}</p>}
                {a.contact?.notes && <p className="font-body text-sm text-brand-muted mt-1">{a.contact.notes}</p>}
                <div className="flex flex-wrap items-center gap-2 mt-3">
                  {a.contact?.telephone && <a href={`tel:${a.contact.telephone.replace(/[^+\d]/g, '')}`} className="inline-flex items-center gap-2 border border-brand-gold/40 text-brand-goldLight px-3 py-2 font-body text-sm"><Phone size={14} /> {a.contact.telephone}</a>}
                  <button type="button" onClick={() => rappeler(a)} className="inline-flex items-center gap-2 border border-brand-border text-brand-text px-3 py-2 font-body text-sm"><Bell size={14} /> Rappel dans 7 jours</button>
                  <button type="button" onClick={() => retirer(a)} aria-label={`Retirer ${nomAcquereur(a)}`} className="ml-auto p-2 text-brand-muted hover:text-red-400"><Trash2 size={16} /></button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
