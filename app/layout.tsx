import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Member Growth Timeline Tracker',
  description: 'Visualize member growth stories and track progression over time',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
