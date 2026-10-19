import { maintenanceResponse } from "@/lib/login-entry";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET() {
  return maintenanceResponse();
}
