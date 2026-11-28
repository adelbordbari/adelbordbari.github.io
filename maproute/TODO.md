# Atlas Run — future work

The current release is the playable MVP. Tasks are grouped roughly in the order they become valuable.

## Next release

- [ ] Add a daily route seeded by UTC date, alongside unlimited practice mode.
- [ ] Add challenge URLs: `/maproute/?from=IRN&to=RUS&scope=world`.
- [ ] Make Google boundary polygons clickable so a country can be guessed directly from the map.
- [ ] Highlight visited countries through Google data-driven boundary styling and mapped Place IDs.
- [ ] Add difficulty presets based on par length and graph branching factor.
- [ ] Add a compact first-run tutorial that plays one guided route.
- [ ] Add a route-history screen with local best scores and mistake counts.
- [ ] Add proper browser tests for country search, hints, undo, fixed endpoints, and winning.

## Border and data governance

- [ ] Publish the exact gameplay border policy: land borders, exclaves, dependencies, and overseas territories.
- [ ] Audit every adjacency against the current Google Maps presentation and record exceptions.
- [ ] Create a versioned `border-exceptions.json` instead of keeping exceptions in the generator script.
- [ ] Add a “report a border issue” link that includes the two ISO codes and dataset version.
- [ ] Decide how localization should affect disputed boundaries; Google Maps can present boundaries differently by region.
- [ ] Show the country-graph version and last audit date in the field guide.
- [ ] Add automated graph checks for disconnected components, asymmetric borders, and accidental shortcuts.

## More game modes

- [ ] Ordered mode: every guess must border the current country.
- [ ] Network mode: guesses can connect from either end or the middle.
- [ ] No-map mode for experienced players.
- [ ] Timed sprint and five-mistake survival modes.
- [ ] Capital-city and flag variants using the same route graph.
- [ ] Optional bridges, tunnels, and ferry links as a clearly labeled alternative graph.
- [ ] Classroom mode with a chosen continent and route-length range.

## Social and persistence

- [ ] Add share cards with spoiler-safe route blocks.
- [ ] Add daily streaks and personal distributions.
- [ ] Add anonymous daily aggregates through a small Cloudflare Worker and D1.
- [ ] Add an opt-in leaderboard with anti-spam/rate limiting.
- [ ] Add account sync only after local statistics prove insufficient.
- [ ] Add a friend race mode using shareable room codes.

## Design and accessibility

- [ ] Test the interface on low-height phones and landscape tablets.
- [ ] Add a high-contrast map mode and color-independent route markers.
- [ ] Add full screen-reader announcements for map recentering and route progress.
- [ ] Improve keyboard focus management inside rules and result dialogs.
- [ ] Add Persian localization and right-to-left layout.
- [ ] Add subtle sound cues with a persistent mute control.
- [ ] Run a reduced-motion and 200% zoom accessibility audit.

## Operations

- [ ] Automate the combined Next export and Jekyll deployment in GitHub Actions.
- [ ] Add Google Maps quota limits, billing alerts, and API-key rotation notes.
- [ ] Add privacy-friendly analytics for round starts, completions, and abandonment.
- [ ] Add error monitoring for map-load and dataset failures.
- [ ] Add bundle-size and Lighthouse budgets to CI.
- [ ] Document rollback and dataset-release procedures.

## Backend decision checkpoint

- [ ] Reconsider backend architecture only when a global feature needs it.
- [ ] If keeping infrastructure on Cloudflare, use a Worker API with D1.
- [ ] If choosing Django, host it separately and keep this static client as its API consumer.
