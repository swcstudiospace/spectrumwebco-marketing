import { must } from "@/lib/must";

// Convex puts the deployment region in the URL for regional deployments, e.g.
// https://loyal-scorpion-703.ap-southeast-2.convex.cloud. Older URLs carry no region, so return null rather than guess.
export function convexRegion(url: string = process.env.NEXT_PUBLIC_CONVEX_URL ?? ""): string | null {
  const match = /^https:\/\/[a-z0-9-]+\.([a-z]{2}-[a-z]+-\d+)\.convex\.cloud\/?$/.exec(url.trim());
  return match ? must(match[1], "convex region") : null;
}
