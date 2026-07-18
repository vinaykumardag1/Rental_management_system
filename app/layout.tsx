import type { Metadata } from "next";
import ThemeRegistry from "@/components/ThemeRegistry/ThemeRegistry";
import { LanguageProvider } from "@/components/LanguageProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "StayHub CRM - Enterprise PG Management System",
  description: "Enterprise PG & Hostel Management CRM, built for landlords and co-living operators.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <ThemeRegistry>
          <LanguageProvider>{children}</LanguageProvider>
        </ThemeRegistry>
      </body>
    </html>
  );
}
