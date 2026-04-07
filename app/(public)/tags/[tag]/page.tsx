import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import PostCard from '@/components/PostCard'
import Link from 'next/link'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

interface Props { params: { tag: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tag = await prisma.tag.findUnique({ where: { slug: params.tag } })
  if (!tag) return {}
  return { title: `${tag.name} posts` }
}

export default async function TagPage({ params }: Props) {
  const tag = await prisma.tag.findUnique({ where: { slug: params.tag } })
  if (!tag) notFound()

  const posts = await prisma.post.findMany({
    where: { published: true, tags: { some: { slug: params.tag } } },
    include: { tags: true },
    orderBy: { publishedAt: 'desc' },
  })

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <Link href="/" className="inline-flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400 hover:text-accent-600 mb-8 block transition-colors">
        ← All posts
      </Link>

      <div className="mb-10">
        <span className="px-3 py-1 rounded-full text-sm font-medium bg-accent-100 dark:bg-accent-800/20 text-accent-700 dark:text-accent-400 border border-accent-200 dark:border-accent-800/30">
          {tag.name}
        </span>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mt-4 mb-2">
          {tag.name} posts
        </h1>
        <p className="text-gray-500 dark:text-gray-400">{posts.length} {posts.length === 1 ? 'post' : 'posts'}</p>
      </div>

      {posts.length === 0 ? (
        <p className="text-gray-400 dark:text-gray-600 text-center py-16">No posts in this category yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {posts.map(post => <PostCard key={post.id} post={post} />)}
        </div>
      )}
    </div>
  )
}
