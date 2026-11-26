import './globals.css';
import { AppProvider } from '@/context/AppContext';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { MoodMatcherModal } from '@/components/MoodMatcherModal';

export const metadata = {
  title: 'Cine-Stream | Movies & Discovery',
  description: 'Discover popular movies, search titles, save favorites, and view dynamic SSR movie pages built with Next.js 15 App Router.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#141414] text-white flex flex-col antialiased">
        <AppProvider>
          <Navbar />
          <div className="flex-1">{children}</div>
          <Footer />
          <MoodMatcherModal />
        </AppProvider>
      </body>
    </html>
  );
}
