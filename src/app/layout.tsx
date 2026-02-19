import type { Metadata } from "next";
import { Manrope, Newsreader } from "next/font/google";
import { AppShell } from "@/components/shell/AppShell";
import "./globals.css";

// App-wide sans font variable.
const manrope = Manrope({
  variable: "--font-sans",
  subsets: ["latin"],
});

// App-wide display font variable for headings.
const newsreader = Newsreader({
  variable: "--font-display",
  subsets: ["latin"],
});

// Static metadata for browser tab + SEO basics.
export const metadata: Metadata = {
  title: "Pulse Desk",
  description: "A minimal productivity suite for tasks, boards, and calendar.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      {/* 🔥 IMPORTANT - Understand this
          This root wraps every route and applies global app shell + fonts once. */}
      <body className={`${manrope.variable} ${newsreader.variable} antialiased`}>
        {/* 🧪 TRY EDITING THIS: temporarily render `{children}` directly to see pages without shared shell. */}
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}

// File summary:
// - Responsible for global HTML structure, fonts, metadata, and shared shell wrapper.
// - Deeply understand that layout.tsx affects every route in the app router tree.
