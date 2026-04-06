import Link from 'next/link'
import Image from 'next/image'
import { formatDate, readingTime } from '@/lib/utils'

interface Tag { id: string; name: string; slug: string }

interface Post {
  id: string
  title: string
  slug: string
  excerpt: string
  coverImage: string | null
  publishedAt: Date | string | null
  content: string
  tags: Tag[]
}

export default function PostCard({ post }: { post: Post }) {
  return (
    <Link href={`/posts/${post.slug}`} className="group block">
      <article className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden shadow-sm border border-gray-100 dark:border-gray-800 hover:shadow-md transition-all duration-300 hover:-translate-y-1 h-full flex flex-col">
        {post.coverImage ? (
          <div className="relative h-48 w-full overflow-hidden">
            <Image
              src={post.coverImage}
              alt={post.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </div>
        ) : (
          <div className="h-48 bg-gradient-to-br from-accent-100 to-accent-50 dark:from-gray-800 dark:to-gray-700 flex items-center justify-center">
            <span className="text-4xl">✍️</span>
          </div>
        )}

        <div className="p-5 flex flex-col flex-1">
          {/* Tags */}
          <div className="flex flex-wrap gap-2 mb-3">
            {post.tags.map(tag => (
              <span
                key={tag.id}
                className="px-2 py-0.5 text-xs font-medium rounded-full bg-accent-50 dark:bg-accent-800/20 text-accent-700 dark:text-accent-400 border border-accent-100 dark:border-accent-800/30"
              >
                {tag.name}
              </span>
            ))}
          </div>

          {/* Title */}
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-2 group-hover:text-accent-600 dark:group-hover:text-accent-400 transition-colors line-clamp-2">
            {post.title}
          </h2>

          {/* Excerpt */}
          <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-3 flex-1">
            {post.excerpt}
          </p>

          {/* Meta */}
          <div className="flex items-center gap-2 mt-4 text-xs text-gray-400 dark:text-gray-500">
            {post.publishedAt && (
              <span>{formatDate(post.publishedAt)}</span>
            )}
            <span>·</span>
            <span>{readingTime(post.content)}</span>
          </div>
        </div>
      </article>
    </Link>
  )
}
