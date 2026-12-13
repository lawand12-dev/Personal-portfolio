/**
 * Lightweight article metadata for listings, the home page, and the command
 * palette. Keeps full article bodies (in `./articles`) out of the initial
 * bundle. `articles.test.ts` asserts this stays in sync with the full data.
 */
export interface ArticleSummary {
  slug: string
  title: string
  date: string
  formattedDate: string
  readTime: string
  summary: string
}

/** Newest first, matching `getArticles()` order in `./articles`. */
export const articleSummaries: ArticleSummary[] = [
  {
    slug: 'why-smart-ai-models-still-write-like-bots',
    title: 'Why smart AI models still write like bots',
    date: '2026-11-01',
    formattedDate: 'November 1, 2026',
    readTime: '5 min read',
    summary:
      'A model can solve a hard coding problem and then fail to write four plain paragraphs. Here is why reasoning scores don’t translate into readable prose.',
  },
]

const summariesBySlug = new Map(articleSummaries.map((article) => [article.slug, article]))

export function getArticleSummaries(): ArticleSummary[] {
  return articleSummaries
}

export function getArticleSummaryBySlug(slug: string): ArticleSummary | undefined {
  return summariesBySlug.get(slug)
}
