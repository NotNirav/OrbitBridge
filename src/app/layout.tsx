import type { Metadata } from "next";
import { BRAND } from "@/config/brand";
import { AppProvider } from "@/components/providers/app-provider";
import { CommandPalette } from "@/components/layout/command-palette";
import "./globals.css";

export const metadata: Metadata = {
  title: `${BRAND.name} — ${BRAND.tagline}`,
  description: BRAND.shortDescription,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)] antialiased">
        <AppProvider>
          <CommandPalette />
          {children}
        </AppProvider>
      </body>
    </html>
  );
}
