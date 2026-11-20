// Single source of truth for all site copy — condensed, de-duplicated.
// Every string that was repeated across the old multi-page site
// (statement vs about-lede, index timeline vs about timeline, etc.)
// has been merged into one canonical version here.

export type Bi = { fr: string; en: string };

export const identity = {
  name: "Fihobiana Razafindraibe",
  role: { fr: "Digital Creator — Marketing / IA", en: "Digital Creator — Marketing / AI" } as Bi,
  location: "Madagascar",
  available: { fr: "Disponible pour projets", en: "Available for projects" } as Bi,
  bio: {
    fr: "Je construis des marques, produits et expériences digitales — entre commerce et IA.",
    en: "I build brands, products and digital experiences — between commerce and AI.",
  } as Bi,
  email: "razafindraibe.fihobiana877@gmail.com",
  phones: ["+261 38 580 67 47", "+261 37 970 28 39"],
  whatsapp: "https://wa.me/261385806747",
  github: "https://github.com/Fihobiana87",
  cv: "/cv/CV_RAZAFINDRAIBE.pdf",
};

export const stats: { value: string; label: Bi }[] = [
  { value: "02", label: { fr: "Projets phares", en: "Flagship projects" } },
  { value: "01", label: { fr: "Produit IA lancé", en: "AI product launched" } },
  { value: "100%", label: { fr: "Énergie & curiosité", en: "Energy & curiosity" } },
];

// ---------- 02 — My Orbit (About) ----------
export const orbit = {
  headline: {
    fr: "Relier les idées, le commerce et le digital.",
    en: "Connecting ideas, commerce and digital.",
  } as Bi,
  lede: {
    fr: "Entrepreneur passionné de digital et de commerce : j'apprends, je teste, j'améliore. C'est ainsi qu'est né Nouvaka.",
    en: "Entrepreneur passionate about digital and commerce: I learn, test, improve. That's how Nouvaka was born.",
  } as Bi,
  values: [
    { icon: "compass", title: { fr: "Curiosité", en: "Curiosity" }, text: { fr: "Comprendre avant d'agir.", en: "Understand before acting." } },
    { icon: "bolt", title: { fr: "Action", en: "Action" }, text: { fr: "Passer de l'idée au concret, vite.", en: "From idea to concrete, fast." } },
    { icon: "handshake", title: { fr: "Sens du client", en: "Customer sense" }, text: { fr: "Ce qui donne confiance d'abord.", en: "What builds trust first." } },
    { icon: "layers", title: { fr: "Cohérence", en: "Consistency" }, text: { fr: "Produit, marque et discours alignés.", en: "Product, brand and message aligned." } },
  ] as { icon: string; title: Bi; text: Bi }[],
  timeline: [
    { tag: { fr: "Études", en: "Studies" }, title: { fr: "DTS Marketing digital & commerce — ESPIC Madagascar", en: "DTS Digital Marketing & Commerce — ESPIC Madagascar" } },
    { tag: { fr: "Pratique", en: "Practice" }, title: { fr: "Création de contenus et d'outils numériques", en: "Creating content and digital tools" } },
    { tag: { fr: "Projet", en: "Project" }, title: { fr: "E-Kata — e-commerce, expérience client, technologies web", en: "E-Kata — e-commerce, customer experience, web technologies" } },
    { tag: { fr: "Lancement", en: "Launch" }, title: { fr: "Nouvaka — plateforme d'assistants IA", en: "Nouvaka — AI assistant platform" } },
    { tag: { fr: "Objectif", en: "Goal" }, title: { fr: "Entreprendre et collaborer sur des projets ambitieux", en: "Build ventures, collaborate on ambitious projects" } },
  ] as { tag: Bi; title: Bi }[],
  gallery: [
    { image: "/images/photos/photo-1.png", caption: "E-Create", sub: { fr: "Logo · Livres personnalisés", en: "Logo · Personalized books" } },
    { image: "/images/photos/nouvaka-logo.png", caption: "Nouvaka", sub: { fr: "Identité & contenus", en: "Identity & content" } },
    { image: "/images/photos/photo-4.jpg", caption: "Tourisme Challenge", sub: { fr: "Affiche évènementielle", en: "Event poster" } },
  ],
};

// ---------- 03 — My Galaxies (Projects) ----------
export type Project = {
  slug: string;
  name: string;
  role: Bi;
  summary: Bi;
  tags: string[];
  features?: Bi[];
  note?: Bi;
  links?: { label: Bi; href: string }[];
  gallery?: string[];
  badge: Bi;
};

