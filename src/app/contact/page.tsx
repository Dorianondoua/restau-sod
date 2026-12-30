import type { Metadata } from "next";
import { Contact } from "@/components/Shop";

export const metadata: Metadata = { title: "Contact", description: "A question, a catering request or a partnership? Write to us." };

export default function Page() {
  return (
    <main className="page">
      <header className="page-header">
        <h1>Contact us</h1>
        <p>A question, a catering request or a partnership? Write to us.</p>
      </header>
      <Contact />
    </main>
  );
}
