import type { IntentId } from "@/modules/goal-intelligence/types";
import { healthPacks } from "./health";
import type { Ctx, Pack } from "./kit";
import { learningPacks } from "./learning";
import { lifePacks } from "./life";
import { moneyPacks } from "./money";
import { workPacks } from "./work";

const PACKS = new Map<IntentId, Pack>(
  [...healthPacks, ...moneyPacks, ...workPacks, ...learningPacks, ...lifePacks].map((p) => [p.intent, p]),
);

export function packById(intent: IntentId): Pack {
  return PACKS.get(intent) ?? PACKS.get("custom")!;
}

export const packFor = (c: Ctx): Pack => packById(c.goal.intent);
