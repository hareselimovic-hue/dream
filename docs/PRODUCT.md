# Product

Dream (working title) turns something a person wants into a picture they can look at and a plan they can follow.

**See your dream. Discover your path.** / **Zamisli svoj san. Pronađi put do njega.**

## What it is, and what it isn't

Dream shows one possible version of a future and the practical steps toward it. About two thirds of the experience is the picture, and one third is the plan. The picture brings people in. The plan is why they return.

It is not manifestation, fortune-telling, life coaching, a chatbot or a task manager, and it doesn't give medical, legal or financial advice. It never presents an imagined outcome as a prediction.

## Who it's for

Anyone with a goal they keep postponing, on a phone first. Bosnian and English are equal: every screen, question, story, plan and safety message exists in both. The first visit follows the browser's language.

## The journey

| Step | Screen | What happens |
| --- | --- | --- |
| Arrive | `/` | The idea, a finished example, saved dreams |
| Describe | `/start` | One sentence in the person's own words. No categories |
| Understand | `/discover` | We say back what we understood, then ask 4 to 6 questions that depend on the goal and on earlier answers |
| Photo | `/photo` | Optional. For now it appears only in the opening of the film |
| Create | `/creating` | The picture finishes coming into focus |
| My Dream | `/my-dream` | The film, a short narrative and the moments of the story |
| My Plan | `/my-plan` | The next step, milestones, starting point, assumptions, progress |
| Continue | `/discover?review=1` | Change what's no longer true. The plan adjusts and finished steps stay finished |

## Design principles

1. **The picture comes into focus.** It starts as a blurred slit of light and opens as the person answers. This is the one signature effect.
2. **Two rooms.** Seeing happens in the dark, like a cinema. Planning happens with the lights up.
3. **One thing per screen.** No dashboard, no chat window, few boxes.
4. **Their words come first.** Their sentence becomes the title, and the moment they describe appears in the film.
5. **The film ends on something real**: their next step.

Type is Ysabeau for display and Hanken Grotesk for reading. All design tokens are in `src/app/globals.css`.

## Honesty rules

They apply to built-in text and to AI output.

- "One possible version of your future", never a prediction, a guarantee or odds.
- If the time is too short for the goal, say so, suggest a nearer milestone and keep the goal as it is.
- Mark what we know, what we estimate and what we assume.
- Don't invent prices, incomes or finish dates.
- Label sample photos and built-in text as what they are. When no photo fits, show light instead of an unrelated picture.
- Point to qualified people for health, money and legal matters.
- Meet signs of crisis with people who can help, never with a film.

## What is personal without AI

The rules know 21 kinds of goals. For each, the questions, plan and story are functions of the person's facts and answers, so two people with the same goal get different ones. A goal outside those 21 gets an honest general structure that says it doesn't know the field. That is the main thing a text model will improve.

## Open questions for the founder

1. **Name.** "Dream" is hard to trademark and to search for. It is set in `src/config/brand.ts`.
2. **What is free?** The cost of one dream with AI (see `AI_ENGINE.md`) should inform this.
3. **Minimum age.** We flag people who say they are minors and adjust the plan, but don't ask anyone's age.
4. **Coming back.** Progress is the reason to return today. Would a monthly email suit the brand?
5. **Sharing.** A film is easy to share and goals are private. What should a shared film reveal?
