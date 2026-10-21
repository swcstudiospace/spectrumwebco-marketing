import type { RigVariant } from "@/lib/rigs/types";

// One 3D identity per published case study, keyed by slug. The casestudy rig reads motif, accent and labels.
export const CASE_STUDY_VARIANTS: Readonly<Record<string, RigVariant>> = {
  autonogrammer: { key: "autonogrammer", accent: "#8b5cf6", motif: "lattice", labels: ["Role cards", "Pipeline", "Run log", "Own machine"] },
  ompos: { key: "ompos", accent: "#22d3ee", motif: "orbit", labels: ["Contracts", "Tests", "CI", "Containers"] },
  "purple-team": { key: "purple-team", accent: "#f43f5e", motif: "field", labels: ["Scope", "Recon", "Evidence", "Approval"] },
  "programming-desk": { key: "programming-desk", accent: "#60a5fa", motif: "stack", labels: ["Seats", "Gates", "Receipts", "Rollback"] },
  "recruitment-desk": { key: "recruitment-desk", accent: "#34d399", motif: "relay", labels: ["Jobs", "Resumes", "Calls", "Scoring"] },
  "hypergrok-trading-desk": { key: "hypergrok-trading-desk", accent: "#f59e0b", motif: "stack", labels: ["Policy gate", "Kill switch", "Testnet", "Paper"] },
  pumpgrok: { key: "pumpgrok", accent: "#a3e635", motif: "field", labels: ["Research", "Ledger", "Paper", "Live gate"] },
  "faceless-desk": { key: "faceless-desk", accent: "#f472b6", motif: "relay", labels: ["Niche", "Policy", "Store", "EDL"] },
};

// Desk studies were commissioned by Omega Labs and must say so; every other study names no customer.
export const OMEGA_COMMISSIONED_SLUGS: Readonly<Record<string, true>> = {
  "programming-desk": true,
  "recruitment-desk": true,
  "hypergrok-trading-desk": true,
  pumpgrok: true,
  "faceless-desk": true,
};

export function caseStudyVariant(slug: string): RigVariant | undefined {
  return Object.prototype.hasOwnProperty.call(CASE_STUDY_VARIANTS, slug) ? CASE_STUDY_VARIANTS[slug] : undefined;
}
