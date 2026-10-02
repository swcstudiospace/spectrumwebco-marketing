import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { Chapter, IntroChapter, Outro, SpinePage, type ChapterProps } from "@/components/Spine";
import { site } from "@/lib/content";
import type { LegalDoc } from "@/lib/legal";
import { isDark } from "@/lib/rigs/states";
import type { RigName } from "@/lib/rigs/types";
import { pageSchema } from "@/lib/schema";

type LegalDocumentProps = {
  doc: LegalDoc;
  path: string;
  rig: RigName;
  mode: string;
  labels: { key: string; text: string }[];
  other: { label: string; href: string };
};

const pad = (n: number) => String(n).padStart(2, "0");

export function LegalDocument({ doc, path, rig, mode, labels, other }: LegalDocumentProps) {
  const scene = (k: number) => `s${Math.min(k, 15)}`;
  return (
    <SpinePage rig={rig} mode={mode} labels={labels} label={doc.title}>
      <JsonLd data={pageSchema({ path, name: doc.title, description: doc.summary, trail: [{ name: doc.title, path }] })} />
      <IntroChapter scene="hero" chapter={doc.title} eyebrow={`${doc.eyebrow} · Updated ${doc.updated}`} title={doc.title}>
        {doc.intro.map((p) => (
          <p key={p.slice(0, 24)} className="lede lede--wide" data-hero-item>
            {p}
          </p>
        ))}
      </IntroChapter>

      {doc.sections.map((section, k) => {
        const props: Omit<ChapterProps, "children"> = {
          scene: scene(k),
          chapter: section.title,
          id: section.id,
          wide: true,
          dark: isDark(rig, scene(k)),
        };
        return (
          <Chapter key={section.id} {...props}>
            <p className="eyebrow" data-reveal>
              {pad(k + 1)} / {pad(doc.sections.length)}
            </p>
            <h2 className="chapter__title" data-split>
              {section.title}
            </h2>
            <div className="prose" data-prose>
              {section.body.map((p) => (
                <p key={p.slice(0, 32)}>{p}</p>
              ))}
              {section.points?.length ? (
                <ul>
                  {section.points.map((p) => (
                    <li key={p.slice(0, 32)}>{p}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          </Chapter>
        );
      })}

      <Chapter scene="end" chapter="Questions" dark={isDark(rig, "end")}>
        <p className="eyebrow" data-reveal>
          Questions
        </p>
        <h2 className="chapter__title" data-split>
          Talk to a human.
        </h2>
        <p className="body-copy" data-reveal>
          Email{" "}
          <a href={`mailto:${site.email}`} className="text-link">
            {site.email}
          </a>{" "}
          and we’ll help.
        </p>
        <p className="back-link" data-reveal>
          <Link href={other.href} className="text-link">
            {other.label}
          </Link>
        </p>
      </Chapter>
      <Outro scene="end" />
    </SpinePage>
  );
}
