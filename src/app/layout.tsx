import type { Metadata } from "next";
import {
  Cinzel,
  Barlow_Semi_Condensed,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";

const displaySerif = Cinzel({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const hudCondensed = Barlow_Semi_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-hud",
  display: "swap",
});

const bodySans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3001"
  ),
  title: "Yoga Fadli Permana — Senior L1 IT Support & Onsite Lead Portfolio",
  description:
    "Interactive 3D Dota 2 portfolio of Yoga Fadli Permana — Senior L1 IT Support & Onsite Lead at PT Lippo Karawaci Tbk, guiding 10+ Lippo technicians across Indonesia.",
  openGraph: {
    title: "Yoga Fadli Permana — Senior L1 IT Support & Onsite Lead",
    description:
      "5+ years onsite IT Support · 150+ monthly L1 tickets · Guiding 10+ technicians across Indonesia Lippo projects · Cisco CUCM, AD Domain & Lippoland SOP Portal.",
    type: "website",
    images: [
      {
        url: "/og-preview.jpg",
        width: 1200,
        height: 630,
        alt: "Yoga Fadli Permana — Senior L1 IT Support & Onsite Lead Interactive Portfolio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Yoga Fadli Permana — Senior L1 IT Support & Onsite Lead",
    description:
      "5+ years onsite IT Support · Guiding 10+ Lippo technicians across Indonesia · Cisco CUCM, AD Domain & Internal Troubleshooting Portal.",
    images: ["/og-preview.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${displaySerif.variable} ${hudCondensed.variable} ${bodySans.variable}`}
    >
      <body className="font-sans bg-canvas text-ink antialiased selection:bg-signal selection:text-canvas">
        {children}
      </body>
    </html>
  );
}
