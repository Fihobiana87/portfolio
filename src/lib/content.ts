// Single source of truth for every piece of copy on the site.
// Sources: the previous portfolio (fihobiana.is-a.dev), its repository
// history, and the CV in /public/cv. Nothing here is invented: when a fact
// has no source (a date, a metric), it is simply left out.

export type Lang = "fr" | "en";
export type Bi = { fr: string; en: string };

export const SITE_URL = "https://fihobiana.is-a.dev";

export const identity = {
  name: "Fihobiana Razafindraibe",
  firstName: "Fihobiana",
  lastName: "Razafindraibe",
  role: { fr: "Digital Creator — Marketing / IA", en: "Digital Creator — Marketing / AI" } as Bi,
  disciplines: { fr: "Marketing · Commerce · IA", en: "Marketing · Commerce · AI" } as Bi,
  location: "Madagascar",
  timezone: "Indian/Antananarivo",
  available: { fr: "Disponible pour projets", en: "Available for projects" } as Bi,
  intro: {
    fr: "Je construis des marques, des produits et des expériences digitales — entre commerce et IA.",
    en: "I build brands, products and digital experiences — between commerce and AI.",
  } as Bi,
  email: "razafindraibe.fihobiana877@gmail.com",
  phone: { display: "+261 38 580 67 47", href: "tel:+261385806747" },
  whatsapp: "https://wa.me/261385806747",
  github: "https://github.com/Fihobiana87",
  githubHandle: "Fihobiana87",
  cv: "/cv/CV_RAZAFINDRAIBE.pdf",
};

// ---------------------------------------------------------------- navigation
export type SectionId = "about" | "projects" | "skills" | "journey" | "contact";

export const sections: { id: SectionId; index: string; label: Bi; metaphor: Bi }[] = [
  { id: "about", index: "01", label: { fr: "À propos", en: "About" }, metaphor: { fr: "Observatoire", en: "Observatory" } },
  { id: "projects", index: "02", label: { fr: "Projets", en: "Projects" }, metaphor: { fr: "Expéditions", en: "Expeditions" } },
  { id: "skills", index: "03", label: { fr: "Compétences", en: "Skills" }, metaphor: { fr: "Constellations", en: "Constellations" } },
  { id: "journey", index: "04", label: { fr: "Parcours", en: "Journey" }, metaphor: { fr: "Trajectoire", en: "Trajectory" } },
  { id: "contact", index: "05", label: { fr: "Contact", en: "Contact" }, metaphor: { fr: "Signal", en: "Signal" } },
];

