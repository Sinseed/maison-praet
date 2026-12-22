/**
 * Demande d'estimation du site public.
 * La demande part par e-mail ET devient une tâche du jour dans l'espace privé :
 * si l'un des deux échoue, l'autre la rattrape. On ne répond « envoyée » que si
 * au moins une des deux voies a réellement abouti.
 */

import { Resend } from 'resend'
import { NextResponse } from 'next/server'
import { COURTIER } from '@/lib/courtier'
import { createServiceClient, trouverCourtierId } from '@/lib/supabase/service'

export const runtime = 'nodejs'

const TYPES: Record<string, string> = {
  villa: 'Villa / Maison individuelle',
  appartement: 'Appartement / PPE',
  immeuble: 'Immeuble de rendement',
  terrain: 'Terrain',
  autre: 'Autre',
}
const texte = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const html = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export async function POST(req: Request) {
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null
  if (!b) return NextResponse.json({ error: 'Demande illisible.' }, { status: 400 })
  // Champ piège, invisible pour un humain : un robot le remplit.
  if (texte(b.site, 200)) return NextResponse.json({ success: true })

  const nom = texte(b.nom, 120)
  const contact = texte(b.contact, 160)
  if (!nom || !contact) return NextResponse.json({ error: 'Champs requis manquants' }, { status: 400 })

  const campagne = texte(b.campagne, 80).replace(/[^\w-]/g, '')
  const lignes: Array<[string, string]> = [
    ['Nom', nom],
    ['Contact', contact],
    ['Type de bien', TYPES[texte(b.type, 20)] ?? 'Non précisé'],
    ['Localisation', texte(b.localisation, 200) || 'Non précisée'],
    ['Surface', texte(b.surface, 40)],
    ['Pièces', texte(b.pieces, 40)],
    ['Message', texte(b.message, 2000)],
    ['Provenance', campagne ? `Lettre ou campagne « ${campagne} »` : 'Site, sans campagne'],
  ]
  const remplies = lignes.filter(([, v]) => v)

  const parMail = async () => {
    if (!process.env.RESEND_API_KEY) throw new Error('RESEND_API_KEY manquante')
    const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: 'Maison Praet <noreply@maisonpraet.ch>',
      to: COURTIER.email,
      ...(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact) ? { replyTo: contact } : {}),
      subject: `Demande d'estimation : ${nom.replace(/[\r\n]+/g, ' ')}`,
      html: `<h2>Nouvelle demande d'estimation</h2><table style="border-collapse:collapse;font-family:sans-serif;font-size:14px;">${remplies
        .map(([k, v]) => `<tr><td style="padding:8px 16px 8px 0;font-weight:bold;color:#666;vertical-align:top;">${k}</td><td style="padding:8px 0;">${html(v).replace(/\n/g, '<br/>')}</td></tr>`)
        .join('')}</table>`,
    })
    // Resend ne lève pas d'exception : l'échec est dans `error`.
    if (error) throw new Error(error.message)
  }

  const parTache = async () => {
    const supa = createServiceClient()
    if (!supa) throw new Error('SUPABASE_SERVICE_ROLE_KEY manquante')
    const courtierId = await trouverCourtierId(supa)
    if (!courtierId) throw new Error('Aucun courtier')
    const { error } = await supa.from('taches').insert({
      courtier_id: courtierId,
      titre: `Rappeler ${nom} : demande d'estimation du site`,
      description: remplies.slice(1).map(([k, v]) => `${k} : ${v}`).join('. '),
      echeance: new Date().toISOString(),
    })
    if (error) throw new Error(error.message)
  }

  const [mail, tache] = await Promise.allSettled([parMail(), parTache()])
  if (mail.status === 'rejected') console.error('Estimation, e-mail non envoyé :', mail.reason)
  if (tache.status === 'rejected') console.error('Estimation, tâche non créée :', tache.reason)
  if (mail.status === 'rejected' && tache.status === 'rejected') return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  return NextResponse.json({ success: true })
}
