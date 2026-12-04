import { Inter } from "next/font/google";
import './globals.css';
import Navigation from "@/components/ui/Navigation";

const inter = Inter({
  subsets: ["latin"],
  display: "swap", // Prevents render-blocking and preload timeout warnings
  preload: true,
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.className}>
      <body className="min-h-screen bg-navy-50 text-navy-950 antialiased font-sans">
        <Navigation />
        <div className="min-h-[calc(100vh-4rem)]">{children}</div>
        <footer className="border-t border-navy-100 bg-white">
          <div className="mx-auto max-w-6xl px-5 py-5 text-sm text-navy-800/70 sm:px-8">
            UNM Resource Library
          </div>
        </footer>
      </body>
    </html>
  );
}
