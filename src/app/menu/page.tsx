import type { Metadata } from "next";
import { CartBar, MenuGrid } from "@/components/Shop";

export const metadata: Metadata = { title: "Menu", description: "Fresh meals, cooked every day and delivered to your door." };

export default function Page() {
  return (
    <main className="page">
      <header className="page-header">
        <h1>Our menu</h1>
        <p>Fresh meals, cooked every day and delivered to your door.</p>
      </header>
      <MenuGrid />
      <CartBar />
    </main>
  );
}
