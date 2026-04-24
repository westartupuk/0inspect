import type { Metadata } from 'next';
import { DevInspector } from '0inspector';
import './globals.css';

export const metadata: Metadata = {
  title: '0inspector · test app',
  description: 'A minimal app to exercise 0inspector.',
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
