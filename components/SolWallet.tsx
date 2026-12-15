'use client';
import { useEffect, useState, useRef } from 'react';
import type { Wallet, WalletAccount } from '@wallet-standard/base';
import type {
  StandardConnectFeature,
  StandardEventsFeature,
  StandardDisconnectFeature,
} from '@wallet-standard/features';
import type {
  SolanaSignAndSendTransactionFeature,
  SolanaSignMessageFeature,
} from '@solana/wallet-standard-features';
import { getWallets } from '@wallet-standard/app';
import bs58 from 'bs58';
import { chain, cluster, memo, memoProgram } from '../lib/solana';
import './sol.css';
type Features = StandardConnectFeature &
  StandardEventsFeature &
  StandardDisconnectFeature &
  SolanaSignAndSendTransactionFeature &
  SolanaSignMessageFeature;
function features(w: Wallet) {
  return w.features as unknown as Features;
}
export function useSol() {
  const [list, set] = useState<Wallet[]>([]),
    [session, setSession] = useState<{
      wallet: Wallet;
      account: WalletAccount;
    }>(),
    [err, error] = useState('');
  const popup = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const api = getWallets();
    function sync() {
      set(
        api
          .get()
          .filter(
            (w) =>
              w.chains.includes(chain) &&
              features(w)['standard:connect'] &&
              features(w)['solana:signMessage'] &&
              features(w)['solana:signAndSendTransaction'],
          ),
      );
    }
    sync();
    const a = api.on('register', sync),
      b = api.on('unregister', sync);
    return () => {
      a();
      b();
    };
  }, []);
  useEffect(() => {
    if (!session) return;
    return features(session.wallet)['standard:events']?.on(
      'change',
      ({ accounts }) => {
        if (
          accounts &&
          !accounts.some((a) => a.address === session.account.address)
        )
          setSession(undefined);
      },
    );
  }, [session]);
  const address = session?.account.address;
  const button = (
    <>
      <button
        type="button"
        className="wallet-button solpick"
        onClick={() => {
          error('');
          popup.current?.showModal();
        }}
      >
        {address
          ? address.slice(0, 5) + '…' + address.slice(-4)
          : 'Solana · ' + cluster}
      </button>
      <dialog className="solmodal" ref={popup}>
        <button
          type="button"
          className="quit-sol"
          onClick={() => popup.current?.close()}
        >
          ×
        </button>
        <small>SOLANA　 /　 {cluster.toUpperCase()}</small>
        <h2>{address ? '接続中' : 'ウォレット接続'}</h2>
        {address ? (
          <>
            <p>{address}</p>
            <button
              type="button"
              className="hot"
              onClick={() => {
                void features(session!.wallet)
                  ['standard:disconnect']?.disconnect()
                  .catch(() => {});
                setSession(undefined);
                popup.current?.close();
              }}
            >
              接続解除
            </button>
          </>
        ) : list.length ? (
          list.map((wallet, i) => (
            <button
              type="button"
              className="solrow"
              key={i}
              onClick={async () => {
                try {
                  const result =
                    await features(wallet)['standard:connect'].connect();
                  const account = result.accounts.find(
                    (a) =>
                      a.chains.includes(chain) &&
                      a.features.includes('solana:signMessage') &&
                      a.features.includes('solana:signAndSendTransaction'),
                  );
                  if (!account) throw Error();
                  setSession({ wallet, account });
                  popup.current?.close();
                } catch {
                  error(
                    '接続できませんでした。対応ネットワークと権限を確認してください。',
                  );
                }
              }}
            >
              {wallet.name} ↗
            </button>
          ))
        ) : (
          <p>
            対応するウォレットが見つかりません。Wallet Standard 対応のブラウザで{' '}
            {cluster} を選択してください。
          </p>
        )}
        <p role="status">{err}</p>
      </dialog>
    </>
  );
  return {
    address,
    button,
    connect: () => popup.current?.showModal(),
    async sign(text: string) {
      if (!session) throw Error();
      const message = new TextEncoder().encode(text);
      const [res] = await features(session.wallet)[
        'solana:signMessage'
      ].signMessage({ account: session.account, message });
      if (bs58.encode(res.signedMessage) !== bs58.encode(message))
        throw Error();
      return bs58.encode(res.signature);
    },
    async send(hash: string) {
      if (!session) throw Error();
      const { Transaction, PublicKey, TransactionInstruction } =
        await import('@solana/web3.js');
      const res = await fetch('/api/solana', { cache: 'no-store' });
      if (!res.ok) throw Error();
      const data = await res.json();
      if (data.cluster !== cluster) throw Error();
      const owner = new PublicKey(session.account.address);
      const tx = new Transaction({
        feePayer: owner,
        recentBlockhash: data.blockhash,
      }).add(
        new TransactionInstruction({
          keys: [{ pubkey: owner, isSigner: true, isWritable: false }],
          programId: new PublicKey(memoProgram),
          data: new TextEncoder().encode(memo(hash)) as Buffer,
        }),
      );
      const [sent] = await features(session.wallet)[
        'solana:signAndSendTransaction'
      ].signAndSendTransaction({
        account: session.account,
        chain,
        transaction: new Uint8Array(
          tx.serialize({
            requireAllSignatures: false,
            verifySignatures: false,
          }),
        ),
      });
      return bs58.encode(sent.signature);
    },
  };
}
