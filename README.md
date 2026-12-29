# Dream (working title)

**See your dream. Discover your path.** / **Zamisli svoj san. Pronađi put do njega.**

Say what you want in one sentence, in Bosnian or English. Dream asks a few questions that matter for that goal, shows one possible version of it as a short film, and gives you a realistic plan.

**Everything works without AI.** Built-in rules read the goal, ask the questions and write the story and plan. Photos are stock samples, and the app says so. An adapter for a real text model is included and switched off.

## Run it

You need Node.js 22.12 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. To try it on a phone on the same Wi-Fi, build it and open the "Network" address the second command prints:

```bash
npm run build
npm run start
```

No keys or accounts are needed.

## Check it

```bash
npm run typecheck
npm run lint
npm test          # logic, both languages, model failures
npm run build
npm run e2e       # whole journey in Chrome: phone, small phone, desktop. Needs a build first
```

No test calls a paid service.

## Settings

All are optional and read on the server only. Copy `.env.example` to `.env.local`.

| Variable | Default | What it does |
| --- | --- | --- |
| `TEXT_PROVIDER` | `rules` | `claude-code` or `anthropic` lets a Claude model write questions, stories and plans. See below |
| `TEXT_MODEL` | `claude-opus-5-6` | Used with `claude-code` and `anthropic` |
| `AI_DAILY_CALLS` | `200` | Model calls per day and server instance. After that, the built-in rules take over |
| `IMAGE_PROVIDER` | `samples` | `pexels` also searches for free stock photos when none of ours fits. Needs a text model and `PEXELS_API_KEY` |

### Trying real AI text

**On your own computer, with your Claude subscription.** Install Claude Code (the VS Code extension is enough), sign in, and set `TEXT_PROVIDER=claude-code`. There is no extra bill, but every dream uses part of your limit. It's for trying things out yourself: it refuses to run on Vercel or in CI, because a subscription can't serve other people.

To see the model next to the built-in rules for the 12 acceptance goals:

```bash
TEXT_PROVIDER=claude-code npm run compare                      # all 12, about 48 calls
TEXT_PROVIDER=claude-code ONLY=1,3 npm run compare             # only some
TEXT_PROVIDER=claude-code GOAL="Your goal" npm run compare     # your own
```

The results land in `evals/results/`, which isn't committed.

**For anyone else, through the API.** Set `TEXT_PROVIDER=anthropic`. This costs money on every dream. To sign in on your own machine:

```bash
ant auth login   # or set ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart
```

Read [AI engine](docs/AI_ENGINE.md) before switching it on.

## Read more

- [Product](docs/PRODUCT.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Roadmap](docs/ROADMAP.md)
- [AI engine](docs/AI_ENGINE.md)
- [Video engine](docs/VIDEO_ENGINE.md)
- [Image credits](docs/IMAGE_CREDITS.md)
