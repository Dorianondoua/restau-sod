import { Loader, Markers, Navbar } from "@/components/Chrome";
import { Bowl, Design, Goals } from "@/components/Interactive";
import { Motion } from "@/components/Motion";
import { Action, Delivered, Footer, Hero, Join, Partners, Quality } from "@/components/Sections";

export default function Home() {
  return (
    <>
      <Loader />
      <Navbar />
      <Markers />
      <main>
        <Hero />
        <Delivered />
        <Goals />
        <Partners />
        <Design />
        <Bowl />
        <Action />
        <Quality />
        <Join />
      </main>
      <Footer />
      <Motion />
    </>
  );
}
