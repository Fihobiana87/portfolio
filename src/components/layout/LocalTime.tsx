"use client";

import { useEffect, useState } from "react";
import { identity, ui, type Lang } from "@/lib/content";

/** Time in Madagascar. Rendered after mount so server and client HTML match. */
export function LocalTime({ lang, className }: { lang: Lang; className?: string }) {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: identity.timezone,
    });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, [lang]);

  return (
    <span className={`t-mono ${className ?? ""}`}>
      <span className="sr-only">{ui.localTime[lang]} : </span>
      MG {time ?? "--:--"} <span aria-hidden="true">UTC+3</span>
    </span>
  );
}
