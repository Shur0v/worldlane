import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Worldlane | Your Gateway to Global Opportunities',
  description: 'Explore international study, employment and migration resources by destination.',
  openGraph: {siteName:'Worldlane', type:'website'},
  twitter: {card:'summary_large_image'},
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className="scroll-smooth">
      <head>
        <script dangerouslySetInnerHTML={{ __html: `
          try {
            const theme = localStorage.getItem('icona-theme');
            document.documentElement.classList.toggle('dark',
              theme === 'dark' || (theme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches));
          } catch {}
        ` }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body suppressHydrationWarning className="antialiased">
        {children}
      </body>
    </html>
  );
}
