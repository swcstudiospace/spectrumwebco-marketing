import type { PublicRepo, RepoLicense } from "@/lib/repos";

// Public repositories that case studies cite but that have no /tools page. Kept apart from lib/repos.ts,
// whose entries are tools and each must have a tool page. Facts were checked on GitHub on 2026-11-15.
const AGPL = "https://www.gnu.org/licenses/agpl-3.0.html";
const MIT = "https://opensource.org/licenses/MIT";

export type CaseStudyRepoId = "omp-os" | "pump-grok" | "hypergrok-autonomous-desk" | "programming-desk" | "purple-team";

// The project a fork was made from, which the fork's attribution must credit. Not an SWC repository, so it never
// gets a page or a Greptile name; only the credit and licence facts are kept.
export type UpstreamRepo = { name: string; authors: readonly string[]; url: string; license: RepoLicense };

export type CaseStudyRepo = Omit<PublicRepo, "id" | "toolSlug"> & { id: CaseStudyRepoId; upstream?: UpstreamRepo };

export const caseStudyRepos: readonly CaseStudyRepo[] = [
  {
    id: "omp-os",
    name: "OmpOS",
    github: { repo: "OmpOS", formerNames: [] },
    visibility: "public",
    license: { spdx: "AGPL-3.0", url: AGPL },
    version: null,
    release: null,
    releaseLine: null,
    docsUrl: null,
    greptileName: "OmpOS",
    hosts: [],
    platforms: [],
    counts: {},
    status: "active",
    statusNote: null,
    verifiedAt: "2026-11-15",
    sources: ["GitHub API repos/swcstudiospace/OmpOS (main)"],
  },
  {
    id: "pump-grok",
    name: "PumpGrok",
    github: { repo: "PumpGrok", formerNames: [] },
    visibility: "public",
    license: { spdx: "AGPL-3.0", url: AGPL },
    version: null,
    release: null,
    releaseLine: null,
    docsUrl: null,
    greptileName: "PumpGrok",
    hosts: [],
    platforms: [],
    counts: {},
    status: "active",
    statusNote: null,
    verifiedAt: "2026-11-15",
    sources: ["GitHub API repos/swcstudiospace/PumpGrok (main)"],
  },
  {
    id: "hypergrok-autonomous-desk",
    name: "Hypergrok Autonomous Desk",
    github: { repo: "hypergrok-autonomous-desk", formerNames: [] },
    visibility: "public",
    license: { spdx: "MIT", url: MIT },
    version: null,
    release: null,
    releaseLine: null,
    docsUrl: null,
    greptileName: "hypergrok-autonomous-desk",
    hosts: [],
    platforms: [],
    counts: {},
    status: "active",
    statusNote: null,
    verifiedAt: "2026-11-19",
    sources: ["GitHub API repos/swcstudiospace/hypergrok-autonomous-desk (main)", "ATTRIBUTION.md", "LICENSE", "GitHub API repos/galleonlabs/hypergrok-trading-desk"],
    upstream: {
      name: "HyperGrok Trading Desk",
      authors: ["Andrew Wilkinson", "Galleon Labs"],
      url: "https://github.com/galleonlabs/hypergrok-trading-desk",
      license: { spdx: "MIT", url: MIT },
    },
  },
  {
    id: "programming-desk",
    name: "Programming Desk",
    github: { repo: "programming-desk", formerNames: [] },
    visibility: "public",
    license: null,
    version: null,
    release: null,
    releaseLine: null,
    docsUrl: null,
    greptileName: "programming-desk",
    hosts: [],
    platforms: [],
    counts: {},
    status: "active",
    statusNote: "The repository ships no licence file.",
    verifiedAt: "2026-11-15",
    sources: ["GitHub API repos/swcstudiospace/programming-desk (main)"],
  },
  {
    id: "purple-team",
    name: "Purple Team",
    github: { repo: "purple-team", formerNames: [] },
    visibility: "public",
    license: { spdx: "MIT", url: MIT },
    version: null,
    release: null,
    releaseLine: null,
    docsUrl: null,
    greptileName: "purple-team",
    hosts: [],
    platforms: [],
    counts: {},
    status: "active",
    statusNote: null,
    verifiedAt: "2026-11-15",
    sources: ["GitHub API repos/swcstudiospace/purple-team (main)"],
  }
];
