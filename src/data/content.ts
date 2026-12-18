// Every fact on the site comes from one of three sources, and nothing else:
// the CV in /public/cv, the first version of the site (commit b662baa), and
// what Fihobiana confirmed in chat (Nuklear SEO internship, June–Dec 2026).
// When a fact has no source (a date, a metric), it is left out.

export type Lang = "fr" | "en";
export type Bi = { fr: string; en: string };
export const t = (b: Bi, lang: Lang) => b[lang];

export const SITE_URL = "https://fihobiana.is-a.dev";

export const identity = {
  name: "Fihobiana Razafindraibe",
  first: "Fihobiana",
  last: "Razafindraibe",
  role: { fr: "Marketing digital, commerce et IA", en: "Digital marketing, commerce and AI" } as Bi,
  status: { fr: "Disponible pour projets", en: "Available for projects" } as Bi,
  location: "Madagascar",
  email: "razafindraibe.fihobiana877@gmail.com",
  phone: { display: "+261 38 580 67 47", href: "tel:+261385806747" },
  whatsapp: "https://wa.me/261385806747",
  github: "https://github.com/Fihobiana87",
  cv: "/cv/CV_RAZAFINDRAIBE.pdf",
};

export const hero = {
  lede: {
    fr: "Je conçois le produit, je crée son image et je pilote les campagnes qui le font connaître : un seul interlocuteur, de l'idée jusqu'au client.",
    en: "I build the product, design its look and run the campaigns that get it noticed: one person to work with, from the idea to the customer.",
  } as Bi,
  beams: [
    { fr: "Marketing", en: "Marketing" },
    { fr: "Commerce", en: "Commerce" },
    { fr: "IA", en: "AI" },
  ] as Bi[],
};

export const profile = {
  // The first sentence is from the first version of the site.
  statement: {
    fr: "Je regarde chaque projet dans son ensemble : l'idée, le marché, l'image. Je construis le produit, puis la façon de le présenter et de le vendre.",
    en: "I look at every project as a whole: the idea, the market, the image. I build the product, then the way it is presented and sold.",
  } as Bi,
  portraitAlt: {
    fr: "Portrait de Fihobiana Razafindraibe en costume sombre et chemise blanche",
    en: "Portrait of Fihobiana Razafindraibe in a dark suit and white shirt",
  } as Bi,
  facts: [
    {
      label: { fr: "Formation", en: "Education" },
      value: {
        fr: "DTS Marketing digital et Commerce, ESPIC Madagascar (2025)",
        en: "DTS in Digital Marketing and Commerce, ESPIC Madagascar (2025)",
      },
    },
    {
      label: { fr: "Marketing", en: "Marketing" },
      value: {
        fr: "Rédaction web SEO, mots clés, campagnes Meta Ads, réseaux sociaux. Outils : GA4, Search Console",
        en: "SEO copywriting, keyword research, Meta Ads campaigns, social media. Tools: GA4, Search Console",
      },
    },
    {
      label: { fr: "Web", en: "Web" },
      value: {
        fr: "HTML, CSS, JavaScript, PHP, MySQL, Next.js, TypeScript",
        en: "HTML, CSS, JavaScript, PHP, MySQL, Next.js, TypeScript",
      },
    },
    {
      label: { fr: "Design", en: "Design" },
      value: { fr: "Création de visuels : Photoshop, Illustrator, Canva", en: "Visual design: Photoshop, Illustrator, Canva" },
    },
    {
      label: { fr: "Langues", en: "Languages" },
      value: {
        fr: "Malagasy (maternelle), français (B2), anglais (A2)",
        en: "Malagasy (native), French (B2), English (A2)",
      },
    },
    {
      label: { fr: "En dehors", en: "Outside work" },
      value: { fr: "Scoutisme, football", en: "Scouting, football" },
    },
  ] as { label: Bi; value: Bi }[],
};

export type ProjectLink = { label: Bi; href: string };
export type Project = {
  slug: "nouvaka" | "dashboard-seo" | "madadocs" | "e-kata";
  name: string;
  kind: Bi;
  summary: Bi;
  detail?: Bi;
  features?: { name: Bi; text: Bi }[];
  stack: string;
  links?: ProjectLink[];
  image?: "nouvaka" | "dashboard" | "madadocs" | "ekata";
  imageAlt?: Bi;
};

