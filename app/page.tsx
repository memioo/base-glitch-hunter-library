import { prisma } from '@/lib/prisma';
import { cluster } from '@/lib/solana';
import { type Entry } from '@/components/Atlas';
import LiveAtlas from '@/components/LiveAtlas';
import { grade } from '@/lib/discovery';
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
      where: { OR: [{ solana_cluster: null }, { solana_cluster: cluster }] },
      orderBy: { id: 'desc' },
      select: {
        id: true,
        author_address: true,
        solana_cluster: true,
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
        proof_verified: true,
        stamp_payload: true,
        stamped_at: true,
        discoveryReviews: {
          orderBy: { id: 'asc' },
          select: {
            id: true,
            signer: true,
            created: true,
            action: true,
            url: true,
            details: true,
          },
        },
        reproduction_steps: {
          orderBy: { step_number: 'asc' },
          select: { instruction: true },
        },
      },
    });
    return rows.map((r) => {
      const reports = r.discoveryReviews.map((v) => ({
        ...v,
        created: v.created.toISOString(),
      }));
      return {
        reports,
        net: r.solana_cluster,
        finish: grade(reports, r.proof_verified).level,
        verified: r.proof_verified
          ? r.stamped_at?.toISOString().slice(0, 19).replace('T', ' ')
          : undefined,
        v2: !!r.stamp_payload,
        clip: r.stamp_payload
          ? JSON.parse(r.stamp_payload)[8] || undefined
          : undefined,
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
        authorKey: r.solana_cluster
          ? r.author_address
          : r.author_address.toLowerCase(),
        steps: r.reproduction_steps.map((s) => s.instruction),
      };
    });
  } catch (error) {
    console.error('Atlas read failed', error);
    return null;
  }
}
export default async function Home() {
  return (
    <>
      <LiveAtlas entries={await archive()} />
      <Footer />
    </>
  );
}
