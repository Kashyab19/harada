import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Random emoji related to goals, achievement, and planning
const faviconEmojis = ['🎯', '🚀', '✨', '📋', '⭐', '💪', '🏆', '📈', '🎨', '🔥'];
const randomEmoji = faviconEmojis[Math.floor(Math.random() * faviconEmojis.length)];

export const metadata: Metadata = {
  title: "Harada Method",
  description: "Transform your dreams into a concrete, daily action plan with the Harada Method",
  icons: {
    icon: [
      {
        url: `data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>${randomEmoji}</text></svg>`,
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
        <Analytics />
      </body>
    </html>
  );
}
