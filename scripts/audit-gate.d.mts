export interface AuditAdvisory {
  id: string;
  severity: string;
  title: string;
  packages: string[];
  vulnerable?: string[];
  blockingReason?: string;
}

export interface AuditClassification {
  blocking: AuditAdvisory[];
  accepted: AuditAdvisory[];
  stale: string[];
  inactive: string[];
}

export function classify(
  report: unknown,
  exceptions: unknown,
  lockPackages?: Record<string, { version?: string }>,
): AuditClassification;
