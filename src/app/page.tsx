import { Loader, Markers } from "@/components/Chrome";
import { Bowl, Design, Goals } from "@/components/Interactive";
import { Motion } from "@/components/Motion";
import { Action, Delivered, Hero, Join, Partners, Quality } from "@/components/Sections";

export default function Home() {
  return (
    <>
      <Loader />
      <Markers />
      <main className="home">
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
      <Motion />
    </>
  );
}
