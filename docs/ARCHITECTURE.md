# Architecture

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Zod. No database, accounts or active paid services.

## Layout

```
src/
  app/             Routes. Thin: metadata plus one screen each
    api/           understand, questions, story, plan, rebuild
  screens/         One component per step of the journey
  components/      Shared interface pieces
  i18n/            Locales, dictionaries, language detection
  modules/
    goal-intelligence/  Reads a goal: intent, areas of life, facts, ambiguity
    packs/              What we know about each of the 21 intents
    questionnaire/      Which question comes next, and how answers are kept
    roadmap/            Plan types and rules, progress
    storyboard/         Story types and rules
    image-generation/   Image provider interface, sample library
    video-rendering/    Film timeline and browser player
    safety/             Screening of input, checking of output
    ai/                 Engine, text provider interface, Claude adapter, prompts. Server only
    projects/           Saved dreams, photo storage, API client
    payments/           One entitlement function, always "yes" for now
tests/             Unit tests (Vitest)
e2e/               Browser tests (Playwright)
```

Modules don't import from `screens` or `components`.

## How a dream is made

```
goal ─► screen for safety ─► GoalContext ─► questions ◄─► answers
                                  │                         │
                                  └────────┬────────────────┘
                              ┌────────────┴───────────┐
                         story + pictures            plan
                              └──────► saved dream ◄───┘
                                          │
                             buildFilm() ─► timeline ─► player
```

`GoalContext` is the one description of a dream. The questionnaire, story and plan all read it, which keeps them from contradicting each other. It is validated with Zod on every request.

Every engine works the same way: a model, if one is configured, then a check, then the built-in rules if the model isn't there or its answer isn't usable. See `AI_ENGINE.md`.

## Packs

A pack holds everything the rules know about one intent: `slots` (possible questions), `plan` and `story`. Each is a function of the person's context, not a template. A slot marked `pivot` ends a group of questions, because later ones depend on it. To add an intent, add its id to `INTENT_IDS`, a pattern to `recognize.ts` and a pack. The tests then run it through every check.

## Languages

`src/i18n/messages/en.ts` defines the shape, and a missing translation in another language is a type error. The chosen language is kept in a cookie, so the server renders it at once. To add a language, add it to `LOCALES` and follow the type errors.

Dreams written by the rules are replayed in the new language when someone switches. Progress survives because action ids don't depend on language. Dreams written by a model would cost another call, so the app asks first.

## Privacy and security

- **Photos** are resized and re-encoded in the browser, which strips location data. They stay in `sessionStorage` until the tab closes, need consent, and are never part of a request. An end-to-end test checks this.
- **Goals and answers** go to our own server for generation and aren't stored there. They are saved in the browser's `localStorage`. With `TEXT_PROVIDER=anthropic` or `claude-code` they also go to Anthropic. With `IMAGE_PROVIDER=pexels`, search words for the scenes go to Pexels.
- **Logs** hold the task, duration, tokens and kind of error. Never what someone wrote.
- **Keys** are server-side variables. `ai/registry.ts` imports `server-only`, so the build breaks if browser code uses it.
- **Not in place yet:** rate limits per visitor, security headers, a privacy policy and a moderation service. All are needed before a public launch.

## Decisions

| Decision | Why | Revisit when |
| --- | --- | --- |
| Rules first, model optional | The product works for free and when a provider is down | A model has proved better on the test goals |
| One shared goal context | Questions, story and plan can't disagree about the goal | A dream can have several goals |
| Questions arrive in groups | Fewer model calls and less waiting, while later questions still adapt | |
| Changed answers rebuild the plan only when asked | Stability. Ticking a step never rewrites anything | |
| The built-in story follows changed answers. A model's story is kept unless the described moment changes | A model would tell a different story each time | A model is switched on. A kept story could then miss a changed detail |
| Dreams stay in the browser, behind one store | No accounts in this phase | Accounts arrive. Only `projects/store.ts` should change |
| The current question is in the URL | The phone's back button works | |
| Dreams from the first prototype keep their sentence only | Their plans came from the templates we replaced | |
| Search engines are blocked | This is a prototype | Launch |

## Open technical questions

1. **Long jobs.** Real images may take a minute. This needs a queue and progress updates.
2. **Accounts.** Recommended: show the result first, then offer an account and attach the browser's dreams to it.
3. **Data region.** Where photos are stored decides which privacy obligations apply. Get legal advice before choosing.
4. **Dream ids in URLs.** Accounts and sharing will need `/dream/[id]/…`.
