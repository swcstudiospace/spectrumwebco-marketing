import { site } from "@/lib/content";

// Host checks for outbound links. Client components import this module, so it must stay free of node:* imports.
const OWN_HOST = new URL(site.url).hostname.replace(/^www\./, "");

export const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
};

export const isOwnHost = (domain: string) => {
  const d = domain.replace(/^www\./, "");
  return d === OWN_HOST || d.endsWith(`.${OWN_HOST}`);
};

export const isOwnUrl = (url: string) => isOwnHost(hostOf(url));
