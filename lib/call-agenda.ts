import { checklistProgress, DISCOVERY_MINUTES, type DiscoveryInput } from "./discovery-checklist";

export type AgendaPhase = "discovery" | "wrap" | "over";

export type CallAgendaData = {
  answered: number;
  total: number;
  next: string | null;
  phase: AgendaPhase;
  minutesLeft: number | null;
};

export function buildCallAgenda({
  draft,
  endsAt,
  now,
}: {
  draft?: DiscoveryInput;
  endsAt?: number | null;
  now: number;
}): CallAgendaData | null {
  if (draft === undefined && (endsAt === null || endsAt === undefined)) return null;
  const progress = checklistProgress(draft);
  const minutesLeft =
    endsAt === null || endsAt === undefined ? null : Math.ceil((endsAt - now) / 60_000);
  const phase: AgendaPhase =
    endsAt !== null && endsAt !== undefined && now > endsAt
      ? "over"
      : endsAt !== null && endsAt !== undefined && endsAt - now <= DISCOVERY_MINUTES.wrap * 60_000
        ? "wrap"
        : "discovery";
  return {
    answered: progress.answered,
    total: progress.total,
    next: progress.next,
    phase,
    minutesLeft,
  };
}
