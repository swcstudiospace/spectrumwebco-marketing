import { cronJobs, makeFunctionReference } from "convex/server";

const crons = cronJobs();

crons.interval(
  "meetings sweep",
  { minutes: 1 },
  makeFunctionReference<"mutation", Record<string, never>, unknown>("meetings:sweep"),
  {},
);

export default crons;
