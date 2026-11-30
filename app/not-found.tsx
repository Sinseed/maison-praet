import Link from 'next/link'
import { Home, ArrowRight } from 'lucide-react'

// Page 404 globale (App Router). Servie avec un vrai statut HTTP 404 chaque fois
// qu'une route appelle notFound() — bien retiré, article ou commune inexistants.
// Une page 404 franche est le bon signal SEO (contenu réellement disparu) et
// évite les Soft 404 signalés par la Search Console.

export default function NotFound() {
  return (
    <div className="min-h-screen bg-brand-dark flex items-center justify-center px-6">
      <div className="max-w-xl text-center">
        <p className="font-body text-sm tracking-[0.3em] uppercase text-brand-gold mb-6">
          Erreur 404
        </p>
        <h1 className="font-display text-4xl md:text-5xl font-light text-white mb-6 leading-tight">
          Cette page n&apos;existe plus
        </h1>
        <p className="font-body text-brand-muted leading-relaxed mb-10">
          Le bien a peut-être été vendu ou retiré de la vente, ou le lien n&apos;est
          plus valable. Retrouvez les biens actuellement au catalogue et le journal
          du marché immobilier vaudois.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/"
            className="btn-gold inline-flex items-center gap-3 bg-brand-gold text-brand-dark px-8 py-4 font-body text-sm font-medium tracking-widest uppercase hover:bg-brand-goldLight transition-colors justify-center"
          >
            <Home size={16} /> Accueil
          </Link>
          <Link
            href="/#nosbiens"
            className="inline-flex items-center gap-3 border border-brand-border text-brand-text px-8 py-4 font-body text-sm tracking-widest uppercase hover:border-brand-gold hover:text-brand-gold transition-colors justify-center"
          >
            Les biens <ArrowRight size={16} />
          </Link>
          <Link
            href="/journal"
            className="inline-flex items-center gap-3 border border-brand-border text-brand-text px-8 py-4 font-body text-sm tracking-widest uppercase hover:border-brand-gold hover:text-brand-gold transition-colors justify-center"
          >
            Le journal <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  )
}
