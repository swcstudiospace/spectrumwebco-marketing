import { getProductCaseStudy } from "@/lib/product-case-studies";
import { renderCaseStudyPdf } from "@/lib/case-study-pdf";

export const dynamic = "force-dynamic";

// Rendering a PDF is CPU-heavy and the public route has no limiter. A published study only changes with a
// deploy, so in production each slug renders once per server instance. A failed render is evicted, never cached.
// In development the content is re-read on every request.
const rendered = new Map<string, Promise<Buffer>>();

function pdfFor(slug: string, study: NonNullable<ReturnType<typeof getProductCaseStudy>>): Promise<Buffer> {
  if (process.env.NODE_ENV !== "production") return renderCaseStudyPdf(study);
  let pending = rendered.get(slug);
  if (!pending) {
    pending = renderCaseStudyPdf(study);
    rendered.set(slug, pending);
    pending.catch(() => rendered.delete(slug));
  }
  return pending;
}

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
    const pdfBuffer = await pdfFor(slug, study);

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
