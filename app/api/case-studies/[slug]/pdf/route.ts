import { notFound } from "next/navigation";
import { getProductCaseStudy } from "@/lib/product-case-studies";
import { renderCaseStudyPdf } from "@/lib/case-study-pdf";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const study = getProductCaseStudy(slug);

  if (!study) {
    notFound();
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


