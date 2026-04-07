'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import ImageUpload from '@/components/ImageUpload'
import { toSlug } from '@/lib/utils'

// TipTap must be loaded client-side only
const Editor = dynamic(() => import('@/components/Editor'), { ssr: false, loading: () => <div className="h-64 bg-gray-50 dark:bg-gray-800 rounded-xl animate-pulse" /> })

interface Tag { id: string; name: string }

interface PostData {
  id?: string
  title: string
  slug: string
  excerpt: string
  content: string
  coverImage: string
  published: boolean
  tagIds: string[]
}

export default function PostEditor({ post }: { post?: PostData }) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [tags, setTags] = useState<Tag[]>([])

  const [title,      setTitle]      = useState(post?.title      || '')
  const [slug,       setSlug]       = useState(post?.slug       || '')
  const [excerpt,    setExcerpt]    = useState(post?.excerpt    || '')
  const [content,    setContent]    = useState(post?.content    || '')
  const [coverImage, setCoverImage] = useState(post?.coverImage || '')
  const [published,  setPublished]  = useState(post?.published  || false)
  const [tagIds,     setTagIds]     = useState<string[]>(post?.tagIds || [])
  const [slugEdited, setSlugEdited] = useState(!!post)

  useEffect(() => {
    fetch('/api/tags').then(r => r.json()).then(setTags)
  }, [])

  // Auto-generate slug from title (unless manually edited)
  useEffect(() => {
    if (!slugEdited && title) setSlug(toSlug(title))
  }, [title, slugEdited])

  function toggleTag(id: string) {
    setTagIds(prev => prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id])
  }

  async function save(publish?: boolean) {
    setSaving(true)
    const body = {
      title, slug, excerpt, content, coverImage,
      published: publish !== undefined ? publish : published,
      tagIds,
    }

    const url    = post?.id ? `/api/posts/${post.id}` : '/api/posts'
    const method = post?.id ? 'PUT' : 'POST'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })

    if (res.ok) {
      const saved = await res.json()
      router.push(`/admin/posts/${saved.id}`)
      router.refresh()
    } else {
      alert('Failed to save. Please try again.')
    }
    setSaving(false)
  }

  return (
    <div className="p-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{post ? 'Edit Post' : 'New Post'}</h1>
          {post && (
            <span className={`mt-1 inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${published ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400' : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400'}`}>
              {published ? 'Live' : 'Draft'}
            </span>
          )}
        </div>

        <div className="flex gap-2">
          <button onClick={() => save(false)} disabled={saving} className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50">
            {saving ? 'Saving…' : 'Save Draft'}
          </button>
          <button onClick={() => save(true)} disabled={saving} className="px-4 py-2 bg-accent-600 hover:bg-accent-700 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50">
            {saving ? 'Publishing…' : 'Publish'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-5">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Title *</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Post title"
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-accent-500 text-sm"
            />
          </div>

          {/* Slug */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Slug</label>
            <input
              type="text"
              value={slug}
              onChange={e => { setSlug(e.target.value); setSlugEdited(true) }}
              placeholder="post-slug"
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-accent-500 text-sm font-mono"
            />
          </div>

          {/* Excerpt */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Excerpt</label>
            <textarea
              value={excerpt}
              onChange={e => setExcerpt(e.target.value)}
              placeholder="A short description shown on the card…"
              rows={3}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-accent-500 text-sm resize-none"
            />
          </div>

          {/* Editor */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Content *</label>
            <Editor content={content} onChange={setContent} />
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          {/* Cover image */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-4">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Cover Image</h3>
            <ImageUpload value={coverImage} onChange={setCoverImage} />
          </div>

          {/* Tags */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-4">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Tags</h3>
            {tags.length === 0 ? (
              <p className="text-xs text-gray-400">No tags yet. <a href="/admin/tags" className="text-accent-600 hover:underline">Create some.</a></p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {tags.map(tag => (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => toggleTag(tag.id)}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                      tagIds.includes(tag.id)
                        ? 'bg-accent-600 border-accent-600 text-white'
                        : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-accent-400'
                    }`}
                  >
                    {tag.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Danger zone */}
          {post && (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-4">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Visibility</h3>
              <button
                type="button"
                onClick={() => { setPublished(p => !p); save(!published) }}
                disabled={saving}
                className={`w-full py-2 rounded-lg text-sm font-medium transition-colors ${
                  published
                    ? 'bg-yellow-50 dark:bg-yellow-900/10 text-yellow-700 dark:text-yellow-400 hover:bg-yellow-100 border border-yellow-200 dark:border-yellow-800/30'
                    : 'bg-green-50 dark:bg-green-900/10 text-green-700 dark:text-green-400 hover:bg-green-100 border border-green-200 dark:border-green-800/30'
                }`}
              >
                {published ? 'Unpublish (move to draft)' : 'Publish now'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
