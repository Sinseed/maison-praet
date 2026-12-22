'use client'

import Link from 'next/link'
import { ChevronRight, LogOut } from 'lucide-react'
import { OUTILS, useDeconnexion } from '../NavPrivee'

export default function OutilsPage() {
  const deconnexion = useDeconnexion()
  return (
    <div className="min-h-screen bg-brand-dark max-w-[860px] mx-auto px-4 sm:px-6 py-6">
      <h1 className="font-display text-2xl text-white mb-5">Outils</h1>
      <div className="border border-brand-border divide-y divide-brand-border bg-brand-card">
        {OUTILS.map(({ href, label, aide, icone: Icone }) => (
          <Link key={href} href={href} className="flex items-center gap-4 p-4 hover:bg-brand-gold/5">
            <Icone size={20} className="text-brand-gold shrink-0" />
            <span className="flex-1 min-w-0">
              <span className="block font-body text-base text-white">{label}</span>
              <span className="block font-body text-sm text-brand-muted">{aide}</span>
            </span>
            <ChevronRight size={18} className="text-brand-muted shrink-0" />
          </Link>
        ))}
      </div>
      <button type="button" onClick={deconnexion} className="mt-5 inline-flex items-center gap-2 border border-brand-border px-4 py-2.5 font-body text-sm text-brand-text"><LogOut size={16} /> Déconnexion</button>
    </div>
  )
}
