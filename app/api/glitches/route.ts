import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const searchParams = new URL(request.url).searchParams;
    const limit = parseInt(searchParams.get('limit') || '20');

    const glitches = await prisma.glitch.findMany({
      take: limit,
      orderBy: {
        created_at: 'desc',
      },
    });

    return NextResponse.json(glitches);
  } catch (error) {
    console.error('Error fetching glitches:', error);
    return NextResponse.json(
      { error: 'Failed to fetch glitches' },
      { status: 500 },
    );
  }
}

export async function POST() {
  return NextResponse.json(
    { error: 'Use /api/solana for signed submissions' },
    { status: 410 },
  );
}
