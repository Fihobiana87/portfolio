"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Check, Copy } from "lucide-react";

export function CopyButton({ value, label, done }: { value: string; label: string; done: string }) {
  const [copied, setCopied] = useState(false);
  // false on the server, real capability on the client — no hydration mismatch.
  const supported = useSyncExternalStore(
    noopSubscribe,
    () => !!navigator.clipboard,
    () => false,
  );
  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 2200);
    return () => window.clearTimeout(t);
  }, [copied]);

  if (!supported) return null;

  return (
    <button
      type="button"
      className="btn btn-ghost"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
        } catch {
          /* clipboard refused: the mailto link remains available */
        }
      }}
    >
      {copied ? <Check aria-hidden="true" size={18} strokeWidth={1.6} /> : <Copy aria-hidden="true" size={18} strokeWidth={1.6} />}
      <span aria-live="polite">{copied ? done : label}</span>
    </button>
  );
}

const noopSubscribe = () => () => {};
