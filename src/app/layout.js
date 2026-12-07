import './globals.css';
import Providers from '@/components/Providers';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import NetworkStatus from '@/components/NetworkStatus';
import 'katex/dist/katex.min.css';
export const metadata = {
  title: 'JEEnastics — Your Intelligence. Your Progress. Your IIT Journey.',
  description: 'Complete AI-powered JEE Main & Advanced preparation platform with CBT mock tests, PYQs, AI Mistake Analyser, Smart Revisions, Short Notes, and Mind Maps.',
  manifest: '/manifest.json',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="min-h-screen flex flex-col" suppressHydrationWarning>
        <Providers>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <NetworkStatus />
        </Providers>
      </body>
    </html>
  );
}
