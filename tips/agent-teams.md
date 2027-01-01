# Running several agents, and asking well
From [jamie sleight's game theory cards](https://x.com/jamie_sleight/status/2138403848989593922) and posts by [Lauren Tan (poteto)](https://x.com/poteto/status/2130046873268334977).

## When to use more than one
Independent items: yes, run them at the same time ("these seven are separate, split them"). Steps that need each other: no. Extra agents cost tokens, so compare with one agent on the same budget and drop what does not help.

## Setup
1. One goal, one definition of done, one budget. The team is scored on the finished result, not on speed or files changed.
2. Each deliverable has one named owner, including dull ones such as error handling. Three agents told to "review everything" miss the same thing.
3. Match the job to the model: small for simple edits, strong for hard design.
4. Handoffs carry facts, links, limits and open questions, not only conclusions.
5. Proof, not "done": test output, screenshot or source, rerun by someone else.
6. Make rules real: a test gate or permission, not a sentence in a prompt.

## Hard questions
- Two agents answer without seeing each other, then attack each other's answer. A third checks the disputed points with tools. Agreement alone is not proof.
- Votes only count if made blind; then verify the winner.
- Compare options by their worst case when one failure is costly.
- Always run the core tests, then add a few random odd cases. Keep the ones that find bugs.
- Keep a change only if something improved and nothing got worse.

## Push judgment into code
Cheapest and most reliable first: types and structure that make mistakes impossible, lint rules, tests (including random-input tests), runtime checks, then AI review for what is left. Turn every fixed bug into a test.

## Three notes worth keeping per project
Principles (how to decide), goals (how success is measured), research (test new ideas against both). The owner sets the first two. Explain a job as goal, usual steps, what to watch for, how to check it, and when to ask.

## Ambitious asks
"Make this 100x faster" or "delete half the code without breaking anything" can uncover big wins. Several replies say it went badly for them, so use a branch, tests first, and a measured result.

## Words that get better results
Coyote time: jump still works just after the edge. Hitstop: tiny freeze on a hit. Impact frame: one or two stylized frames on a big hit. Perceived latency: how slow it feels. Optimistic UI: show success now, undo if it fails. Graceful degradation: still usable when a part fails. Progressive disclosure: show more only when needed. Information scent: labels that hint what is behind them. Liveness: it keeps making progress. Deadlock freedom: nothing waits forever on each other. Linearizability: shared data acts as if changes happened one at a time. Vacuously true: a test that passes because it checked nothing.
Ask: "give me the expert words for what I am describing, then rewrite my request with them" (a full version is the reframe skill in cursor/plugins, folder pstack).

Unverified: a viral post credits an 8,420-agent swarm with $31.2M of work. No source was given.
