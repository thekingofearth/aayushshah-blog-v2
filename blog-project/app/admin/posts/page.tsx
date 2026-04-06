'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import DeleteModal from '@/components/DeleteModal'
import { formatDate } from '@/lib/utils'

interface Tag { id: string; name: string }
interface Post { id: string; title: string; slug: string; published: boolean; publishedAt: string | null; updatedAt: string; tags: Tag[] }

export default function AdminPostsPage() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [deleteTarget, setDeleteTarget] = useState<Post | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [toggling, setToggling] = useState<string | null>(null)

  async function loadPosts() {
    const res = await fetch('/api/posts?all=true')
    const data = await res.json()
    setPosts(data)
    setLoading(false)
  }

  useEffect(() => { loadPosts() }, [])

  async function togglePublish(post: Post) {
    setToggling(post.id)
    await fetch(`/api/posts/${post.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ published: !post.published }),
    })
    await loadPosts()
    setToggling(null)
  }

  async function deletePost() {
    if (!deleteTarget) return
    setDeleting(true)
    await fetch(`/api/posts/${deleteTarget.id}`, { method: 'DELETE' })
    setDeleting(false)
    setDeleteTarget(null)
    await loadPosts()
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Posts</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{posts.length} total</p>
        </div>
        <Link href="/admin/posts/new" className="px-4 py-2 bg-accent-600 hover:bg-accent-700 text-white rounded-lg text-sm font-medium transition-colors">
          + New Post
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-6 h-6 border-2 border-accent-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-20 text-gray-400 dark:text-gray-600">
          <p className="text-4xl mb-4">📝</p>
          <p>No posts yet. <Link href="/admin/posts/new" className="text-accent-600 hover:underline">Create your first post.</Link></p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                <th className="text-left px-5 py-3 font-medium text-gray-500 dark:text-gray-400">Title</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400 hidden sm:table-cell">Tags</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Status</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400 hidden md:table-cell">Date</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {posts.map((post, i) => (
                <tr key={post.id} className={`${i < posts.length - 1 ? 'border-b border-gray-50 dark:border-gray-800/50' : ''} hover:bg-gray-50/50 dark:hover:bg-gray-800/20 transition-colors`}>
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-gray-900 dark:text-white line-clamp-1">{post.title}</p>
                    <p className="text-xs text-gray-400 mt-0.5">/{post.slug}</p>
                  </td>
                  <td className="px-4 py-3.5 hidden sm:table-cell">
                    <div className="flex flex-wrap gap-1">
                      {post.tags.map(t => (
                        <span key={t.id} className="px-1.5 py-0.5 rounded text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400">{t.name}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <button
                      onClick={() => togglePublish(post)}
                      disabled={toggling === post.id}
                      className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                        post.published
                          ? 'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400 hover:bg-green-200'
                          : 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 hover:bg-yellow-200'
                      } disabled:opacity-50`}
                    >
                      {toggling === post.id ? '...' : post.published ? 'Live' : 'Draft'}
                    </button>
                  </td>
                  <td className="px-4 py-3.5 hidden md:table-cell text-gray-500 dark:text-gray-400 text-xs">
                    {post.publishedAt ? formatDate(post.publishedAt) : '—'}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2 justify-end">
                      <Link href={`/posts/${post.slug}`} target="_blank" className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-xs" title="View live">↗</Link>
                      <Link href={`/admin/posts/${post.id}`} className="text-accent-600 dark:text-accent-400 hover:underline text-xs font-medium">Edit</Link>
                      <button onClick={() => setDeleteTarget(post)} className="text-red-400 hover:text-red-600 text-xs font-medium">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {deleteTarget && (
        <DeleteModal
          title={deleteTarget.title}
          onConfirm={deletePost}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      )}
    </div>
  )
}
