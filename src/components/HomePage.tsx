import type { Lang } from "@/lib/content";
import { SiteHeader } from "./layout/SiteHeader";
import { SiteFooter } from "./layout/SiteFooter";
import { MotionLayer } from "./layout/MotionLayer";
import { Hero } from "./hero/Hero";
import { About } from "./sections/About";
import { Projects } from "./sections/Projects";
import { Skills } from "./sections/Skills";
import { Journey } from "./sections/Journey";
import { Contact } from "./sections/Contact";

export function HomePage({ lang }: { lang: Lang }) {
  return (
    <>
      <SiteHeader lang={lang} />
      <main id="main">
        <Hero lang={lang} />
        <About lang={lang} />
        <Projects lang={lang} />
        <Skills lang={lang} />
        <Journey lang={lang} />
        <Contact lang={lang} />
      </main>
      <SiteFooter lang={lang} />
      <MotionLayer />
    </>
  );
}
