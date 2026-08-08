import type { Metadata, Viewport } from "next";

export const viewport: Viewport = {
  themeColor: "#16a34a",
};
import ThemeRegistry from "@/components/ThemeRegistry/ThemeRegistry";
import { LanguageProvider } from "@/components/LanguageProvider";
import "./globals.css";

const siteUrl =
  process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
  (process.env.NEXT_PUBLIC_VERCEL_URL
    ? `https://${process.env.NEXT_PUBLIC_VERCEL_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "https://rentpgms.com");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: "RentPGMS | PG & Co-Living Management Software",
    template: "%s | RentPGMS",
  },

  description:
    "Manage PGs and Co-Living spaces with automated rent collection, tenant onboarding, WhatsApp reminders, room allocation, expenses, analytics, and owner dashboards.",

  keywords: [
    "RentPGMS",
    "PG Management Software",
    "PG Management System",
    "Hostel Management Software",
    "Co-Living Software",
    "Property Management Software",
    "Tenant Management",
    "Rent Collection",
    "WhatsApp Billing",
    "Room Allocation",
    "PG CRM",
  ],

  authors: [
    {
      name: "RentPGMS Team",
    },
  ],

  creator: "vinaydaggupati",
  publisher: "vinaydaggupati",

  alternates: {
    canonical: siteUrl,
  },

  formatDetection: {
    telephone: false,
    email: false,
    address: false,
  },

  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/favicon.ico",
  },

  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "RentPGMS",

    title: "RentPGMS | PG & Co-Living Management Software",

    description:
      "Automate rent collection, WhatsApp reminders, room allocation, tenant onboarding, and analytics with RentPGMS.",

    images: [
      {
        url: `${siteUrl}/og-image.png`,
        secureUrl: `${siteUrl}/og-image.png`,
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "RentPGMS - PG & Co-Living Management Software",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",

    title: "RentPGMS | PG & Co-Living Management Software",

    description:
      "Modern PG & Co-Living Management Software with automated rent collection, tenant onboarding and WhatsApp reminders.",

    creator: "@RentPGMS",

    images: [`${siteUrl}/og-image.png`],
  },

  applicationName: "RentPGMS",

  category: "Business",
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

    applicationCategory: "BusinessApplication",

    operatingSystem: "Web",

    url: siteUrl,

    image: `${siteUrl}/og-image.png`,

    logo: `${siteUrl}/logo.png`,

    description:
      "RentPGMS helps PG owners automate rent collection, tenant onboarding, WhatsApp reminders, room allocation, accounting and analytics.",

    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "INR",
    },

    provider: {
      "@type": "Organization",
      name: "RentPGMS",
      url: siteUrl,
    },
  };

  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd),
          }}
        />

        <ThemeRegistry>
          <LanguageProvider>
            {children}
          </LanguageProvider>
        </ThemeRegistry>
      </body>
    </html>
  );
}