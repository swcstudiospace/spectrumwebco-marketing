import { describe, expect, it } from "vitest";
import { SLOT_ORDERS } from "@/lib/rigs/paper";
import { paperSlotOrders } from "@/lib/rigs/paper-orders";

describe("paper slot orders", () => {
  it("match what the slot-order search works out (rerun scripts/paper-slot-orders.ts when this fails)", { timeout: 180_000 }, () => {
    expect(SLOT_ORDERS).toEqual(paperSlotOrders());
  });
});
