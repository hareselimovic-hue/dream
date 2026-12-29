# Roadmap

## Phase 1: Prototype (approved)

The full journey with sample content.

## Phase 2: Personal experience (ready for review)

Goal understanding, adaptive questions, Bosnian and English, My Dream and My Plan, stories and plans built from each person's answers, progress. All of it runs on built-in rules. The text model is off by default. It passed a first private test on 12 goals (see `AI_ENGINE.md`).

**Gate:** the founder reviews the experience and decides on a budget for Phase 3.

A useful test: hand a phone to five people who don't know the project, ask for a real goal, and say nothing. Note where they stop, which question feels odd and whether they'd do the first step.

## Phase 3: Real text and pictures

1. Extend the private text test from 12 goals to about 50 (`npm run compare`), and have a native speaker judge the Bosnian
2. Rate limits per visitor and a moderation service, before any public link
3. One image provider without personal photos. Test whether four scenes look like one story
4. A public test with a small group

**Gate:** the model beats the rules, and the real cost of one dream is known.

## Phase 4: Accounts and personal photos

1. Accounts after the first result, saved dreams, image storage
2. Personal photos in pictures, with separate consent and automatic deletion

## Phase 5: Launch

1. MP4 export (see `VIDEO_ENGINE.md`)
2. Payments
3. Privacy policy, terms, data export and deletion
4. Sharing, and a reason to come back

## Decisions needed from the founder

| Decision | Needed before |
| --- | --- |
| Approve or change the Phase 2 experience | Phase 3 |
| Monthly test budget for text and images | Phase 3 |
| Final name and domain | Accounts and launch |
| Minimum age and first launch countries | Personal photos |
| What is free and what is paid | Launch, but it shapes cost limits in Phase 3 |
