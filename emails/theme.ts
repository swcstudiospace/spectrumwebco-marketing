export const colors = {
  white: "#ffffff",
  paper: "#fcfbff",
  lilac50: "#f7f4ff",
  lilac100: "#efe9ff",
  lilac200: "#e0d5ff",
  violet300: "#c3aefc",
  violet400: "#a47ef8",
  violet500: "#8b5cf6",
  violet600: "#7137ea",
  violet700: "#5b21b6",
  violet800: "#45188f",
  night: "#12082b",
  moon: "#f1ecff",
  ink: "#1a0f33",
  inkSoft: "#4a3d6b",
  muted: "#7a6f96",
  line: "#ebe5f7",
  neon: "#9b5cff",
} as const;

export const fonts = {
  display: "'Anybody', 'Arial Black', Arial, Helvetica, sans-serif",
  sans: "'DM Sans', Arial, Helvetica, sans-serif",
  mono: "'Space Mono', 'Courier New', Courier, monospace",
} as const;

export const webFonts = [
  {
    family: "Anybody",
    weight: 700,
    url: "https://fonts.gstatic.com/s/anybody/v13/VuJbdNvK2Ib2ppdWYq311GH32hxIv0sd5grncSUi2F_Wim4JMGf_qc_C.woff2",
    format: "woff2",
    msoAlt: "Arial",
  },
  {
    family: "Space Mono",
    weight: 400,
    url: "https://fonts.gstatic.com/s/spacemono/v17/i7dPIFZifjKcF5UAWdDRYEF8RQ.woff2",
    format: "woff2",
    msoAlt: "Courier New",
  },
  {
    family: "Space Mono",
    weight: 700,
    url: "https://fonts.gstatic.com/s/spacemono/v17/i7dMIFZifjKcF5UAWdDRaPpZUFWaHg.woff2",
    format: "woff2",
    msoAlt: "Courier New",
  },
  {
    family: "DM Sans",
    weight: 700,
    url: "https://fonts.gstatic.com/s/dmsans/v17/rP2tp2ywxg089UriI5-g4vlH9VoD8CmcqZG40F9JadbnoEwARZthTg.ttf",
    format: "truetype",
    msoAlt: "Arial",
  },
  {
    family: "DM Sans",
    weight: 500,
    url: "https://fonts.gstatic.com/s/dmsans/v17/rP2tp2ywxg089UriI5-g4vlH9VoD8CmcqZG40F9JadbnoEwAkJxhTg.ttf",
    format: "truetype",
    msoAlt: "Arial",
  },
  {
    family: "DM Sans",
    weight: 400,
    url: "https://fonts.gstatic.com/s/dmsans/v17/rP2tp2ywxg089UriI5-g4vlH9VoD8CmcqZG40F9JadbnoEwAopxhTg.ttf",
    format: "truetype",
    msoAlt: "Arial",
  },
] as const;

export const brand = {
  name: "Spectrum Web Co",
  url: "https://www.spectrumweb.co",
  domain: "spectrumweb.co",
  logo: "https://www.spectrumweb.co/email/logo.png",
  email: "ove@spectrumweb.co",
  location: "Sydney, Australia",
  signature: {
    name: "Ove Govender",
    title: "Founder & Principal Software Engineer",
    org: "Spectrum Web Co(llective)",
  },
  links: {
    blog: "https://www.spectrumweb.co/blog",
    guides: "https://www.spectrumweb.co/guides",
    account: "https://www.spectrumweb.co/account",
    login: "https://www.spectrumweb.co/login",
    contact: "https://www.spectrumweb.co/contact",
    services: "https://www.spectrumweb.co/services",
    githubOrg: "https://github.com/swcstudiospace",
  },
  social: [
    { label: "spectrumweb.co", href: "https://www.spectrumweb.co" },
    { label: "X", href: "https://x.com/spectrumwebco" },
    { label: "Instagram", href: "https://www.instagram.com/spectrumwebco" },
    { label: "TikTok", href: "https://www.tiktok.com/@spectrumwebco" },
    { label: "LinkedIn", href: "https://www.linkedin.com/company/spectrumwebco" },
    { label: "GitHub", href: "https://github.com/swcstudiospace" },
  ],
} as const;

export const firstName = (name?: string) => {
  const trimmed = name?.trim();
  if (!trimmed) return undefined;
  return trimmed.split(/\s+/)[0];
};
