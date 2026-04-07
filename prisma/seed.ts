import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const email = process.env.ADMIN_EMAIL || 'aayushshah128@gmail.com'
  const password = process.env.ADMIN_PASSWORD || 'ChangeMe@2026!'

  const hashed = await bcrypt.hash(password, 12)

  const user = await prisma.user.upsert({
    where: { email },
    update: { password: hashed },
    create: { email, password: hashed },
  })
  console.log(`Admin user ready: ${user.email}`)

  // Seed some starter tags
  const tagData = [
    { name: 'Travel',      slug: 'travel' },
    { name: 'Life',        slug: 'life' },
    { name: 'Tech',        slug: 'tech' },
    { name: 'Reflections', slug: 'reflections' },
  ]

  for (const t of tagData) {
    await prisma.tag.upsert({ where: { slug: t.slug }, update: {}, create: t })
    console.log(`Tag ready: ${t.name}`)
  }

  // Seed the existing "Lost and Found" post
  const travelTag = await prisma.tag.findUnique({ where: { slug: 'travel' } })
  if (travelTag) {
    await prisma.post.upsert({
      where: { slug: 'lost-and-found' },
      update: {},
      create: {
        title: 'Lost and Found',
        slug: 'lost-and-found',
        excerpt: 'An ofbeat blog on my recent travel experiences and how it changed my thinking about travelling.',
        content: `<p>A Chinese proverb I faintly remember goes like this: A man can never jump into the same river twice, for it is never the same river again, nor the same man.</p>
<p>Reflecting on it, I can draw a similar analogy with traveling. Traveling is an acquired taste for me. I was not someone who looked forward to journeys and trips. But moving to a new city for work and eventually going on a few trips changed my perspective. There is so much to learn and discover when visiting new places.</p>`,
        published: true,
        publishedAt: new Date(),
        tags: { connect: [{ id: travelTag.id }] },
      },
    })
    console.log('Seeded post: Lost and Found')
  }

  console.log('Seed complete!')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })
