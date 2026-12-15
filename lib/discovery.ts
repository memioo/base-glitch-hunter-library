export const actions = ['reproduced', 'failed', 'challenge', 'review'] as const;
export type Report = {
  id: number;
  signer: string;
  action: string;
  details: string;
  url: string;
  created: string;
};
export type Claim = {
  signer: string;
  action: string;
  details: string;
  url: string;
  previous: number;
  expires: number;
};
export function message(
  id: number,
  stamp: string,
  c: Claim,
  net?: string | null,
) {
  return [
    'Glitch Atlas / Public discovery review v1',
    net ? 'Solana ' + net : 'Base 8453',
    'Record ' + id,
    'Stamp ' + stamp,
    JSON.stringify([
      c.signer,
      c.action,
      c.details,
      c.url,
      c.previous,
      c.expires,
    ]),
  ].join('\n');
}
export function validClaim(
  c: Claim,
  author: string,
  now: number,
  net?: string | null,
) {
  if (
    !c ||
    typeof c.signer !== 'string' ||
    (net
      ? !/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(c.signer) || author === c.signer
      : !/^0x[a-f0-9]{40}$/.test(c.signer) ||
        author.toLowerCase() === c.signer) ||
    !actions.some((a) => a === c.action) ||
    typeof c.details !== 'string' ||
    c.details.trim().length < 4 ||
    c.details.length > 600 ||
    typeof c.url !== 'string' ||
    c.url.length > 500 ||
    !Number.isSafeInteger(c.previous) ||
    !Number.isSafeInteger(c.expires) ||
    c.expires < now ||
    c.expires > now + 600000
  )
    return false;
  try {
    const url = new URL(c.url);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
}
export function grade(rows: Report[], stamped: boolean) {
  const attempts = new Map<string, string>();
  const reviews = new Set<string>();
  let challenge = false;
  for (const r of rows) {
    if (r.action === 'challenge') {
      challenge = true;
      reviews.clear();
    } else if (r.action === 'review') {
      reviews.add(r.signer);
    } else {
      attempts.set(r.signer, r.action);
      reviews.delete(r.signer);
    }
  }
  const wins = [...attempts.values()].filter((v) => v === 'reproduced').length;
  const judges = [...reviews].filter((v) => !attempts.has(v)).length;
  const gold = stamped && wins >= 2 && judges >= 2;
  return {
    wins,
    judges,
    disputed: challenge && !gold,
    level: gold ? 3 : wins >= 2 ? 2 : wins,
  };
}