export const projects: Project[] = [
  {
    slug: "nouvaka",
    name: "Nouvaka",
    kind: { fr: "Plateforme SaaS · créée et lancée", en: "SaaS platform · created and launched" },
    summary: {
      fr: "Une plateforme pour créer sa propre équipe d'assistants IA, sans écrire de code. Chacun a son rôle, son ton et ses consignes, se souvient des échanges et travaille à partir de vos documents.",
      en: "A platform for building your own team of AI assistants, without writing code. Each one has its role, tone and instructions, remembers past exchanges and works from your documents.",
    },
    features: [
      {
        name: { fr: "Une mémoire", en: "A memory" },
        text: {
          fr: "Chaque conversation est conservée. On la reprend des jours plus tard, là où on l'avait laissée.",
          en: "Every conversation is kept. You pick it up days later, right where you left it.",
        },
      },
      {
        name: { fr: "Une base de connaissances", en: "A knowledge base" },
        text: {
          fr: "On importe ses PDF, textes ou notes, et l'assistant y cherche les passages utiles avant de répondre.",
          en: "You import PDFs, texts or notes, and the assistant finds the useful passages before it answers.",
        },
      },
      {
        name: { fr: "Le bon modèle, au meilleur coût", en: "The right model, at the best cost" },
        text: {
          fr: "Nouvaka choisit parmi les modèles d'IA adaptés à la tâche, en commençant par le plus économique.",
          en: "Nouvaka picks among the AI models suited to the task, starting with the most economical.",
        },
      },
      {
        name: { fr: "La veille concurrentielle", en: "Competitive research" },
        text: {
          fr: "On confie à un assistant de recherche ses documents sur le marché : il compare les offres et en tire une synthèse.",
          en: "You hand a research assistant your market documents: it compares the offers and writes a summary.",
        },
      },
    ],
    stack: "Branding · React · TypeScript · Supabase · Cloudflare Workers",
    links: [
      { label: { fr: "Essayer la plateforme", en: "Try the platform" }, href: "https://nouvaka.razafindraibe-fihobiana877.workers.dev/" },
      { label: { fr: "Site vitrine", en: "Marketing site" }, href: "https://nouvaka.great-site.net" },
      { label: { fr: "Page Facebook", en: "Facebook page" }, href: "https://www.facebook.com/profile.php?id=61591811446305" },
    ],
    image: "nouvaka",
    imageAlt: {
      fr: "Page d'accueil de la plateforme Nouvaka",
      en: "Nouvaka platform home page",
    },
  },
  {
    slug: "dashboard-seo",
    name: "Dashboard SEO",
    kind: { fr: "Stage SEO · Nuklear · 2026", en: "SEO internship · Nuklear · 2026" },
    summary: {
      fr: "Un rapport SEO mensuel qu'un dirigeant de TPE ou de PME peut lire en cinq minutes, écrit sans jargon.",
      en: "A monthly SEO report a small-business owner can read in five minutes, written without jargon.",
    },
    detail: {
      fr: "L'outil est en ligne, réservé aux clients et à l'équipe : on s'y connecte par un lien reçu par e-mail, sans mot de passe. Le code est privé.",
      en: "The tool is live, for clients and the team only: you sign in with a link sent by email, no password. The code is private.",
    },
    features: [
      {
        name: { fr: "Google et les IA", en: "Google and AI" },
        text: {
          fr: "Où le site apparaît dans Google, et si ChatGPT, Claude ou Perplexity peuvent le lire.",
          en: "Where the site shows up in Google, and whether ChatGPT, Claude or Perplexity can read it.",
        },
      },
      {
        name: { fr: "Une note de santé sur 100", en: "A health score out of 100" },
        text: {
          fr: "Elle vient avec ce qui la ferait monter, et de combien de points.",
          en: "It comes with what would raise it, and by how many points.",
        },
      },
      {
        name: { fr: "Les actions à faire", en: "What to do next" },
        text: {
          fr: "Par exemple les avis qui attendent une réponse, avec le temps à prévoir.",
          en: "For example the reviews waiting for a reply, with the time to set aside.",
        },
      },
    ],
    stack: "Next.js · TypeScript · Prisma · PostgreSQL · Google API",
    image: "dashboard",
    imageAlt: {
      fr: "Page de connexion du Dashboard SEO : « Ce que votre visibilité en ligne vous rapporte. »",
      en: "SEO Dashboard sign-in page, in French: \"What your online visibility brings you.\"",
    },
  },
  {
    slug: "madadocs",
    name: "MadaDocs",
    kind: { fr: "Application web · en ligne", en: "Web app · live" },
    summary: {
      fr: "On choisit un modèle malgache (CV, lettre, attestation, facture), on remplit les champs utiles et on télécharge le PDF. Aucun compte n'est demandé.",
      en: "You pick a Malagasy template (CV, letter, certificate, invoice), fill in the fields that matter and download the PDF. No account is required.",
    },
    stack: "Formulaires dynamiques · Aperçu A4 · PDF",
    links: [{ label: { fr: "Ouvrir MadaDocs", en: "Open MadaDocs" }, href: "https://madadocs.freedev.app/" }],
    image: "madadocs",
    imageAlt: {
      fr: "Page d'accueil de MadaDocs : « Vos documents. Sans complication. »",
      en: "MadaDocs home page: \"Your documents. Without the hassle.\"",
    },
  },
  {
    slug: "e-kata",
    name: "E-Kata",
    kind: { fr: "E-commerce · projet de fin d'année DTS · 2025", en: "E-commerce · DTS final-year project · 2025" },
    summary: {
      fr: "Une boutique en ligne avec catalogue, panier, suivi de commande, comptes clients et back-office d'administration.",
      en: "An online store with a catalogue, cart, order tracking, customer accounts and an admin back-office.",
    },
    stack: "PHP · MySQL · MVC · JavaScript · Bootstrap",
    image: "ekata",
    imageAlt: {
      fr: "Page d'accueil de la boutique E-Kata",
      en: "E-Kata store home page",
    },
  },
];

