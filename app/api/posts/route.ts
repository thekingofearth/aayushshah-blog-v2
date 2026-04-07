import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { toSlug } from '@/lib/utils'

// GET /api/posts — returns published posts (public) or all posts (admin with ?all=true)
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const all = searchParams.get('all') === 'true'
  const tag = searchParams.get('tag')

  if (all) {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const posts = await prisma.post.findMany({
    where: {
      ...(all ? {} : { published: true }),
      ...(tag ? { tags: { some: { slug: tag } } } : {}),
    },
    include: { tags: true },
    orderBy: { publishedAt: 'desc' },
  })

  return NextResponse.json(posts)
}

// POST /api/posts — create a new post (admin only)
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const { title, excerpt, content, coverImage, published, tagIds } = body

  if (!title || !content) {
    return NextResponse.json({ error: 'Title and content are required' }, { status: 400 })
  }

  const slug = toSlug(title)

  const post = await prisma.post.create({
    data: {
      title,
      slug,
      excerpt: excerpt || '',
      content,
      coverImage: coverImage || null,
      published: published || false,
      publishedAt: published ? new Date() : null,
      tags: tagIds?.length ? { connect: tagIds.map((id: string) => ({ id })) } : undefined,
    },
    include: { tags: true },
  })

  return NextResponse.json(post, { status: 201 })
}
