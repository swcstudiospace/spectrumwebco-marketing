"use client";

import { useLayoutEffect, useRef, useSyncExternalStore, type CSSProperties } from "react";
import { EXAMPLE_BUILD_PLANS, exampleBuildPlan } from "@/lib/example-build-plans";
import {
  EXAMPLE_PLAN_UNKNOWN,
  EXAMPLE_PLANS_EMPTY,
  EXAMPLE_PLANS_HEADING,
  closePlanName,
  contentsTargets,
  hrefWithPlan,
  onThisCall,
  planBlocks,
  planButtonText,
  planHeadingId,
  meetingHasPlan,
  planParam,
  shouldRestorePlanPanel,
  type ExampleBuildPlanView,
  type PlanBlock,
} from "@/lib/example-build-plan-view";
import { GLASS_TEXT, GLASS_TEXT_SECONDARY, glassControl, glassNested } from "./glass";

const text: CSSProperties = {
  margin: "8px 0 0",
  fontFamily: "inherit",
  fontSize: 13,
  fontWeight: 400,
  lineHeight: "20px",
  overflowWrap: "anywhere",
  userSelect: "text",
  color: GLASS_TEXT,
};

const secondary: CSSProperties = { ...text, color: GLASS_TEXT_SECONDARY };

const sectionHeading: CSSProperties = {
  margin: "12px 0 0",
  fontFamily: "inherit",
  fontSize: 13,
  fontWeight: 600,
  lineHeight: "20px",
  overflowWrap: "anywhere",
  userSelect: "text",
  color: GLASS_TEXT,
};

const wrappingControl = (narrow: boolean): CSSProperties => ({
  ...glassControl(narrow),
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-start",
  whiteSpace: "normal",
  width: "100%",
  maxWidth: "100%",
  minWidth: 0,
  boxSizing: "border-box",
  textAlign: "left",
});

const searchListeners = new Set<() => void>();

function emitSearch() {
  for (const listener of searchListeners) listener();
}

function subscribeSearch(listener: () => void) {
  searchListeners.add(listener);
  window.addEventListener("popstate", listener);
  return () => {
    searchListeners.delete(listener);
    window.removeEventListener("popstate", listener);
  };
}

function replacePlan(planId: string | null) {
  const next = hrefWithPlan(window.location.href, planId);
  window.history.replaceState(window.history.state, "", next);
  emitSearch();
}

function usePlanSearch() {
  return useSyncExternalStore(subscribeSearch, () => window.location.search, () => "");
}

