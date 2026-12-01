'use client'
import { useState, useEffect, useRef } from 'react'
import { Phone, Mail, MapPin, ArrowRight, Shield, TrendingUp, Users, Camera, BookOpen } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { MANDATS, ARTICLES, STATS, FILTRES, VENTES_PALIER, CHIFFRES } from './data'
import DerniereVente from './components/DerniereVente'
import Reveal from './components/Reveal'
import AnimatedNumber from './components/AnimatedNumber'
import Eyebrow from './components/Eyebrow'
import BadgeBien from './components/BadgeBien'
import PrixBien from './components/PrixBien'

function Hero() {
  const portraitRef = useRef<HTMLDivElement>(null)

  // Subtle parallax: the portrait drifts slower than the scroll within the hero.
  // Container is oversized (-inset-y) so the drift never reveals an edge.
  useEffect(() => {
    const el = portraitRef.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const y = window.scrollY
        if (y > window.innerHeight) return
        el.style.transform = `translate3d(0, ${y * 0.06}px, 0)`
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf) }
  }, [])

  return (
    <section className="relative min-h-screen overflow-hidden bg-brand-dark">
      {/* Photo background - visible on all screens */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-t from-brand-dark via-brand-dark/80 to-brand-dark/30 md:bg-gradient-to-r md:from-brand-dark md:via-brand-dark/95 md:to-brand-dark/40 z-10" />
        <div ref={portraitRef} className="absolute -inset-y-[6%] inset-x-0 md:left-auto md:w-[55%] will-change-transform">
          <Image src="/photos/portrait.jpg" alt="Thomas Praet" fill priority sizes="(max-width: 768px) 100vw, 55vw" className="object-cover object-top ken-burns" />
        </div>
        {/* Vignette — adds depth and keeps the eye on the copy */}
        <div className="absolute inset-0 z-10 pointer-events-none" style={{ background: 'radial-gradient(120% 95% at 28% 42%, transparent 42%, rgba(12,15,20,0.55) 100%)' }} />
      </div>

      {/* Floating golden glows */}
      <div className="float-glow absolute -top-20 left-[20%] w-[420px] h-[420px] rounded-full bg-brand-gold/10 blur-[130px] z-[5] pointer-events-none" />
      <div className="float-glow absolute bottom-[8%] right-[6%] w-[360px] h-[360px] rounded-full bg-brand-gold/[0.06] blur-[120px] z-[5] pointer-events-none" style={{ animationDelay: '-7s' }} />

      {/* Content */}
      <div className="relative z-20 min-h-screen flex flex-col pt-28 pb-12 md:pt-48 md:pb-20 max-w-7xl mx-auto px-6">
        <div className="max-w-2xl mt-auto md:my-auto">
          <p className="hero-in hidden md:block font-body text-xs tracking-[0.4em] uppercase text-brand-gold mb-6" style={{animationDelay: '0.1s'}}>Canton de Vaud · Suisse</p>

          <h1 style={{fontSize: 'clamp(2.2rem, 10vw, 9rem)', animationDelay: '0.2s'}} className="hero-in font-display font-light text-white leading-[0.95] mb-2">
            Thomas
          </h1>
          <h1 style={{fontSize: 'clamp(2.2rem, 10vw, 9rem)', animationDelay: '0.32s'}} className="hero-in font-display font-light italic text-brand-gold leading-[0.95] mb-8 md:mb-10">
            Praet
          </h1>

          <p className="hero-in font-body text-lg md:text-xl text-brand-text leading-relaxed mb-3 max-w-lg" style={{animationDelay: '0.46s'}}>
            Je défends votre bien comme si c&apos;était le mien.
          </p>
          <p className="hero-in font-body text-sm text-brand-muted mb-10 md:mb-12 max-w-lg" style={{animationDelay: '0.56s'}}>
            Courtier certifié USPI · Plus de {VENTES_PALIER} transactions · Arc lémanique et canton de Vaud
          </p>

          <div className="hero-in flex flex-col sm:flex-row gap-4 mb-10 md:mb-16" style={{animationDelay: '0.68s'}}>
            <a href="#estimation" className="btn-gold group inline-flex items-center gap-3 bg-brand-gold text-brand-dark px-8 py-4 font-body text-sm font-medium tracking-widest uppercase hover:bg-brand-goldLight hover:shadow-[0_0_40px_-8px_rgba(201,169,110,0.6)] transition-all duration-300 justify-center">
              Estimer mon bien<ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </a>
            <a href="tel:+41799690191" className="inline-flex items-center gap-3 border border-brand-border text-brand-text px-8 py-4 font-body text-sm tracking-widest uppercase hover:border-brand-gold hover:text-brand-gold transition-all duration-300 justify-center">
              <Phone size={16} /> 079 969 01 91
            </a>
          </div>

          {/* Killer stat */}
          <div className="hero-in flex items-end gap-4" style={{animationDelay: '0.8s'}}>
            <p className="font-display text-5xl md:text-6xl font-light text-brand-gold leading-none"><AnimatedNumber value={96.8} decimals={1} /><span className="text-3xl">%</span></p>
            <p className="font-body text-sm text-brand-muted uppercase tracking-wider pb-1">de mes biens vendus<br />au prix estimé</p>
          </div>
        </div>
      </div>

      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 hidden md:flex flex-col items-center gap-3" aria-hidden="true">
        <span className="scroll-cue-line"><span className="scroll-cue-dot" /></span>
      </div>
    </section>
  )
}

