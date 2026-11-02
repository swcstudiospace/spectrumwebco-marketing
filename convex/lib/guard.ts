// The shared server-secret check for every Convex entry point that a Next route calls. The compare visits every
// character of the longer value and folds the length mismatch into the same accumulator, so neither a wrong byte
// nor a wrong length returns early and leaks timing about the secret's length.
export function guard(secret: string) {
  const expected = process.env.SITE_SERVER_SECRET ?? "";
  if (!expected) throw new Error("unauthorized");
  let diff = expected.length ^ secret.length;
  const span = Math.max(expected.length, secret.length);
  for (let i = 0; i < span; i++) diff |= (expected.charCodeAt(i) || 0) ^ (secret.charCodeAt(i) || 0);
  if (diff !== 0) throw new Error("unauthorized");
}
