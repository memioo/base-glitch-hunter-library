import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Submit a glitch',
  description: 'Share a discovery with a Solana memo.',
  alternates: {
    canonical: '/submit',
  },
};

export default function SubmitLayout({ children }: { children: ReactNode }) {
  return children;
}
