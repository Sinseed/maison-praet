import { ARTICLES, type Article } from '@/app/data'

/**
 * « À lire ensuite » : jusqu'à trois articles, sans rien à saisir.
 * D'abord deux guides cités dans le texte (les plus proches du sujet), puis le
 * plus récent de la même catégorie, puis les plus récents tout court.
 */
export function articlesLies(article: Article, max = 3): Article[] {
  const cites = Array.from(article.contenu.matchAll(/\]\(\/journal\/([a-z0-9-]+)\)/g), (m) => m[1])
    .map((slug) => ARTICLES.find((a) => a.slug === slug))
    .filter((a): a is Article => !!a)
  const recents = [...ARTICLES].sort((a, b) => b.date.localeCompare(a.date))
  const memeTheme = recents.filter((a) => a.categorie === article.categorie)

  const choix: Article[] = []
  const ajouter = (liste: Article[], limite: number) => {
    for (const a of liste) {
      if (choix.length >= limite) return
      if (a.slug !== article.slug && !choix.includes(a)) choix.push(a)
    }
  }
  ajouter(cites, max - 1)
  ajouter(memeTheme, max)
  ajouter(cites, max)
  ajouter(recents, max)
  return choix
}
