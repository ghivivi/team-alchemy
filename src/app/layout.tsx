import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'Team Alchemy',
  description: 'Misurazione delle performance di team — Anime, Team, Manager.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="it">
      <body>
        <div className="mx-auto max-w-5xl p-6">{children}</div>
      </body>
    </html>
  );
}
