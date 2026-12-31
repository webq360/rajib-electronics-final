import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import ToastProvider from "@/components/ToastProvider";
import ReduxProvider from "../store/ReduxProvider";
import ClientLayout from "@/components/ClientLayout";
import SSRHeadTags from "@/components/SSRHeadTags";
import CustomHead from "@/components/CustomHead";
import SSRBodyTags from "@/components/SSRBodyTags";
import CustomBody from "@/components/CustomBody";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Rajib Electronics",
  description: "Electornics Gadgets and Gears Ecommerce Store in Bangladesh",
};

async function getSiteSettings() {
  try {
    const API = process.env.NEXT_PUBLIC_API_BASE_URL || process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000/api/v1";
    const res = await fetch(`${API}/settings`, { cache: "no-store" });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.data || null;
  } catch {
    return null;
  }
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const settings = await getSiteSettings();
  const headerCode = settings?.headerCode || settings?.customHeadCode || "";
  const bodyCode = settings?.bodyCode || settings?.customBodyCode || "";

  return (
    <html lang="en">
      <head>
        {headerCode && (
          <>
            <SSRHeadTags code={headerCode} />
            <CustomHead code={headerCode} />
          </>
        )}
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {bodyCode && (
          <>
            <SSRBodyTags code={bodyCode} />
            <CustomBody code={bodyCode} />
          </>
        )}
        <ReduxProvider>
          <ToastProvider />
          <ClientLayout>{children}</ClientLayout>
        </ReduxProvider>
      </body>
    </html>
  );
}
