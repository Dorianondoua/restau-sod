import type { Metadata } from "next";
import { BowlBuilder, CartBar } from "@/components/Shop";

export const metadata: Metadata = { title: "Bowl Builder", description: "A base, a protein, your vegetables and a sauce." };

export default function Page() {
  return (
    <main className="page">
      <header className="page-header">
        <h1>Build your bowl</h1>
        <p>A base, a protein, your vegetables and a sauce.</p>
      </header>
      <BowlBuilder />
      <CartBar />
    </main>
  );
}
