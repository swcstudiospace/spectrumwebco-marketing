/**
 * Prints lib/rigs/paper.ts SLOT_ORDERS: the slot of each paper formation every cube takes, as lib/rigs/paper-orders.ts
 * works them out. Run it after changing a paper formation or the article's chapters and paste the table over the old
 * one; lib/rigs/paper-orders.test.ts fails until they match.
 *
 *   npx tsx scripts/paper-slot-orders.ts
 */
import { paperSlotOrders } from "@/lib/rigs/paper-orders";

const orders = paperSlotOrders();
const rows = Object.keys(orders)
  .sort()
  .map((name) => `  "${name}": [${(orders[name] ?? []).join(", ")}],`);
console.log(["export const SLOT_ORDERS: Readonly<Record<string, readonly number[]>> = {", ...rows, "};"].join("\n"));
