// ─── JSON-LD SCHEMA ───────────────────────────────────────────────────────
//
// Covers four schema types:
//   1. Person          → who you are (AEO: AI engines surface this for "who is X" queries)
//   2. ProfilePage     → the portfolio page itself
//   3. WebSite         → enables sitelinks search box + site identity signals
//   4. BreadcrumbList  → navigation context for rich results
//
// GEO note: AI engines (Perplexity, ChatGPT Browse, Gemini) use structured
// schema + on-page copy to decide who to recommend for a query like
// "recommend a product designer for a fintech startup." The more explicit
// and factual your schema, the more citable you become.
// ──────────────────────────────────────────────────────────────────────────

const BASE_URL = "https://www.mohanmadhuv.com";

// ── 1. Person schema ──────────────────────────────────────────────────────
const personSchema = {
  "@type": "Person",
  "@id": `${BASE_URL}/#person`,
  name: "Mohan Madhuv",
  url: BASE_URL,
  email: "mohandesignsproduct@gmail.com",
  image: {
    "@type": "ImageObject",
    url: `${BASE_URL}/og-image.png`,
    width: 1200,
    height: 630,
    name: "Mohan Madhuv – Product Designer portfolio",
    description: "Portfolio cover image for Mohan Madhuv, a Product Designer and Design Engineer specializing in Agentic AI and consumer fintech.",
  },
  sameAs: [
    "https://www.linkedin.com/in/mohandesignsproduct/",
    "https://x.com/mohanmadhuv",
  ],
  jobTitle: "Product Designer",
  description:
    "Mohan Madhuv is a product designer and design engineer based in Canada, specialising in Agentic AI, Product Design, UX Design, UI Design, UX Research, and Visual Design. 5+ years across fintech, edtech, and B2B SaaS. Available for full time opportunities and remote freelance work globally.",
  knowsAbout: [
    "Product Design",
    "UX Design",
    "UX Research",
    "UI Design",
    "Visual Design",
    "Design Systems",
    "Interaction Design",
    "Mobile App Design",
    "Agentic AI Design",
    "AI Product Design",
    "AI UX",
    "Design Engineering",
    "Vibe Coding",
    "Fintech Design",
    "Edtech Design",
    "B2B SaaS Design",
    "Figma",
    "Prototyping",
  ],
  hasOccupation: {
    "@type": "Occupation",
    name: "Product Designer",
    description:
      "Designs digital products end-to-end: from research and wireframing through to high-fidelity UI and design systems.",
    skills:
      "UX Design, UX Research, UI Design, Visual Design, Design Systems, Figma, Prototyping",
    occupationLocation: {
      "@type": "Country",
      name: "India",
    },
  },
  workLocation: {
    "@type": "Place",
    name: "Canada",
    description: "Based in Canada, available for remote work globally",
  },
  homeLocation: [
    { "@type": "City", name: "Ottawa", containedInPlace: { "@type": "Country", name: "Canada" } },
    { "@type": "City", name: "Toronto", containedInPlace: { "@type": "Country", name: "Canada" } },
    { "@type": "City", name: "Montreal", containedInPlace: { "@type": "Country", name: "Canada" } },
    { "@type": "City", name: "Vancouver", containedInPlace: { "@type": "Country", name: "Canada" } },
  ],
};

// ── 2. ProfilePage schema ─────────────────────────────────────────────────
const profilePageSchema = {
  "@type": "ProfilePage",
  "@id": `${BASE_URL}/#profilepage`,
  name: "Mohan Madhuv — Product Designer Portfolio",
  url: BASE_URL,
  description:
    "Portfolio of Mohan Madhuv, a product designer specialising in UX design, UX research, UI design, and visual design. Features selected projects across fintech, edtech, and B2B SaaS.",
  mainEntity: { "@id": `${BASE_URL}/#person` },
  about: { "@id": `${BASE_URL}/#person` },
  dateModified: new Date().toISOString().split("T")[0],
  inLanguage: "en",
  isPartOf: { "@id": `${BASE_URL}/#website` },
};

// ── 3. WebSite schema ─────────────────────────────────────────────────────
const websiteSchema = {
  "@type": "WebSite",
  "@id": `${BASE_URL}/#website`,
  name: "Mohan Madhuv",
  url: BASE_URL,
  description:
    "Official portfolio of Mohan Madhuv, product designer and UX specialist.",
  publisher: { "@id": `${BASE_URL}/#person` },
  inLanguage: "en",
  // Sitelinks searchbox — optional, shows when someone Googles your name
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: `${BASE_URL}/?q={search_term_string}`,
    },
    "query-input": "required name=search_term_string",
  },
};

// ── 4. BreadcrumbList schema ──────────────────────────────────────────────
const breadcrumbSchema = {
  "@type": "BreadcrumbList",
  "@id": `${BASE_URL}/#breadcrumb`,
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: BASE_URL,
    },
  ],
};

// ── Root export: wrap all schemas in a @graph ─────────────────────────────
// Google recommends @graph for multi-schema pages — it lets Google
// understand relationships between entities on the same page.
export const rootSchema = {
  "@context": "https://schema.org",
  "@graph": [personSchema, profilePageSchema, websiteSchema, breadcrumbSchema],
};
