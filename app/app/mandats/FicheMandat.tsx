'use client'

import { useState } from 'react'
import Link from 'next/link'
import { AlertTriangle, ChevronDown, FolderOpen, Pencil, Phone } from 'lucide-react'
import { formatCHF, formatDate } from '@/lib/format'
import { ActionsMandat } from './ActionsMandat'
import { diagnostiquer, joursDepuis, PHASE_LABELS, type PhaseMandat, type SuiviMandat } from '@/lib/mandats/suivi'

const POINT = { rouge: 'bg-red-500', orange: 'bg-amber-400', vert: 'bg-emerald-500' } as const
const ETAT = { rouge: 'À traiter', orange: 'À surveiller', vert: 'Suit son cours' } as const
const champ = 'w-full bg-brand-dark border border-brand-border px-3 py-2 font-body text-base sm:text-sm text-white focus:outline-none focus:border-brand-gold/50 [color-scheme:dark]'

const IDENTITE: Array<[keyof SuiviMandat, string]> = [
  ['titre', 'Bien'],
  ['proprietaire', 'Propriétaire'],
  ['telephone', 'Téléphone'],
  ['attention', 'À ne pas oublier'],
]
const TEXTES: Array<[keyof SuiviMandat, string]> = [
  ['situation', 'Où on en est'],
  ['lecture', 'Ce que ça veut dire'],
  ['proposition', 'Ce que je propose'],
  ['prochaine_etape', 'Prochaine étape'],
]
const NOMBRES: Array<[keyof SuiviMandat, string]> = [
  ['prix', 'Prix (CHF)'],
  ['vues', 'Vues'],
  ['demandes', 'Demandes'],
  ['visites', 'Visites'],
  ['favoris', 'Favoris'],
  ['position', 'Position portail'],
]

function versFormulaire(s: SuiviMandat, titre: string) {
  const v: Record<string, string> = {}
  for (const [k] of [...IDENTITE, ...TEXTES, ...NOMBRES]) v[k] = s[k] == null ? '' : String(s[k])
  v.titre = s.titre || titre
  v.en_ligne_depuis = s.en_ligne_depuis ?? ''
  v.phase = s.phase ?? 'en_vente'
  return v
}

function Chiffre({ label, valeur }: { label: string; valeur: number | string | null | undefined }) {
  const vide = valeur == null
  return (
    <div className="bg-brand-dark border border-brand-border px-2 py-2.5 text-center">
      <p className={`font-body text-xl tabular-nums ${vide ? 'text-brand-muted' : 'text-white'}`}>{vide ? '?' : valeur}</p>
      <p className="font-body text-xs text-brand-muted">{label}</p>
    </div>
  )
}

