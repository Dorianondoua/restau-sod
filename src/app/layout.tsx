import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Navbar } from "@/components/Chrome";
import { Footer } from "@/components/Sections";
import "./globals.css";
import "./home.css";
import "./pages.css";

const satoshi = localFont({ src: "../fonts/Satoshi-Variable.woff2", weight: "300 900", display: "swap", variable: "--font-satoshi" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
  title: { default: "EATnaked, healthy meals delivered", template: "%s | EATnaked" },
  description: "Healthy eating made effortless. Fuel your body and free your time.",
};

export const viewport: Viewport = { themeColor: "#0b0b0b" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={satoshi.variable}>
      <body>
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
