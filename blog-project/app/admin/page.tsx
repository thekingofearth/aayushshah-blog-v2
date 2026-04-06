import { prisma } from '@/lib/prisma'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function AdminDashboard() {
  const [totalPosts, draftPosts, totalTags] = await Promise.all([
    prisma.post.count({ where: { published: true } }),
    prisma.post.count({ where: { published: false } }),
    prisma.tag.count(),
  ])

  const recentPosts = await prisma.post.findMany({
    take: 5,
    orderBy: { updatedAt: 'desc' },
    include: { tags: true },
  })

  const stats = [
    { label: 'Published', value: totalPosts, color: 'bg-green-500' },
    { label: 'Drafts',    value: draftPosts,  color: 'bg-yellow-500' },
    { label: 'Tags',      value: totalTags,   color: 'bg-accent-500' },
  ]

  return (
    <div className="p-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Welcome back, Aayush</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {stats.map(({ label, value, color }) => (
          <div key={label} className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-100 dark:border-gray-800">
            <div className={`w-2 h-2 rounded-full ${color} mb-3`} />
            <p className="text-3xl font-bold text-gray-900 dark:text-white">{value}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="flex gap-3 mb-8">
        <Link href="/admin/posts/new" className="px-4 py-2 bg-accent-600 hover:bg-accent-700 text-white rounded-lg text-sm font-medium transition-colors">
          + New Post
        </Link>
        <Link href="/admin/posts" className="px-4 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
          View all posts
        </Link>
        <Link href="/admin/tags" className="px-4 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
          Manage tags
        </Link>
      </div>

      {/* Recent posts */}
      {recentPosts.length > 0 && (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800">
          <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-800">
            <h2 className="font-semibold text-gray-900 dark:text-white text-sm">Recent Posts</h2>
          </div>
          <ul>
            {recentPosts.map((post, i) => (
              <li key={post.id} className={`px-5 py-3.5 flex items-center justify-between ${i < recentPosts.length - 1 ? 'border-b border-gray-50 dark:border-gray-800' : ''}`}>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{post.title}</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                    {post.tags.map(t => t.name).join(', ')} · {post.updatedAt.toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${post.published ? 'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400' : 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400'}`}>
                    {post.published ? 'Live' : 'Draft'}
                  </span>
                  <Link href={`/admin/posts/${post.id}`} className="text-xs text-accent-600 dark:text-accent-400 hover:underline">
                    Edit
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
