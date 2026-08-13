import type { Metadata } from "next";
import { Outfit, Space_Grotesk } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-outfit",
  weight: ["400", "500", "600", "700", "800"],
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-space-grotesk",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL || "https://hh-goa-2026.vercel.app"),
  title: "HH Goa 2026 — Frame & ID Card Generator",
  description:
    "Create your branded HH Goa 2026 profile frame or builder ID card. Upload a photo, customize, download, and share on X. No signup required.",
  keywords: ["HH Goa", "2026", "hackathon", "profile frame", "builder badge", "FrameInGoa"],
  openGraph: {
    title: "HH Goa 2026 — Frame & ID Card Generator",
    description:
      "Create your branded HH Goa 2026 profile frame or builder ID card. Upload, customize, download & share.",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "HH Goa 2026 Frame & ID Card Generator",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "HH Goa 2026 — Frame & ID Card Generator",
    description:
      "Create your branded HH Goa 2026 profile frame or builder ID card.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${outfit.variable} ${spaceGrotesk.variable}`}>
      <body style={{ fontFamily: "var(--font-space-grotesk), system-ui, sans-serif" }}>
        {children}
      </body>
    </html>
  );
}
