import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Gamify Learning, Amplify Employability',
  description: 'Hackathon-ready gamified learning platform',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-dark-bg text-zinc-200 antialiased">{children}</body>
    </html>
  );
}