// ---------------------------------------------------------------- about
export const about = {
  headline: {
    fr: "J'aime relier les idées, le commerce et le digital.",
    en: "I like connecting ideas, commerce and digital.",
  } as Bi,
  profile: {
    fr: "Je regarde chaque projet dans son ensemble — l'idée, le marché, l'image. Un pied dans le commerce, l'autre dans l'IA : j'ai construit E-Kata et créé Nouvaka.",
    en: "I look at every project as a whole — the idea, the market, the image. One foot in commerce, the other in AI: I built E-Kata and created Nouvaka.",
  } as Bi,
  method: {
    fr: "J'apprends, je teste, j'améliore. C'est ainsi qu'est né Nouvaka. Le marketing digital, pour moi, c'est de la stratégie, de la créativité et du contact humain ; la technologie et l'IA rendent ces idées concrètes.",
    en: "I learn, test, improve. That's how Nouvaka was born. To me, digital marketing is strategy, creativity and human contact; technology and AI make those ideas concrete.",
  } as Bi,
  triad: [
    { fr: "Marketing", en: "Marketing" },
    { fr: "Commerce", en: "Commerce" },
    { fr: "Intelligence artificielle", en: "Artificial intelligence" },
  ] as Bi[],
  triadCaption: {
    fr: "Trois mondes, un seul objectif : transformer une idée en résultat concret.",
    en: "Three worlds, one goal: turning an idea into a concrete result.",
  } as Bi,
  values: [
    { title: { fr: "Curiosité", en: "Curiosity" }, text: { fr: "Comprendre avant d'agir, dans un marché comme dans une pile technique.", en: "Understand before acting — in a market as in a tech stack." } },
    { title: { fr: "Action", en: "Action" }, text: { fr: "Passer d'une idée à quelque chose de concret, rapidement.", en: "Move from an idea to something concrete, quickly." } },
    { title: { fr: "Sens du client", en: "Customer sense" }, text: { fr: "Toujours revenir à ce qui donne confiance et facilite la décision.", en: "Always return to what builds trust and eases the decision." } },
    { title: { fr: "Cohérence", en: "Consistency" }, text: { fr: "Aligner le produit, la marque et le discours commercial.", en: "Align the product, the brand and the sales message." } },
  ] as { title: Bi; text: Bi }[],
  languages: [
    { name: { fr: "Malagasy", en: "Malagasy" }, level: { fr: "Langue maternelle", en: "Native" } },
    { name: { fr: "Français", en: "French" }, level: { fr: "Niveau B2", en: "B2 level" } },
    { name: { fr: "Anglais", en: "English" }, level: { fr: "Niveau A2", en: "A2 level" } },
  ] as { name: Bi; level: Bi }[],
  interests: [
    { fr: "Scoutisme", en: "Scouting" },
    { fr: "Football", en: "Football" },
  ] as Bi[],
  quote: {
    fr: "J'avance avec curiosité, discipline et envie de créer des projets qui parlent aux gens.",
    en: "I move forward with curiosity, discipline and the drive to build projects that speak to people.",
  } as Bi,
  portraitAlt: {
    fr: "Fihobiana Razafindraibe assis sur un rocher, le regard tourné vers l'horizon",
    en: "Fihobiana Razafindraibe sitting on a rock, looking towards the horizon",
  } as Bi,
};

// ---------------------------------------------------------------- projects
export type ProjectLink = { label: Bi; href: string };
export type ProjectImage = { src: string; width: number; height: number; alt: Bi };

export type Project = {
  slug: "nouvaka" | "madadocs" | "dashboard-seo" | "e-kata";
  code: string;
  name: string;
  kind: Bi;
  status: Bi;
  summary: Bi;
  tags: string[];
  features?: Bi[];
  note?: Bi;
  links?: ProjectLink[];
  images?: ProjectImage[];
};

