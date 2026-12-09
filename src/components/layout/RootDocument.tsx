import type { ReactNode } from "react";
import { fontVariables } from "@/lib/fonts";
import { personJsonLd } from "@/lib/metadata";
import { ui, type Lang } from "@/lib/content";

export function RootDocument({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    <html lang={lang} className={fontVariables} suppressHydrationWarning>
      <body>
        <a className="skip-link" href="#main">
          {ui.skip[lang]}
        </a>
        {children}
        <script
          type="application/ld+json"
          // Static, server-generated data — no user input.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd(lang)) }}
        />
      </body>
    </html>
  );
}
