---
id: 0019-split-server
title: STEWARD: split server.ts by route group
status: todo
owner: human
created: 2026-12-30
tags: [refactor, server]
---

# Split server.ts

server.ts is over 2,600 lines and holds the composition root, the route table, the HTML for most
pages and the settings handlers. The audit of 2026-12-29 asked for a split by route group.

## Proposal

Move one group per commit into `app/routes/`, each exporting a plain object of routes that
server.ts spreads into the one `guardRoutes` call. The call stays in server.ts, so no route can
be added outside the loopback guard.

1. `settings.ts`: the settings page, Google credentials, digest and demo routes. The largest block.
2. `files.ts`: the files and Drive routes, with the OAuth callback.
3. `records.ts`: clients, customers and tickets, with their panels.
4. What is left in server.ts: wiring, the intent door, the stream, static files.

Page HTML that only one group uses moves with it into `app/view/`.

## Done when

`bun run check`, `bun test` and `bun run lint` pass after each commit, every route still answers,
and the binary builds.

## Your call

Whether to do it at all. It changes no behavior, and it is a large diff to review.
