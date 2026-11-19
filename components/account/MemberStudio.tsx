"use client";

import { useEffect, useId, useRef, useState } from "react";
import { BUILD_PLANS, type BuildPlan, type PlanId } from "@/lib/ming-plans";
import { must } from "@/lib/must";

type ProblemPreset = {
  id: string;
  name: string;
  description: string;
  recommendedPlan: PlanId;
  defaultAi: string[];
  defaultWeb3: string[];
};

const PRESETS: ProblemPreset[] = [
  {
    id: "consult-intake",
    name: "Video Intake & Automated Consultation",
    description: "Replace static lead capture forms with an interactive SI Solutions Architect (Tavus PAL) who consults visitors in an embedded video room on this site and delivers a verified recap.",
    recommendedPlan: "video-intake",
    defaultAi: ["tavus-video", "meeting-intake", "screen-perception"],
    defaultWeb3: [],
  },
  {
    id: "solana-settlement",
    name: "Solana Pay & Instant Settlement",
    description: "Accept USDC/EURC payments on Solana with fast confirmation and sub-cent transaction fees, syncing transactions with Supabase durable accounting.",
    recommendedPlan: "convex-and-supabase",
    defaultAi: [],
    defaultWeb3: ["solana-pay", "wallet-auth", "anchor-program"],
  },
  {
    id: "verified-rag",
    name: "Zero-Hallucination Knowledge Base",
    description: "Provide member-facing Q&A over proprietary documentation and guides with strict citation attribution and verified answer generation via Vercel AI Gateway.",
    recommendedPlan: "rag-assistant",
    defaultAi: ["grounded-rag", "screen-perception"],
    defaultWeb3: ["token-gate"],
  },
  {
    id: "web3-portal",
    name: "Token-Gated Member Console",
    description: "A passwordless member dashboard featuring wallet authentication (Phantom/Backpack), Three.js 3D rig visualization, and real-time Convex sync.",
    recommendedPlan: "member-dashboard",
    defaultAi: ["meeting-intake"],
    defaultWeb3: ["wallet-auth", "cnfts", "solana-blinks"],
  },
  {
    id: "audio-followup",
    name: "Consented Voice Assistant",
    description: "Ultra-low-latency voice follow-up sessions via Tavus WebRTC audio rooms for leads who explicitly consent to voice contact, avoiding spam phone lines.",
    recommendedPlan: "consented-voice",
    defaultAi: ["tavus-voice", "meeting-intake"],
    defaultWeb3: [],
  },
  {
    id: "omega-prime",
    name: "Omega Prime",
    description: "One Python process: Hermes and oh-my-pi as behaviour ports, an MCP tool host, and Prime capabilities left off until one family is confirmed.",
    recommendedPlan: "omega-prime",
    defaultAi: [],
    defaultWeb3: [],
  },
  {
    id: "substrate",
    name: "Substrate",
    description: "Four planes in one MCP server: runtime, memory, skills and a ledger. Notion and Linear stay the source of truth. One Graph ID keys a brief two agents can both read.",
    recommendedPlan: "substrate",
    defaultAi: [],
    defaultWeb3: [],
  },
  {
    id: "swarm",
    name: "Swarm",
    description: "One orchestrator turns a brief into a task graph. One specialist writes one artifact. A fail-closed gate refuses to promote without a verdict.",
    recommendedPlan: "swarm",
    defaultAi: [],
    defaultWeb3: [],
  },
  {
    id: "purple-team",
    name: "Purple Team",
    description: "One console for an engagement that already has written permission. It lines up a finding, a detection and a verdict on one posture ledger, and it changes nothing on the target.",
    recommendedPlan: "purple-team",
    defaultAi: [],
    defaultWeb3: [],
  },
  {
    id: "ming-host",
    name: "Ming",
    description: "One booking page, one embedded room and one recap. Next.js on Vercel, Convex for the meeting and the draft card, Tavus for the room, Resend for the recap.",
    recommendedPlan: "ming",
    defaultAi: ["tavus-video", "meeting-intake"],
    defaultWeb3: [],
  },
];

function infrastructureFor(plan: BuildPlan): string[] {
  return [plan.shapes[0].spoken];
}

const AI_OPTIONS = [
  { id: "tavus-video", label: "Tavus PAL Video (Ming Chen)", desc: "Conversational video agent in an embedded video room on this site" },
  { id: "tavus-voice", label: "Tavus Audio Agent", desc: "Low-latency consented voice session without phone network fees" },
  { id: "screen-perception", label: "Raven-1 Screen Perception", desc: "Real-time inspection of shared visitor code & architecture diagrams" },
  { id: "grounded-rag", label: "Grounded Knowledge RAG", desc: "Strict semantic search over allowlisted proprietary documentation" },
  { id: "meeting-intake", label: "Convex Meeting Engine", desc: "Automated meeting workflow, retry sweep & Resend recap" },
];

