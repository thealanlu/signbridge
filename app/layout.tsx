import './styles.css';
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

export const metadata = {
  icons: {
    icon: [
      { url: basePath + '/favicon-32.png', type: 'image/png', sizes: '32x32' },
      { url: basePath + '/favicon.svg', type: 'image/svg+xml', sizes: 'any' }
    ],
    apple: { url: basePath + '/apple-touch-icon.png', sizes: '180x180' }
  },
  title: 'SignBridge | ASL, BSL & Chinese Sign Language',
  description: 'Explore American, British and Chinese Sign Language with signer recordings, bilingual search and vocabulary practice.'
};
export default function Layout({
  children
}: {
  children: React.ReactNode;
}) {
  return <html lang="en"><body>{children}</body></html>;
}
