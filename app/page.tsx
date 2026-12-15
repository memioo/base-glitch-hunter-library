import { prisma } from '@/lib/prisma';
import { MiniKitReady } from '@/components/MiniKitReady';
import Atlas, { type Entry } from '@/components/Atlas';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
export const dynamic = 'force-dynamic';
export const metadata = {
  title: { absolute: 'Glitch Atlas — Map the impossible.' },
  alternates: { canonical: '/' },
};
async function archive(): Promise<Entry[] | null> {
  if (!process.env.DATABASE_URL) return null;
  try {
    const rows = await prisma.glitch.findMany({
      orderBy: { id: 'desc' },
      select: {
        id: true,
        author_address: true,
        created_at: true,
        _count: { select: { votes: true } },
        user: { select: { display_name: true } },
        title: true,
        game_name: true,
        platform: true,
        game_version: true,
        description: true,
        tags: true,
        video_url: true,
        stamp_tx_hash: true,
        stamp_hash: true,
        reproduction_steps: {
          orderBy: { step_number: 'asc' },
          select: { instruction: true },
        },
      },
    });
    return rows.map((r) => ({
      id: String(r.id),
      votes: r._count.votes,
      posted: r.created_at.toISOString().slice(0, 10),
      credit:
        r.user?.display_name ||
        r.author_address.slice(0, 6) + '…' + r.author_address.slice(-4),
      title: r.title,
      game: r.game_name,
      platform: r.platform,
      version: r.game_version || '',
      body: r.description,
      tags: r.tags,
      video: r.video_url,
      tx: r.stamp_tx_hash,
      stampHash: r.stamp_hash,
      authorKey: r.author_address.toLowerCase(),
      steps: r.reproduction_steps.map((s) => s.instruction),
    }));
  } catch (error) {
    console.error('Atlas read failed', error);
    return null;
  }
}
export default async function Home() {
  return (
    <>
      <MiniKitReady />

      <Atlas entries={await archive()} account={<Header />} />
      <Footer />
    </>
  );
}