export const visuals = [
  { key: "ecreate", caption: "E-Create", sub: { fr: "Logo", en: "Logo" } as Bi, alt: { fr: "Logo E-Create : un livre ouvert et une plume", en: "E-Create logo: an open book and a quill" } as Bi },
  { key: "nouvaka", caption: "Nouvaka", sub: { fr: "Visuel de campagne", en: "Campaign visual" } as Bi, alt: { fr: "Visuel Nouvaka « Automatisez. Respirez. Progressez. »", en: "Nouvaka visual \"Automate. Breathe. Progress.\"" } as Bi },
  { key: "tourisme", caption: "Tourisme Challenge", sub: { fr: "Affiche", en: "Poster" } as Bi, alt: { fr: "Affiche de l'évènement Tourisme Challenge", en: "Tourisme Challenge event poster" } as Bi },
] as const;

export type Badge = { slug: "claude-101" | "ai-fluency-foundations" | "ai-fluency-creative"; name: string; issued: Bi; isoDate: string; url: string };

// Claude Academy completion badges, each checked on its public verification page.
export const badges: Badge[] = [
  {
    slug: "ai-fluency-creative",
    name: "AI Fluency for creative work",
    issued: { fr: "déc. 2026", en: "Dec 2026" },
    isoDate: "2026-12-17",
    url: "https://academy.claude.com/verify/a258acd7323fb004d8954635fce677cc",
  },
  {
    slug: "ai-fluency-foundations",
    name: "AI Fluency: Framework and foundations",
    issued: { fr: "sept. 2026", en: "Sep 2026" },
    isoDate: "2026-09-23",
    url: "https://academy.claude.com/verify/8d21bd75baa742fb425c9ea05b4147dc",
  },
  {
    slug: "claude-101",
    name: "Claude 101",
    issued: { fr: "sept. 2026", en: "Sep 2026" },
    isoDate: "2026-09-21",
    url: "https://academy.claude.com/verify/192abb871cbcc7074b1644f3d89cb8a7",
  },
];

export type Article = { title: string; site: string; href: string };
export type Step = { period: Bi; title: Bi; place: string; kind: Bi; items?: Bi[]; articles?: Article[]; badges?: Badge[] };

// Written by Fihobiana at Nuklear (confirmed in chat) and published under the
// team's or the client's signature: ui.articlesNote says so next to the links.
export const articles: Article[] = [
  {
    title: "Landing page : les 10 éléments d'une page qui convertit",
    site: "Nuklear",
    href: "https://nuklear.io/fr/blog/landing-page-10-elements-page-qui-convertit",
  },
  {
    title: "Nettoyage de gouttières : quand et comment le faire",
    site: "Couvreur Richard",
    href: "https://couvreur-richard.fr/article/nettoyage-gouttieres-quand-comment-le-faire/",
  },
];

