import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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
  title: "ACCOUNTRESCUE AI — Recover. Protect. Secure.",
  description:
    "Legitimate account recovery assistance: investigate compromised accounts, organise evidence, navigate official recovery, and prepare identity appeals.",
  manifest: "/manifest.webmanifest",
  applicationName: "ACCOUNTRESCUE AI",
  appleWebApp: { capable: true, title: "ACCOUNTRESCUE AI", statusBarStyle: "black-translucent" },
};

export const viewport = {
  themeColor: "#060b18",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
