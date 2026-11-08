import type { CSSProperties } from "react";
import { Cube } from "@/components/Cube";
import { coreFormation, coreTones, place } from "@/lib/iso";
import { must } from "@/lib/must";
import { rigMeta } from "@/lib/rigs/meta";
import type { RigName, RigVariant } from "@/lib/rigs/types";

export type StageLabel = { key: string; text: string };

type EngineStageProps = {
  rig?: RigName;
  labels?: StageLabel[];
  steps?: string[];
  mode: string;
  spec?: string[];
  variant?: RigVariant;
};

export function EngineStage({ rig = "engine", labels = [], steps, mode, spec, variant }: EngineStageProps) {
  const placements = place(coreFormation);
  const meta = rigMeta[rig];
  return (
    <div className="stage" data-stage data-rig={rig} data-variant={variant ? JSON.stringify(variant) : undefined} aria-hidden="true" data-nosnippet>
      <div className="stage__grid" />
      <div className="stage__anchor">
        <div className="core" data-core>
          {coreFormation.map((_, n) => {
            const p = must(placements[n], "core placement");
            const style = { "--cx": p.x, "--cy": p.y, zIndex: p.z } as CSSProperties;
            return <Cube key={n} index={n} tone={coreTones[n]} style={style} />;
          })}
        </div>
      </div>
      <div className="stage__engine" data-engine>
        <span className="stage__corner stage__corner--tl" />
        <span className="stage__corner stage__corner--tr" />
        <span className="stage__corner stage__corner--bl" />
        <span className="stage__corner stage__corner--br" />
        <div className="reticle" data-reticle>
          <span className="reticle__frame">
            <i />
            <i />
            <i />
            <i />
          </span>
          <span className="reticle__dot" />
          <span className="reticle__tag">
            <span className="reticle__coords" data-reticle-coords data-ph="x 0.00 · z 0.00" />
            <span className="reticle__lock" data-reticle-lock />
            <span className="reticle__hint" data-ph="click to ping" />
          </span>
        </div>
        <div className="stage__labels">
          {labels.map((label) => (
            <span key={label.key} className="stage-label" data-stage-label={label.key} data-text={label.text}>
              <i />
            </span>
          ))}
        </div>
      </div>
      {steps ? (
        <div className="stage__steps" data-stage-steps style={{ contentVisibility: "auto", containIntrinsicSize: "auto 120px" }}>
          {steps.map((title, n) => (
            <div key={title} className="scrub" data-scrub={n}>
              <span className="scrub__num" data-ph={String(n + 1).padStart(2, "0")} />
              <span className="scrub__label" data-ph={title} />
              <span className="scrub__bar">
                <span className="scrub__fill" data-scrub-fill={n} />
              </span>
            </div>
          ))}
        </div>
      ) : null}
      <div className="stage__readout">
        <span className="stage__readout-key" data-ph={`${meta.title} / Mode`} />
        <span className="stage__readout-value" data-formation-name data-ph={mode} />
        <span className="stage__readout-meta" data-telemetry data-ph="orbit · pitch · dist" />
      </div>
      <div className="stage__spec" style={{ contentVisibility: "auto", containIntrinsicSize: "auto 40px" }}>
        {(spec ?? meta.spec).map((s) => (
          <span key={s} data-text={s} />
        ))}
      </div>
    </div>
  );
}

export const rotorLabels: StageLabel[] = [
  { key: "rotor-0", text: "Ship a Product" },
  { key: "rotor-1", text: "Recruiting" },
  { key: "rotor-2", text: "Social Narratives · live" },
];
