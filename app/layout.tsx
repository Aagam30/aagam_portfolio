import type { Metadata } from 'next';
import '@fontsource/barlow-condensed/latin-800.css';
import '@fontsource/barlow-condensed/latin-700.css';
import '@fontsource/barlow-condensed/latin-600.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import '@fontsource-variable/inter/wght.css';
import './globals.css';
import './exhibit.css';
import './underhood.css';
import './collections.css';
import './cinematic.css';

export const metadata: Metadata = {
  title: 'Aagam Jain — Data Systems Portfolio',
  description: 'Selected work in data engineering, intelligent systems and workflow automation by Aagam Jain.',
  icons: {icon: '/monogram.svg'}
};

export default function Layout({children}: Readonly<{children: React.ReactNode}>) {
  return <html lang="en"><body>{children}</body></html>;
}