function StatsBar() {
  return (
    <section className="border-y border-brand-border">
      <Reveal className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-2 md:grid-cols-3 gap-8 md:gap-4">
        <div className="text-center">
          <p className="font-display text-3xl md:text-4xl font-light text-brand-gold"><AnimatedNumber value={6} />+</p>
          <p className="font-body text-xs tracking-widest uppercase text-brand-muted mt-2">Années d&apos;expérience</p>
        </div>
        <div className="text-center">
          <p className="font-display text-3xl md:text-4xl font-light text-brand-gold"><AnimatedNumber value={CHIFFRES.communes} /></p>
          <p className="font-body text-xs tracking-widest uppercase text-brand-muted mt-2">Communes couvertes</p>
        </div>
        <div className="text-center col-span-2 md:col-span-1">
          <p className="font-display text-3xl md:text-4xl font-light text-brand-gold">USPI</p>
          <p className="font-body text-xs tracking-widest uppercase text-brand-muted mt-2">Certifié</p>
        </div>
      </Reveal>
    </section>
  )
}

function About() {
  return (
    <section id="apropos" className="max-w-7xl mx-auto px-6 py-24 md:py-32">
      <div className="grid md:grid-cols-2 gap-16 items-center">
        <Reveal className="relative aspect-[3/4] bg-brand-card border border-brand-border overflow-hidden group">
          <Image src="/photos/thomas-terrain.jpg" alt="Thomas Praet sur le terrain" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover object-bottom group-hover:scale-[1.03] transition-transform duration-[1200ms]" />
          <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-brand-dark/80 to-transparent" />
        </Reveal>
        <Reveal delay={120}>
          <Eyebrow className="mb-4">À propos</Eyebrow>
          <h2 className="font-display text-4xl md:text-5xl font-light text-white mb-8 leading-tight">Un courtier qui vous dit<br /><span className="italic text-brand-gold">la vérité.</span></h2>
          <div className="space-y-5 font-body text-brand-text leading-relaxed">
            <p>Je ne suis pas un courtier qui promet un prix pour obtenir un mandat, puis le baisse trois mois plus tard. Si je ne suis pas convaincu de pouvoir vendre votre bien dans de bonnes conditions, je vous le dis.</p>
            <p>Depuis 2020, j&apos;accompagne des propriétaires sur l&apos;ensemble de l&apos;arc lémanique et du Gros-de-Vaud. Chaque mandat est traité avec la même rigueur : estimation fondée, stratégie de prix réaliste, suivi transparent jusqu&apos;à la signature chez le notaire.</p>
            <p>J&apos;exerce au sein de <a href="https://www.golay-immobilier.ch" target="_blank" rel="noopener noreferrer" className="text-white hover:text-brand-gold transition-colors">Golay Immobilier SA</a>, régie lausannoise établie depuis plus de 50 ans, sous laquelle chaque mandat est signé.</p>
          </div>
          <Link href="/a-propos" className="inline-flex items-center gap-3 mt-8 font-body text-sm tracking-widest uppercase text-brand-gold hover:text-brand-goldLight transition-colors">Mon parcours complet <ArrowRight size={14} /></Link>
        </Reveal>
      </div>
    </section>
  )
}

