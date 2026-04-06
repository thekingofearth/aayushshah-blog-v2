'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'

const links = [
  { href: '/admin',       label: '🏠 Dashboard' },
  { href: '/admin/posts', label: '📝 Posts' },
  { href: '/admin/tags',  label: '🏷️ Tags' },
]

export default function AdminNav() {
  const path = usePathname()

  return (
    <aside className="w-56 min-h-screen bg-gray-900 text-white flex flex-col py-6 px-3 shrink-0">
      <div className="px-3 mb-8">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Admin</p>
        <Link href="/" target="_blank" className="text-sm font-bold text-white hover:text-accent-400 transition-colors">
          Aayush Shah ↗
        </Link>
      </div>

      <nav className="flex-1 space-y-1">
        {links.map(({ href, label }) => {
          const active = path === href || (href !== '/admin' && path.startsWith(href))
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center px-3 py-2 rounded-lg text-sm transition-colors ${
                active
                  ? 'bg-accent-600 text-white font-medium'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
            >
              {label}
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto pt-4 border-t border-gray-800">
        <Link href="/admin/posts/new" className="flex items-center justify-center gap-2 w-full px-3 py-2 rounded-lg bg-accent-600 hover:bg-accent-700 text-white text-sm font-medium transition-colors mb-3">
          + New Post
        </Link>
        <button
          onClick={() => signOut({ callbackUrl: '/admin/login' })}
          className="w-full px-3 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 text-sm transition-colors text-left"
        >
          Sign out
        </button>
      </div>
    </aside>
  )
}
