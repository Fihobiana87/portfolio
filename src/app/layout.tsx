import type { Metadata } from "next";
import { Space_Grotesk, Inter, Space_Mono } from "next/font/google";
import { LangProvider } from "@/lib/i18n";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://fihobiana.vercel.app"),
  title: "Fihobiana Razafindraibe — Digital Creator",
  description:
    "Fihobiana Razafindraibe — créateur digital à Madagascar. Marketing, commerce et produits IA. Créateur de Nouvaka et E-Kata.",
  openGraph: {
    title: "Fihobiana Razafindraibe — Digital Creator",
    description: "Marketing digital, commerce et produits IA. Créateur de Nouvaka et E-Kata.",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/images/icons/fr-icon.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="fr"
      className={`${spaceGrotesk.variable} ${inter.variable} ${spaceMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-void text-starlight">
        <a className="skip-link" href="#main">
          Aller au contenu
        </a>
        <LangProvider>{children}</LangProvider>
      </body>
    </html>
  );
}
