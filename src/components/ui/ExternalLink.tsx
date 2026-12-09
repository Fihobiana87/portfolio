import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { ui, type Lang } from "@/lib/content";

export function ExternalLink({ href, lang, children, className = "link-arrow" }: { href: string; lang: Lang; children: ReactNode; className?: string }) {
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <ArrowUpRight aria-hidden="true" size={16} strokeWidth={1.6} />
      <span className="sr-only"> {ui.newTab[lang]}</span>
    </a>
  );
}
