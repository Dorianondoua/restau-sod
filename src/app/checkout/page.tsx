import type { Metadata } from "next";
import { Checkout } from "@/components/Shop";

export const metadata: Metadata = { title: "Checkout", description: "Tell us where and when to deliver." };

export default function Page() {
  return (
    <main className="page">
      <header className="page-header">
        <h1>Checkout</h1>
        <p>Tell us where and when to deliver.</p>
      </header>
      <Checkout />
    </main>
  );
}
