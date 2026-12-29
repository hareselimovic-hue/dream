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

Two adapters reach the same Claude model with the same prompts and checks:

- `claude-code` runs Claude Code on the developer's own computer with their subscription. For private testing only.
- `anthropic` uses the API. This is the one for a public version. It has only been tested against a stand-in server.

Real-model test through `claude-code`, 28 December 2026, Claude Opus 5.6, the 12 acceptance goals: 48 calls, all accepted on the first attempt.

| Step | Average wait |
| --- | --- |
| Understanding the goal and first questions | 8 s |
| Each further group of questions | 7 s |
| Story | 15 s |
| Plan (runs alongside the story) | 24 s, 31 s at most |

Twice the model put a letter from another language into a Bosnian word ("Prolazиš", "možeś"). `letters.ts` now repairs that.

Before using the API, know this:

- **Cost.** About 4 calls per dream. The token counts from the test above come to **about $0.16 per dream** at API prices for Claude Opus 5.6 ($4 per million input tokens, $20 output). Claude Sonnet 5.6 costs half as much per token ($2 and $10), but its quality is untested here.
- **Privacy.** Goals and answers go to Anthropic. Claude Opus 5.6 requires 30-day data retention. The privacy policy must say so.
- **Fallback model.** If Claude's safety classifier declines, the API may retry on another Claude model. This is on in `anthropic.ts` (`fallbacks: "default"`).
- **Limit.** `AI_DAILY_CALLS` counts in memory per server instance. It protects a private test, not a public launch.

To add another provider, implement `TextProvider` and add it to `registry.ts`.

## Finding stock photos

Our 83 samples cover common goals only, so a story written by a model often had no pictures. With `IMAGE_PROVIDER=pexels` the model writes search words for each scene, we search Pexels, and the model then chooses by the photo descriptions. It may choose nothing. Dreams saved without pictures are filled in the next time someone opens them.

- **Cost.** Pexels is free. The two extra model calls add about $0.05 per dream at API prices, so text and photos come to about $0.20.
- **Privacy.** Pexels receives search words from our server, such as "beekeeper orchard spring", never the goal or answers. Photos are served through our server too.
- **Limits.** The model reads descriptions and doesn't see the photos. People, light and place differ from scene to scene. These are still sample photos and are labelled that way.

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
- Sample photos cover common goals. Without a model and photo search, the film elsewhere shows light and captions only.

## Open questions

1. Is the model's Bosnian natural enough? It reads well in the first 12 results, but a native speaker should judge this before launch.
2. How much better than the rules is it, and is that worth the cost for free users?
3. Should people be able to redo one scene or one milestone?
