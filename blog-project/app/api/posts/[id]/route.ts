import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { toSlug } from '@/lib/utils'

// GET /api/posts/[id] — fetch by id or slug (public)
export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const post = await prisma.post.findFirst({
    where: { OR: [{ id: params.id }, { slug: params.id }] },
    include: { tags: true },
  })
  if (!post) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(post)
}

// PUT /api/posts/[id] — full update (admin only)
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const { title, excerpt, content, coverImage, published, tagIds } = body

  const existing = await prisma.post.findUnique({ where: { id: params.id }, include: { tags: true } })
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const wasPublished = existing.published
  const nowPublished = published ?? existing.published

  const post = await prisma.post.update({
    where: { id: params.id },
    data: {
      title: title ?? existing.title,
      slug:  title ? toSlug(title) : existing.slug,
      excerpt: excerpt ?? existing.excerpt,
      content: content ?? existing.content,
      coverImage: coverImage !== undefined ? coverImage : existing.coverImage,
      published: nowPublished,
      publishedAt: !wasPublished && nowPublished ? new Date() : existing.publishedAt,
      tags: tagIds !== undefined
        ? { set: [], connect: tagIds.map((id: string) => ({ id })) }
        : undefined,
    },
    include: { tags: true },
  })

  return NextResponse.json(post)
}

// PATCH /api/posts/[id] — toggle publish status (admin only)
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const existing = await prisma.post.findUnique({ where: { id: params.id } })
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const nowPublished = body.published ?? !existing.published

  const post = await prisma.post.update({
    where: { id: params.id },
    data: {
      published: nowPublished,
      publishedAt: !existing.published && nowPublished ? new Date() : existing.publishedAt,
    },
  })

  return NextResponse.json(post)
}

// DELETE /api/posts/[id] — delete post (admin only)
export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  await prisma.post.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}
