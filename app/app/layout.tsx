import type { Metadata } from 'next'
import { NavPrivee } from './NavPrivee'

export const metadata: Metadata = {
  title: 'Mon espace | Maison Praet',
  robots: { index: false, follow: false },
}

export default function LayoutPrive({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-brand-dark [&:has(nav)>main]:pb-20 lg:[&:has(nav)>main]:pb-0 lg:[&:has(nav)>main]:pl-56">
      <NavPrivee />
      <main>{children}</main>
    </div>
  )
}
