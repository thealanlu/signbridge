import './styles.css';
export const metadata = {
  title: 'SignBridge | English to ASL',
  description: 'Explore American Sign Language with real signers, a phrase library and fingerspelling practice.'
};
export default function Layout({
  children
}: {
  children: React.ReactNode;
}) {
  return <html lang="en"><body>{children}</body></html>;
}
