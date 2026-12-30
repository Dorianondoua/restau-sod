import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./home.css";

const satoshi = localFont({ src: "../fonts/Satoshi-Variable.woff2", weight: "300 900", display: "swap", variable: "--font-satoshi" });

export const metadata: Metadata = {
  title: "EATnaked, healthy meals delivered",
  description: "Healthy eating made effortless. Fuel your body and free your time.",
};

export const viewport: Viewport = { themeColor: "#0b0b0b" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={satoshi.variable}>
      <body>{children}</body>
    </html>
  );
}
