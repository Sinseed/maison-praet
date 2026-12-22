/**
 * Point du jour : email quotidien du matin, même contenu que l'accueil de /app.
 *
 * Déclenché par le Cron Vercel (voir vercel.json). Lit les données du courtier
 * via la clé service_role (côté serveur uniquement) et envoie :
 *  · les tâches du jour (et en retard), relances comprises
 *  · les mandats qui posent problème (voir lib/mandats/suivi)
 *  · le nombre de suggestions à trier
 * Volontairement court : documents et dossiers sans nouvelle restent dans l'app.
 *
 * Testable à la main : /api/cron/relances?secret=<CRON_SECRET>
 */

import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { Resend } from 'resend'
import { SUPABASE_URL } from '@/lib/supabase/config'
import { diagnostiquer, type SuiviMandat } from '@/lib/mandats/suivi'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const DEST = process.env.RELANCES_EMAIL || 'tpraet@golay-immobilier.ch'

const jour = (d: Date | string) => new Date(d).toLocaleDateString('en-CA', { timeZone: 'Europe/Zurich' })

export async function GET(req: Request) {
  // Sécurité : le Cron Vercel envoie « Authorization: Bearer <CRON_SECRET> ».
  const url = new URL(req.url)
  const secret = process.env.CRON_SECRET
  if (secret) {
    const ok = req.headers.get('authorization') === `Bearer ${secret}` || url.searchParams.get('secret') === secret
    if (!ok) return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 })
  }

  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!serviceKey) return NextResponse.json({ error: 'SUPABASE_SERVICE_ROLE_KEY manquante côté serveur.' }, { status: 503 })
  if (!process.env.RESEND_API_KEY) return NextResponse.json({ error: 'RESEND_API_KEY manquante côté serveur.' }, { status: 503 })

  const supa = createClient(SUPABASE_URL, serviceKey, { auth: { persistSession: false } })
  const auj = jour(new Date())

  // Biens (libellés + suivi des mandats)
  const { data: biensData } = await supa.from('biens').select('id, commune, adresse, diagnostic')
  const biens = (biensData ?? []) as { id: string; commune: string; adresse: string | null; diagnostic: { suivi?: SuiviMandat } | null }[]
  const label = (id: string | null) => {
    const b = id ? biens.find((x) => x.id === id) : null
    return b ? b.diagnostic?.suivi?.titre || [b.commune.trim(), b.adresse].filter(Boolean).join(', ') : null
  }
  // 1. Tâches & rappels ouverts, échéance <= aujourd'hui
  const { data: tData } = await supa.from('taches').select('titre, echeance, bien_id, statut').in('statut', ['a_faire', 'en_cours'])
  const tachesDues = ((tData ?? []) as { titre: string; echeance: string | null; bien_id: string | null }[])
    .filter((t) => t.echeance && jour(t.echeance) <= auj)
    .sort((a, b) => (a.echeance! < b.echeance! ? -1 : 1))
    .map((t) => ({ titre: t.titre, bien: label(t.bien_id), bienId: t.bien_id, retard: jour(t.echeance!) < auj }))

  // 2. Relances non faites, prévues <= aujourd'hui
  const { data: rData } = await supa.from('relances').select('type, date_prevue, bien_id').eq('faite', false)
  const relancesDues = ((rData ?? []) as { type: string; date_prevue: string; bien_id: string | null }[])
    .filter((r) => jour(r.date_prevue) <= auj)
    .map((r) => ({ type: r.type, bien: label(r.bien_id), bienId: r.bien_id, retard: jour(r.date_prevue) < auj }))

  // 3. Mandats qui posent problème, les plus urgents d'abord
  const mandats = biens
    .flatMap((b) => {
      const suivi = b.diagnostic?.suivi
      if (!suivi?.actif) return []
      const { couleur, alertes } = diagnostiquer(suivi)
      return couleur === 'vert' ? [] : [{ id: b.id, bien: label(b.id) ?? 'Mandat', rouge: couleur === 'rouge', alerte: alertes[0] ?? '' }]
    })
    .sort((a, b) => Number(b.rouge) - Number(a.rouge))

  // 4. Suggestions tirées des mails (tâches sans date)
  const aTrier = ((tData ?? []) as { echeance: string | null }[]).filter((t) => !t.echeance).length

  // ── Construction de l'email : court, priorisé, cliquable ────────────────────
  const APP = 'https://maisonpraet.ch/app'
  const href = (bienId: string | null) => (bienId ? `${APP}/biens/${bienId}` : APP)
  const dateFr = new Date().toLocaleDateString('fr-CH', { timeZone: 'Europe/Zurich', weekday: 'long', day: 'numeric', month: 'long' })

  // Priorités = tâches + relances dues, EN RETARD d'abord.
  type Prio = { titre: string; sous: string | null; retard: boolean; url: string }
  const priorites: Prio[] = [
    ...tachesDues.map((t) => ({ titre: t.titre, sous: t.bien, retard: t.retard, url: href(t.bienId) })),
    ...relancesDues.map((r) => ({ titre: `Relance ${r.type}`, sous: r.bien, retard: r.retard, url: href(r.bienId) })),
  ].sort((a, b) => Number(b.retard) - Number(a.retard))

  const MAX = 6
  // Les titres peuvent contenir un nom saisi sur le site public : toujours échapper.
  const echapper = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const court = (s: string, n = 90) => (s.length > n ? `${s.slice(0, n - 1).trim()}…` : s)
  const dateAff = dateFr.charAt(0).toUpperCase() + dateFr.slice(1)
  const tagRetard = '<span style="background:#f6e9e7;color:#b23b32;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;padding:2px 8px;border-radius:11px;">En retard</span>&nbsp;&nbsp;'

  // Clair, aéré, éditorial. L'or juste en touche fine ; pas de cases lourdes.
  const carte = (p: Prio) =>
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;"><tr>` +
    `<td width="20" valign="top" style="padding:16px 0;"><div style="width:6px;height:6px;border-radius:50%;background:${p.retard ? '#c0392b' : '#b5904f'};"></div></td>` +
    `<td style="padding:16px 0;border-bottom:1px solid #efefec;">` +
    `<a href="${p.url}" style="color:#22242a;font-size:15px;font-weight:600;line-height:1.5;text-decoration:none;">${echapper(court(p.titre))}</a>` +
    `<div style="margin-top:5px;color:#9a988f;font-size:12px;">${p.retard ? tagRetard : ''}${echapper(p.sous ?? '')}</div>` +
    `</td></tr></table>`
  const reste = priorites.length > MAX
    ? `<div style="margin:16px 0 0;font-size:13px;color:#9a988f;">+ ${priorites.length - MAX} autre(s) : <a href="${APP}" style="color:#b28a4c;text-decoration:none;font-weight:600;">tout voir</a></div>`
    : ''

  const label2 = (t: string) => `<div style="margin:32px 0 2px;font-size:11px;letter-spacing:2.5px;text-transform:uppercase;color:#b28a4c;font-weight:700;">${t}</div>`
  const petit = (titre: string, lignes: string[]) => (lignes.length ? label2(titre) + lignes.join('') : '')
  const ligneSec = (url: string, contenu: string) =>
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;"><tr><td style="padding:12px 0;border-bottom:1px solid #efefec;">` +
    `<a href="${url}" style="color:#54534d;font-size:13px;line-height:1.55;text-decoration:none;">${contenu}</a></td></tr></table>`
  const mandatLignes = mandats.slice(0, 4).map((m) =>
    ligneSec(`${APP}/mandats?id=${m.id}`, `<strong style="color:#22242a;font-weight:600;">${echapper(m.bien)}</strong> &nbsp;<span style="color:${m.rouge ? '#b23b32' : '#9a988f'};">${echapper(m.alerte)}</span>`))
  const trierLigne = aTrier ? [ligneSec(APP, `${aTrier} suggestion${aTrier > 1 ? 's' : ''} tirée${aTrier > 1 ? 's' : ''} de tes mails, à garder ou à écarter`)] : []

  const enRetard = priorites.filter((p) => p.retard).length
  const resume = priorites.length ? `${priorites.length} tâche${priorites.length > 1 ? 's' : ''}${enRetard ? `, ${enRetard} en retard` : ''}` : 'Journée dégagée'
  const essentiel = priorites.length
    ? label2("L'essentiel aujourd'hui") + priorites.slice(0, MAX).map(carte).join('') + reste
    : `<div style="padding:34px 20px;text-align:center;color:#6f6d66;font-size:16px;font-family:Georgia,'Times New Roman',serif;">Rien d'urgent ce matin.<br/><span style="color:#a8a69e;font-size:13px;font-family:-apple-system,'Segoe UI',sans-serif;">Journée dégagée.</span></div>`

  const bouton =
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding-top:34px;">` +
    `<table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="background:#16181c;border-radius:999px;">` +
    `<a href="${APP}" style="display:inline-block;padding:15px 34px;color:#ffffff;font-size:13px;font-weight:600;letter-spacing:.4px;text-decoration:none;">Ouvrir ma journée →</a>` +
    `</td></tr></table></td></tr></table>`

  const html = `<!doctype html><html><body style="margin:0;background:#eeedea;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e7e6e2;">
      <div style="padding:40px 40px 30px;">
        <div style="color:#b28a4c;font-size:11px;letter-spacing:3px;text-transform:uppercase;">Point du jour</div>
        <div style="width:34px;height:2px;background:#d9c39a;margin:14px 0 16px;"></div>
        <div style="color:#16181c;font-family:Georgia,'Times New Roman',serif;font-size:30px;font-weight:400;line-height:1.1;">Bonjour Thomas</div>
        <div style="margin-top:10px;color:#9a988f;font-size:13px;">${dateAff}. ${resume}</div>
      </div>
      <div style="padding:4px 40px 40px;">
        ${essentiel}
        ${petit('Mandats à regarder', mandatLignes)}
        ${petit('À trier', trierLigne)}
        ${bouton}
      </div>
    </div>
    <div style="max-width:600px;margin:18px auto 0;text-align:center;color:#b0aea7;font-size:11px;letter-spacing:.5px;">CourtierOS · Maison Praet</div>
  </body></html>`

  try {
    const resend = new Resend(process.env.RESEND_API_KEY)
    const { error } = await resend.emails.send({
      from: 'Maison Praet <noreply@maisonpraet.ch>',
      to: DEST,
      subject: priorites.length
        ? `${priorites.length} chose${priorites.length > 1 ? 's' : ''} à faire aujourd'hui${enRetard ? `, dont ${enRetard} en retard` : ''}`
        : `Rien d'urgent, ${dateFr}`,
      html,
    })
    if (error) throw new Error(error.message)
  } catch (e) {
    return NextResponse.json({ error: `Envoi impossible : ${(e as Error).message}` }, { status: 502 })
  }

  return NextResponse.json({
    ok: true,
    envoye_a: DEST,
    resume: { taches: tachesDues.length, relances: relancesDues.length, mandats: mandats.length, a_trier: aTrier },
  })
}
