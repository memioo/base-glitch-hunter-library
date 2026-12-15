import { prisma } from '@/lib/prisma';
import { checkNetwork, rpc, receiptMatches } from '@/lib/solanaReceipt';
import { cluster, payload, sha } from '@/lib/solana';
import bs58 from 'bs58';
import { NextRequest } from 'next/server';
import { checkRateLimit, getRateLimitKey } from '@/lib/rateLimit';
const fail = (status: number) => Response.json({ ok: false }, { status });
export async function GET() {
  try {
    if (!process.env.DATABASE_URL) return fail(503);
    await prisma.glitch.findFirst({ select: { solana_cluster: true } });
    await checkNetwork();
    const { value } = await rpc('getLatestBlockhash', [
      { commitment: 'confirmed' },
    ]);
    return Response.json(
      { cluster, blockhash: value.blockhash },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch {
    return fail(503);
  }
}
export async function POST(req: NextRequest) {
  if (
    !checkRateLimit(getRateLimitKey(req, 'solana-record'), {
      limit: 100,
      windowMs: 60000,
    }).success
  )
    return fail(429);
  let d, signature, stamp;
  try {
    const data = await req.json();
    d = data.record;
    signature = data.signature;
    stamp = payload(d);
    if (
      typeof signature !== 'string' ||
      signature.length > 88 ||
      d.author.length > 44 ||
      bs58.decode(d.author).length !== 32 ||
      bs58.decode(signature).length !== 64
    )
      return fail(400);
  } catch {
    return fail(400);
  }
  try {
    const hash = await sha(stamp);
    await checkNetwork();
    const receipt = await rpc('getTransaction', [
      signature,
      {
        encoding: 'base64',
        commitment: 'finalized',
        maxSupportedTransactionVersion: 0,
      },
    ]);
    if (receipt === null) return fail(202);
    if (!receiptMatches(receipt, d.author, hash, signature)) return fail(422);
    const existing = await prisma.glitch.findUnique({
      where: { stamp_hash: hash },
    });
    if (existing)
      return existing.stamp_tx_hash === signature
        ? Response.json({ id: existing.id })
        : fail(409);
    const item = await prisma.glitch.create({
      data: {
        title: d.title,
        game_name: d.game,
        platform: d.platform,
        game_version: d.version,
        description: d.body,
        video_url: d.video || null,
        tags: '',
        author_address: d.author,
        onchain_glitch_id: 0,
        content_hash: hash,
        stamp_payload: stamp,
        stamp_hash: hash,
        stamp_tx_hash: signature,
        proof_verified: true,
        solana_cluster: cluster,
        stamped_at: new Date(receipt.blockTime * 1000),
        reproduction_steps: {
          create: d.steps.map((instruction: string, i: number) => ({
            instruction,
            step_number: i + 1,
          })),
        },
      },
    });
    return Response.json({ id: item.id }, { status: 201 });
  } catch {
    return fail(503);
  }
}
