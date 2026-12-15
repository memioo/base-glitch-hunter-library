'use client';
import { useAccount, useSignMessage } from 'wagmi';
import Atlas, { type Entry } from './Atlas';
import Header from './Header';
export default function LiveAtlas({ entries }: { entries: Entry[] | null }) {
  const { address } = useAccount(),
    { signMessageAsync } = useSignMessage();
  return (
    <Atlas
      entries={entries}
      account={<Header />}
      wallet={{ address, sign: (message) => signMessageAsync({ message }) }}
    />
  );
}
