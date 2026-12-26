# The assistant can do multi-step jobs

Date: 2026-12-26. Status: **Proposed**, awaiting owner review.
Target: Continuum `v0.2.220-alpha`. No Suite or Teams change.

## Context

The goal is a personal assistant that grows with one person for life. Today it
answers once and stops: it cannot look something up, act, notice a failure and
try again. Everything later (learning, schedules, a sandbox) depends on that loop.

We looked at installing Hermes instead. Continuum already retired its owner
Hermes (`docs/hermes-two-voice.md`), and it would bring a second runtime with
its own memory, wallet path and permissions. We build on Continuum's router,
wallet, encrypted store and audit log. The public greeter stays separate.

The shape borrows from the "Harness, Loops, Graphs" article: tools, walls, a
check that can fail, feedback, exits, and approval by cost of undo. It is one
practitioner's framework, not proven research.

## Decision

1. **Jobs are separate from chat.** Chat stays one quick reply. On a project
   page, **Job** hands the typed text to the loop after the owner confirms a
   sats limit. Pressing Start is the consent to spend up to that limit.
2. **Loop** (`agent/lib/agent-jobs.mjs`): plan and checks, tools, code tests the
   checks, results go back to the model, repeat. The prompt is rebuilt each
   step from the goal, checks and results, so it does not grow into a chat log.
3. **Done is decided by code.** The first reply must name checks from a fixed
   list (to-do exists/done, milestone exists/has status). They are then frozen.
   A plan with an untestable check is refused. If all are already true, the job
   ends without changes. "I'm finished" from the model counts for nothing, and
   when the checks pass the job ends without paying for another reply.
4. **No checks, no changes.** A question can be answered, and is labelled as
   not automatically checked.
5. **Few, narrow tools** (`agent/lib/agent-tools.mjs`): list to-dos and
   milestones, add or complete a to-do, add a milestone or set its status. Code
   pins every call to the job's one project. Writes are safe to repeat.
6. **Approval by cost of undo.** Every tool declares it; only `easy` runs.
   Payments, publishing and deletion are not tools. Adding one that is not
   `easy` needs an owner-approval step and a new decision.
7. **Exits:** checks pass, 8 replies, 10 minutes, sats limit, the same calls with
   the same results twice, an open refund claim, model failure, or Stop.
8. **Sats limit in the payment path.** `routstr.chat({max_sats})` is one
   allowance for the whole call, failovers included, checked before each payment.
   It can only lower the operator's limits. Failed attempts count in full even
   if refunded, so the figure shown is an upper bound. Default 100, maximum 500.
   Mint swap fees are charged by the mint on top and are not counted.
9. **Background, one at a time.** Jobs outlive nginx's 120 s limit, so the
   browser polls. Stop takes effect before the next request or change; a request
   already sent is paid for and settles first. A restart marks a running job
   interrupted and never resumes it, because its last request may have been paid.
10. **Records.** The last 30 jobs, with goals and steps, are encrypted in the
    secret store and can be deleted. The plaintext audit log gets only ids, tool
    names, counts, status and sats.

## Rules for the learning step that follows

- Learning can never raise its own spending limit or permissions.
- Memory belongs to the person, not the model: encrypted, exportable,
  correctable, deletable, and kept when the model changes.
- A lesson is proposed from job evidence, approved by the owner, and retired if
  it does not reduce failures, steps or sats.

## Limits

- Checks prove the listed changes exist, not that their wording is good. The
  owner sees the checks, so a weak set is visible.
- Quality with a live model is untested. All tests use simulated replies.

## API (owner session only)

`POST /api/jobs {goal, project, max_sats?}` 202, `GET /api/jobs`,
`GET /api/jobs/:id`, `POST /api/jobs/:id/stop`, `DELETE /api/jobs/:id`.

## Rollback

`v0.2.219-alpha`. The extra `agent_jobs` record is ignored by older versions.