// Most recent first.
export const journey: Step[] = [
  {
    period: { fr: "Juin à déc. 2026", en: "Jun to Dec 2026" },
    title: { fr: "Stagiaire SEO", en: "SEO intern" },
    place: "Nuklear",
    kind: { fr: "Stage", en: "Internship" },
    items: [
      { fr: "Rédaction d'articles optimisés SEO pour plusieurs clients", en: "Wrote SEO articles for several clients" },
      { fr: "Étude des sujets populaires et des mots clés, pour répondre aux vraies questions des lecteurs", en: "Researched popular topics and keywords, to answer the questions readers really ask" },
      { fr: "Gestion des campagnes Meta Ads de plusieurs clients", en: "Managed Meta Ads campaigns for several clients" },
      { fr: "Création des visuels publicitaires", en: "Created the ad visuals" },
      { fr: "Suivi et optimisation des campagnes", en: "Tracked and optimised the campaigns" },
      { fr: "Conception du Dashboard SEO mensuel", en: "Built the monthly SEO Dashboard" },
    ],
    articles,
  },
  {
    period: { fr: "Sept. à déc. 2026", en: "Sep to Dec 2026" },
    title: { fr: "Badges maîtrise de l'IA", en: "AI fluency badges" },
    place: "Claude Academy (Anthropic)",
    kind: { fr: "Formation", en: "Education" },
    badges,
  },
  {
    period: { fr: "Oct. 2025 à mars 2026", en: "Oct 2025 to Mar 2026" },
    title: { fr: "Français, niveau avancé (B2)", en: "French, advanced level (B2)" },
    place: "EPLF, Ankadimbahoaka",
    kind: { fr: "Formation", en: "Education" },
  },
  {
    period: { fr: "Juin 2025 à avr. 2026", en: "Jun 2025 to Apr 2026" },
    title: { fr: "Serveur, service client", en: "Server, customer service" },
    place: "Ma-tsiro Traiteur",
    kind: { fr: "Emploi", en: "Job" },
  },
  {
    period: { fr: "Mai 2025", en: "May 2025" },
    title: { fr: "E-Kata, projet de fin d'année", en: "E-Kata, final-year project" },
    place: "ESPIC Madagascar",
    kind: { fr: "Projet", en: "Project" },
  },
  {
    period: { fr: "Oct. 2023 à mai 2025", en: "Oct 2023 to May 2025" },
    title: { fr: "DTS Marketing digital et Commerce", en: "DTS in Digital Marketing and Commerce" },
    place: "ESPIC Madagascar, Ankazomanga",
    kind: { fr: "Formation", en: "Education" },
  },
  {
    period: { fr: "2020 à 2023", en: "2020 to 2023" },
    title: { fr: "Baccalauréat série OSE", en: "Baccalaureate, OSE track" },
    place: "LMAI, Ankadikely",
    kind: { fr: "Formation", en: "Education" },
  },
];

export const ui = {
  skip: { fr: "Aller au contenu", en: "Skip to content" },
  nav: { fr: "Navigation principale", en: "Main navigation" },
  profile: { fr: "Profil", en: "Profile" },
  projects: { fr: "Projets", en: "Projects" },
  journey: { fr: "Parcours", en: "Journey" },
  contact: { fr: "Contact", en: "Contact" },
  seeProjects: { fr: "Voir les projets", en: "See the projects" },
  getInTouch: { fr: "Me contacter", en: "Get in touch" },
  otherLang: { fr: "English", en: "Français" },
  otherLangLabel: { fr: "Read this page in English", en: "Lire cette page en français" },
  projectsTitle: { fr: "Ce que j'ai construit", en: "What I've built" },
  visualsTitle: { fr: "Visuels", en: "Visuals" },
  journeyTitle: { fr: "Du bac au stage SEO", en: "From high school to an SEO internship" },
  contactTitle: { fr: "Écrivez-moi.", en: "Write to me." },
  contactLede: {
    fr: "Pour un projet, un poste ou une question, écrivez-moi par e-mail ou sur WhatsApp.",
    en: "For a project, a role or a question, write to me by email or on WhatsApp.",
  },
  copy: { fr: "Copier", en: "Copy" },
  copied: { fr: "Copié", en: "Copied" },
  copyLabel: { fr: "Copier l'adresse e-mail", en: "Copy the email address" },
  cv: { fr: "CV (PDF)", en: "CV (PDF)" },
  phone: { fr: "Téléphone", en: "Phone" },
  newTab: { fr: "(nouvel onglet)", en: "(new tab)" },
  top: { fr: "Haut de page", en: "Back to top" },
  articlesTitle: { fr: "Deux articles à lire", en: "Two articles to read (in French)" },
  articlesNote: {
    fr: "Rédigés chez Nuklear, publiés sous la signature de l'équipe ou du client.",
    en: "Written at Nuklear, published under the team's or the client's name.",
  },
  verifyBadge: { fr: "Vérifier le badge", en: "Verify the badge" },
  prismLabel: {
    fr: "Prisme de verre en 3D traversé par trois faisceaux : marketing, commerce et IA",
    en: "3D glass prism crossed by three beams: marketing, commerce and AI",
  },
  metaTitle: {
    fr: "Fihobiana Razafindraibe | Marketing digital, commerce et IA",
    en: "Fihobiana Razafindraibe | Digital marketing, commerce and AI",
  },
  metaDescription: {
    fr: "Portfolio de Fihobiana Razafindraibe, à Madagascar : Nouvaka, MadaDocs, E-Kata, et un stage chez Nuklear (articles SEO, campagnes Meta Ads, dashboard SEO). Marketing digital, commerce et IA.",
    en: "Portfolio of Fihobiana Razafindraibe, based in Madagascar: Nouvaka, MadaDocs, E-Kata, and an internship at Nuklear (SEO articles, Meta Ads campaigns, SEO dashboard). Digital marketing, commerce and AI.",
  },
};
