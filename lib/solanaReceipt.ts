import { VersionedTransaction, PublicKey } from '@solana/web3.js';
import bs58 from 'bs58';
import nacl from 'tweetnacl';
import { cluster, memoProgram, memo } from './solana';
export async function rpc(method: string, params: unknown[] = []) {
  const res = await fetch(
    process.env.SOLANA_RPC_URL || 'https://api.' + cluster + '.solana.com',
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
    },
  );
  const data = await res.json();
  if (!res.ok || data.error || data.result === undefined)
    throw Error('Solana RPC unavailable');
  return data.result;
}
export async function checkNetwork() {
  const genesis = await rpc('getGenesisHash');
  if (
    genesis !==
    (cluster === 'devnet'
      ? 'EtWTRABZaYq6iMfeYKouRu166VU2xqa1wcaWoxPkrZBG'
      : '5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d')
  )
    throw Error('Wrong cluster');
}
export function receiptMatches(
  r: {
    meta: { err: unknown };
    blockTime: number;
    transaction: [string, string];
  },
  author: string,
  hash: string,
  signature: string,
) {
  try {
    if (
      r.meta?.err !== null ||
      !Number.isSafeInteger(r.blockTime) ||
      r.blockTime <= 0 ||
      r.transaction[1] !== 'base64'
    )
      return false;
    const tx = VersionedTransaction.deserialize(
      Buffer.from(r.transaction[0], 'base64'),
    );
    const m = tx.message;
    const owner = new PublicKey(author);
    if (
      !owner.equals(m.staticAccountKeys[0]) ||
      m.header.numRequiredSignatures !== 1 ||
      bs58.encode(tx.signatures[0]) !== signature ||
      !nacl.sign.detached.verify(
        m.serialize(),
        tx.signatures[0],
        owner.toBytes(),
      )
    )
      return false;
    const list = m.compiledInstructions.filter(
      (i) => m.staticAccountKeys[i.programIdIndex]?.toBase58() === memoProgram,
    );
    return (
      list.length === 1 &&
      Buffer.from(list[0].data).equals(Buffer.from(memo(hash)))
    );
  } catch {
    return false;
  }
}
