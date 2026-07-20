import type { Metadata } from "next";
import ThemeRegistry from "@/components/ThemeRegistry/ThemeRegistry";
import { LanguageProvider } from "@/components/LanguageProvider";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://rentpgms.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "RentPGMS - Enterprise PG & Co-Living Management System",
    template: "%s | RentPGMS",
  },
  description:
    "RentPGMS is the all-in-one PG & Co-Living Management System. Streamline room allocations, tenant onboarding, automated WhatsApp billing, and real-time expense tracking.",
  keywords: [
    "RentPGMS",
    "PG Management System",
    "Hostel Management Software",
    "Co-living Management CRM",
    "Rent Collection App",
    "WhatsApp Rent Reminders",
    "Tenant Onboarding Portal",
    "PG Automation",
  ],
  authors: [{ name: "RentPGMS Team" }],
  creator: "RentPGMS",
  publisher: "RentPGMS",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/favicon.ico",
    apple: "/favicon.svg",
  },
  openGraph: {
    title: "RentPGMS - Enterprise PG & Co-Living Management System",
    description:
      "Automate room allocations, tenant onboarding, WhatsApp billing reminders, and financial ledgers effortlessly with RentPGMS.",
    url: siteUrl,
    siteName: "RentPGMS",
    images: [
      {
        url: "/og-image.svg",
        width: 1200,
        height: 630,
        alt: "RentPGMS Enterprise PG Management Platform",
      },
      {
        url: "/RentPGMS.webp",
        width: 1200,
        height: 630,
        alt: "RentPGMS Logo and Platform Preview",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "RentPGMS - Enterprise PG & Co-Living Management System",
    description:
      "Automate room allocations, tenant onboarding, WhatsApp billing reminders, and financial ledgers effortlessly with RentPGMS.",
    images: ["/og-image.svg"],
    creator: "@RentPGMS",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "RentPGMS",
    operatingSystem: "Web",
    applicationCategory: "BusinessApplication",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "INR",
    },
    description:
      "Full-scale CRM for modern Co-Living and PG networks, featuring automated WhatsApp billing, room allocation, and tenant ledger management.",
  };

  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/favicon.svg" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>
        <ThemeRegistry>
          <LanguageProvider>{children}</LanguageProvider>
        </ThemeRegistry>
      </body>
    </html>
  );
}
