import { prisma } from '@/lib/prisma';
import { verifyMessage, isHex } from 'viem';
import { message, validClaim, grade, type Claim } from '@/lib/discovery';
import { computeStampHash } from '@/lib/stamp';
const fail = (status: number) => Response.json({ ok: false }, { status });
export async function GET(req: Request) {
  const id = Number(new URL(req.url).searchParams.get('id'));
  if (!Number.isSafeInteger(id) || id <= 0) return fail(400);
  const e = await prisma.glitch.findUnique({
    where: { id },
    select: {
      stamp_hash: true,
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
        message: message(id, e.stamp_hash!, {
          ...r,
          expires: Number(r.expires),
        }),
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
    }: { id: number; claim: Claim; signature: `0x${string}` } =
      await req.json();
    if (
      !Number.isSafeInteger(id) ||
      id <= 0 ||
      !isHex(signature) ||
      signature.length !== 132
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
      computeStampHash(e.stamp_payload) !== e.stamp_hash ||
      !validClaim(claim, e.author_address, Date.now())
    )
      return fail(403);
    const rows = e.discoveryReviews;
    if ((rows.at(-1)?.id || 0) !== claim.previous) return fail(409);
    const { action, details, url, previous, signer, expires } = claim;
    if (action === 'review') {
      const reviewers = (process.env.ATLAS_REVIEWERS || '')
        .toLowerCase()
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
    if (
      !(await verifyMessage({
        address: signer as `0x${string}`,
        message: message(id, e.stamp_hash, claim),
        signature,
      }))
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
