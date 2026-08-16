// app/layout.tsx
import type { Metadata, Viewport } from "next";
import { ReactNode } from "react";
import "./globals.css";
import ClientLayout from "./ClientLayout";
import { API_URL } from "@/api/remoteApi";
import { SiteSync } from "@/components/SiteSync";
import { getDefaultMetadata } from "@/lib/seo";


export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

export async function generateMetadata(): Promise<Metadata> {
  return await getDefaultMetadata();
}

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="scroll-smooth">
      <head>
        <link rel="manifest" href="/manifest.webmanifest" />
        <link rel="preconnect" href={API_URL || "https://api.icontech.gm/"} />
        <link rel="dns-prefetch" href={API_URL || "https://api.icontech.gm/"} />
        <meta name="theme-color" content="#0562d2" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
      </head>
      <body className="min-h-screen antialiased">
        <ClientLayout>
          <SiteSync />
          {children}
        </ClientLayout>
      </body>
    </html>
  );
}
