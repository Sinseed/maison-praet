'use client'

/**
 * Navigation unique de l'espace privé : barre latérale sur ordinateur, barre du
 * bas sur téléphone. Toute nouvelle page de /app s'ajoute ici, nulle part ailleurs.
 */

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { BookUser, CalendarCheck, FolderOpen, KeyRound, LogOut, Mail, Menu, ShieldCheck, TrendingUp, Users, type LucideIcon } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export interface Entree { href: string; label: string; aide: string; icone: LucideIcon }

export const PRINCIPAL: Entree[] = [
  { href: '/app', label: "Aujourd'hui", aide: 'Quoi faire maintenant', icone: CalendarCheck },
  { href: '/app/mandats', label: 'Mandats', aide: 'Un propriétaire appelle', icone: KeyRound },
  { href: '/app/acquereurs', label: 'Acquéreurs', aide: 'Qui cherche quoi', icone: Users },
  { href: '/app/contacts', label: 'Contacts', aide: 'Retrouver un numéro', icone: BookUser },
]

export const OUTILS: Entree[] = [
  { href: '/app/biens', label: 'Tous les dossiers', aide: 'Documents, offres et historique de chaque bien', icone: FolderOpen },
  { href: '/app/inbox', label: 'Classer un mail', aide: 'Coller un mail ou une note, préparer une réponse', icone: Mail },
  { href: '/app/estimation', label: 'Estimer un bien', aide: 'Les quatre méthodes et le rapport PDF', icone: TrendingUp },
  { href: '/app/conformite', label: 'Conformité', aide: 'Points légaux à contrôler sur un dossier', icone: ShieldCheck },
]

export function useDeconnexion() {
  const router = useRouter()
  return async () => {
    await createClient().auth.signOut()
    router.push('/app/login')
    router.refresh()
  }
}

const estActif = (pathname: string, href: string) => (href === '/app' ? pathname === '/app' : pathname.startsWith(href))

export function NavPrivee() {
  const pathname = usePathname() ?? ''
  const deconnexion = useDeconnexion()
  if (pathname.startsWith('/app/login')) return null
  const dansOutils = pathname.startsWith('/app/outils') || OUTILS.some((o) => estActif(pathname, o.href))

  const lien = (e: Entree) => {
    const actif = estActif(pathname, e.href)
    const Icone = e.icone
    return (
      <Link key={e.href} href={e.href} aria-current={actif ? 'page' : undefined} className={`flex items-center gap-3 px-4 py-2.5 font-body text-sm transition-colors ${actif ? 'bg-brand-gold/10 text-brand-goldLight' : 'text-brand-text hover:text-white'}`}>
        <Icone size={17} className={actif ? 'text-brand-gold' : 'text-brand-muted'} /> {e.label}
      </Link>
    )
  }

  return (
    <>
      <nav aria-label="Espace privé" className="hidden lg:flex fixed inset-y-0 left-0 w-56 flex-col border-r border-brand-border bg-brand-dark z-50">
        <Link href="/app" className="px-4 py-5 font-display text-xl text-white">Maison <span className="text-brand-gold">Praet</span></Link>
        <div className="space-y-0.5">{PRINCIPAL.map(lien)}</div>
        <p className="px-4 pt-6 pb-2 font-body text-xs text-brand-muted">Outils</p>
        <div className="space-y-0.5">{OUTILS.map(lien)}</div>
        <button type="button" onClick={deconnexion} className="mt-auto flex items-center gap-3 px-4 py-4 font-body text-sm text-brand-muted hover:text-white"><LogOut size={17} /> Déconnexion</button>
      </nav>

      <nav aria-label="Espace privé" className="lg:hidden fixed inset-x-0 bottom-0 z-50 grid grid-cols-5 border-t border-brand-border bg-brand-dark pb-[env(safe-area-inset-bottom)]">
        {[...PRINCIPAL, { href: '/app/outils', label: 'Outils', aide: '', icone: Menu }].map((e) => {
          const actif = e.href === '/app/outils' ? dansOutils : estActif(pathname, e.href)
          const Icone = e.icone
          return (
            <Link key={e.href} href={e.href} aria-current={actif ? 'page' : undefined} className={`flex flex-col items-center gap-1 py-2.5 font-body text-[11px] ${actif ? 'text-brand-gold' : 'text-brand-text'}`}>
              <Icone size={20} /> {e.label}
            </Link>
          )
        })}
      </nav>
    </>
  )
}
