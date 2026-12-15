export const cluster =
  process.env.NEXT_PUBLIC_SOLANA_CLUSTER === 'mainnet-beta'
    ? 'mainnet-beta'
    : 'devnet';
export const chain = cluster === 'devnet' ? 'solana:devnet' : 'solana:mainnet';
export const memoProgram = 'MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr';
export const explorer = (signature: string, net: string) =>
  'https://explorer.solana.com/tx/' +
  encodeURIComponent(signature) +
  '?cluster=' +
  encodeURIComponent(net);
export type RecordInput = {
  title: string;
  game: string;
  platform: string;
  version: string;
  video: string;
  body: string;
  steps: string[];
  clip: string;
  author: string;
};
export function payload(d: RecordInput) {
  if (
    !d ||
    ![d.title, d.game, d.platform, d.version].every(
      (s) => typeof s === 'string' && s.trim() && s.length <= 150,
    ) ||
    typeof d.body !== 'string' ||
    !d.body.trim() ||
    d.body.length > 4000 ||
    typeof d.video !== 'string' ||
    d.video.length > 500 ||
    typeof d.clip !== 'string' ||
    (d.clip && !/^[a-f0-9]{64}$/.test(d.clip)) ||
    (!d.video && !d.clip) ||
    typeof d.author !== 'string' ||
    !Array.isArray(d.steps) ||
    !d.steps.length ||
    d.steps.length > 40 ||
    d.steps.some((s) => typeof s !== 'string' || !s.trim() || s.length > 600)
  )
    throw Error('Invalid record');
  if (d.video) {
    const u = new URL(d.video);
    if (u.protocol !== 'https:' || u.username || u.password)
      throw Error('HTTPS only');
  }
  return JSON.stringify([
    'atlas/solana/v1',
    d.title,
    d.game,
    d.platform,
    d.version,
    d.video,
    d.body,
    d.steps,
    d.clip,
    d.author,
    cluster,
  ]);
}
export const memo = (hash: string) =>
  'Glitch Atlas / ' + cluster + ' / sha256:' + hash;
export async function sha(input: string | ArrayBuffer) {
  const digest = await crypto.subtle.digest(
    'SHA-256',
    typeof input === 'string' ? new TextEncoder().encode(input) : input,
  );
  return Array.from(new Uint8Array(digest), (v) =>
    v.toString(16).padStart(2, '0'),
  ).join('');
}
