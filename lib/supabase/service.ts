/**
 * Accès serveur (service_role) : réservé aux routes sans session utilisateur.
 * Ne jamais importer depuis un composant « use client ».
 */

import { createClient } from '@supabase/supabase-js'
import { SUPABASE_URL } from './config'

export function createServiceClient() {
  const cle = process.env.SUPABASE_SERVICE_ROLE_KEY
  return cle ? createClient(SUPABASE_URL, cle, { auth: { persistSession: false } }) : null
}

/** Identifiant du courtier : son profil, sinon le propriétaire d'un dossier existant. */
export async function trouverCourtierId(supa: NonNullable<ReturnType<typeof createServiceClient>>): Promise<string | null> {
  const { data: p } = await supa.from('profils').select('id').limit(1).maybeSingle()
  if (p?.id) return p.id as string
  const { data: b } = await supa.from('biens').select('courtier_id').not('courtier_id', 'is', null).limit(1).maybeSingle()
  return (b?.courtier_id as string | undefined) ?? null
}
