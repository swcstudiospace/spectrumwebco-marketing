import { existsSync } from "node:fs";
import path from "node:path";
import { Font } from "@react-pdf/renderer";
import { brand, fonts } from "../emails/theme";
import { must } from "./must";

// Family names come from the CSS stacks in emails/theme.ts so the PDF and the
// email/site typography share one definition: the first family in each stack.
const familyOf = (stack: string) => must(stack.split(",")[0], "font stack").trim().replace(/^'(.*)'$/, "$1");

export const BRAND = brand.name;
export const BRAND_DOMAIN = brand.domain;

export const PDF_FAMILY = {
  display: familyOf(fonts.display),
  sans: familyOf(fonts.sans),
  mono: familyOf(fonts.mono),
} as const;

export const PDF_WEIGHT = {
  display: 800,
  sans: 500,
  mono: 400,
  monoBold: 700,
} as const;

const FONT_DIR = path.join(process.cwd(), "assets", "fonts");

// Every file is checked before anything is registered, so a missing file never
// leaves react-pdf with a partial family set and never falls back to Helvetica.
let registered = false;

export function registerCaseStudyPdfFonts(): void {
  if (registered) return;
  const files = {
    anybody800: path.join(FONT_DIR, "anybody-800-condensed.woff"),
    dmSans500: path.join(FONT_DIR, "dm-sans-500.woff"),
    spaceMono400: path.join(FONT_DIR, "space-mono-400.woff"),
    spaceMono700: path.join(FONT_DIR, "space-mono-700.woff"),
  };
  for (const file of Object.values(files)) {
    if (!existsSync(file)) throw new Error(`Case study PDF font missing: ${file}`);
  }
  Font.register({
    family: PDF_FAMILY.display,
    fonts: [{ src: files.anybody800, fontWeight: PDF_WEIGHT.display }],
  });
  Font.register({
    family: PDF_FAMILY.sans,
    fonts: [{ src: files.dmSans500, fontWeight: PDF_WEIGHT.sans }],
  });
  Font.register({
    family: PDF_FAMILY.mono,
    fonts: [
      { src: files.spaceMono400, fontWeight: PDF_WEIGHT.mono },
      { src: files.spaceMono700, fontWeight: PDF_WEIGHT.monoBold },
    ],
  });
  registered = true;
}
