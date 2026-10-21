import { renderToBuffer } from "@react-pdf/renderer";
import { registerCaseStudyPdfFonts } from "./case-study-pdf-brand";
import { CaseStudyPdfDocument } from "./case-study-pdf-document";
import type { ProductCaseStudy } from "./product-case-studies";

export async function renderCaseStudyPdf(study: ProductCaseStudy): Promise<Buffer> {
  registerCaseStudyPdfFonts();
  return renderToBuffer(<CaseStudyPdfDocument study={study} />);
}
