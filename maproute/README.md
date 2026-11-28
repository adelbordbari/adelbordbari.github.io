# Atlas Run

A dark, map-led geography game: connect two countries using the fewest land-border crossings.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. The built-in orientation map keeps every interaction testable without a map service.


## Quality checks

```bash
npm run typecheck
npm test
npm run build
```

The production build is a static Next.js export in `out/`.

## Map rendering and cost

The deployed game deliberately uses its built-in orientation map. It does not load Google Maps, does not use an API key, and makes no paid map requests. The optional Google-backed path remains experimental in source but is not configured in production.

The route engine itself uses a versioned country-adjacency snapshot and has no third-party runtime dependency.

## Publish at adelbordbari.github.io/projects/atlas-run/

Build with the subpath enabled and refresh the checked-in static files:

```bash
npm run build:github
```

The publisher copies `out/` into `../projects/atlas-run/` and rewrites Next's `_next` asset path to the Jekyll-safe `next-assets` directory. Commit the refreshed static files with the source changes.

The main Jekyll config exposes the Projects index in the site navigation; Atlas Run is listed there:

```yaml
navigation:
  - {file: "projects.md"}
```

## Country data

The app ships a compact snapshot generated from `world-countries`:

```bash
npm run data:generate
```

The generator includes independent countries with land borders, makes every border bidirectional, and removes known overseas-only border pairs. Gameplay never calls a third-party country API.

## Hosting alternatives

The same `out/` folder can still be deployed to Cloudflare Pages with build command `npm run build` and output directory `out`.
