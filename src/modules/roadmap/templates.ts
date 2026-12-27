import type { Track } from "./track";
import type { FirstStep } from "./types";

interface TrackTemplate {
  /** Rough hours to a first real version. Drives the "is this tight?" check. */
  hoursNeeded: number;
  milestones: { at: number; title: string; detail: string; doneWhen: string }[];
  steps: [Omit<FirstStep, "id">, Omit<FirstStep, "id">, Omit<FirstStep, "id">];
  resources: { name: string; detail: string }[];
  risk: { risk: string; response: string };
  alternatives: { title: string; detail: string }[];
  note: string;
}

/** SAMPLE CONTENT. Hand-written stand-in for AI output in Phase 1. */
export const TEMPLATES: Record<Track, TrackTemplate> = {
  business: {
    hoursNeeded: 250,
    milestones: [
      {
        at: 0.1,
        title: "Talk to ten possible customers",
        detail: "Ask what they buy now, what they pay and what annoys them. Don’t pitch yet.",
        doneWhen: "You can describe your customer in one sentence they would agree with.",
      },
      {
        at: 0.3,
        title: "Sell the smallest version",
        detail: "One product, one weekend, one place. A market stall or a pre-order list is enough.",
        doneWhen: "Three people who aren’t friends have paid you.",
      },
      {
        at: 0.5,
        title: "Know your numbers",
        detail: "Cost per sale, fixed monthly costs, and how many sales cover them.",
        doneWhen: "You can say how many sales a week you need to break even.",
      },
      {
        at: 0.75,
        title: "Make it official",
        detail: "Registration, permits, insurance and a simple way to keep accounts. Rules differ by country, so check locally.",
        doneWhen: "You can legally take money and issue a receipt.",
      },
      {
        at: 1,
        title: "Open the doors",
        detail: "Open with a short offer you can do well every day, then add to it.",
        doneWhen: "You’ve traded for four weeks and know what sells.",
      },
    ],
    steps: [
      {
        title: "Write down ten names",
        detail: "People who might buy this, or who know someone who would.",
        effort: "20 minutes",
      },
      {
        title: "Message two of them",
        detail: "Ask for a fifteen-minute chat about how they do this today.",
        effort: "15 minutes",
      },
      {
        title: "Visit a business like yours",
        detail: "Go at its busiest hour. Note prices, queue length and what people leave with.",
        effort: "2 hours",
      },
    ],
    resources: [
      { name: "A test budget", detail: "Enough for one small batch or one trial day, and no more." },
      { name: "Someone who has done it", detail: "An owner in another town will often tell you what a local rival won’t." },
      { name: "Local rules", detail: "Your council or chamber of commerce lists permits and small-business support." },
      { name: "A simple ledger", detail: "A spreadsheet with money in, money out and the date." },
    ],
    risk: {
      risk: "Spending on a space before you know it sells",
      response: "Hold off on any lease until strangers have paid you more than once.",
    },
    alternatives: [
      { title: "Keep your job and trade at weekends", detail: "Slower, but your rent doesn’t depend on it while you learn." },
      { title: "Share a space", detail: "Rent a corner or a few hours in someone else’s kitchen, studio or shop." },
      { title: "Take over an existing one", detail: "An owner close to retiring may prefer a handover to a closure." },
    ],
    note: "Most new businesses take longer to pay their owner than planned. Keep living costs covered some other way at first.",
  },
  role: {
    hoursNeeded: 120,
    milestones: [
      {
        at: 0.1,
        title: "Read twenty real job posts",
        detail: "Collect the requirements that keep coming up. Ignore the ones that appear once.",
        doneWhen: "You have a list of the five things they nearly all ask for.",
      },
      {
        at: 0.3,
        title: "Close the biggest gap",
        detail: "Choose one of the five and work on that alone.",
        doneWhen: "You could talk about it for five minutes with someone who does it daily.",
      },
      {
        at: 0.55,
        title: "Make one piece of proof",
        detail: "A project, a case study or a result from your current job that shows the skill.",
        doneWhen: "You can send it as a single link.",
      },
      {
        at: 0.75,
        title: "Meet five people who do the job",
        detail: "Ask how they got in and what they’d do in your place.",
        doneWhen: "At least one offers to look at your work.",
      },
      {
        at: 1,
        title: "Apply with intent",
        detail: "Fewer applications, each written for that team, with your proof attached.",
        doneWhen: "You’ve had three real interviews and know what to improve.",
      },
    ],
    steps: [
      { title: "Save five job posts you’d actually want", detail: "Highlight every phrase that appears more than once.", effort: "40 minutes" },
      { title: "Find one person who has the job", detail: "Send a short note with one specific question.", effort: "20 minutes" },
      { title: "List three things you’ve already done that count", detail: "Results first, job titles second.", effort: "30 minutes" },
    ],
    resources: [
      { name: "A place to show work", detail: "A simple page or a shared folder is fine." },
      { name: "One honest reviewer", detail: "Someone in the field who’ll tell you what’s missing." },
      { name: "Protected study time", detail: "The same slot each week beats a long session now and then." },
      { name: "Your current employer", detail: "Some will pay for training or let you try the work internally." },
    ],
    risk: {
      risk: "Collecting courses instead of proof",
      response: "For each thing you study, make one small thing that uses it.",
    },
    alternatives: [
      { title: "Move sideways first", detail: "A neighbouring role in the same company can be an easier door." },
      { title: "Take one small freelance job", detail: "Paid work settles the experience question quickly." },
      { title: "Shape your current role", detail: "Offer to own a piece of the work you want to do more of." },
    ],
    note: "Hiring depends on other people and on timing. The plan covers the part you control.",
  },
  lifestyle: {
    hoursNeeded: 40,
    milestones: [
      {
        at: 0.08,
        title: "See the whole picture",
        detail: "What comes in, what goes out, what you own and what you owe, on one page.",
        doneWhen: "You can say what’s left at the end of a normal month.",
      },
      {
        at: 0.2,
        title: "Put a number on it",
        detail: "Find out what this life really costs where you want to live it.",
        doneWhen: "You have a target amount and know where each part of it comes from.",
      },
      {
        at: 0.45,
        title: "Make saving automatic",
        detail: "Move a fixed amount the day you’re paid, before you can spend it.",
        doneWhen: "It has run for three months without you touching it.",
      },
      {
        at: 0.7,
        title: "Try it for a week",
        detail: "Rent in the area, live on the new budget, or work the shorter week once.",
        doneWhen: "You know what you’d miss and what you wouldn’t.",
      },
      {
        at: 1,
        title: "Make the move",
        detail: "Get advice from a qualified adviser before you sign anything large.",
        doneWhen: "The change is in place and your monthly numbers still work.",
      },
    ],
    steps: [
      { title: "Look at last month", detail: "Sort every payment into three groups: needed, enjoyed, forgotten.", effort: "45 minutes" },
      { title: "Price one real example", detail: "One home, one month or one plan, with the actual figures.", effort: "30 minutes" },
      { title: "Set up one automatic transfer", detail: "Choose an amount small enough that you won’t cancel it.", effort: "10 minutes" },
    ],
    resources: [
      { name: "One page of numbers", detail: "A spreadsheet or a sheet of paper. Both work." },
      { name: "A separate account", detail: "Money for this goal shouldn’t sit next to money for groceries." },
      { name: "A qualified adviser", detail: "For loans, tax or pensions. Dream doesn’t give financial advice." },
      { name: "The people it affects", detail: "If you share a home or a budget, plan this together." },
    ],
    risk: {
      risk: "One surprise bill undoing months of progress",
      response: "Build a small emergency fund first, even if it delays the goal.",
    },
    alternatives: [
      { title: "Start with a smaller version", detail: "A smaller place, a cheaper area or one day less a week." },
      { title: "Raise income before cutting costs", detail: "There’s a floor to what you can cut. A raise or side work may move faster." },
      { title: "Share it", detail: "Buying, renting or living with others changes the numbers a lot." },
    ],
    note: "Prices, interest rates and rules change. Check your target amount again every few months.",
  },
  travel: {
    hoursNeeded: 80,
    milestones: [
      {
        at: 0.1,
        title: "Choose the route and season",
        detail: "Weather, daylight and visas decide more than taste does.",
        doneWhen: "You have a month, a start point and an end point.",
      },
      {
        at: 0.3,
        title: "Set the real budget",
        detail: "Transport, sleep, food, insurance, and what still has to be paid at home.",
        doneWhen: "You know the cost per day and how many days you can afford.",
      },
      {
        at: 0.5,
        title: "Do a short version",
        detail: "A long weekend with the same bag, the same pace and the same people.",
        doneWhen: "You’ve changed at least one thing because of what you learned.",
      },
      {
        at: 0.75,
        title: "Clear the calendar",
        detail: "Leave from work, care for home, documents and vaccinations.",
        doneWhen: "Nothing at home still depends on you deciding.",
      },
      {
        at: 1,
        title: "Go",
        detail: "Leave some days unplanned. You’ll want them.",
        doneWhen: "You’ve arrived where you said you’d go.",
      },
    ],
    steps: [
      { title: "Pick a provisional month", detail: "Write it in your calendar. You can still move it.", effort: "5 minutes" },
      { title: "Read one honest trip report", detail: "From someone at your level. Note what went wrong.", effort: "45 minutes" },
      { title: "Tell the person it affects most", detail: "A partner, a parent or your manager. Early is easier.", effort: "One conversation" },
    ],
    resources: [
      { name: "Valid documents", detail: "Passport, visas and any permits. Some take months." },
      { name: "Insurance that fits the plan", detail: "Many policies exclude altitude, sailing or long stays." },
      { name: "Someone who’s done the route", detail: "Forums and local clubs answer faster than guidebooks." },
      { name: "Borrowed gear", detail: "Borrow for the short version. Buy only what you missed." },
    ],
    risk: {
      risk: "The date slipping year after year",
      response: "Book one thing you’d hate to cancel once the budget is set.",
    },
    alternatives: [
      { title: "Do it in stages", detail: "One section each year is still the whole route." },
      { title: "Join a group", detail: "Costs more, and removes most of the planning and some of the risk." },
      { title: "Go closer", detail: "The same kind of journey may exist a train ride away." },
    ],
    note: "Conditions, borders and prices change. Check official travel advice before you book, and see a doctor before anything physically demanding.",
  },
  skill: {
    hoursNeeded: 150,
    milestones: [
      {
        at: 0.1,
        title: "Choose one first piece",
        detail: "One song, one conversation or one chapter. Small enough to finish.",
        doneWhen: "You know exactly what you’re practising this month.",
      },
      {
        at: 0.3,
        title: "Make practice ordinary",
        detail: "Same time, same place, and short enough that you never skip it.",
        doneWhen: "You’ve kept it up for four weeks.",
      },
      {
        at: 0.5,
        title: "Get corrected",
        detail: "A teacher, a partner or a group. Mistakes set early are slow to undo.",
        doneWhen: "Someone better than you has told you the one thing to fix.",
      },
      {
        at: 0.75,
        title: "Use it for real, badly",
        detail: "In front of one friendly person, before you feel ready.",
        doneWhen: "You got through it and wrote down what fell apart.",
      },
      {
        at: 1,
        title: "Reach your own finish line",
        detail: "The performance, the exam or the conversation you named at the start.",
        doneWhen: "You’ve done the thing you said would prove it.",
      },
    ],
    steps: [
      { title: "Choose the first piece", detail: "It should be something you like enough to repeat fifty times.", effort: "20 minutes" },
      { title: "Put the tools where you’ll see them", detail: "Open, charged and within reach.", effort: "10 minutes" },
      { title: "Do one short session today", detail: "Fifteen minutes. Stop while you still want more.", effort: "15 minutes" },
    ],
    resources: [
      { name: "Something to practise on", detail: "Borrow or rent first. Good enough is good enough." },
      { name: "One main course or book", detail: "Finish one before you compare five." },
      { name: "Regular feedback", detail: "Even one lesson a month changes what you practise." },
      { name: "A log", detail: "Date, minutes, and one thing that got easier." },
    ],
    risk: {
      risk: "The flat stretch after the first month",
      response: "Expect it. Record yourself in week one, so you can hear the difference in week eight.",
    },
    alternatives: [
      { title: "Learn it in a group", detail: "Slower pace, but other people will notice when you don’t turn up." },
      { title: "Go intensive", detail: "Two full weeks can replace months of single hours." },
      { title: "Narrow the goal", detail: "Ten songs or one kind of conversation, rather than the whole skill." },
    ],
    note: "People learn at very different speeds. Judge the plan by whether you’re practising, not by how quickly it comes.",
  },
  project: {
    hoursNeeded: 150,
    milestones: [
      {
        at: 0.08,
        title: "Decide what finished means",
        detail: "One sentence with a size: how long, how big, for whom.",
        doneWhen: "Someone else could tell you whether it’s done.",
      },
      {
        at: 0.3,
        title: "Make a rough whole",
        detail: "All of it, badly, before any part of it well.",
        doneWhen: "There’s a beginning, a middle and an end.",
      },
      {
        at: 0.5,
        title: "Show one person",
        detail: "Ask where they got lost or bored. Don’t explain it first.",
        doneWhen: "You have three things to change.",
      },
      {
        at: 0.8,
        title: "Finish the parts that matter",
        detail: "Fix what they noticed. Leave what only you can see.",
        doneWhen: "Your list of must-fix things is empty.",
      },
      {
        at: 1,
        title: "Let it go",
        detail: "Publish it, open it, hang it up or hand it over.",
        doneWhen: "It exists somewhere other than your home.",
      },
    ],
    steps: [
      { title: "Write the one-sentence finish line", detail: "“It’s done when…” and keep it where you work.", effort: "15 minutes" },
      { title: "Gather everything you already have", detail: "Notes, sketches, parts and files, all in one place.", effort: "1 hour" },
      { title: "Book your first two sessions", detail: "In your calendar, with a place as well as a time.", effort: "5 minutes" },
    ],
    resources: [
      { name: "A fixed place to work", detail: "Somewhere you can leave it out between sessions." },
      { name: "Materials for the rough version", detail: "Cheap ones. The good ones come later." },
      { name: "A first audience", detail: "One person whose taste you trust." },
      { name: "A deadline someone else knows", detail: "Tell them the date and invite them." },
    ],
    risk: {
      risk: "Polishing the first part for ever",
      response: "No second pass on anything until the rough whole exists.",
    },
    alternatives: [
      { title: "Make a smaller one first", detail: "A story before the novel, a shelf before the boat." },
      { title: "Find a partner", detail: "Someone who enjoys the half you avoid." },
      { title: "Release it in parts", detail: "A chapter, a room or an episode at a time." },
    ],
    note: "Creative work rarely follows a straight line. If a milestone moves, move the date and keep the order.",
  },
  other: {
    hoursNeeded: 60,
    milestones: [
      {
        at: 0.1,
        title: "Say it plainly",
        detail: "Turn the dream into something another person could see happening.",
        doneWhen: "You can describe it without using the word “more”.",
      },
      {
        at: 0.3,
        title: "Learn from someone living it",
        detail: "Find one person who has it and ask what it costs them.",
        doneWhen: "You know one thing you didn’t expect.",
      },
      {
        at: 0.5,
        title: "Try it for a day",
        detail: "The smallest honest version, as soon as you can.",
        doneWhen: "You’ve done it once and written down how it felt.",
      },
      {
        at: 0.75,
        title: "Remove one blocker",
        detail: "Choose the obstacle that would make the others easier.",
        doneWhen: "It’s no longer the first thing you mention.",
      },
      {
        at: 1,
        title: "Make it part of ordinary life",
        detail: "Give it a regular place in your week.",
        doneWhen: "It would feel strange to stop.",
      },
    ],
    steps: [
      { title: "Describe one ordinary day of it", detail: "Morning to night, half a page.", effort: "20 minutes" },
      { title: "Find one person who lives this way", detail: "Ask them one real question.", effort: "30 minutes" },
      { title: "Choose a day to try it", detail: "Within the next two weeks.", effort: "5 minutes" },
    ],
    resources: [
      { name: "Time set aside", detail: "One regular slot a week that belongs to this." },
      { name: "An example", detail: "A person, a place or a story close to what you want." },
      { name: "One supporter", detail: "Someone who’ll ask you how it’s going." },
    ],
    risk: {
      risk: "The dream staying vague",
      response: "If you can’t tell what to do next, make the goal smaller until you can.",
    },
    alternatives: [
      { title: "Bring part of it closer", detail: "Find the piece you could have this year where you are." },
      { title: "Set a trial period", detail: "Three months, then decide again with real experience." },
      { title: "Change the order", detail: "Do the part you’d enjoy first. Energy is a resource too." },
    ],
    note: "This goal is personal, so this plan is broad. The more specific you make the goal, the more useful the plan gets.",
  },
};

export const OBSTACLE_RESPONSES: Record<string, { risk: string; response: string }> = {
  time: {
    risk: "Not enough time",
    response: "Fix one slot a week and protect it. Let the finish date move before the slot does.",
  },
  money: {
    risk: "Not enough money",
    response: "Do every step that costs nothing first. Spend only to answer a question you can’t answer for free.",
  },
  confidence: {
    risk: "Doubting yourself",
    response: "Keep a list of what you’ve finished. Read it before you decide to stop.",
  },
  start: {
    risk: "Not knowing where to start",
    response: "Ignore the timeline this week. Do the first step above and nothing else.",
  },
  duties: {
    risk: "Family or work duties",
    response: "Agree on your hours with the people they affect, and plan lighter weeks around busy periods.",
  },
  momentum: {
    risk: "Losing momentum",
    response: "Tell one person your next milestone and its date. After a missed week, restart with the smallest step.",
  },
  plan: {
    risk: "Not knowing what comes next, as last time",
    response: "At the end of each session, write the next action on one line.",
  },
  life: {
    risk: "Life getting in the way, as last time",
    response: "Decide now what a pause looks like: how long, and what you’ll do on the first day back.",
  },
};
