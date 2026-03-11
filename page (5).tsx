import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getUser } from '@/lib/auth'

export async function GET() {
  const user = await getUser()
  if (!user) {
    return NextResponse.json({ error: 'Niet ingelogd' }, { status: 401 })
  }
  
  const chatbots = await prisma.chatbot.findMany({
    where: { userId: user.userId as string },
    orderBy: { createdAt: 'desc' }
  })
  
  return NextResponse.json(chatbots)
}

export async function POST(req: NextRequest) {
  const user = await getUser()
  if (!user) {
    return NextResponse.json({ error: 'Niet ingelogd' }, { status: 401 })
  }
  
  const { name, websiteUrl } = await req.json()
  
  const count = await prisma.chatbot.count({
    where: { userId: user.userId as string }
  })
  
  if (count >= 1) {
    return NextResponse.json({ error: 'Gratis limiet bereikt' }, { status: 403 })
  }
  
  const chatbot = await prisma.chatbot.create({
    data: {
      name,
      websiteUrl,
      userId: user.userId as string
    }
  })
  
  return NextResponse.json(chatbot)
}
