import type { Metadata } from "next";
import { Barlow_Condensed, DM_Sans } from "next/font/google";
import { getSiteUrl } from "@/lib/config";
import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const barlow = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-barlow",
  display: "swap",
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Makomborero Alumni Platform — Different journeys. Shared roots.",
  description:
    "A pre-launch alumni platform built by Makomborero alumni, for alumni. Take a short survey and help shape the community.",
  applicationName: "Makomborero Alumni Platform",
  keywords: [
    "Makomborero",
    "alumni",
    "Zimbabwe",
    "Makomborero Alumni Platform",
  ],
  openGraph: {
    title: "Makomborero Alumni Platform — Different journeys. Shared roots.",
    description:
      "Once a Mako, always a Mako. Take a short survey and help shape the upcoming Makomborero Alumni Platform.",
    type: "website",
    locale: "en_ZW",
    siteName: "Makomborero Alumni Platform",
  },
  twitter: {
    card: "summary_large_image",
    title: "Makomborero Alumni Platform — Different journeys. Shared roots.",
    description:
      "Take a short survey and help shape the upcoming Makomborero Alumni Platform.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${dmSans.variable} ${barlow.variable} h-full antialiased`}>
      <body className="min-h-full bg-white font-sans text-ink">{children}</body>
    </html>
  );
}
