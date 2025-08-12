import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Providers } from "@/components/providers";

export const metadata: Metadata = {
  title: "HappyStats - Track Your Personal Data",
  description: "Simplified personal data tracking with beautiful charts and insights. Start with a free account and upgrade as you grow.",
  keywords: ["HappyStats", "data tracking", "charts", "analytics", "personal dashboard"],
  authors: [{ name: "HappyStats Team" }],
  openGraph: {
    title: "HappyStats - Track Your Personal Data",
    description: "Simplified personal data tracking with beautiful charts and insights",
    url: "https://happystats.com",
    siteName: "HappyStats",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "HappyStats - Track Your Personal Data",
    description: "Simplified personal data tracking with beautiful charts and insights",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased bg-background text-foreground">
        <Providers>
          {children}
        </Providers>
        <Toaster />
      </body>
    </html>
  );
}
