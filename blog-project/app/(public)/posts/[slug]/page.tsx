import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { formatDate, readingTime } from '@/lib/utils'
import type { Metadata } from 'next'
import DOMPurify from 'isomorphic-dompurify'

export const dynamic = 'force-dynamic'

interface Props { params: { slug: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await prisma.post.findUnique({ where: { slug: params.slug } })
  if (!post) return {}
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      images: post.coverImage ? [post.coverImage] : [],
    },
  }
}

export default async function PostPage({ params }: Props) {
  const post = await prisma.post.findUnique({
    where: { slug: params.slug },
    include: { tags: true },
  })

  if (!post || !post.published) notFound()

  const safeContent = DOMPurify.sanitize(post.content)

  return (
    <article className="max-w-3xl mx-auto px-4 py-12">
      {/* Back */}
      <Link href="/" className="inline-flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400 hover:text-accent-600 dark:hover:text-accent-400 mb-8 transition-colors">
        ← Back
      </Link>

      {/* Tags */}
      <div className="flex flex-wrap gap-2 mb-4">
        {post.tags.map(tag => (
          <Link
            key={tag.id}
            href={`/tags/${tag.slug}`}
            className="px-2.5 py-1 rounded-full text-xs font-medium bg-accent-50 dark:bg-accent-800/20 text-accent-700 dark:text-accent-400 border border-accent-100 dark:border-accent-800/30 hover:bg-accent-100 transition-colors"
          >
            {tag.name}
          </Link>
        ))}
      </div>

      {/* Title */}
      <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4 leading-tight">
        {post.title}
      </h1>

      {/* Meta */}
      <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400 mb-8 pb-8 border-b border-gray-100 dark:border-gray-800">
        {post.publishedAt && <span>{formatDate(post.publishedAt)}</span>}
        <span>·</span>
        <span>{readingTime(post.content)}</span>
      </div>

      {/* Cover image */}
      {post.coverImage && (
        <div className="relative w-full h-64 sm:h-96 rounded-2xl overflow-hidden mb-10">
          <Image src={post.coverImage} alt={post.title} fill className="object-cover" priority />
        </div>
      )}

      {/* Content */}
      <div
        className="prose prose-lg dark:prose-invert max-w-none prose-headings:font-bold prose-a:text-accent-600 dark:prose-a:text-accent-400 prose-img:rounded-xl"
        dangerouslySetInnerHTML={{ __html: safeContent }}
      />
    </article>
  )
}
