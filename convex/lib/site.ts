export const BRAND = "Spectrum Web Co";
export const FOUNDER = "Ove Govender";
export const FOUNDER_ROLE = "Founder & Principal Software Engineer";
export const AGENT = process.env.TAVUS_AGENT_NAME || "Griffen";

export async function webhookKey() {
  const bytes = new TextEncoder().encode(`${process.env.SITE_SERVER_SECRET ?? ""}:tavus`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
  return hex.slice(0, 40);
}
