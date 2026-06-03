import type { Metadata } from 'next';
import './globals.css';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Mereside · Charity Days Swap Shop',
  description:
    'List things you need a hand with. Offer your charity day to help. Two days each year, all for social good.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={cn('min-h-screen bg-gradient-warmth font-sans antialiased text-foreground')}>
        {children}
        <Footer />
      </body>
    </html>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border/60 bg-background/40 py-6 mt-16">
      <div className="container mx-auto max-w-6xl px-6 text-center text-xs text-muted-foreground">
        Prototype — Mereside Housing Group Charity Days. Built for ELT review.
      </div>
    </footer>
  );
}
