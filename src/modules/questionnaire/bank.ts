import type { Question } from "./types";

/**
 * Phase 1 question bank. Written by hand, adaptive through `when`.
 * Phase 2 replaces this list with AI-chosen questions that keep the same shape.
 */
export const QUESTIONS: readonly Question[] = [
  {
    id: "stage",
    kind: "single",
    dimension: "situation",
    prompt: "Where are you with this today?",
    options: [
      { value: "idea", label: "It’s still only an idea" },
      { value: "researching", label: "I’ve been reading and asking around" },
      { value: "started", label: "I’ve started, in small ways" },
      { value: "stalled", label: "I started once, then stopped" },
    ],
  },
  {
    id: "stall_reason",
    kind: "single",
    dimension: "constraints",
    prompt: "What stopped you last time?",
    hint: "Knowing this makes the next plan better than the last one.",
    when: ({ answers }) => answers.stage === "stalled",
    options: [
      { value: "time", label: "Time ran out" },
      { value: "money", label: "Money ran out" },
      { value: "confidence", label: "I doubted myself" },
      { value: "plan", label: "I didn’t know what came next" },
      { value: "life", label: "Life got in the way" },
    ],
  },

  // Career and Business
  {
    id: "career_path",
    kind: "single",
    dimension: "situation",
    prompt: "Which of these is closest?",
    when: ({ category }) => category === "career",
    options: [
      { value: "own", label: "Something of my own" },
      { value: "new_role", label: "A new role or field" },
      { value: "grow", label: "Going further where I am" },
    ],
  },
  {
    id: "first_customer",
    kind: "single",
    dimension: "resources",
    prompt: "Do you know who your first customer would be?",
    when: ({ answers }) => answers.career_path === "own",
    options: [
      { value: "named", label: "Yes, I could name them" },
      { value: "type", label: "I know the kind of person" },
      { value: "unknown", label: "Not yet" },
    ],
  },
  {
    id: "role_gap",
    kind: "single",
    dimension: "skills",
    prompt: "What does it ask for that you don’t have yet?",
    when: ({ answers }) =>
      answers.career_path === "new_role" || answers.career_path === "grow",
    options: [
      { value: "experience", label: "Experience" },
      { value: "proof", label: "Work I can show" },
      { value: "qualification", label: "A qualification" },
      { value: "contacts", label: "People who know me" },
      { value: "unsure", label: "I’m not sure" },
    ],
  },

  // Financial and Lifestyle
  {
    id: "life_change",
    kind: "single",
    dimension: "situation",
    prompt: "What would change first?",
    when: ({ category }) => category === "lifestyle",
    options: [
      { value: "home", label: "Where I live" },
      { value: "debt", label: "What I owe" },
      { value: "work_less", label: "How much I work" },
      { value: "cushion", label: "How safe I feel" },
    ],
  },
  {
    id: "money_picture",
    kind: "single",
    dimension: "resources",
    prompt: "How well do you know your monthly numbers?",
    when: ({ category }) => category === "lifestyle",
    options: [
      { value: "tracked", label: "I track them" },
      { value: "rough", label: "I have a rough idea" },
      { value: "avoid", label: "I’d rather not look" },
    ],
  },

  // Travel and Adventure
  {
    id: "travel_kind",
    kind: "single",
    dimension: "situation",
    prompt: "What kind of journey is it?",
    when: ({ category }) => category === "travel",
    options: [
      { value: "long", label: "One long trip" },
      { value: "physical", label: "A physical challenge" },
      { value: "stay", label: "Living somewhere for a while" },
      { value: "many", label: "Many smaller trips" },
    ],
  },
  {
    id: "fitness",
    kind: "single",
    dimension: "skills",
    prompt: "How ready is your body for it?",
    when: ({ answers }) => answers.travel_kind === "physical",
    options: [
      { value: "ready", label: "Nearly ready" },
      { value: "active", label: "Active, but not for this" },
      { value: "scratch", label: "Starting from scratch" },
    ],
  },
  {
    id: "ties",
    kind: "single",
    dimension: "constraints",
    prompt: "What ties you to home right now?",
    when: ({ category, answers }) =>
      category === "travel" &&
      answers.travel_kind !== undefined &&
      answers.travel_kind !== "physical",
    options: [
      { value: "job", label: "My job" },
      { value: "people", label: "People who depend on me" },
      { value: "home", label: "A home, a lease or pets" },
      { value: "nothing", label: "Not very much" },
    ],
  },

  // Skills and Education
  {
    id: "skill_proof",
    kind: "single",
    dimension: "situation",
    prompt: "How will you know you’ve learned it?",
    when: ({ category }) => category === "skills",
    options: [
      { value: "use", label: "I’m using it with other people" },
      { value: "show", label: "I’ve performed it or shown it" },
      { value: "exam", label: "I’ve passed something" },
      { value: "self", label: "I’ll simply know" },
    ],
  },
  {
    id: "skill_level",
    kind: "single",
    dimension: "skills",
    prompt: "And where are you starting from?",
    when: ({ category }) => category === "skills",
    options: [
      { value: "zero", label: "The very beginning" },
      { value: "basics", label: "I know the basics" },
      { value: "rusty", label: "I was good once" },
    ],
  },

  // Personal Projects
  {
    id: "project_output",
    kind: "single",
    dimension: "situation",
    prompt: "What will exist when it’s done?",
    when: ({ category }) => category === "project",
    options: [
      { value: "object", label: "Something I made or restored" },
      { value: "work", label: "Something to read, watch or hear" },
      { value: "space", label: "A place" },
      { value: "event", label: "An event or a community" },
    ],
  },
  {
    id: "project_audience",
    kind: "single",
    dimension: "motivation",
    prompt: "Who is it for?",
    when: ({ category }) => category === "project",
    options: [
      { value: "me", label: "Me" },
      { value: "known", label: "People I know" },
      { value: "strangers", label: "People I’ve never met" },
    ],
  },

  // Other Dreams
  {
    id: "ordinary_day",
    kind: "text",
    dimension: "situation",
    prompt: "What would be different on an ordinary Tuesday?",
    hint: "A small detail tells us more than a big one.",
    placeholder: "I’d walk to work instead of driving",
    maxLength: 160,
    when: ({ category }) => category === "other",
  },

  // Everyone
  {
    id: "motivation",
    kind: "single",
    dimension: "motivation",
    prompt: "What pulls you toward it?",
    options: [
      { value: "freedom", label: "Freedom to choose my days" },
      { value: "making", label: "Making something of my own" },
      { value: "people", label: "The people I love" },
      { value: "prove", label: "Showing myself I can" },
      { value: "curious", label: "Curiosity" },
      { value: "security", label: "Feeling secure" },
    ],
  },
  {
    id: "timeline",
    kind: "single",
    dimension: "timeline",
    prompt: "When would you like to be there?",
    options: [
      { value: "3", label: "In about three months" },
      { value: "6", label: "In about six months" },
      { value: "12", label: "In a year" },
      { value: "24", label: "In two years" },
      { value: "none", label: "I don’t have a date in mind" },
    ],
  },
  {
    id: "hours",
    kind: "single",
    dimension: "resources",
    prompt: "How much time can you give it in a normal week?",
    hint: "A normal week, not your best one.",
    options: [
      { value: "2", label: "An hour or two" },
      { value: "4", label: "Three to five hours" },
      { value: "8", label: "Six to ten hours" },
      { value: "15", label: "More than ten hours" },
    ],
  },
  {
    id: "money",
    kind: "single",
    dimension: "resources",
    prompt: "What could you put toward it without strain?",
    options: [
      { value: "none", label: "Almost nothing for now" },
      { value: "monthly", label: "A little each month" },
      { value: "savings", label: "Some savings" },
      { value: "serious", label: "A serious budget" },
    ],
  },
  {
    id: "strengths",
    kind: "multi",
    dimension: "skills",
    prompt: "What are you already good at?",
    hint: "Choose up to three.",
    max: 3,
    options: [
      { value: "planning", label: "Planning" },
      { value: "making", label: "Making things" },
      { value: "people", label: "Talking to people" },
      { value: "learning", label: "Learning quickly" },
      { value: "patience", label: "Sticking with it" },
      { value: "numbers", label: "Numbers" },
      { value: "ideas", label: "Ideas" },
    ],
  },
  {
    id: "obstacles",
    kind: "multi",
    dimension: "constraints",
    prompt: "What’s most likely to get in the way?",
    hint: "Choose up to two. We’ll plan for them.",
    max: 2,
    options: [
      { value: "time", label: "Not enough time" },
      { value: "money", label: "Not enough money" },
      { value: "confidence", label: "Doubting myself" },
      { value: "start", label: "Not knowing where to start" },
      { value: "duties", label: "Family or work duties" },
      { value: "momentum", label: "Losing momentum" },
    ],
  },
  {
    id: "picture",
    kind: "text",
    dimension: "vision",
    prompt: "Picture one moment after it has happened. What’s in it?",
    hint: "Your words appear in your film.",
    placeholder: "The smell of the first batch, and the door opening",
    maxLength: 140,
  },
];
