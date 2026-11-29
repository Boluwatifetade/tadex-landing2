import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import MarketingAnalytics from "@/components/MarketingAnalytics";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal"],
  display: "swap",
  adjustFontFallback: true,
});

const geistMono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal"],
  display: "swap",
  adjustFontFallback: true,
});

export const metadata: Metadata = {
  title: "Tadex | Automated Telegram Signal Execution for Crypto Traders",
  description:
    "Connect supported Telegram signal sources to Bybit. Tadex checks your rules before submitting eligible orders. Start free.",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    shortcut: "/icon.svg",
  },
  openGraph: {
    title: "Tadex | Automated Telegram Signal Execution for Crypto Traders",
    description:
      "Automate supported Telegram signals on Bybit. Preview how Tadex applies your rules before submitting eligible orders.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} dark`}>
      <body className="antialiased bg-surface-canvas text-content-primary font-sans">
        {children}
        <MarketingAnalytics />
      </body>
    </html>
  );
}
