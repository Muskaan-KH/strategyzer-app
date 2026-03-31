import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { Layout as LayoutIcon, Presentation } from "lucide-react";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Strategyzer Suite",
  description: "Professional Business Model Canvas & Pitch Deck Generator",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-gray-50 text-gray-900 antialiased`}>
        <nav className="bg-white/80 backdrop-blur-md border-b border-gray-200 px-6 py-4 sticky top-0 z-[100] no-print">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <Link href="/" className="flex items-center gap-2 group transition-all">
              <div className="bg-blue-600 p-2 rounded-xl text-white group-hover:rotate-6 transition-transform">
                <LayoutIcon size={20} />
              </div>
              <span className="text-xl font-black text-gray-900 tracking-tight uppercase">
                Strategyzer <span className="text-blue-600">Suite</span>
              </span>
            </Link>
            
            <div className="flex items-center gap-8 font-bold text-sm tracking-wide uppercase">
              <Link 
                href="/canvas" 
                className="text-gray-500 hover:text-blue-600 transition-colors flex items-center gap-2"
              >
                <LayoutIcon size={16} />
                Business Canvas
              </Link>
              <Link 
                href="/pitchdeck" 
                className="text-gray-500 hover:text-blue-600 transition-colors flex items-center gap-2"
              >
                <Presentation size={16} />
                Pitch Deck
              </Link>
              <div className="w-[1px] h-4 bg-gray-200" />
              <Link 
                href="/canvas" 
                className="bg-gray-900 text-white px-5 py-2.5 rounded-xl hover:bg-black transition-all shadow-lg shadow-gray-200"
              >
                Create New
              </Link>
            </div>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto px-6 min-h-[calc(100vh-80px)]">
          {children}
        </main>
        
        <footer className="py-12 border-t border-gray-100 no-print">
          <div className="max-w-7xl mx-auto px-6 text-center">
            <p className="text-sm font-bold text-gray-400 tracking-widest uppercase mb-1">
              &copy; 2026 Strategyzer Suite. All rights reserved.
            </p>
            <p className="text-xs text-gray-400 font-medium italic">
              Empowering innovators to build meaningful business models.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}