import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Ask the Conquerors",
  description:
    "Ask history's greatest commanders anything — and see the real source for every answer.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <header className="border-b border-stone-300/70">
          <div className="mx-auto flex w-full max-w-3xl items-center px-4 py-3">
            <Link href="/" className="font-serif text-lg font-bold tracking-tight text-stone-900">
              ⚔️ Ask the Conquerors
            </Link>
          </div>
        </header>
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">{children}</main>
        <footer className="border-t border-stone-300/70">
          <p className="mx-auto w-full max-w-3xl px-4 py-4 text-center text-xs text-stone-600">
            AI recreation based on historical texts. Not the real person. Check the sources.
          </p>
        </footer>
      </body>
    </html>
  );
}
