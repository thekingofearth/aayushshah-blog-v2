'use client'

import { useEffect, useState } from 'react'

interface Tag { id: string; name: string; slug: string; _count?: { posts: number } }

export default function AdminTagsPage() {
  const [tags, setTags] = useState<Tag[]>([])
  const [newTag, setNewTag] = useState('')
  const [editId, setEditId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [loading, setLoading] = useState(false)

  async function loadTags() {
    const res = await fetch('/api/tags')
    const data = await res.json()
    setTags(data)
  }

  useEffect(() => { loadTags() }, [])

  async function createTag(e: React.FormEvent) {
    e.preventDefault()
    if (!newTag.trim()) return
    setLoading(true)
    await fetch('/api/tags', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newTag.trim() }),
    })
    setNewTag('')
    await loadTags()
    setLoading(false)
  }

  async function updateTag(id: string) {
    await fetch(`/api/tags/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: editName }),
    })
    setEditId(null)
    await loadTags()
  }

  async function deleteTag(id: string, name: string) {
    if (!confirm(`Delete tag "${name}"? It will be removed from all posts.`)) return
    await fetch(`/api/tags/${id}`, { method: 'DELETE' })
    await loadTags()
  }

  return (
    <div className="p-8 max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Tags</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{tags.length} tags</p>
      </div>

      {/* Create tag */}
      <form onSubmit={createTag} className="flex gap-3 mb-8">
        <input
          type="text"
          value={newTag}
          onChange={e => setNewTag(e.target.value)}
          placeholder="New tag name"
          className="flex-1 px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-accent-500 text-sm"
        />
        <button
          type="submit"
          disabled={loading || !newTag.trim()}
          className="px-4 py-2 bg-accent-600 hover:bg-accent-700 text-white rounded-xl text-sm font-medium transition-colors disabled:opacity-50"
        >
          {loading ? '...' : 'Create'}
        </button>
      </form>

      {/* Tags list */}
      {tags.length === 0 ? (
        <p className="text-gray-400 dark:text-gray-600 text-center py-10">No tags yet. Create one above.</p>
      ) : (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden">
          {tags.map((tag, i) => (
            <div
              key={tag.id}
              className={`flex items-center gap-3 px-5 py-3.5 ${i < tags.length - 1 ? 'border-b border-gray-50 dark:border-gray-800/50' : ''}`}
            >
              {editId === tag.id ? (
                <>
                  <input
                    type="text"
                    value={editName}
                    onChange={e => setEditName(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && updateTag(tag.id)}
                    autoFocus
                    className="flex-1 px-2.5 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-accent-500"
                  />
                  <button onClick={() => updateTag(tag.id)} className="text-xs text-accent-600 dark:text-accent-400 font-medium hover:underline">Save</button>
                  <button onClick={() => setEditId(null)} className="text-xs text-gray-400 hover:text-gray-600">Cancel</button>
                </>
              ) : (
                <>
                  <span className="flex-1 text-sm font-medium text-gray-900 dark:text-white">{tag.name}</span>
                  <span className="text-xs text-gray-400 dark:text-gray-500 font-mono">/{tag.slug}</span>
                  <button
                    onClick={() => { setEditId(tag.id); setEditName(tag.name) }}
                    className="text-xs text-accent-600 dark:text-accent-400 font-medium hover:underline"
                  >
                    Rename
                  </button>
                  <button
                    onClick={() => deleteTag(tag.id, tag.name)}
                    className="text-xs text-red-400 hover:text-red-600 font-medium"
                  >
                    Delete
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
