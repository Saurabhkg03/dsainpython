import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  title: "DSA with Python — Full Playlist Tracker (230 Videos)",
  description:
    "Track your progress across the complete Code & Debug DSA with Python playlist (230 lessons, LeetCode & GFG links, notes, Pomodoro timer, and study streaks).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`dark ${inter.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <head>
        <meta name="referrer" content="strict-origin-when-cross-origin" />
      </head>
      <body className="bg-[#f8f8fb] text-slate-900 dark:bg-[#0b0b0f] dark:text-zinc-100 font-sans antialiased min-h-screen transition-colors duration-200">
        {children}
      </body>
    </html>
  );
}