function Approach() {
  const pillars = [
    { icon: <Shield size={28} />, title: 'Je refuse les mandats auxquels je ne crois pas', desc: "Si votre bien ne peut pas se vendre au prix que vous espérez, je vous le dis avant de signer. Pas après trois mois de silence et une baisse de prix." },
    { icon: <TrendingUp size={28} />, title: 'Un prix juste, pas un prix flatteur', desc: "Mon estimation repose sur trois méthodes et des données réelles du marché vaudois. Je vous dis ce que vaut votre bien, pas ce que vous voulez entendre." },
    { icon: <Users size={28} />, title: 'Un seul interlocuteur, du premier appel au notaire', desc: "Pas d'assistante, pas de call center. Vous traitez avec moi de l'estimation à la signature notariale. Votre bien n'est pas un numéro dans un portefeuille." },
  ]
  return (
    <section id="approche" className="bg-brand-card/50 border-y border-brand-border">
      <div className="max-w-7xl mx-auto px-6 py-24 md:py-32">
        <Reveal className="mb-16">
          <Eyebrow className="mb-4">Mon approche</Eyebrow>
          <h2 className="font-display text-4xl md:text-5xl font-light text-white leading-tight">Ce qui change<br /><span className="italic text-brand-gold">avec moi.</span></h2>
        </Reveal>
        <div className="grid md:grid-cols-3 gap-8">
          {pillars.map((s, i) => (
            <Reveal key={i} delay={i * 120} className="card-luxe group bg-brand-dark border border-brand-border p-8 hover:border-brand-gold/30 hover:-translate-y-1 transition-all duration-500">
              <div className="text-brand-gold mb-6 group-hover:scale-110 transition-transform duration-300">{s.icon}</div>
              <h3 className="font-display text-lg text-white mb-4 leading-snug">{s.title}</h3>
              <p className="font-body text-sm text-brand-muted leading-relaxed">{s.desc}</p>
              <div className="w-12 h-px bg-brand-gold/30 mt-6 group-hover:w-full transition-all duration-700" />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function MandatsSection() {
  const [filtre, setFiltre] = useState<string>('all')
  const catOrder = { en_vente: 0, reserve: 1, vendu: 2 } as Record<string, number>
  const filtered = (filtre === 'all' ? MANDATS : MANDATS.filter(m => m.categorie === filtre)).filter(m => m.photos.length > 0).sort((a, b) => {
    const catDiff = (catOrder[a.categorie] ?? 9) - (catOrder[b.categorie] ?? 9)
    if (catDiff !== 0) return catDiff
    const dateA = a.datereserve ?? a.datevente ?? ''
    const dateB = b.datereserve ?? b.datevente ?? ''
    return dateB.localeCompare(dateA)
  })
  return (
    <section id="nosbiens" className="max-w-7xl mx-auto px-6 py-24 md:py-32">
      <Reveal className="text-center mb-12">
        <Eyebrow center className="mb-4">Portefeuille</Eyebrow>
        <h2 className="font-display text-4xl md:text-5xl font-light text-white">Sur le marché <span className="italic text-brand-gold">aujourd&apos;hui</span></h2>
      </Reveal>
      <div className="flex justify-center gap-3 mb-12 flex-wrap">
        {FILTRES.map(f => (<button key={f.key} onClick={() => setFiltre(f.key)} className={`font-body text-xs tracking-widest uppercase px-5 py-2.5 border transition-all duration-300 ${filtre === f.key ? 'border-brand-gold text-brand-gold bg-brand-gold/10' : 'border-brand-border text-brand-muted hover:border-brand-gold/50 hover:text-brand-gold'}`}>{f.label}</button>))}
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((m, i) => (
          <Reveal key={m.id} delay={Math.min(i, 5) * 90} as={Link} href={`/biens/${m.slug}`} className="card-luxe group bg-brand-card border border-brand-border overflow-hidden hover:border-brand-gold/30 hover:-translate-y-1 transition-all duration-500 block">
            <div className="relative aspect-[4/3] bg-brand-dark overflow-hidden">
              {m.img ? (<Image src={m.img} alt={m.titre} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover group-hover:scale-105 transition-transform duration-700" />
              ) : (<div className="absolute inset-0 flex flex-col items-center justify-center gap-3"><Camera size={32} className="text-brand-muted/30" /><p className="font-body text-xs tracking-widest uppercase text-brand-muted/40">Photos à venir</p></div>)}
              <div className="absolute top-4 right-4"><BadgeBien categorie={m.categorie} /></div>
              {m.photos.length > 0 && (<div className="absolute bottom-4 left-4 flex items-center gap-1.5 bg-black/50 backdrop-blur-sm px-2.5 py-1"><Camera size={12} className="text-white/80" /><span className="font-body text-xs text-white/80">{m.photos.length}</span></div>)}
              <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-brand-card to-transparent" />
            </div>
            <div className="p-6">
              <p className="font-body text-xs tracking-widest uppercase text-brand-gold mb-2">{m.lieu}</p>
              <h3 className="font-display text-2xl text-white mb-3">{m.titre}</h3>
              <div className="mb-4"><PrixBien prix={m.prix} taille="md" couleur="blanc" /></div>
              <div className="flex gap-4 text-brand-muted font-body text-sm">
                {m.composition ? <span>{m.composition}</span> : m.pieces !== '-' && <span>{m.pieces} pièces</span>}
                {m.surface !== '-' && <span>{m.surface}</span>}
                {m.terrain !== '-' && <span>{m.composition ? 'Parcelle' : 'Terrain'} {m.terrain}</span>}
                {m.rendement && <span>{m.rendement}</span>}
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function EstimationCTA() {
  return (
    <section className="bg-brand-card/50 border-y border-brand-border">
      <Reveal className="max-w-7xl mx-auto px-6 py-20 md:py-24 flex flex-col md:flex-row md:items-center md:justify-between gap-10">
        <div className="max-w-xl">
          <Eyebrow className="mb-4">Estimation gratuite</Eyebrow>
          <h2 className="font-display text-4xl md:text-5xl font-light text-white leading-tight">
            Quelle est la valeur<br />
            <span className="italic text-brand-gold">de votre bien ?</span>
          </h2>
          <p className="font-body text-brand-muted mt-5 leading-relaxed">
            Rapport PDF écrit et argumenté, fondé sur les données réelles du marché vaudois. Sans engagement.
          </p>
        </div>
        <div className="shrink-0">
          <Link href="/estimation" className="btn-gold group inline-flex items-center gap-3 bg-brand-gold text-brand-dark px-10 py-5 font-body text-sm font-medium tracking-widest uppercase hover:bg-brand-goldLight hover:shadow-[0_0_45px_-8px_rgba(201,169,110,0.65)] transition-all duration-300">
            Estimer mon bien <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </Reveal>
    </section>
  )
}

function JournalPreview() {
  const recent = [...ARTICLES].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3)
  return (
    <section id="journal" className="max-w-7xl mx-auto px-6 py-24 md:py-32">
      <Reveal className="text-center mb-16">
        <Eyebrow center className="mb-4">Journal</Eyebrow>
        <h2 className="font-display text-4xl md:text-5xl font-light text-white">Entre <span className="italic text-brand-gold">deux mandats.</span></h2>
      </Reveal>
      <div className="grid md:grid-cols-3 gap-8">
        {recent.map((a, i) => (
          <Reveal key={a.slug} delay={i * 110} as={Link} href={`/journal/${a.slug}`} className="card-luxe group bg-brand-card border border-brand-border p-8 hover:border-brand-gold/30 hover:-translate-y-1 transition-all duration-500 block">
            <div className="flex items-center gap-3 mb-6">
              <span className="font-body text-xs tracking-widest uppercase text-brand-gold">{a.categorie}</span>
              <span className="w-1 h-1 rounded-full bg-brand-border" />
              <span className="font-body text-xs text-brand-muted">{new Date(a.date).toLocaleDateString('fr-CH', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
            </div>
            <h3 className="font-display text-xl text-white mb-4 group-hover:text-brand-gold transition-colors leading-snug">{a.titre}</h3>
            <p className="font-body text-sm text-brand-muted leading-relaxed line-clamp-3">{a.chapeau}</p>
            <div className="flex items-center gap-2 mt-6 font-body text-sm text-brand-gold"><span>Lire</span><ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" /></div>
          </Reveal>
        ))}
      </div>
      <div className="text-center mt-12">
        <Link href="/journal" className="inline-flex items-center gap-3 border border-brand-border text-brand-text px-8 py-4 font-body text-sm tracking-widest uppercase hover:border-brand-gold hover:text-brand-gold transition-all duration-300"><BookOpen size={16} />Tous les articles</Link>
      </div>
    </section>
  )
}

function Contact() {
  return (
    <section id="contact" className="bg-brand-card/50 border-y border-brand-border">
      <Reveal className="max-w-3xl mx-auto px-6 py-24 md:py-32 text-center">
        <Eyebrow center className="mb-4">Contact</Eyebrow>
        <h2 className="font-display text-4xl md:text-5xl font-light text-white mb-8 leading-tight">Parlons de<br /><span className="italic text-brand-gold">votre projet.</span></h2>
        <p className="font-body text-brand-muted leading-relaxed mb-12">Que vous souhaitiez vendre, obtenir une estimation ou simplement un avis sur votre situation immobilière, je suis à votre disposition pour un premier échange sans engagement.</p>
        <div className="flex flex-col sm:flex-row justify-center gap-8 sm:gap-12">
          <a href="tel:+41799690191" className="flex items-center gap-4 group"><div className="w-12 h-12 border border-brand-border flex items-center justify-center group-hover:border-brand-gold transition-colors"><Phone size={18} className="text-brand-gold" /></div><div className="text-left"><p className="font-body text-xs tracking-widest uppercase text-brand-muted">Téléphone</p><p className="font-body text-white group-hover:text-brand-gold transition-colors">+41 79 969 01 91</p></div></a>
          <a href="mailto:tpraet@golay-immobilier.ch" className="flex items-center gap-4 group"><div className="w-12 h-12 border border-brand-border flex items-center justify-center group-hover:border-brand-gold transition-colors"><Mail size={18} className="text-brand-gold" /></div><div className="text-left"><p className="font-body text-xs tracking-widest uppercase text-brand-muted">Email</p><p className="font-body text-white group-hover:text-brand-gold transition-colors">tpraet@golay-immobilier.ch</p></div></a>
          <a href="https://maps.google.com/?q=Golay+Immobilier+SA+Grand-Chêne+2+1003+Lausanne" target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 group"><div className="w-12 h-12 border border-brand-border flex items-center justify-center group-hover:border-brand-gold transition-colors"><MapPin size={18} className="text-brand-gold" /></div><div className="text-left"><p className="font-body text-xs tracking-widest uppercase text-brand-muted">Bureau</p><p className="font-body text-white group-hover:text-brand-gold transition-colors">Golay Immobilier SA · Lausanne</p></div></a>
        </div>
      </Reveal>
    </section>
  )
}

function Footer() {
  const liens: { titre: string; items: { label: string; href: string }[] }[] = [
    { titre: 'Vendre', items: [
      { label: 'Vendre un appartement à Lausanne', href: '/vendre-appartement-lausanne' },
      { label: 'Vendre un immeuble de rendement', href: '/vendre-immeuble-rendement-vaud' },
      { label: 'Estimation immobilière à Lausanne', href: '/estimation-immobiliere-lausanne' },
    ]},
    { titre: 'Régions', items: [
      { label: 'Courtier immobilier à Lausanne', href: '/courtier/lausanne' },
      { label: 'Courtier immobilier sur La Côte', href: '/courtier-immobilier-la-cote' },
      { label: 'Courtier immobilier à Lavaux', href: '/courtier-immobilier-lavaux' },
    ]},
    { titre: 'Le cabinet', items: [
      { label: 'Track record', href: '/track-record' },
      { label: 'Journal & conseils', href: '/journal' },
      { label: 'À propos', href: '/a-propos' },
    ]},
  ]
  return (
    <>
    <nav aria-label="Liens utiles" className="border-t border-brand-border">
      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-2 md:grid-cols-3 gap-8">
        {liens.map(col => (
          <div key={col.titre}>
            <p className="font-body text-xs tracking-widest uppercase text-brand-gold mb-4">{col.titre}</p>
            <ul className="space-y-2.5">
              {col.items.map(it => (
                <li key={it.href}>
                  <Link href={it.href} className="font-body text-sm text-brand-muted hover:text-brand-gold transition-colors">{it.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </nav>
    <footer className="max-w-7xl mx-auto px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-brand-border">
      <div className="flex items-center gap-4">
        <p className="font-display text-lg text-white">Maison <span className="text-brand-gold">Praet</span></p>
        <span className="h-5 w-px bg-brand-border" aria-hidden="true" />
        <a href="https://www.golay-immobilier.ch" target="_blank" rel="noopener noreferrer" title="Chaque mandat est signé sous Golay Immobilier SA" className="opacity-50 hover:opacity-100 transition-opacity duration-300">
          <img src="/logo-golay-blanc.png" alt="Golay Immobilier SA" style={{width: '96px', height: 'auto'}} />
        </a>
      </div>
      <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-6">
        <Link href="/mentions-legales" className="font-body text-xs text-brand-muted tracking-wider hover:text-brand-gold transition-colors">Mentions légales</Link>
        <p className="font-body text-xs text-brand-muted tracking-wider">© {new Date().getFullYear()} Thomas Praet · Courtier au sein de <a href="https://www.golay-immobilier.ch" target="_blank" rel="noopener noreferrer" className="hover:text-brand-gold transition-colors">Golay Immobilier SA</a>, Lausanne</p>
      </div>
    </footer>
    </>
  )
}

const TEMOIGNAGES = [
  {
    nom: 'Jessica Regev',
    texte: "Nous avons fait appel à Thomas Praet pour la vente de notre appartement et nous sommes absolument ravis de son travail ! Dès la première visite, il a su mettre notre bien en valeur et, à notre grande satisfaction, il a trouvé un acheteur immédiatement. Une vente rapide et efficace, tout en restant très professionnel et à l'écoute. Nous avons particulièrement apprécié sa disponibilité, son sérieux et son efficacité. Une expérience vraiment positive du début à la fin. Nous le recommandons les yeux fermés.",
    etoiles: 5,
  },
  {
    nom: 'Lara & Benoit Corot Horak',
    texte: "L'achat de notre appartement s'est déroulé dans les meilleures conditions grâce à l'accompagnement de Thomas Praet. Toujours disponible, réactif et de bon conseil, il a su nous mettre en confiance tout au long du processus. Une très belle expérience que nous recommandons sans hésiter.",
    etoiles: 5,
  },
  {
    nom: 'Barbara Aellen',
    texte: "Une vente réalisée par les bons soins de Thomas Praet. Un contact agréable, des explications et un suivi de dossier irréprochables. Je ne peux que le recommander ! Son approche, sa vision et son profond respect ont fait en sorte que je me sente rassurée sur son efficacité à vendre l'appartement dont j'étais propriétaire.",
    etoiles: 5,
  },
  {
    nom: 'Myriam Golay',
    texte: "Dans le cadre de la vente de la maison de nos parents suite à une succession, nous avons été accompagnés avec beaucoup de professionnalisme, d'écoute et de bienveillance par Thomas. Un grand merci pour cet accompagnement de qualité durant cette période particulière. Nous recommandons vivement ce courtier pour vos futurs projets.",
    etoiles: 5,
  },
  {
    nom: 'Norma Ramis',
    texte: "Un grand merci à Thomas Praet pour son excellent accompagnement lors de notre projet d'achat-vente. Son suivi personnalisé, sa disponibilité et son approche très humaine ont fait toute la différence. Nous sommes entièrement satisfaits et recommandons vivement cette agence ainsi que Thomas pour leur professionnalisme et leur engagement.",
    etoiles: 5,
  },
  {
    nom: 'Francis Reymond',
    texte: "Vendre un bien à Lausanne en pilotant l'opération depuis l'Australie aurait pu être un casse-tête. Avec Thomas Praet, tout a été fluide, du premier rendez-vous à la signature chez le notaire. Disponible malgré le décalage, franc dans ses conseils, efficace dans l'exécution.",
    etoiles: 5,
  },
  {
    nom: 'Pascal Périllard',
    texte: "J'ai eu à faire avec M. Thomas Praet, courtier immobilier, chargé de la vente d'un appartement appartenant à ma famille. Toujours courtois, à l'écoute, prêt à aider en cas de besoin, même des mois après l'aboutissement du projet. Un vrai plaisir de traiter avec M. Praet.",
    etoiles: 5,
  },
  {
    nom: 'Aurélien Despland',
    texte: "Une belle expérience lors de l'achat de notre bien, grâce au professionnalisme de M. Praet. Un grand merci pour le suivi et la bonne humeur tout au long des négociations. À recommander !",
    etoiles: 5,
  },
  {
    nom: 'Nadine Thévoz',
    texte: "Je recommande Monsieur Praet pour son professionnalisme. Il a su mettre notre bien en valeur. Je le remercie pour sa patience et son écoute.",
    etoiles: 5,
  },
  {
    nom: 'Granny G',
    texte: "Enthousiasme, efficacité, disponibilité et professionnalisme : voici quelques unes des qualités faisant de Thomas Praet le courtier à qui confier votre projet immobilier les yeux fermés ! Son écoute, ses conseils avisés et son empathie ont été tellement précieux au moment de nous séparer de la maison familiale et d'aborder un grand tournant de notre existence.",
    etoiles: 5,
  },
  {
    nom: 'Alejandra García Rojas Martínez',
    texte: "Nous remercions chaleureusement M. Praet pour son accompagnement lors de l'achat de notre maison. Nous avons particulièrement apprécié la qualité de ses conseils, la clarté de ses explications et sa grande transparence tout au long du processus. Nous le recommandons vivement à toute personne souhaitant bénéficier d'un accompagnement de qualité pour un achat immobilier.",
    etoiles: 5,
  },
  {
    nom: 'Sophie Suys',
    texte: "Nous avons eu le plaisir d'être accompagnés par M. Praet lors de l'achat de notre maison. Son professionnalisme, sa disponibilité et ses précieux conseils nous ont permis de vivre cette étape importante avec sérénité. Toujours à l'écoute et réactif, il a su nous accompagner efficacement tout au long du processus. Un grand merci pour son engagement et sa sympathie. Nous le recommandons sans hésitation.",
    etoiles: 5,
  },
  {
    nom: 'Leshenzerd',
    texte: "Nous sommes en affaire avec Thomas Praet depuis quelques mois. C'est une personne très compétente et d'un abord convivial. Le courant a passé dès le premier contact. Nous sommes heureux d'avoir trouvé en lui la bonne personne. Nous pouvons sans autre le recommander.",
    etoiles: 4,
  },
]

// Fiche Google de Golay Immobilier : les avis y sont regroupés (plusieurs citent Thomas).
// À remplacer par le lien direct de sa fiche Google Business dès qu'elle existe.
const GOOGLE_REVIEWS_URL = 'https://www.google.com/maps/search/?api=1&query=Golay+Immobilier+SA+Grand-Ch%C3%AAne+2+Lausanne'

function Testimonials() {
  const noteMoyenne = (TEMOIGNAGES.reduce((s, t) => s + t.etoiles, 0) / TEMOIGNAGES.length).toFixed(1)

  // Données structurées (schema.org) : note agrégée + avis réels affichés ci-dessous.
  // Rattachées au même @id que la fiche RealEstateAgent du layout (Google fusionne les nœuds).
  // reviewCount reflète EXACTEMENT les avis affichés — aucun chiffre gonflé (règle Google).
  const reviewsJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    '@id': 'https://maisonpraet.ch/#agent',
    name: 'Maison Praet',
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: noteMoyenne,
      reviewCount: TEMOIGNAGES.length,
      bestRating: 5,
      worstRating: 1,
    },
    review: TEMOIGNAGES.map(t => ({
      '@type': 'Review',
      author: { '@type': 'Person', name: t.nom },
      reviewRating: { '@type': 'Rating', ratingValue: t.etoiles, bestRating: 5, worstRating: 1 },
      reviewBody: t.texte,
    })),
  }

  return (
    <section className="py-24 bg-brand-dark relative overflow-hidden">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(reviewsJsonLd) }} />
      <div className="absolute top-0 left-1/3 w-80 h-80 rounded-full bg-brand-gold/3 blur-[120px]" />
      <Reveal className="max-w-6xl mx-auto px-6 relative z-10 mb-12">
        <Eyebrow className="mb-4">Témoignages</Eyebrow>
        <h2 className="font-display text-3xl md:text-4xl font-light text-white mb-6">Leurs <span className="italic text-brand-gold">mots.</span></h2>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <div className="flex gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <svg key={i} className="w-5 h-5 text-brand-gold" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
            ))}
          </div>
          <p className="font-body text-sm text-brand-muted">
            <span className="font-display text-xl text-white">{noteMoyenne}</span> / 5 · d&apos;après{' '}
            <a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noopener noreferrer" className="link-underline text-brand-text hover:text-brand-gold transition-colors">les avis Google</a>{' '}
            de mes clients
          </p>
        </div>
      </Reveal>

      <div className="marquee-mask marquee-pause relative z-10 overflow-hidden">
        <div className="marquee-track flex w-max">
          {[0, 1].map(copy => (
            <div key={copy} className="flex gap-6 pr-6 shrink-0" aria-hidden={copy === 1}>
              {TEMOIGNAGES.map((t, i) => (
                <figure key={i} className="card-luxe w-[300px] sm:w-[380px] shrink-0 flex flex-col bg-brand-card/50 border border-brand-border/50 p-8 hover:border-brand-gold/30 transition-colors duration-500">
                  <div className="flex gap-1 mb-6">
                    {Array.from({ length: t.etoiles }).map((_, j) => (
                      <svg key={j} className="w-4 h-4 text-brand-gold" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                    ))}
                  </div>
                  <blockquote className="font-body text-brand-text text-[15px] leading-relaxed mb-8 italic line-clamp-6">&ldquo;{t.texte}&rdquo;</blockquote>
                  <figcaption className="mt-auto">
                    <p className="font-body text-sm text-white font-medium">{t.nom}</p>
                    <p className="font-body text-xs text-brand-muted mt-1">Avis Google</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  return (<main><Hero /><StatsBar /><DerniereVente /><Approach /><About /><EstimationCTA /><Testimonials /><MandatsSection /><JournalPreview /><Contact /><Footer /></main>)
}
