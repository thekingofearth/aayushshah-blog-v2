import { prisma } from '@/lib/prisma'
import PostCard from '@/components/PostCard'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const posts = await prisma.post.findMany({
    where: { published: true },
    include: { tags: true },
    orderBy: { publishedAt: 'desc' },
  })

  const tags = await prisma.tag.findMany({ orderBy: { name: 'asc' } })

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      {/* Hero */}
      <div className="mb-12">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-3">
          Hey, I&apos;m Aayush 👋
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400 max-w-xl">
          Welcome to my site — this is all about everything I want to share with you. I hope you find it worthy.
        </p>
      </div>

      {/* Tag filter */}
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-8">
          <Link
            href="/"
            className="px-3 py-1.5 rounded-full text-sm font-medium bg-accent-600 text-white hover:bg-accent-700 transition-colors"
          >
            All
          </Link>
          {tags.map(tag => (
            <Link
              key={tag.id}
              href={`/tags/${tag.slug}`}
              className="px-3 py-1.5 rounded-full text-sm font-medium text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:border-accent-400 dark:hover:border-accent-500 hover:text-accent-600 dark:hover:text-accent-400 transition-colors"
            >
              {tag.name}
            </Link>
          ))}
        </div>
      )}

      {/* Posts grid */}
      {posts.length === 0 ? (
        <div className="text-center py-20 text-gray-400 dark:text-gray-600">
          <p className="text-5xl mb-4">✍️</p>
          <p className="text-lg">No posts yet. Coming soon!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {posts.map(post => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  )
}
