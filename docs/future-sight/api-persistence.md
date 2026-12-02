# Future Sight API persistence

The server mounts the [v1 routes](contract.md#planned-http-mapping) under
`/api/future-sight`. The existing API protection middleware applies to the
router. Owner-only endpoints use the shared user and guest identity resolver.

- `routes.ts` parses requests and serves catalog search.
- `store.ts` owns state transitions and idempotency. A transaction-scoped
  owner lock serializes starts and actions. The partial index independently
  enforces one active run per owner. Starting again abandons that run and
  increments its revision. A read by ID can return its terminal abandoned
  state for recovery.
- `persistence.ts` saves one immutable compressed engine snapshot per version
  tuple, including the ordered catalog, question truth matrix and engine
  configuration. The server reads that snapshot to progress and score a run.
  When introducing a new engine or scoring version, retain the old algorithm
  and coefficients under the old version tuple.
- `stats.ts` writes the completed result, version-scoped counters and personal
  best in the same transaction. Guest results are owner-bound and only
  authenticated completions update counters and bests. `leaderboard.ts`
  reads those bests and assigns competition ranks across the full segment.

## Request defaults

Start request IDs are scoped to the owner. Action request IDs are scoped to
the owned run. Exact retries return the original transition, even after a
later revision. Guests can keep accessing completed results while they hold
a valid session for that identity. Runs use durable storage and have no
additional API expiry.

Stats and leaderboard default to the current version tuple. To select a
different segment, provide all four query parameters `contractVersion`,
`engineVersion`, `scoringVersion` and `cardDataVersion`. A well-formed
unavailable tuple returns 503.

Leaderboard accepts `limit` (default 50, range 1–100) and `offset` (default
0). It sorts by integer score descending, total penalty ascending and
completion time ascending. User ID stabilizes page order for exact ties.
The owner's personal best is included independently of the page.

Search accepts a case-insensitive substring of the current catalog's card
name, with a 256-character maximum and a 25-card page. An empty search
returns an empty page. Send the returned cursor with the same search string
to get the next page. The public search route uses the current catalog, so
support for browsing a historical catalog during an in-flight upgrade
would require an explicit version selection.