export const projects: Project[] = [
  {
    slug: "nouvaka",
    code: "EXP-01",
    name: "Nouvaka",
    kind: { fr: "Plateforme SaaS — Créateur", en: "SaaS platform — Creator" },
    status: { fr: "Créée et lancée", en: "Created and launched" },
    summary: {
      fr: "Une plateforme pour créer des assistants IA sur mesure — un nom, un ton, des consignes — puis discuter avec eux comme avec un collègue, sans écrire de code.",
      en: "A platform to create custom AI assistants — a name, a tone, instructions — then chat with them like a colleague, without writing code.",
    },
    tags: ["Assistants IA", "SaaS", "Branding", "Produit"],
    features: [
      { fr: "Assistants personnalisables : nom, ton, consignes", en: "Customizable assistants: name, tone, instructions" },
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
    images: [
      { src: "/images/projects/nouvaka-platform-1.jpg", width: 1568, height: 726, alt: { fr: "Page d'accueil de la plateforme Nouvaka : « Work less. Achieve more. »", en: "Nouvaka platform home page: “Work less. Achieve more.”" } },
      { src: "/images/projects/nouvaka-1.jpg", width: 1568, height: 726, alt: { fr: "Site vitrine Nouvaka, section d'accueil", en: "Nouvaka marketing site, hero section" } },
      { src: "/images/projects/nouvaka-3.jpg", width: 1568, height: 726, alt: { fr: "Site vitrine Nouvaka, présentation des services", en: "Nouvaka marketing site, services overview" } },
    ],
  },
  {
    slug: "madadocs",
    code: "EXP-02",
    name: "MadaDocs",
    kind: { fr: "Application web", en: "Web application" },
    status: { fr: "En ligne", en: "Live" },
    summary: {
      fr: "Génère des documents administratifs malgaches — CV, lettres, factures — avec un aperçu en direct, sans compte requis.",
      en: "Generates Malagasy administrative documents — CVs, letters, invoices — with a live preview, no account required.",
    },
    tags: ["Génération de documents", "Formulaires dynamiques", "PDF"],
    note: {
      fr: "Assistant IA intégré, pas encore activé sur le site.",
      en: "Built-in AI assistant, not yet active on the live site.",
    },
    links: [{ label: { fr: "Ouvrir MadaDocs", en: "Open MadaDocs" }, href: "https://madadocs.freedev.app/" }],
  },
  {
    slug: "dashboard-seo",
    code: "EXP-03",
    name: "Dashboard SEO",
    kind: { fr: "Projet d'entreprise — Nuklear", en: "Company project — Nuklear" },
    status: { fr: "Dépôt privé", en: "Private repository" },
    summary: {
      fr: "Un tableau de bord SEO mensuel pour les dirigeants de TPE/PME, lisible en 5 minutes, sans jargon.",
      en: "A monthly SEO dashboard for small-business owners, readable in 5 minutes, with no jargon.",
    },
    tags: ["Next.js", "TypeScript", "Prisma / PostgreSQL", "Tailwind CSS", "Google API"],
    note: {
      fr: "Code non public. Fonctionnel en développement ; pas encore déployé publiquement.",
      en: "Code not public. Functional in development; not yet publicly deployed.",
    },
  },
  {
    slug: "e-kata",
    code: "EXP-04",
    name: "E-Kata",
    kind: { fr: "E-commerce — Projet de fin d'année DTS", en: "E-commerce — DTS final-year project" },
    status: { fr: "Mai 2025", en: "May 2025" },
    summary: {
      fr: "Une boutique en ligne pensée avec une vision business : parcours d'achat, produits, utilisateurs, et une architecture MVC solide.",
      en: "An online store designed with a business mindset: purchase flow, products, users, and a solid MVC architecture.",
    },
    tags: ["PHP", "MySQL", "MVC", "Bootstrap", "JavaScript"],
    features: [
      { fr: "Architecture MVC claire et évolutive", en: "Clear, evolvable MVC architecture" },
      { fr: "Gestion des utilisateurs et des accès", en: "User and access management" },
      { fr: "Produits, panier, suivi de commande", en: "Products, cart, order tracking" },
      { fr: "Back-office d'administration", en: "Admin back-office" },
    ],
    images: [
      { src: "/images/projects/e-kata-2.jpg", width: 1366, height: 589, alt: { fr: "Boutique E-Kata, page d'accueil « Promos exclusives »", en: "E-Kata store home page, “Exclusive deals”" } },
      { src: "/images/projects/e-kata-3.jpg", width: 1366, height: 599, alt: { fr: "Boutique E-Kata, liste de produits", en: "E-Kata store, product listing" } },
      { src: "/images/projects/e-kata-4.jpg", width: 1366, height: 596, alt: { fr: "Boutique E-Kata, page produit", en: "E-Kata store, product page" } },
      { src: "/images/projects/e-kata-5.jpg", width: 1366, height: 592, alt: { fr: "Boutique E-Kata, panier", en: "E-Kata store, cart" } },
      { src: "/images/projects/e-kata-1.jpg", width: 1102, height: 451, alt: { fr: "Base de données MySQL d'E-Kata : tables produits, commandes, utilisateurs", en: "E-Kata MySQL database: products, orders, users tables" } },
    ],
  },
];

export const designWork = {
  title: { fr: "Communication visuelle", en: "Visual communication" } as Bi,
  lede: { fr: "Des supports pour communiquer et vendre mieux.", en: "Material to communicate and sell better." } as Bi,
  items: [
    { src: "/images/photos/photo-1.png", width: 720, height: 720, caption: "E-Create", sub: { fr: "Logo · Livres personnalisés", en: "Logo · Personalized books" }, light: true },
    { src: "/images/photos/nouvaka-logo.png", width: 500, height: 499, caption: "Nouvaka", sub: { fr: "Identité & contenus", en: "Identity & content" }, light: false },
    { src: "/images/photos/photo-4.jpg", width: 1000, height: 1415, caption: "Tourisme Challenge", sub: { fr: "Affiche évènementielle", en: "Event poster" }, light: false },
  ],
};

// ---------------------------------------------------------------- skills
export type SkillGroupId = "marketing" | "product" | "web" | "design" | "work";

export type Skill = {
  id: string;
  name: Bi;
  group: SkillGroupId;
  /** Where this skill is demonstrated — only verifiable references. */
  evidence?: Bi;
  links?: string[];
};

export const skillGroups: { id: SkillGroupId; name: Bi }[] = [
  { id: "marketing", name: { fr: "Marketing & commerce", en: "Marketing & commerce" } },
  { id: "product", name: { fr: "Produit & IA", en: "Product & AI" } },
  { id: "web", name: { fr: "Technologies web", en: "Web technologies" } },
  { id: "design", name: { fr: "Design & communication", en: "Design & communication" } },
  { id: "work", name: { fr: "Façon de travailler", en: "Ways of working" } },
];

const ekata = { fr: "Utilisé sur E-Kata", en: "Used on E-Kata" };
const dashboard = { fr: "Utilisé sur le Dashboard SEO", en: "Used on the SEO Dashboard" };
const dts = { fr: "DTS Marketing digital & commerce — ESPIC", en: "DTS Digital Marketing & Commerce — ESPIC" };

export const skills: Skill[] = [
  { id: "digital-marketing", group: "marketing", name: { fr: "Marketing digital", en: "Digital marketing" }, evidence: dts, links: ["content-strategy", "social", "branding"] },
  { id: "commerce", group: "marketing", name: { fr: "Commerce", en: "Commerce" }, evidence: dts, links: ["customer", "php"] },
  { id: "content-strategy", group: "marketing", name: { fr: "Stratégie de contenu", en: "Content strategy" }, links: ["social", "visuals"] },
  { id: "social", group: "marketing", name: { fr: "Gestion des réseaux sociaux", en: "Social media management" }, links: ["canva"] },
  { id: "customer", group: "marketing", name: { fr: "Relation client", en: "Customer relations" }, evidence: { fr: "Service client chez Ma-tsiro Traiteur", en: "Customer service at Ma-tsiro Traiteur" }, links: ["communication"] },
  { id: "entrepreneurship", group: "marketing", name: { fr: "Esprit entrepreneurial", en: "Entrepreneurial mindset" }, evidence: { fr: "Création de Nouvaka", en: "Created Nouvaka" }, links: ["product-design"] },

  { id: "product-design", group: "product", name: { fr: "Conception produit", en: "Product design" }, evidence: { fr: "Nouvaka, MadaDocs", en: "Nouvaka, MadaDocs" }, links: ["branding", "ai", "nextjs"] },
  { id: "branding", group: "product", name: { fr: "Positionnement de marque", en: "Brand positioning" }, evidence: { fr: "Identité de Nouvaka", en: "Nouvaka's identity" }, links: ["illustrator"] },
  { id: "ai", group: "product", name: { fr: "Automatisation IA", en: "AI automation" }, evidence: { fr: "Assistants IA de Nouvaka", en: "Nouvaka's AI assistants" }, links: ["nocode"] },
  { id: "nocode", group: "product", name: { fr: "No-code / intégrations", en: "No-code / integrations" } },

  { id: "html", group: "web", name: { fr: "HTML", en: "HTML" }, evidence: ekata, links: ["css", "js"] },
  { id: "css", group: "web", name: { fr: "CSS / Bootstrap", en: "CSS / Bootstrap" }, evidence: ekata, links: ["tailwind"] },
  { id: "js", group: "web", name: { fr: "JavaScript", en: "JavaScript" }, evidence: ekata, links: ["ts"] },
  { id: "php", group: "web", name: { fr: "PHP / MySQL", en: "PHP / MySQL" }, evidence: { fr: "Architecture MVC d'E-Kata", en: "E-Kata's MVC architecture" }, links: ["js"] },
  { id: "csharp", group: "web", name: { fr: "C#", en: "C#" } },
  { id: "nextjs", group: "web", name: { fr: "Next.js", en: "Next.js" }, evidence: dashboard, links: ["ts", "tailwind"] },
  { id: "ts", group: "web", name: { fr: "TypeScript", en: "TypeScript" }, evidence: dashboard },
  { id: "tailwind", group: "web", name: { fr: "Tailwind CSS", en: "Tailwind CSS" }, evidence: dashboard },

  { id: "visuals", group: "design", name: { fr: "Création de visuels", en: "Visual creation" }, evidence: { fr: "E-Create, affiche Tourisme Challenge", en: "E-Create, Tourisme Challenge poster" }, links: ["photoshop", "illustrator", "canva"] },
  { id: "photoshop", group: "design", name: { fr: "Photoshop", en: "Photoshop" } },
  { id: "illustrator", group: "design", name: { fr: "Illustrator", en: "Illustrator" } },
  { id: "canva", group: "design", name: { fr: "Canva", en: "Canva" } },

  { id: "project-mgmt", group: "work", name: { fr: "Gestion de projet", en: "Project management" }, links: ["teamwork", "product-design"] },
  { id: "communication", group: "work", name: { fr: "Communication", en: "Communication" }, links: ["teamwork"] },
  { id: "teamwork", group: "work", name: { fr: "Travail en équipe", en: "Teamwork" } },
  { id: "detail", group: "work", name: { fr: "Sens du détail", en: "Attention to detail" }, links: ["visuals"] },
  { id: "analysis", group: "work", name: { fr: "Esprit d'analyse", en: "Analytical thinking" }, links: ["project-mgmt"] },
];

// ---------------------------------------------------------------- journey
export type JourneyStep = {
  period: Bi;
  kind: Bi;
  title: Bi;
  place?: string;
  text?: Bi;
};

export const journey: JourneyStep[] = [
  {
    period: { fr: "2020 — 2023", en: "2020 — 2023" },
    kind: { fr: "Formation", en: "Education" },
    title: { fr: "Baccalauréat série OSE", en: "Baccalaureate, OSE track" },
    place: "LMAI — Ankadikely",
  },
  {
    period: { fr: "Oct. 2023 — Mai 2025", en: "Oct 2023 — May 2025" },
    kind: { fr: "Formation", en: "Education" },
    title: { fr: "DTS Marketing digital et Commerce", en: "DTS in Digital Marketing and Commerce" },
    place: "ESPIC Madagascar — Ankazomanga",
    text: {
      fr: "Une base claire pour comprendre le client, la vente, la communication et le rôle du digital.",
      en: "A clear foundation to understand customers, sales, communication and the role of digital.",
    },
  },
  {
    period: { fr: "Mai 2025", en: "May 2025" },
    kind: { fr: "Projet académique", en: "Academic project" },
    title: { fr: "E-Kata — projet de fin d'année", en: "E-Kata — final-year project" },
    text: {
      fr: "Conception complète d'une architecture e-commerce et d'une interface pensée pour la conversion.",
      en: "End-to-end design of an e-commerce architecture and an interface built for conversion.",
    },
  },
  {
    period: { fr: "Juin 2025 — Avr. 2026", en: "Jun 2025 — Apr 2026" },
    kind: { fr: "Expérience", en: "Experience" },
    title: { fr: "Serveur", en: "Restaurant server" },
    place: "Ma-tsiro Traiteur",
    text: {
      fr: "Service client chaleureux et professionnel, pour une expérience positive qui fidélise la clientèle.",
      en: "Warm, professional customer service, for a positive experience that builds customer loyalty.",
    },
  },
  {
    period: { fr: "Oct. 2025 — Mars 2026", en: "Oct 2025 — Mar 2026" },
    kind: { fr: "Formation", en: "Education" },
    title: { fr: "Français, niveau avancé (B2)", en: "French, advanced level (B2)" },
    place: "EPLF — Ankadimbahoaka",
  },
  {
    period: { fr: "Lancement", en: "Launch" },
    kind: { fr: "Produit", en: "Product" },
    title: { fr: "Nouvaka", en: "Nouvaka" },
    text: {
      fr: "Une plateforme d'assistants IA, créée pour faire gagner du temps au quotidien.",
      en: "An AI assistant platform, built to save time every day.",
    },
  },
  {
    period: { fr: "Projets récents", en: "Recent projects" },
    kind: { fr: "Produits", en: "Products" },
    title: { fr: "MadaDocs · Dashboard SEO", en: "MadaDocs · SEO Dashboard" },
    text: {
      fr: "Un générateur de documents administratifs en ligne, et un tableau de bord SEO pour Nuklear.",
      en: "An online administrative-document generator, and an SEO dashboard for Nuklear.",
    },
  },
  {
    period: { fr: "Ensuite", en: "Next" },
    kind: { fr: "Objectif", en: "Goal" },
    title: { fr: "Entreprendre et collaborer sur des projets ambitieux", en: "Build ventures and collaborate on ambitious projects" },
    text: {
      fr: "Faire grandir Nouvaka, progresser en marketing digital et créer des marques qui inspirent confiance.",
      en: "Grow Nouvaka, keep improving in digital marketing, and build brands people trust.",
    },
  },
];

// ---------------------------------------------------------------- contact
export const contact = {
  headline: { fr: "Parlons projet ou opportunité.", en: "Let's talk project or opportunity." } as Bi,
  lede: {
    fr: "Marketing digital, commerce, produits IA : ouvert aux projets et aux collaborations qui valent la peine d'être construits.",
    en: "Digital marketing, commerce, AI products: open to projects and collaborations worth building.",
  } as Bi,
};

// ---------------------------------------------------------------- ui strings
export const ui = {
  skip: { fr: "Aller au contenu", en: "Skip to content" },
  menu: { fr: "Menu", en: "Menu" },
  close: { fr: "Fermer", en: "Close" },
  mainNav: { fr: "Navigation principale", en: "Main navigation" },
  exploreProjects: { fr: "Explorer les projets", en: "Explore projects" },
  contactMe: { fr: "Me contacter", en: "Get in touch" },
  scroll: { fr: "Faire défiler", en: "Scroll" },
  localTime: { fr: "Heure locale", en: "Local time" },
  switchLang: { fr: "Read in English", en: "Lire en français" },
  features: { fr: "Fonctionnalités", en: "Features" },
  stack: { fr: "Technologies", en: "Stack" },
  status: { fr: "Statut", en: "Status" },
  noteLabel: { fr: "À noter", en: "Note" },
  gallery: { fr: "Captures d'écran", en: "Screenshots" },
  previous: { fr: "Image précédente", en: "Previous image" },
  next: { fr: "Image suivante", en: "Next image" },
  docTypes: { fr: "Documents générés", en: "Generated documents" },
  skillsIntro: {
    fr: "Chaque étoile est une compétence, reliée à celles avec qui elle travaille. Survolez, touchez ou parcourez au clavier pour voir où elle a servi.",
    en: "Each star is a skill, connected to those it works with. Hover, tap or tab through to see where it was used.",
  },
  skillsHeadline: { fr: "Des compétences qui se répondent.", en: "Skills that answer each other." },
  allGroups: { fr: "Tout", en: "All" },
  connectedTo: { fr: "Reliée à", en: "Connected to" },
  usedIn: { fr: "Où", en: "Where" },
  selectSkill: { fr: "Sélectionnez une étoile pour voir le détail.", en: "Select a star to see the details." },
  projectsHeadline: { fr: "Partir d'un besoin réel, aller jusqu'au produit.", en: "Start from a real need, go all the way to the product." },
  journeyHeadline: { fr: "Un parcours entre commerce, digital et projets concrets.", en: "A path between commerce, digital and concrete projects." },
  languages: { fr: "Langues", en: "Languages" },
  interests: { fr: "En dehors", en: "Outside work" },
  values: { fr: "Principes", en: "Principles" },
  writeEmail: { fr: "Écrire un e-mail", en: "Send an email" },
  copy: { fr: "Copier l'adresse", en: "Copy address" },
  copied: { fr: "Adresse copiée", en: "Address copied" },
  downloadCv: { fr: "Télécharger le CV (PDF)", en: "Download CV (PDF)" },
  backToTop: { fr: "Retour en haut", en: "Back to top" },
  newTab: { fr: "(nouvel onglet)", en: "(new tab)" },
};

export const tr = (b: Bi, lang: Lang) => b[lang];
