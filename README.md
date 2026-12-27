# Dream (working title)

See it. Plan it. Build it.

A mobile-first prototype of the whole Dream journey. **Images, plans and films are samples. No AI runs yet.**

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

No keys or accounts are needed. "See an example" on the first screen opens a finished dream.

## Check it

```bash
npm run typecheck
npm run lint
npm test          # logic
npm run build
npm run e2e       # whole journey in Chrome: phone, small phone, desktop. Needs a build first
```

## Read more

- [Product](docs/PRODUCT.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Roadmap](docs/ROADMAP.md)
- [AI engine](docs/AI_ENGINE.md)
- [Video engine](docs/VIDEO_ENGINE.md)
- [Image credits](docs/IMAGE_CREDITS.md)
