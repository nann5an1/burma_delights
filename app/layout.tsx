import type { Metadata, Viewport } from "next";
import { Kalam, Padauk } from "next/font/google";
import "./globals.css";

const kalam = Kalam({
  variable: "--font-kalam",
  weight: ["300", "400", "700"],
  subsets: ["latin"],
});

const padauk = Padauk({
  variable: "--font-padauk",
  weight: ["400", "700"],
  subsets: ["latin", "myanmar"],
});

export const metadata: Metadata = {
  title: "Burma Delights",
  description: "Cook Burmese dishes with Grandma.",
};

export const viewport: Viewport = {
  themeColor: "#3b2616",
};

// Root HTML shell shared by every screen.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${kalam.variable} ${padauk.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
