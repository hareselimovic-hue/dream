# AI engine

**No AI runs by default.** Built-in rules do every job. A Claude adapter exists for the text jobs. It has been tested against a local stand-in for the API, never against a real model. There is no image adapter yet.

## Jobs

| Job | Endpoint | Rules | Model |
| --- | --- | --- | --- |
| Understand the goal and ask the first questions | `/api/understand` | `goal-intelligence`, `packs` | One call |
| Ask the next questions | `/api/questions` | `questionnaire/next.ts` | One call per group, usually one |
| Write the story | `/api/story` | `storyboard/rules.ts` | One call |
| Write the plan | `/api/plan` | `roadmap/rules.ts` | One call |
| Make the pictures | part of story | Stock photos, or none | Not started |

`/api/rebuild` replays a dream through the rules, for language changes and the example.

## What happens to a model's answer

1. The goal and every typed answer are screened first. Signs of crisis or harm never reach a model.
2. The model fills a Zod schema (structured output).
3. We validate it again, and check the text for promises, odds, fortune-telling, and unsafe health or money advice. Image prompts are checked for idealised bodies and luxury clichés.
4. If anything fails, we try once more. Then the rules answer instead, and the result is marked as built-in.
5. Every call has a time limit (20 to 50 seconds) and counts toward `AI_DAILY_CALLS`.

Safety flags found by our rules can't be removed by a model. A refusal isn't retried.

## Switching on the text model

Set `TEXT_PROVIDER=anthropic` and sign in (see the README). Know this first:

- **Cost.** About 4 calls per dream. Rough estimate: **$0.15 to $0.30 per dream** with Claude Opus 5.6 ($4 per million input tokens, $20 output), and about half with Claude Sonnet 5.6 ($2 and $10). This is worked out from expected lengths, not measured. The logs record real token counts.
- **Privacy.** Goals and answers go to Anthropic. Claude Opus 5.6 requires 30-day data retention. The privacy policy must say so.
- **Fallback model.** If Claude's safety classifier declines, the API may retry on another Claude model. This is on in `anthropic.ts` (`fallbacks: "default"`).
- **Limit.** `AI_DAILY_CALLS` counts in memory per server instance. It protects a private test, not a public launch.

To add another provider, implement `TextProvider` and add it to `registry.ts`.

## Adding images

`ImageProvider` receives the scenes, one shared visual direction and, later, a reference photo with a consent date. `capabilities` tells the interface what a provider can really do, so nothing is offered that doesn't work.

List prices from third-party pages, collected in December 2026. **Check them with the provider before deciding.**

| Option | Per image | Four scenes | Keeps a person recognisable |
| --- | --- | --- | --- |
| Gemini 2.5 Flash Image ([source](https://www.myarchitectai.com/blog/nano-banana-api-pricing)) | $0.034 | about $0.13 | To be tested |
| Seedream 5.0 Lite Sequential ([source](https://www.requesty.ai/models/image)) | $0.032 | about $0.13 | Made for connected sets. To be tested |
| Ideogram Character ([source](https://developer.puter.com/tutorials/ideogram-api-pricing/)) | $0.08 to $0.15 | $0.32 to $0.60 | Yes, its main purpose |

Text and images together: **roughly $0.30 to $0.90 per dream** before retries.

Recommended order: pictures without a personal photo first, and the look of a connected story before likeness.

## Personal photos

- Ask again, separately, before a photo goes to any provider. Name the provider and how long it keeps the photo.
- Use only providers that contractually don't train on customer images.
- Delete the photo once the pictures are made, unless the person chooses to keep it.
- Check that it shows one adult. "This is me" is a checkbox today, not a check.
- Never change someone's body toward a goal, and never make sexual, violent or humiliating pictures.

## Safety

`safety/screen.ts` recognises crisis, harm and eight sensitive topics in both languages. `safety/output.ts` checks what we show. Both are lists of patterns: they catch obvious cases and **will miss others**. A moderation service is needed before a public launch.

## Limits of the rules

- They match words. An unusual phrasing, a typo or irony can be misread. That is why we say back what we understood and offer "Not quite?".
- Outside the 21 known intents, plans are general and say so.
- Sample photos cover common goals. Elsewhere the film shows light and captions only.

## Open questions

1. Is the model's Bosnian natural enough? A native speaker should judge this before launch.
2. How much better than the rules is it, and is that worth the cost for free users?
3. Should people be able to redo one scene or one milestone?
