import type { Metadata } from "next";
import { Newsreader, JetBrains_Mono } from "next/font/google";
import { CustomCursor } from "@/components/CustomCursor";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";
import { SchemaMarkup } from "@/components/SchemaMarkup";
import { rootSchema } from "./schema";
import "./globals.css";

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.mohanmadhuv.com"),

  title: {
    default: "Mohan Madhuv | Product Designer",
    template: "%s | Mohan Madhuv",
  },

  description:
    "Mohan Madhuv is a product designer and design engineer based in Canada, specialising in Agentic AI, Product Design, UX Design, UI Design, UX Research, and Visual Design. 5+ years across fintech, edtech, and B2B SaaS. Available for full time opportunities and remote freelance work globally.",

  keywords: [
    "product designer",
    "design engineer",
    "UX designer",
    "UI designer",
    "UX researcher",
    "visual designer",
    "AI product designer",
    "AI UX designer",
    "agentic AI design",
    "product designer for hire",
    "freelance product designer",
    "freelance UX designer",
    "remote product designer",
    "product designer Canada",
    "product designer Ottawa",
    "product designer Toronto",
    "product designer Montreal",
    "product designer Vancouver",
    "product designer India",
    "product designer Bengaluru",
    "product designer Bangalore",
    "UX designer Canada",
    "UX designer Ottawa",
    "UX designer Toronto",
    "UX designer Montreal",
    "UX designer Vancouver",
    "UX designer India",
    "UX designer Bengaluru",
    "product designer Bangalore",
    "remote product designer Canada",
    "design engineering",
    "vibe coding",
    "UX design portfolio",
    "fintech product designer",
    "edtech UX designer",
    "B2B SaaS UX designer",
    "Mohan Madhuv",
  ],

  alternates: {
    canonical: "/",
  },

  openGraph: {
    type: "profile",
    url: "https://www.mohanmadhuv.com",
    siteName: "Mohan Madhuv",
    title: "Mohan Madhuv | Product Designer",
    description:
      "Product designer with 5+ years across fintech, edtech, and B2B SaaS. Specialises in UX design, UX research, UI design, and visual design. Available for remote freelance engagements.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Mohan Madhuv – Product Designer portfolio",
      },
    ],
    locale: "en_US",
  },

  twitter: {
    card: "summary_large_image",
    title: "Mohan Madhuv | Product Designer",
    description:
      "Product designer with 5+ years across fintech, edtech, and B2B SaaS. Available for remote freelance work.",
    images: ["/og-image.png"],
    creator: "@mohanmadhuv",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  authors: [{ name: "Mohan Madhuv", url: "https://www.mohanmadhuv.com" }],
  creator: "Mohan Madhuv",
  category: "Design",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <SchemaMarkup schema={rootSchema} />
      </head>
      <body
        className={`${newsreader.className} ${jetbrainsMono.variable} antialiased`}
        suppressHydrationWarning
      >
        <CustomCursor />
        <main className="overflow-hidden flex flex-col" style={{ height: '100vh' }}>
          {children}
        </main>
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
