import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Krishna Reels Generator',
  description: 'Generate 10?15s Lord Krishna motivational reels with captions and hashtags.',
  openGraph: {
    title: 'Krishna Reels Generator',
    description: 'Generate 10?15s Lord Krishna motivational reels',
    images: ['/og-image.png']
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
