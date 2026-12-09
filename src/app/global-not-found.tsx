import type { Metadata } from "next";
import Link from "next/link";
import { fontVariables } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "404 — Hors orbite / Off orbit",
  description: "Cette page n'existe pas. This page does not exist.",
  robots: { index: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="fr" className={fontVariables}>
      <body>
        <main className="not-found">
          <p className="t-mono">Erreur 404 · Error 404</p>
          <h1 className="t-h2">
            Hors orbite.<span className="block text-lavender italic">Off orbit.</span>
          </h1>
          <p className="t-body max-w-md">Cette page n&apos;existe pas. — This page does not exist.</p>
          <div className="flex flex-wrap gap-3">
            <Link className="btn btn-primary" href="/">Retour à l&apos;accueil</Link>
            <Link className="btn btn-ghost" href="/en" hrefLang="en">Back home</Link>
          </div>
        </main>
      </body>
    </html>
  );
}
