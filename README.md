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
| `TEXT_PROVIDER` | `rules` | `anthropic` lets a Claude model write questions, stories and plans. **This costs money on every dream** |
| `TEXT_MODEL` | `claude-opus-5-6` | Used only with `anthropic` |
| `AI_DAILY_CALLS` | `200` | Paid calls per day and server instance. After that, the built-in rules take over |
| `IMAGE_PROVIDER` | `samples` | The only choice today |

To sign in for the text model on your own machine:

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
