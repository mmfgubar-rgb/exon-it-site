export type LocaleCode = "ru" | "en";

export type Metric = {
  id: string;
  value: string;
  label: string;
};

export type TitledText = {
  id: string;
  title: string;
  text: string;
};

export type Layer = {
  id: string;
  index: string;
  title: string;
  text: string;
};

export type Solution = {
  id: string;
  title: string;
  summary: string;
  points: string[];
};

export type Scenario = {
  id: string;
  title: string;
  text: string;
};

export type CaseStudy = {
  id: string;
  client: string;
  title: string;
  summary: string;
  points: string[];
  metric: string;
  metricLabel: string;
  image: string;
  task: string;
  result: string;
  technologies: string[];
};

export type Partner = {
  id: string;
  name: string;
  text: string;
  image: string;
  website?: string;
};

export type CardSection = {
  kicker: string;
  title: string;
  lead: string;
  open: string;
  close: string;
  items: Solution[];
};

export type Product = {
  id: string;
  title: string;
  summary: string;
  description?: string;
  capabilitiesTitle?: string;
  points: string[];
  modules: (Scenario & { points: string[] })[];
  projectIds: string[];
};

export type ProductCatalog = {
  kicker: string;
  title: string;
  lead: string;
  items: Product[];
};

export type LocaleContent = {
  meta: { title: string; description: string };
  nav: {
    contours: string;
    approach: string;
    practice: string;
    stack: string;
    cases: string;
    contact: string;
    about: string;
    cta: string;
    menu: string;
    close: string;
  };
  hero: {
    eyebrow: string;
    titleLine1: string;
    titleLine2: string;
    lead: string;
    primaryCta: string;
    secondaryCta: string;
    flow: Layer[];
  };
  metrics: Metric[];
  contours: CardSection;
  approach: {
    kicker: string;
    title: string;
    lead: string;
    items: Scenario[];
  };
  practice: CardSection;
  products: ProductCatalog;
  stack: {
    kicker: string;
    title: string;
    lead: string;
    currentTitle: string;
    current: string[];
    openTitle: string;
    openStack: string[];
    note: string;
  };
  cases: {
    kicker: string;
    title: string;
    lead: string;
    items: CaseStudy[];
    note: string;
    partnersTitle: string;
    partnersLead: string;
    partners: Partner[];
  };
  about: { kicker: string; title: string; text: string; details: string[] };
  contact: {
    kicker: string;
    title: string;
    lead: string;
    name: string;
    email: string;
    company: string;
    message: string;
    phone: string;
    topic: string;
    topics: string[];
    errorTopic: string;
    submit: string;
    sending: string;
    success: string;
    errorName: string;
    errorEmail: string;
    errorMessage: string;
    sideTitle: string;
    emailLabel: string;
    emailValue: string;
    phoneLabel: string;
    phoneValue: string;
    telegramLabel: string;
    telegramValue: string;
    officeLabel: string;
    officeValue: string;
  };
  footer: {
    note: string;
    privacy: string;
    rights: string;
    linkedinLabel: string;
    linkedin: string;
    telegramLabel: string;
    telegram: string;
    githubLabel: string;
    github: string;
  };
  privacy: {
    title: string;
    paragraphs: string[];
    back: string;
  };
};

export type SiteDocument = {
  brand: {
    logo: string;
    logoAlt: string;
    texture: string;
    heroImage: string;
  };
  editorNotes: string[];
  locales: Record<LocaleCode, LocaleContent>;
};
