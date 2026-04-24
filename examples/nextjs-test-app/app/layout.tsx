import type { Metadata } from 'next';
import { DevInspector } from '0inspect';
import './globals.css';

export const metadata: Metadata = {
  title: '0inspect · test app',
  description: 'A minimal app to exercise 0inspect.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        {children}
        <DevInspector />
      </body>
    </html>
  );
}