export const projects: Project[] = [
  {
    slug: "nouvaka",
    name: "Nouvaka",
    badge: { fr: "Créateur", en: "Creator" },
    role: { fr: "Créée et lancée", en: "Created and launched" },
    summary: {
      fr: "Plateforme pour créer des assistants IA sur mesure et discuter avec eux comme avec un collègue — sans code.",
      en: "A platform to create custom AI assistants and chat with them like a colleague — no code.",
    },
    tags: ["Assistants IA", "Plateforme SaaS", "Branding"],
    features: [
      { fr: "Assistants personnalisables (nom, ton, consignes)", en: "Customizable assistants (name, tone, instructions)" },
      { fr: "Modèle choisi automatiquement ou manuellement", en: "Model chosen automatically or manually" },
      { fr: "Conversations persistantes, historique complet", en: "Persistent conversations, full history" },
      { fr: "Crédits et données isolées par compte", en: "Credits and per-account data isolation" },
    ],
    note: {
      fr: "Pas encore disponible : outils connectés, paiement en ligne.",
      en: "Not yet available: connected tools, online payment.",
    },
    links: [
      { label: { fr: "Essayer la plateforme", en: "Try the platform" }, href: "https://nouvaka.razafindraibe-fihobiana877.workers.dev/" },
      { label: { fr: "Site vitrine", en: "Marketing site" }, href: "https://nouvaka.great-site.net" },
    ],
    gallery: ["/images/projects/nouvaka-platform-1.jpg", "/images/projects/nouvaka-1.jpg", "/images/projects/nouvaka-2.jpg", "/images/projects/nouvaka-3.jpg"],
  },
  {
    slug: "e-kata",
    name: "E-Kata",
    badge: { fr: "Projet d'études", en: "Academic project" },
    role: { fr: "Construit pendant mes études", en: "Built during my studies" },
    summary: {
      fr: "Boutique e-commerce pensée avec une vision business : parcours d'achat, produits, utilisateurs.",
      en: "E-commerce store designed with a business mindset: purchase flow, products, users.",
    },
    tags: ["E-commerce", "PHP", "MySQL", "MVC", "Bootstrap", "JavaScript"],
    features: [
      { fr: "Architecture MVC claire et évolutive", en: "Clear, evolvable MVC architecture" },
      { fr: "Gestion des utilisateurs et des accès", en: "User and access management" },
      { fr: "Produits, panier, suivi de commande", en: "Products, cart, order tracking" },
      { fr: "Back-office d'administration", en: "Admin back-office" },
    ],
    gallery: ["/images/projects/e-kata-1.jpg", "/images/projects/e-kata-2.jpg", "/images/projects/e-kata-3.jpg", "/images/projects/e-kata-4.jpg"],
  },
  {
    slug: "madadocs",
    name: "MadaDocs",
    badge: { fr: "En ligne", en: "Live" },
    role: { fr: "Projet récent", en: "Recent project" },
    summary: {
      fr: "Génère des documents administratifs malgaches (CV, lettres, factures) avec aperçu en direct, sans compte requis.",
      en: "Generates Malagasy administrative documents (CV, letters, invoices) with live preview, no account required.",
    },
    tags: ["Génération de documents", "Formulaires dynamiques", "PDF"],
    note: {
      fr: "Assistant IA intégré, pas encore activé sur le site.",
      en: "Built-in AI assistant, not yet active on the live site.",
    },
    links: [{ label: { fr: "Voir la démo", en: "Live demo" }, href: "https://madadocs.freedev.app/" }],
  },
  {
    slug: "nuklear",
    name: "Nuklear — Dashboard SEO",
    badge: { fr: "Dépôt privé", en: "Private repository" },
    role: { fr: "Projet d'entreprise", en: "Company project" },
    summary: {
      fr: "Tableau de bord SEO mensuel pour dirigeants de TPE/PME, lisible en 5 minutes sans jargon.",
      en: "Monthly SEO dashboard for small-business owners, readable in 5 minutes with no jargon.",
    },
    tags: ["Next.js", "TypeScript", "Prisma / PostgreSQL", "Tailwind CSS", "Google API"],
    note: {
      fr: "Code non public. Fonctionnel en développement ; pas encore déployé publiquement.",
      en: "Code not public. Functional in development; not yet publicly deployed.",
    },
  },
];

// ---------- 04 — My Constellation (Skills) ----------
export const skills: { group: Bi; items: string[] }[] = [
  { group: { fr: "Marketing & commerce", en: "Marketing & commerce" }, items: ["Marketing digital", "Commerce", "Stratégie de contenu", "Relation client", "Esprit entrepreneurial"] },
  { group: { fr: "Produit & IA", en: "Product & AI" }, items: ["Conception produit", "Positionnement de marque", "Automatisation IA", "No-code / intégrations"] },
  { group: { fr: "Technologies web", en: "Web technologies" }, items: ["HTML", "CSS / Bootstrap", "JavaScript", "PHP / MySQL", "C#"] },
  { group: { fr: "Design & communication", en: "Design & communication" }, items: ["Photoshop", "Illustrator", "Canva", "Gestion de projet", "Communication"] },
];

// ---------- 05 — Next Destination (Contact) ----------
export const contact = {
  headline: { fr: "Parlons projet ou opportunité.", en: "Let's talk project or opportunity." } as Bi,
  lede: {
    fr: "Marketing digital, commerce, produits IA, Nouvaka — ouvert à toute opportunité qui vaut la peine.",
    en: "Digital marketing, commerce, AI products, Nouvaka — open to any opportunity worth building.",
  } as Bi,
};

// ---------- Navigation / constellation destinations ----------
export const destinations: { id: string; index: string; nav: Bi; title: Bi }[] = [
  { id: "orbit", index: "01", nav: { fr: "À propos", en: "About" }, title: { fr: "My Orbit", en: "My Orbit" } },
  { id: "galaxies", index: "02", nav: { fr: "Projets", en: "Projects" }, title: { fr: "My Galaxies", en: "My Galaxies" } },
  { id: "constellation", index: "03", nav: { fr: "Compétences", en: "Skills" }, title: { fr: "My Constellation", en: "My Constellation" } },
  { id: "destination", index: "04", nav: { fr: "Contact", en: "Contact" }, title: { fr: "Next Destination", en: "Next Destination" } },
];