const WEB3_OPTIONS = [
  { id: "solana-pay", label: "Solana Pay (USDC / EURC)", desc: "Fast stablecoin settlement with sub-cent transaction fees" },
  { id: "wallet-auth", label: "Solana Wallet Auth", desc: "Phantom & Backpack cryptographic signature verification with Supabase SSR" },
  { id: "solana-blinks", label: "Solana Actions & Blinks", desc: "Shareable execution links that turn any URL or tweet into a transaction" },
  { id: "cnfts", label: "Compressed NFTs (cNFTs)", desc: "High-scale tokenized member credentials via state compression" },
  { id: "anchor-program", label: "Custom Anchor Program", desc: "Deterministic on-chain Rust smart contracts with verified hashes" },
];

const DEFAULT_PRESET = must(PRESETS[0], "default problem preset");

export function MemberStudio() {
  const problemInputId = useId();
  const [selectedPreset, setSelectedPreset] = useState<string>("consult-intake");
  const [problemDescription, setProblemDescription] = useState<string>(
    DEFAULT_PRESET.description
  );
  const [selectedAi, setSelectedAi] = useState<string[]>(DEFAULT_PRESET.defaultAi);
  const [selectedWeb3, setSelectedWeb3] = useState<string[]>(DEFAULT_PRESET.defaultWeb3);
  const [targetPlan, setTargetPlan] = useState<PlanId>(DEFAULT_PRESET.recommendedPlan);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const copiedTimerRef = useRef<number | undefined>(undefined);
  useEffect(() => {
    return () => {
      window.clearTimeout(copiedTimerRef.current);
    };
  }, []);

  const applyPreset = (preset: ProblemPreset) => {
    setSelectedPreset(preset.id);
    setProblemDescription(preset.description);
    setSelectedAi(preset.defaultAi);
    setSelectedWeb3(preset.defaultWeb3);
    setTargetPlan(preset.recommendedPlan);
  };

  const toggleAi = (id: string) => {
    setSelectedAi((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleWeb3 = (id: string) => {
    setSelectedWeb3((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const basePlan = BUILD_PLANS[targetPlan];

  const buildMarkdownSpec = () => {
    const aiLabels = selectedAi.map((id) => AI_OPTIONS.find((o) => o.id === id)?.label).filter((label): label is string => label !== undefined);
    const web3Labels = selectedWeb3.map((id) => WEB3_OPTIONS.find((o) => o.id === id)?.label).filter((label): label is string => label !== undefined);
    const infrastructure = infrastructureFor(basePlan);

    return `# Architecture Build Plan: ${basePlan.title}
Generated by Spectrum Web Co Member Studio

## Problem Statement
${problemDescription}

## Selected Building Blocks
### SI Primitives
${aiLabels.length ? aiLabels.map((l) => `- ${l}`).join("\n") : "- None selected"}

### Web3 & Solana Primitives
${web3Labels.length ? web3Labels.map((l) => `- ${l}`).join("\n") : "- None selected"}

### Infrastructure
${infrastructure.map((line) => `- ${line}`).join("\n")}

## First Slice (MVP)
${basePlan.firstSlice}

## Architectural Shapes
- **Shape A (${basePlan.shapes[0].label})**: ${basePlan.shapes[0].spoken}
- **Shape B (${basePlan.shapes[1].label})**: ${basePlan.shapes[1].spoken}

## Open Questions to Resolve
1. ${basePlan.openQuestions[0]}
2. ${basePlan.openQuestions[1]}

## Boundaries
${basePlan.boundaries}
`;
  };

  const copyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(buildMarkdownSpec());
      setCopyState("copied");
    } catch {
      // Insecure contexts and refused writes land here. The button reports it rather than failing silently.
      setCopyState("failed");
    }
    window.clearTimeout(copiedTimerRef.current);
    copiedTimerRef.current = window.setTimeout(() => setCopyState("idle"), 2500);
  };

  const downloadJson = () => {
    const spec = {
      title: basePlan.title,
      problem: problemDescription,
      aiModules: selectedAi,
      web3Modules: selectedWeb3,
      planId: targetPlan,
      firstSlice: basePlan.firstSlice,
      shapes: basePlan.shapes,
      openQuestions: basePlan.openQuestions,
      infrastructure: infrastructureFor(basePlan),
      generatedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(spec, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `build-plan-${targetPlan}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="studio-card" style={{ marginTop: "24px" }}>
      {/* Preset selector bar */}
      <div style={{ marginBottom: "20px" }}>
        <p className="field__label" style={{ marginBottom: "8px" }}>
          Explore Reference Scenarios
        </p>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "8px",
          }}
        >
          {PRESETS.map((p) => {
            const isSelected = selectedPreset === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p)}
                style={{
                  padding: "10px 12px",
                  borderRadius: "8px",
                  border: isSelected ? "2px solid #7137ea" : "1px solid #e2d9f7",
                  background: isSelected ? "#f3eefa" : "#ffffff",
                  color: isSelected ? "#7137ea" : "#1a0f33",
                  textAlign: "left",
                  cursor: "pointer",
                  transition: "all 0.15s ease",
                  display: "flex",
                  flexDirection: "column",
                  gap: "4px",
                }}
              >
                <strong style={{ fontSize: "12px" }}>{p.name}</strong>
              </button>
            );
          })}
        </div>
      </div>

      {/* Problem Input */}
      <div style={{ marginBottom: "20px" }}>
        <label className="field" htmlFor={problemInputId}>
          <span className="field__label">Define Business Challenge / Workflow Bottleneck</span>
          <textarea
            id={problemInputId}
            className="field__input field__textarea field__textarea--short"
            rows={3}
            value={problemDescription}
            onChange={(e) => setProblemDescription(e.target.value)}
            placeholder="Describe what manual process or friction you are trying to automate..."
          />
        </label>
      </div>

      {/* Building Blocks Matrix */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "16px",
          marginBottom: "24px",
        }}
      >
        {/* SI Primitives */}
        <div
          style={{
            background: "#ffffff",
            padding: "16px",
            borderRadius: "10px",
            border: "1px solid #ebe5f7",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
            <span style={{ fontSize: "16px" }}>⚡</span>
            <strong style={{ fontSize: "14px", color: "#1a0f33" }}>SI & Agent Primitives</strong>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {AI_OPTIONS.map((opt) => {
              const active = selectedAi.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => toggleAi(opt.id)}
                  style={{
                    padding: "8px 10px",
                    borderRadius: "6px",
                    border: active ? "1.5px solid #7137ea" : "1px solid #e8e3f5",
                    background: active ? "#f6f2fd" : "#ffffff",
                    textAlign: "left",
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                    gap: "2px",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: "12px", fontWeight: 600, color: active ? "#7137ea" : "#1a0f33" }}>
                      {opt.label}
                    </span>
                    <span style={{ fontSize: "11px", color: active ? "#7137ea" : "#a197b4" }}>
                      {active ? "✓ Active" : "+ Add"}
                    </span>
                  </div>
                  <span style={{ fontSize: "10px", color: "#665880", lineHeight: 1.3 }}>{opt.desc}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Web3 & Solana Primitives */}
        <div
          style={{
            background: "#ffffff",
            padding: "16px",
            borderRadius: "10px",
            border: "1px solid #ebe5f7",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
            <span style={{ fontSize: "16px" }}>🌐</span>
            <strong style={{ fontSize: "14px", color: "#1a0f33" }}>Web3 & Solana Primitives</strong>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {WEB3_OPTIONS.map((opt) => {
              const active = selectedWeb3.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => toggleWeb3(opt.id)}
                  style={{
                    padding: "8px 10px",
                    borderRadius: "6px",
                    border: active ? "1.5px solid #14f195" : "1px solid #e8e3f5",
                    background: active ? "#f0fdf4" : "#ffffff",
                    textAlign: "left",
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                    gap: "2px",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: "12px", fontWeight: 600, color: active ? "#065f46" : "#1a0f33" }}>
                      {opt.label}
                    </span>
                    <span style={{ fontSize: "11px", color: active ? "#059669" : "#a197b4" }}>
                      {active ? "✓ Active" : "+ Add"}
                    </span>
                  </div>
                  <span style={{ fontSize: "10px", color: "#665880", lineHeight: 1.3 }}>{opt.desc}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recommended Architecture Box */}
      <div
        style={{
          background: "linear-gradient(180deg, #fbfaff 0%, #f6f2fd 100%)",
          border: "1px solid #dcd1f3",
          borderRadius: "12px",
          padding: "20px",
          marginBottom: "20px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "10px", marginBottom: "14px" }}>
          <div>
            <span
              style={{
                fontSize: "11px",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: "#7137ea",
                background: "#ede5fc",
                padding: "2px 8px",
                borderRadius: "4px",
              }}
            >
              Recommended Architecture
            </span>
            <h3 style={{ margin: "6px 0 2px", fontSize: "22px", color: "#1a0f33" }}>
              {basePlan.title}
            </h3>
            <p style={{ margin: 0, fontSize: "13px", color: "#665880" }}>
              Tailored based on your problem context and selected SI/Web3 modules.
            </p>
          </div>
          <div style={{ display: "flex", gap: "8px" }}>
            <a
              href={`/ming/presentations/${targetPlan}.pdf`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--secondary"
              style={{ fontSize: "12px", padding: "6px 12px" }}
            >
              <span className="btn__label">
                View Deck (PDF) <span aria-hidden="true">↗</span>
                <span className="visually-hidden"> (opens in a new tab)</span>
              </span>
            </a>
            <a
              href="/book"
              className="btn btn--primary"
              style={{ fontSize: "12px", padding: "6px 12px" }}
            >
              <span className="btn__label">Book Walkthrough</span>
            </a>
          </div>
        </div>

        {/* Stack Overview */}
        <p style={{ fontSize: "14px", lineHeight: 1.5, color: "#302446", margin: "0 0 16px" }}>
          {basePlan.spoken}
        </p>

        {/* Topology Badges */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "16px" }}>
          <span style={{ fontSize: "11px", padding: "4px 8px", background: "#ffffff", border: "1px solid #e0d7f2", borderRadius: "4px", color: "#4c3e66" }}>
            📍 Convex: <strong>Sydney (aws-ap-southeast-2)</strong>
          </span>
          <span style={{ fontSize: "11px", padding: "4px 8px", background: "#ffffff", border: "1px solid #e0d7f2", borderRadius: "4px", color: "#4c3e66" }}>
            🗄️ Supabase: <strong>Sydney (ap-southeast-2)</strong>
          </span>
          {selectedWeb3.length ? (
            <span style={{ fontSize: "11px", padding: "4px 8px", background: "#ecfdf5", border: "1px solid #a7f3d0", borderRadius: "4px", color: "#065f46" }}>
              🌐 Network: <strong>Solana Mainnet-Beta</strong>
            </span>
          ) : null}
          {selectedAi.length ? (
            <span style={{ fontSize: "11px", padding: "4px 8px", background: "#f5f3ff", border: "1px solid #ddd6fe", borderRadius: "4px", color: "#6d28d9" }}>
              🤖 SI Agent: <strong>Tavus PAL (Ming Chen)</strong>
            </span>
          ) : null}
        </div>

        {/* First Slice */}
        <div style={{ background: "#ffffff", padding: "12px 14px", borderRadius: "8px", border: "1px solid #e6dff5", marginBottom: "14px" }}>
          <strong style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.06em", color: "#7137ea" }}>
            The First Slice (MVP)
          </strong>
          <p style={{ margin: "4px 0 0", fontSize: "13px", lineHeight: 1.4, color: "#1a0f33" }}>
            {basePlan.firstSlice}
          </p>
        </div>

        {/* Trade-off shapes */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "14px" }}>
          {basePlan.shapes.map((s) => (
            <div key={s.id} style={{ background: "#ffffff", padding: "10px 12px", borderRadius: "8px", border: "1px solid #e6dff5" }}>
              <strong style={{ fontSize: "12px", color: "#1a0f33" }}>Shape {s.id.toUpperCase()}: {s.label}</strong>
              <p style={{ margin: "4px 0 0", fontSize: "11px", lineHeight: 1.4, color: "#54466b" }}>{s.spoken}</p>
            </div>
          ))}
        </div>

        {/* Open Questions */}
        <div style={{ fontSize: "12px", color: "#524469", lineHeight: 1.5 }}>
          <strong>Open Architectural Questions:</strong>
          <ul style={{ margin: "4px 0 0", paddingLeft: "18px" }}>
            <li>{basePlan.openQuestions[0]}</li>
            <li>{basePlan.openQuestions[1]}</li>
          </ul>
        </div>
      </div>

      {/* Export & Actions Toolbar */}
      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
        <button
          type="button"
          onClick={copyMarkdown}
          className="btn btn--secondary"
          style={{ fontSize: "12px" }}
        >
          <span className="btn__label">{copyState === "copied" ? "✓ Copied to Clipboard" : copyState === "failed" ? "Copy failed — try again" : "Copy Markdown Spec"}</span>
        </button>
        <button
          type="button"
          onClick={downloadJson}
          className="btn btn--secondary"
          style={{ fontSize: "12px" }}
        >
          <span className="btn__label">Download JSON Spec</span>
        </button>
        <span style={{ fontSize: "11px", color: "#7c7094", marginLeft: "auto" }}>
          {basePlan.boundaries}
        </span>
      </div>
    </div>
  );
}
