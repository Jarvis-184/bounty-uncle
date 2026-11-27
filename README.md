# Bounty Uncle

A weird little personal agent for Fly.io Hacksgiving. It runs on one [Sprite](https://sprites.dev) and plays a rambling Thanksgiving uncle who judges open GitHub bounty issues over dinner.

Live demo: https://bounty-uncle-b626w.sprites.app

## What it does
- Finds open public GitHub issues that offer a bounty (GitHub connector, read-only).
- Seats them at a dinner table, ranked by a "turkey score" (0 to 10) computed by plain rules: amount, freshness, competition, assignment, plus a sniff test for odd or huge claims.
- Gemini (Gemini connector) writes the uncle's tangents. Amounts and scores are never written by the LLM. A story that contains a stray number or a link is rejected and a rule-based story is used instead.
- Remembers on the Sprite's disk (`memory.json`): what it has seen and which bounties "got away".
- Really naps: the Sprite suspends when idle and wakes on the next visit. A heartbeat gap is logged as a snore.
- "Ask the uncle" box: a guest question is answered by Gemini from the current table only (rate-limited, answers with stray numbers or links are replaced by a rule-based reply).
- Read-only. It never comments, claims or pays.

## Sprites features used
Persistent disk, suspend/wake, public URL, service (`sprite-env services`), checkpoints, and two connectors (GitHub OAuth, Google Gemini API key). No token or key ever sits on the machine: both go through the Sprites gateway.

## Endpoints
`/` the table, `/about` architecture, `/health` status JSON, `/api/state` data JSON, `POST /ask` (JSON `{"q": "..."}`), `/refresh` (rate limited).

## Tests
`npm test` (Node built-in test runner, no dependencies): amount parsing, scoring, sniff flags, and the story validator.

## Run it
1. Create a Sprite, add a GitHub connector and a Gemini connector, and allow your Sprite by name prefix.
2. Put your connection ids in `GH_GATEWAY` and `GEM_GATEWAY` (or edit the defaults at the top of `server.js`).
3. `sprite-env services create web --cmd node --args /home/sprite/uncle/server.js --dir /home/sprite/uncle --http-port 8080`

No dependencies, Node 18+.

## Honest limits
Top 25 issues from two GitHub searches. The turkey score is a heuristic, amounts are read from issue text and not verified, and the stories are made up.

MIT license.