function Block({ block }: { block: PlanBlock }) {
  if (block.kind === "heading") {
    return (
      <h4 id={block.id} tabIndex={-1} style={sectionHeading}>
        {block.text}
      </h4>
    );
  }
  if (block.kind === "paragraph") {
    return <p style={text}>{block.text}</p>;
  }
  if (block.kind === "steps") {
    return (
      <ol style={{ margin: "8px 0 0", paddingLeft: 20, userSelect: "text" }}>
        {block.steps.map((step) => (
          <li key={step.title} style={text}>
            {step.title}. {step.detail}
          </li>
        ))}
      </ol>
    );
  }
  if (block.kind === "risks") {
    return (
      <ul style={{ margin: "8px 0 0", paddingLeft: 20, userSelect: "text" }}>
        {block.items.map((item) => (
          <li key={item.risk} style={text}>
            {item.risk} {item.mitigation}
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul style={{ margin: "8px 0 0", paddingLeft: 20, userSelect: "text" }}>
      {block.items.map((item) => (
        <li key={item} style={text}>
          {item}
        </li>
      ))}
    </ul>
  );
}

function OpenPlan({
  plan,
  narrow,
  titleRef,
  onClose,
}: {
  plan: ExampleBuildPlanView;
  narrow: boolean;
  titleRef: (node: HTMLHeadingElement | null) => void;
  onClose: () => void;
}) {
  const blocks = planBlocks(plan);
  return (
    <article style={{ ...glassNested, marginTop: 8, userSelect: "text" }}>
      <h3 id={planHeadingId(plan.id)} tabIndex={-1} ref={titleRef} style={{ ...sectionHeading, fontSize: 16, lineHeight: "22px" }}>
        {plan.name}
      </h3>
      <p style={text}>{plan.outcome}</p>
      <p style={secondary}>{plan.definitionOfDone}</p>
      <button type="button" data-glass-control onClick={onClose} style={{ ...wrappingControl(narrow), marginTop: 8 }}>
        {closePlanName(plan.name)}
      </button>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
        {contentsTargets(plan.id).map((target) => (
          <button
            key={target.id}
            type="button"
            data-glass-control
            onClick={() => document.getElementById(target.id)?.focus()}
            style={glassControl(narrow)}
          >
            {target.label}
          </button>
        ))}
      </div>
      {blocks.map((block, index) => (
        <Block key={block.kind === "heading" ? block.id : `${block.kind}-${index}`} block={block} />
      ))}
    </article>
  );
}

export function ExampleBuildPlans({
  activePlanId,
  narrow,
  onRestorePlan,
}: {
  activePlanId: string | null;
  narrow: boolean;
  onRestorePlan?: () => void;
}) {
  const plans = EXAMPLE_BUILD_PLANS;
  const search = usePlanSearch();
  const raw = planParam(search);
  const found = raw ? exampleBuildPlan(raw) : null;
  const unknown = raw !== null && !found;
  const open = found && plans.some((plan) => plan.id === found.id) ? found : null;
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const title = useRef<HTMLHeadingElement | null>(null);
  const pendingFocus = useRef<null | { kind: "title" } | { kind: "button"; id: string }>(null);
  const restoredPanel = useRef(false);

  useLayoutEffect(() => {
    if (restoredPanel.current) return;
    const live = window.location.search;
    // The store's server snapshot is "". Wait until it matches the URL so a
    // reload with ?plan= still opens the panel, then never do this again.
    if (search !== live) return;
    restoredPanel.current = true;
    if (shouldRestorePlanPanel(live, (id) => meetingHasPlan(id, plans))) onRestorePlan?.();
  }, [onRestorePlan, plans, search]);

  useLayoutEffect(() => {
    const intent = pendingFocus.current;
    if (!intent) return;
    pendingFocus.current = null;
    if (intent.kind === "title") title.current?.focus();
    else buttons.current.get(intent.id)?.focus();
  }, [search]);

  function toggle(plan: ExampleBuildPlanView) {
    if (open?.id === plan.id) {
      pendingFocus.current = { kind: "button", id: plan.id };
      replacePlan(null);
      return;
    }
    pendingFocus.current = { kind: "title" };
    replacePlan(plan.id);
  }

  function close() {
    if (open) pendingFocus.current = { kind: "button", id: open.id };
    replacePlan(null);
  }

  return (
    <div style={{ marginTop: 12 }}>
      <h2 style={{ ...sectionHeading, marginTop: 0 }}>{EXAMPLE_PLANS_HEADING}</h2>
      {plans.length === 0 ? <p style={text}>{EXAMPLE_PLANS_EMPTY}</p> : null}
      {unknown ? <p style={text}>{EXAMPLE_PLAN_UNKNOWN}</p> : null}
      {plans.length > 0 ? (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "stretch", gap: 8, marginTop: 8, width: "100%" }}>
          {plans.map((plan) => {
            const here = onThisCall(plan.catalogueIds, activePlanId);
            const expanded = open?.id === plan.id;
            return (
              <button
                key={plan.id}
                type="button"
                data-glass-control
                aria-expanded={expanded}
                ref={(node) => {
                  if (node) buttons.current.set(plan.id, node);
                  else buttons.current.delete(plan.id);
                }}
                onClick={() => toggle(plan)}
                style={wrappingControl(narrow)}
              >
                {planButtonText(plan.name, here)}
              </button>
            );
          })}
        </div>
      ) : null}
      {open && plans.length > 0 ? (
        <OpenPlan
          plan={open}
          narrow={narrow}
          titleRef={(node) => {
            title.current = node;
          }}
          onClose={close}
        />
      ) : null}
    </div>
  );
}
