import { packFor } from "@/modules/packs";
import { assume, type Ctx } from "@/modules/packs/kit";
import type { Exchange } from "@/modules/questionnaire/types";
import type { Plan, PlanBody } from "./types";

/** What they told us, in their words. The same for every engine. */
export function startingPoint(exchanges: Exchange[]): Plan["startingPoint"] {
  return exchanges
    .filter((e) => e.said && e.id !== "moment" && e.id !== "when")
    .map((e) => ({ label: e.label, value: e.said }));
}

export function planWithRules(c: Ctx): PlanBody {
  const body = packFor(c).plan(c);
  const skipped = c.exchanges.filter((e) => !e.said && e.id !== "moment").map((e) => e.label.toLowerCase());
  if (skipped.length === 0) return body;
  const list = skipped.join(", ");
  return {
    ...body,
    assumptions: [
      ...body.assumptions.slice(0, 7),
      assume(c.t(`You skipped this, so the plan stays general there: ${list}.`, `Ovo je ostalo bez odgovora, pa je plan tu općenit: ${list}.`)),
    ],
  };
}
