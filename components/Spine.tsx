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
};

export function SpinePage({ rig, mode, labels, label, children, after, variant }: SpinePageProps) {
  return (
    <main id="main" className="page-spine">
      <section className="spine" data-spine aria-label={label}>
        <EngineStage rig={rig} labels={labels} mode={mode} variant={variant} />
        <div className="spine__chapters">{children}</div>
      </section>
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
    <article className="chapter chapter--hero chapter--intro" data-scene={scene} data-chapter={chapter}>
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
    </article>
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
    <article id={id} className={classes} data-scene={scene} data-chapter={chapter}>
      <div className="chapter__inner">{children}</div>
    </article>
  );
}

export function Outro({ scene }: { scene: string }) {
  return <div className="chapter chapter--outro" data-scene={scene} aria-hidden="true" />;
}