export function FicheMandat({ id, titre, suivi, ouvertParDefaut = false, editerParDefaut = false, onEnregistrer }: {
  id: string
  titre: string
  suivi: SuiviMandat
  ouvertParDefaut?: boolean
  editerParDefaut?: boolean
  onEnregistrer: (id: string, s: SuiviMandat) => Promise<string | null>
}) {
  const [ouvert, setOuvert] = useState(ouvertParDefaut)
  const [edition, setEdition] = useState(editerParDefaut)
  const [f, setF] = useState<Record<string, string>>(() => versFormulaire(suivi, titre))
  const [erreur, setErreur] = useState<string | null>(null)
  const [envoi, setEnvoi] = useState(false)

  const { couleur, alertes } = diagnostiquer(suivi)
  const jours = joursDepuis(suivi.en_ligne_depuis)
  const enActe = suivi.phase === 'acte'

  const ouvrirEdition = () => {
    setF(versFormulaire(suivi, titre))
    setErreur(null)
    setEdition(true)
  }

  const enregistrer = async (e: React.FormEvent) => {
    e.preventDefault()
    const s: SuiviMandat = { ...suivi, phase: f.phase as PhaseMandat, en_ligne_depuis: f.en_ligne_depuis || null }
    const cible = s as Record<string, unknown>
    let chiffresModifies = false
    for (const [k, label] of NOMBRES) {
      const brut = (f[k] ?? '').replace(/['’\s]/g, '')
      const n = brut === '' ? null : Number(brut)
      if (n != null && !Number.isFinite(n)) {
        setErreur(`« ${label} » doit être un nombre.`)
        return
      }
      if (k !== 'prix' && k !== 'visites' && n !== (suivi[k] ?? null)) chiffresModifies = true
      cible[k] = n
    }
    for (const [k] of [...IDENTITE, ...TEXTES]) cible[k] = (f[k] ?? '').trim() || null
    if (chiffresModifies) {
      const d = new Date()
      s.chiffres_le = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    }
    setEnvoi(true)
    const err = await onEnregistrer(id, s)
    setEnvoi(false)
    if (err) setErreur(err)
    else setEdition(false)
  }

  const retirer = async () => {
    if (!window.confirm('Retirer ce mandat de la liste ? Le dossier complet est conservé.')) return
    setErreur(await onEnregistrer(id, { ...suivi, actif: false }))
  }

  return (
    <article className="border border-brand-border bg-brand-card">
      <button type="button" onClick={() => setOuvert((o) => !o)} aria-expanded={ouvert} className="w-full text-left p-4 flex items-start gap-3">
        <span className={`mt-2 h-3 w-3 rounded-full shrink-0 ${POINT[couleur]}`} title={ETAT[couleur]}><span className="sr-only">{ETAT[couleur]}</span></span>
        <span className="min-w-0 flex-1">
          <span className="block font-body text-lg text-white leading-snug">{suivi.proprietaire || 'Propriétaire à compléter'}</span>
          <span className="block font-body text-sm text-brand-text">{titre}</span>
          <span className="block font-body text-sm text-brand-muted mt-0.5">
            {PHASE_LABELS[suivi.phase ?? 'en_vente']}
            {suivi.prix != null && ` · ${formatCHF(suivi.prix)}`}
            {!enActe && jours != null && ` · ${jours} jours en ligne`}
          </span>
          {alertes[0] && <span className="block font-body text-sm text-amber-300 mt-1">{alertes[0]}</span>}
        </span>
        <ChevronDown size={18} className={`mt-1.5 text-brand-muted shrink-0 transition-transform ${ouvert ? 'rotate-180' : ''}`} />
      </button>

      {ouvert && !edition && (
        <div className="px-4 pb-4 space-y-4 border-t border-brand-border pt-4">
          {suivi.attention && (
            <p className="flex items-start gap-2 border border-amber-400/40 bg-amber-400/10 p-3 font-body text-sm text-amber-200">
              <AlertTriangle size={16} className="mt-0.5 shrink-0" /> {suivi.attention}
            </p>
          )}

          {(suivi.phase === 'en_vente' || suivi.vues != null) && (
            <div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                <Chiffre label="Jours en ligne" valeur={jours} />
                <Chiffre label="Vues" valeur={suivi.vues} />
                <Chiffre label="Demandes" valeur={suivi.demandes} />
                <Chiffre label="Visites" valeur={suivi.visites} />
                <Chiffre label="Favoris" valeur={suivi.favoris} />
                <Chiffre label="Position" valeur={suivi.position} />
              </div>
              {suivi.chiffres_le && (
                <p className="font-body text-xs text-brand-muted mt-1.5">{suivi.source_chiffres ? `${suivi.source_chiffres}, ` : ''}relevé du {formatDate(`${suivi.chiffres_le}T12:00:00`)}</p>
              )}
            </div>
          )}

          <div className="border-l-2 border-brand-gold pl-3 space-y-3">
            {TEXTES.map(([k, label]) => suivi[k] ? (
              <div key={k}>
                <p className="font-body text-xs text-brand-gold">{label}</p>
                <p className="font-body text-base text-white leading-relaxed">{String(suivi[k])}</p>
              </div>
            ) : null)}
          </div>

          <ActionsMandat bienId={id} />

          {Array.isArray(suivi.reponses) && suivi.reponses.length > 0 && (
            <div>
              <p className="font-body text-xs text-brand-gold mb-1.5">S&apos;il me dit…</p>
              <div className="border border-brand-border divide-y divide-brand-border">
                {suivi.reponses.map((r) => (
                  <details key={r.objection} className="group">
                    <summary className="flex items-start gap-2 px-3 py-3 cursor-pointer list-none [&::-webkit-details-marker]:hidden font-body text-base text-white">
                      <span className="flex-1">{r.objection}</span>
                      <ChevronDown size={16} className="mt-1 text-brand-muted shrink-0 transition-transform group-open:rotate-180" />
                    </summary>
                    <p className="px-3 pb-3 font-body text-base text-brand-text leading-relaxed whitespace-pre-line">{r.reponse}</p>
                  </details>
                ))}
              </div>
            </div>
          )}

          {alertes.length > 0 && (
            <div>
              <p className="font-body text-xs text-brand-muted mb-1">Ce qui cloche</p>
              <ul className="space-y-1">
                {alertes.map((a) => <li key={a} className="font-body text-sm text-amber-300">{a}</li>)}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {suivi.telephone && (
              <a href={`tel:${suivi.telephone.replace(/[^+\d]/g, '')}`} className="inline-flex items-center gap-2 bg-brand-gold text-brand-dark px-4 py-2.5 font-body text-sm font-medium">
                <Phone size={15} /> {suivi.telephone}
              </a>
            )}
            <button type="button" onClick={ouvrirEdition} className="inline-flex items-center gap-2 border border-brand-gold/40 text-brand-goldLight px-4 py-2.5 font-body text-sm hover:bg-brand-gold/10">
              <Pencil size={15} /> Mettre à jour
            </button>
            <Link href={`/app/biens/${id}`} className="inline-flex items-center gap-2 border border-brand-border text-brand-text px-4 py-2.5 font-body text-sm hover:text-white">
              <FolderOpen size={15} /> Dossier complet
            </Link>
          </div>
        </div>
      )}

      {ouvert && edition && (
        <form onSubmit={enregistrer} className="px-4 pb-4 pt-4 border-t border-brand-border space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <label className="block">
              <span className="block font-body text-xs text-brand-muted mb-1">Phase</span>
              <select value={f.phase} onChange={(e) => setF({ ...f, phase: e.target.value })} className={champ}>
                {Object.entries(PHASE_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="block font-body text-xs text-brand-muted mb-1">En ligne depuis</span>
              <input type="date" value={f.en_ligne_depuis} onChange={(e) => setF({ ...f, en_ligne_depuis: e.target.value })} className={champ} />
            </label>
            {NOMBRES.map(([k, l]) => (
              <label key={k} className="block">
                <span className="block font-body text-xs text-brand-muted mb-1">{l}</span>
                <input inputMode="numeric" value={f[k] ?? ''} onChange={(e) => setF({ ...f, [k]: e.target.value })} className={champ} />
              </label>
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {IDENTITE.map(([k, l]) => (
              <label key={k} className="block">
                <span className="block font-body text-xs text-brand-muted mb-1">{l}</span>
                <input value={f[k] ?? ''} onChange={(e) => setF({ ...f, [k]: e.target.value })} className={champ} />
              </label>
            ))}
          </div>
          {TEXTES.map(([k, l]) => (
            <label key={k} className="block">
              <span className="block font-body text-xs text-brand-muted mb-1">{l}</span>
              <textarea rows={2} value={f[k] ?? ''} onChange={(e) => setF({ ...f, [k]: e.target.value })} className={champ} />
            </label>
          ))}
          {erreur && <p className="font-body text-sm text-red-400">{erreur}</p>}
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={envoi} className="bg-brand-gold text-brand-dark px-5 py-2.5 font-body text-sm font-medium disabled:opacity-60">{envoi ? 'Enregistrement…' : 'Enregistrer'}</button>
            <button type="button" onClick={() => setEdition(false)} className="border border-brand-border text-brand-text px-5 py-2.5 font-body text-sm">Annuler</button>
            <button type="button" onClick={retirer} className="ml-auto text-brand-muted hover:text-red-400 px-2 py-2.5 font-body text-sm">Retirer</button>
          </div>
        </form>
      )}
    </article>
  )
}
