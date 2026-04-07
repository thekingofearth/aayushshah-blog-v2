import slugify from 'slugify'

export function toSlug(text: string): string {
  return slugify(text, { lower: true, strict: true, trim: true })
}

export function readingTime(html: string): string {
  const text = html.replace(/<[^>]+>/g, '')
  const words = text.trim().split(/\s+/).length
  const mins = Math.max(1, Math.round(words / 200))
  return `${mins} min read`
}

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('en-IN', {
    year: 'numeric', month: 'long', day: 'numeric',
  })
}
