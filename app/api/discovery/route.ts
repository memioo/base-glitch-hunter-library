import { prisma } from '@/lib/prisma';
import nacl from 'tweetnacl';
import bs58 from 'bs58';
import { cluster, sha } from '@/lib/solana';
import { message, validClaim, grade, type Claim } from '@/lib/discovery';

const fail = (status: number) => Response.json({ ok: false }, { status });
export async function GET(req: Request) {
  const id = Number(new URL(req.url).searchParams.get('id'));
  if (!Number.isSafeInteger(id) || id <= 0) return fail(400);
  const e = await prisma.glitch.findUnique({
    where: { id },
    select: {
      stamp_hash: true,
      solana_cluster: true,
      stamp_payload: true,
      proof_verified: true,
      stamp_tx_hash: true,
      stamped_at: true,
      discoveryReviews: { orderBy: { id: 'asc' } },
    },
  });
  if (!e) return fail(404);
  return Response.json(
    {
      ...e,
      discoveryReviews: e.discoveryReviews.map((r) => ({
        ...r,
        expires: Number(r.expires),
        message: message(
          id,
          e.stamp_hash!,
          {
            ...r,
            expires: Number(r.expires),
          },
          e.solana_cluster,
        ),
      })),
    },
    {
      headers: {
        'Content-Disposition': 'attachment; filename="atlas-' + id + '.json"',
      },
    },
  );
}
export async function POST(req: Request) {
  try {
    const {
      id,
      claim,
      signature,
    }: { id: number; claim: Claim; signature: string } = await req.json();
    if (
      !Number.isSafeInteger(id) ||
      id <= 0 ||
      typeof signature !== 'string' ||
      signature.length > 88
    )
      return fail(400);
    const e = await prisma.glitch.findUnique({
      where: { id },
      include: { discoveryReviews: { orderBy: { id: 'asc' } } },
    });
    if (
      !e?.proof_verified ||
      !e.stamp_hash ||
      !e.stamp_payload ||
      e.solana_cluster !== cluster ||
      (await sha(e.stamp_payload)) !== e.stamp_hash ||
      !validClaim(claim, e.author_address, Date.now(), cluster)
    )
      return fail(403);
    const rows = e.discoveryReviews;
    if ((rows.at(-1)?.id || 0) !== claim.previous) return fail(409);
    const { action, details, url, previous, signer, expires } = claim;
    if (action === 'review') {
      const reviewers = (process.env.SOLANA_REVIEWERS || '')

        .split(',')
        .map((s) => s.trim());
      if (
        !reviewers.includes(signer) ||
        grade(
          rows.map((r) => ({ ...r, created: r.created.toISOString() })),
          true,
        ).wins < 2 ||
        rows.some((r) => r.signer === signer && r.action !== 'review')
      )
        return fail(403);
    }
    const pub = bs58.decode(signer),
      sig = bs58.decode(signature);
    if (
      pub.length !== 32 ||
      sig.length !== 64 ||
      !nacl.sign.detached.verify(
        new TextEncoder().encode(message(id, e.stamp_hash, claim, cluster)),
        sig,
        pub,
      )
    )
      return fail(403);
    await prisma.discoveryReview.create({
      data: {
        glitchId: id,
        action,
        details,
        url,
        previous,
        signer,
        expires: BigInt(expires),
        signature,
      },
    });
    return Response.json({ ok: true });
  } catch {
    return fail(409);
  }
}
