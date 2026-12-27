# Architecture

Next.js 16 (App Router), React 19, TypeScript and Tailwind CSS 4. No database, accounts or paid services in Phase 1.

## Layout

```
src/
  app/            Routes. Thin: metadata plus one screen each
    api/          The server boundary for generation
  screens/        One component per step of the journey
  components/     Shared interface pieces
  config/brand.ts Product name and tagline
  modules/
    goal-discovery/    Categories, category guess, titles, crisis check
    questionnaire/     Question bank and the engine that adapts it
    roadmap/           Blueprint types, provider interface, templates
    storyboard/        Scene types, provider interface, sample scenes
    image-generation/  Image types, provider interface, sample library
    video-rendering/   Film timeline, builder, browser player
    projects/          Saved dreams, photo storage, generation client
    payments/          One entitlement function, always "yes" for now
    ai/                Provider registry and input validation. Server only
tests/            Unit tests (Vitest)
e2e/              Browser tests (Playwright)
```

Modules don't import from `screens` or `components`. The logic can move to a native app or a separate service without the interface.

## How a dream is made

```
goal -> answers -> POST /api/storyboard -> scenes + images --+
                -> POST /api/blueprint  -> plan -------------+-> saved project
                                                                    |
                                      buildFilm(project) -> film timeline -> player
```

The browser sends only the goal, title, category and answers. The server validates them, asks the provider registry for whichever provider is configured, and returns JSON. The film timeline is worked out from the saved project and is never stored.

## Swapping an AI provider

Each generator has a small interface (`BlueprintProvider`, `StoryboardProvider`, `ImageProvider`). To add one:

1. Implement the interface in its module.
2. Add it to the list in `src/modules/ai/registry.ts`.
3. Set the variable, for example `BLUEPRINT_PROVIDER=yourprovider`.

An unknown name fails with an error that lists the valid ones. The registry imports `server-only`, so the build breaks if browser code tries to use it.

## Privacy and security

- **Photos** are resized and re-encoded in the browser, which strips location metadata. They live in `sessionStorage` until the tab closes. They are never part of a request, and an end-to-end test checks this.
- **Consent** is required before a photo is used, and withdrawing it deletes the stored copy.
- **Goals and answers** go to our own server for generation and are not stored there. They are saved in the browser's `localStorage`.
- **Keys** are server-side environment variables. Never prefix one with `NEXT_PUBLIC_`.
- **Not in place yet:** rate limiting, security headers, a privacy policy and moderation. All are needed before a public launch.

## Decisions

| Decision | Why | Revisit when |
| --- | --- | --- |
| Generation goes through API routes even though it's mocked | The boundary that protects keys exists from day one | Generation takes longer than a request should. Then use jobs |
| Saved dreams stay in the browser, behind one store | No accounts needed to review the prototype | Supabase arrives. Only `projects/store.ts` should change |
| No global state library | One small store covers it | Several screens need live server data |
| Current question is in the URL (`/discover?q=…`) | The phone's back button works | Questions are generated one at a time |
| Film is a JSON timeline | Preview and future export share one source | The format needs a second version |
| Cache Components turned off | Nothing to cache yet, and it would keep old answers on screen | Phase 2 adds server data |
| Search engines are blocked (`robots: noindex`) | This is a prototype | Launch |

## Open technical questions

1. **Long jobs.** Real images may take a minute, and film rendering longer. This needs a queue and progress updates. Supabase tables with a worker is the simplest candidate.
2. **Accounts.** Should people see a result before signing up? Recommended: yes, then attach the browser's dreams to the new account.
3. **Data region.** Where personal photos are stored decides which privacy obligations apply. Get legal advice before choosing.
4. **Dream ids in URLs.** Pages show the "current" dream. Accounts and sharing will need `/dream/[id]/…`.
5. **Languages.** Copy is inline in English. Decide on translation before the screen count grows.
