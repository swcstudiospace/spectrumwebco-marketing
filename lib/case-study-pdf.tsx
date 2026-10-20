import { renderToBuffer } from "@react-pdf/renderer";
import { CaseStudyPdfDocument } from "./case-study-pdf-document";
import type { ProductCaseStudy } from "./product-case-studies";

export async function renderCaseStudyPdf(study: ProductCaseStudy): Promise<Buffer> {
  return renderToBuffer(<CaseStudyPdfDocument study={study} />);
}
