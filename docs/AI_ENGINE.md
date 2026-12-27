# AI engine

**Phase 1 runs no AI.** This document describes the seams that exist and the plan for filling them.

## Jobs

| Job | Input | Output | Today |
| --- | --- | --- | --- |
| Understand the goal | Free text | Category, title, safety flag | Keyword rules in `goal-discovery/goal.ts` |
| Ask questions | Goal and answers so far | Next `Question` | Fixed bank with conditions in `questionnaire/bank.ts` |
| Write the plan | `DreamBrief` | `Blueprint` | Templates in `roadmap/templates.ts` |
| Write the scenes | `DreamBrief` | `SceneDraft[]` | Fixed scenes in `storyboard/mock-provider.ts` |
| Make the images | `SceneDraft[]`, optional photo | `GeneratedImage[]` | 28 stock photographs |
| Narrate | Captions | Audio | Not started |

The first two have no provider interface yet. Add one when the first real model is connected.

## Rules for generated text

1. **Structured output only.** Ask for JSON, validate it with a Zod schema, retry once, then show the retry screen. The Phase 1 types are the contract.
2. **Code does the arithmetic.** Dates, hours and the "is this tight?" check stay in code. The model writes words.
3. **Real constraints go in.** A plan that ignores the user's hours, budget or obstacles is a failed plan.
4. **No promises.** The honesty rules in `PRODUCT.md` go into the prompt and into automated checks.
5. **User text is data.** Goals and answers are wrapped and never treated as instructions.
6. **Mark the source.** Every result carries `source: "mock" | "ai"`, and the interface labels it.

## Adaptive questions

Keep the `Question` shape and let a model choose the next one. Limits: at most 12 questions, and every dimension covered (situation, motivation, timeline, resources, skills, constraints). If the model is slow or fails, fall back to the current bank.

## Images of the user

This is the most sensitive part of the product.

- Ask again, separately, before a photo goes to any provider. Name the provider and say how long it keeps the photo.
- Use only providers that contractually don't train on customer images.
- Delete the photo once the images are made, unless the user chooses to keep it.
- Check that the photo shows one adult. "This is me" is a checkbox today, not a check.
- Never make sexual, violent or humiliating images of a real person.

Dreams must work just as well without a photo.

## Safety

`needsSupport()` in `goal.ts` is a short list of English phrases that point to a helpline. It is a placeholder and will miss a lot. Before launch, add a real moderation step on goals, answers, prompts and images, in every supported language.

## Measuring quality

Before connecting a model, collect about 60 test goals: ten per category, including vague, unrealistic and difficult ones. Score each plan on whether it is specific, feasible within the stated hours, honest and useful in its first step. Run the set on every prompt or model change.

## Open questions

1. Which text and image providers? Compare on the test set for quality, cost per dream, speed and data terms. Nothing has been compared yet.
2. How consistent must the person look across four images? This decides which image models qualify.
3. What may one free dream cost us? This caps the number and quality of images.
4. Should users be able to edit or regenerate one scene or one milestone?
