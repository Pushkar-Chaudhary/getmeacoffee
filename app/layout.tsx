import type { Metadata, Viewport } from "next";
import { Fraunces, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import Footer from "@/component/Footer";
import Navbar from "@/component/Navbar";
import SessionWrapper from "@/component/SessionWrapper";
import { getAppUrl, getEnv } from "@/lib/env";

const displayFont = Fraunces({
  subsets: ["latin"],
  variable: "--font-serif-display",
  display: "swap",
});

const bodyFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans-body",
  display: "swap",
});

const monoFont = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono-code",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#563B2E",
  width: "device-width",
  initialScale: 1,
};

export function generateMetadata(): Metadata {
  const env = getEnv();
  const baseUrl = getAppUrl();

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: "Sajilo – Support Nepali Developers, Creators & Designers",
      template: "%s | Sajilo — Get Me a Coffee",
    },
    description:
      "Support independent developers, designers, and creators in Nepal. Discover creators, explore their work, and support them directly through eSewa.",
    applicationName: "Sajilo — Get Me a Coffee",
    keywords: [
      "Sajilo",
      "Get Me a Coffee Nepal",
      "Support Nepali developers",
      "Support Nepali creators",
      "eSewa creator support Nepal",
      "Fund open-source projects Nepal",
    ],
    verification: env.GOOGLE_SITE_VERIFICATION
      ? { google: env.GOOGLE_SITE_VERIFICATION }
      : undefined,
    openGraph: {
      title: "Sajilo – Support Nepali Developers, Creators & Designers",
      description:
        "Support independent developers, designers, and creators in Nepal. Discover creators, explore their work, and support them directly through eSewa.",
      siteName: "Sajilo — Get Me a Coffee",
      type: "website",
      locale: "en_NP",
      url: baseUrl,
    },
    twitter: {
      card: "summary_large_image",
      title: "Sajilo – Support Nepali Developers, Creators & Designers",
      description:
        "Support independent developers, designers, and creators in Nepal directly through eSewa.",
    },
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const baseUrl = getAppUrl();
  const orgJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Sajilo — Get Me a Coffee",
      url: baseUrl,
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Sajilo — Get Me a Coffee",
      url: baseUrl,
    },
  ];

  return (
    <html
      lang="en"
      className={`${displayFont.variable} ${bodyFont.variable} ${monoFont.variable} h-full`}
    >
      <body className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#29231F]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <SessionWrapper>
          <Suspense
            fallback={
              <div className="h-[69px] border-b border-[#E9E3DC] bg-[#FAF8F4]" />
            }
          >
            <Navbar />
          </Suspense>
          <main className="flex-1">{children}</main>
          <Footer />
        </SessionWrapper>
      </body>
    </html>
  );
}
