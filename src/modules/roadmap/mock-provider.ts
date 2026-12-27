import { answerLabels } from "@/modules/questionnaire/engine";
import { OBSTACLE_RESPONSES, TEMPLATES } from "./templates";
import { trackFor } from "./track";
import type { Blueprint, BlueprintProvider, DreamBrief, FirstStep } from "./types";

const WEEKS_PER_MONTH = 4.33;
const DEFAULT_MONTHS = 12;

const WHY: Record<string, string> = {
  freedom: "You want the freedom to choose your days.",
  making: "You want to make something of your own.",
  people: "You’re doing this for the people you love.",
  prove: "You want to show yourself you can.",
  curious: "You’re curious, and that’s reason enough.",
  security: "You want to feel secure.",
};

const STAGE: Record<string, string> = {
  idea: "It’s still an idea, so nothing is fixed yet.",
  researching: "You’ve been reading and asking around.",
  started: "You’ve already started, in small ways.",
  stalled: "You’ve started before, so you know more than a beginner does.",
};

const MONEY: Record<string, string> = {
  none: "You have almost no budget for it right now.",
  monthly: "You can put in a little money each month.",
  savings: "You have some savings to put toward it.",
  serious: "You have a serious budget for it.",
};

const HOURS: Record<string, string> = {
  "2": "one or two hours",
  "4": "about four hours",
  "8": "about eight hours",
  "15": "about fifteen hours",
};

const BRANCH_FACTS: Record<string, Record<string, string>> = {
  first_customer: {
    named: "You could name your first customer today.",
    type: "You know the kind of person who would buy.",
    unknown: "You don’t know your first customer yet, so the plan begins there.",
  },
  role_gap: {
    experience: "The gap you named is experience.",
    proof: "The gap you named is work you can show.",
    qualification: "The gap you named is a qualification.",
    contacts: "The gap you named is knowing the right people.",
    unsure: "You’re not sure what’s missing, so the plan begins by finding out.",
  },
  money_picture: {
    tracked: "You already track your monthly numbers.",
    rough: "You have a rough idea of your monthly numbers.",
    avoid: "You’d rather not look at your numbers. The first step is short for that reason.",
  },
  fitness: {
    ready: "Your body is nearly ready for it.",
    active: "You’re active, but not trained for this yet.",
    scratch: "You’re starting your training from scratch.",
  },
  ties: {
    job: "Your job is what ties you to home.",
    people: "People at home depend on you.",
    home: "You have a home, a lease or pets to arrange for.",
    nothing: "Not much ties you to home right now.",
  },
  skill_level: {
    zero: "You’re starting from the very beginning.",
    basics: "You already know the basics.",
    rusty: "You were good at this once.",
  },
};

export function addMonths(from: Date, months: number): string {
  // First of the month: these are targets, not appointments.
  const d = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth() + months, 1));
  return d.toISOString().slice(0, 10);
}

function list(items: string[]): string {
  return new Intl.ListFormat("en", { type: "conjunction" }).format(items);
}

function firstSteps(
  stage: string,
  base: (typeof TEMPLATES)["other"]["steps"],
): [FirstStep, FirstStep, FirstStep] {
  // Later steps build on earlier ones, so an extra step pushes out the last.
  let steps = [...base];
  if (stage === "stalled") {
    steps = [
      {
        title: "Write down why it stopped",
        detail: "Five honest lines. Then circle the part you could change this time.",
        effort: "15 minutes",
      },
      base[0],
      base[1],
    ];
  } else if (stage === "started") {
    steps = [
      {
        title: "List what already exists",
        detail: "Everything you’ve done, made, saved or learned so far. You’re not at zero.",
        effort: "20 minutes",
      },
      base[0],
      base[1],
    ];
  }
  return steps.map((s, i) => ({ id: `step-${i + 1}`, ...s })) as [
    FirstStep,
    FirstStep,
    FirstStep,
  ];
}

export function buildBlueprint(brief: DreamBrief, now: Date): Blueprint {
  const { answers } = brief;
  const template = TEMPLATES[trackFor(brief)];
  const one = (id: string) => (typeof answers[id] === "string" ? answers[id] : "");

  const hasDeadline = Boolean(one("timeline")) && one("timeline") !== "none";
  const months = hasDeadline ? Number(one("timeline")) : DEFAULT_MONTHS;
  const hours = Number(one("hours") || 4);
  const available = Math.round((hours * WEEKS_PER_MONTH * months) / 10) * 10;
  const comfortable = Math.ceil(template.hoursNeeded / (hours * WEEKS_PER_MONTH));

  const strengths = answerLabels(answers, "strengths").map((s) => s.toLowerCase());
  const today = [
    STAGE[one("stage")],
    ...Object.entries(BRANCH_FACTS).map(([id, facts]) => facts[one(id)]),
    MONEY[one("money")],
    strengths.length ? `You’re good at ${list(strengths)}.` : undefined,
  ].filter((line): line is string => Boolean(line));

  // Late in the month, "this month" is no longer a fair first target.
  const soonest = now.getUTCDate() > 20 ? 1 : 0;

  const obstacleIds = [
    ...new Set([
      ...(Array.isArray(answers.obstacles) ? answers.obstacles : []),
      ...(one("stall_reason") ? [one("stall_reason")] : []),
    ]),
  ];

  return {
    source: "mock",
    createdAt: now.toISOString(),
    goal: {
      why: WHY[one("motivation")] ?? "",
      finishLine: template.milestones[template.milestones.length - 1].doneWhen,
      targetDate: addMonths(now, months),
      hasDeadline,
    },
    today,
    firstSteps: firstSteps(one("stage"), template.steps),
    milestones: template.milestones.map(({ at, ...m }, i) => ({
      id: `milestone-${i + 1}`,
      ...m,
      targetDate: addMonths(now, Math.max(i === 0 ? soonest : 1, Math.round(at * months))),
    })),
    resources: template.resources,
    assumptions: {
      pace: `${(HOURS[String(hours)] ?? `${hours} hours`).replace(/^./, (c) => c.toUpperCase())} a week for ${months} months is roughly ${available} hours.`,
      tight:
        comfortable > months * 1.2
          ? `That’s tight. A first version of a goal like this often takes around ${template.hoursNeeded} hours. At your pace, ${comfortable} months would be more comfortable. You could also make the first version smaller.`
          : null,
      notes: [
        ...(hasDeadline
          ? []
          : ["You didn’t give a date, so we used one year to space out the milestones."]),
        template.note,
      ],
    },
    obstacles: [
      ...obstacleIds.map((id) => OBSTACLE_RESPONSES[id]).filter(Boolean),
      template.risk,
    ],
    alternatives: template.alternatives,
  };
}

export const mockBlueprintProvider: BlueprintProvider = {
  id: "mock",
  generate: async (brief) => buildBlueprint(brief, new Date()),
};
