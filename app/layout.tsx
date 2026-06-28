import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Has Art Skill Creative Agency',
  description: 'Professional graphics production, vector conversion, and image editing services.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
