import type { ReactNode } from "react";
import { EngineStage, type StageLabel } from "@/components/EngineStage";
import type { RigName, RigVariant } from "@/lib/rigs/types";

type SpinePageProps = {
  rig: RigName;
  mode: string;
  labels?: StageLabel[];
  variant?: RigVariant;
  label: string;
  children: ReactNode;
  after?: ReactNode;
  // A page that is one story wraps its chapters in a single <article>, so a parser sees one document, not one per chapter.
  story?: boolean;
};

export function SpinePage({ rig, mode, labels, label, children, after, variant, story }: SpinePageProps) {
  const Wrapper = story ? "article" : "section";
  return (
    <main id="main" className="page-spine">
      <Wrapper className="spine" data-spine aria-label={label}>
        <EngineStage rig={rig} labels={labels} mode={mode} variant={variant} />
        <div className="spine__chapters">{children}</div>
      </Wrapper>
      {after}
    </main>
  );
}

type IntroChapterProps = {
  scene: string;
  chapter: string;
  eyebrow: string;
  title: string;
  children?: ReactNode;
  cue?: boolean;
};

export function IntroChapter({ scene, chapter, eyebrow, title, children, cue = true }: IntroChapterProps) {
  return (
    <section className="chapter chapter--hero chapter--intro" data-scene={scene} data-chapter={chapter}>
      <div className="chapter__inner" data-fx="out">
        <p className="eyebrow" data-hero-item>
          {eyebrow}
        </p>
        <h1 className="hero__title" data-hero-title data-glitch={title}>
          {title}
        </h1>
        {children}
      </div>
      {cue && (
        <div className="scroll-cue" aria-hidden="true" data-hero-item data-nosnippet>
          <span className="scroll-cue__line" />
          <span data-ph="Scroll to run the engine" />
        </div>
      )}
    </section>
  );
}

export type ChapterProps = {
  scene: string;
  chapter: string;
  id?: string;
  dark?: boolean;
  wide?: boolean;
  bento?: boolean;
  faq?: boolean;
  children: ReactNode;
};

export function Chapter({ scene, chapter, id, dark, wide, bento, faq, children }: ChapterProps) {
  const classes = ["chapter", dark ? "chapter--dark" : "", wide ? "chapter--wide" : "", bento ? "chapter--bento" : "", faq ? "chapter--faq" : ""].filter(Boolean).join(" ");
  return (
    <section id={id} className={classes} data-scene={scene} data-chapter={chapter}>
      <div className="chapter__inner">{children}</div>
    </section>
  );
}

export function Outro({ scene }: { scene: string }) {
  return <div className="chapter chapter--outro" data-scene={scene} aria-hidden="true" />;
}

// An empty window between two cards of a long read: the stage shows alone while the reader scrolls through it.
export function Breather({ scene }: { scene: string }) {
  return <div className="chapter chapter--breather" data-scene={scene} aria-hidden="true" />;
}
