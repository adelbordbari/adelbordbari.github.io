# Atlas Run

A dark, map-led geography game: connect two countries using the fewest land-border crossings.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Without a Google Maps key, the game uses its built-in coordinate map so every interaction remains testable.

To preview Google Maps locally, create `.env.local` from `.env.example` and set `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`.

## Quality checks

```bash
npm run typecheck
npm test
npm run build
```

The production build is a static Next.js export in `out/`.

## Google Maps setup

1. In Google Cloud, enable **Maps JavaScript API** for a project with billing enabled.
2. Create a browser API key.
3. Add an HTTP referrer restriction for `https://adelbordbari.github.io/*`.
4. Restrict the key to **Maps JavaScript API**.
5. Put it in `.env.local` as `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`.

The game applies its own label-free map style: country borders remain visible, while country and city names are hidden so the map does not reveal answers.

The key is delivered to browsers by design, so referrer and API restrictions are required. Never commit `.env.local`.

Google Maps supplies the visible basemap and political-boundary presentation. The shortest-path engine uses a separate versioned adjacency snapshot because Google Maps does not provide country adjacency as a graph API.

## Publish at adelbordbari.github.io/maproute/

Build with the subpath enabled and refresh the checked-in static files:

```bash
npm run build:github
```

The publisher copies `out/` into this directory and rewrites Next's `_next` asset path to the Jekyll-safe `next-assets` directory. Commit the refreshed static files with the source changes.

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
