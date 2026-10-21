import { getProductCaseStudy } from "@/lib/product-case-studies";
import { renderCaseStudyPdf } from "@/lib/case-study-pdf";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const study = getProductCaseStudy(slug);

  // Explicit 404: a route handler must not depend on notFound() to produce the status code.
  if (!study) {
    return new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }

  try {
    const pdfBuffer = await renderCaseStudyPdf(study);

    return new Response(new Uint8Array(pdfBuffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${slug}-case-study.pdf"`,
        "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
      },
    });
  } catch (error) {
    console.error("PDF generation failed:", error);
    return new Response("PDF generation failed", { status: 500 });
  }
}
