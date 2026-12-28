import { DOMAIN_LABELS } from "@/modules/goal-intelligence/domains";
import type { DomainId } from "@/modules/goal-intelligence/types";
import { packFor } from "@/modules/packs";
import { AREA, type Ctx, type Slot } from "@/modules/packs/kit";
import { MAX_QUESTIONS, type Question, type QuestionGroup } from "./types";

/** Offered when the goal gives no hint. Anything else can be typed. */
const AREAS: DomainId[] = ["health", "relationships", "career", "finance", "personal", "education", "travel", "home"];

function areaSlot(c: Ctx): Slot {
  const several = c.goal.domains.length > 1;
  const ids = several ? c.goal.domains : AREAS;
  return {
    id: AREA,
    label: c.t("Part of life", "Dio života"),
    pivot: true,
    prompt: several
      ? c.t("There’s more than one dream in there. Which one comes first?", "Tu je više od jednog sna. Koji ide prvi?")
      : c.t("Which part of your life is this about most?", "O kojem dijelu tvog života je ovo najviše?"),
    hint: several ? c.t("The other one won’t get lost.", "Drugi se neće izgubiti.") : c.t("So we ask the right things.", "Da te pitamo prave stvari."),
    options: ids.map((id) => ({ value: id, label: DOMAIN_LABELS[id][c.loc] })),
  };
}

/** Every question that applies right now, in order. */
export function slotsFor(c: Ctx): Slot[] {
  const own = packFor(c).slots(c).filter((s): s is Slot => !!s && !c.facts.implied?.[s.id]);
  if (!c.goal.ambiguous) return trim(own, MAX_QUESTIONS);
  // Without the area we can't know what else to ask.
  return c.exchanges.some((e) => e.id === AREA)
    ? [areaSlot(c), ...trim(own, MAX_QUESTIONS - 1)]
    : [areaSlot(c)];
}

/** The closing question about the user's own picture is worth more than a sixth detail. */
function trim(slots: Slot[], max: number): Slot[] {
  if (slots.length <= max) return slots;
  const last = slots.find((s) => s.id === "moment");
  return [...slots.filter((s) => s !== last).slice(0, last ? max - 1 : max), ...(last ? [last] : [])];
}

export function toQuestion({ pivot, ...slot }: Slot): Question {
  const kind = slot.kind ?? "one";
  return { ...slot, kind, options: kind === "text" ? [] : (slot.options ?? []) };
}

/**
 * The next group: everything we can ask before an answer changes what comes
 * after it. Nothing already answered, and nothing the goal already says.
 */
export function nextWithRules(c: Ctx): QuestionGroup {
  const answered = new Set(c.exchanges.map((e) => e.id));
  const open = slotsFor(c).filter((s) => !answered.has(s.id));
  const cut = open.findIndex((s) => s.pivot);
  const group = cut === -1 ? open : open.slice(0, cut + 1);
  return { questions: group.map(toQuestion), done: open.length === 0 };
}
