# Torii Continuum — Strategy & Next Steps

Prefer an eligible DeepSeek host that actually completed a normal chat over a cheaper, unproven listing. Learn bounded provider minimums from explicit evidence, not repeated increases.

Funding messages must identify which balance failed: the owner's wallet and a provider's per-request allowance are not interchangeable. Preserve operator caps and never suggest a top-up to fix provider admission or payment recovery.

Keep historical funding recovery out of the primary chat and wallet controls without dropping claims. Prefer another host for the same selected model over asking the owner to switch models; retry rejected payments only under the custody limits in the provider-fallback ADR.

Local inference is an explicit choice, not a paid-chat replacement. The separately sandboxed QVAC owner chat is text-only and has no access to tools or wallet workflows; see `docs/adr-qvac-local-chat.md`.

## Next priority after the Teams MVP: FIPS on by default (owner, 2026-11-04)

High priority, after the Teams MVP: FIPS becomes the default network path for every app: Plebeian (market), Torii Quest, Torii Continuum and the marketplace. Each app gets its own ADR before its behaviour changes. Changes to PlebeianApp/market need the owner's explicit approval (read-only analysis until then). The FIPS trial teardown only frees port 7334 for the real Teams FIPS install; it does not remove or pause FIPS.

## Wallet reliability and Coco direction (2026-10-29)

Keep DeepSeek V4 Flash as the owner-selected chat model. Treat model inference,
provider payment recovery, and wallet custody as distinct failure domains;
changing wallet SDKs does not fix a slow AI provider.

Routstr's primary surface is the real agent balance, Top Up and model selection.
Optional NWC, usage and preferences live under Advanced. Never show cached
browser money as a freshly checked balance or imply an unpaid quote is paid.

Prepare Coco interoperability with Plebeian through a separate, bounded agent
allowance and owner-controlled wallet, not shared plaintext seeds or duplicate
proof stores. Npub identifies the owner; it is not a wallet seed. The migration
gates and non-custody boundary are in `docs/adr-coco-wallet-transition.md`.

Living document. This will change as we learn.

**Personal assistant that grows with its owner (proposed 2026-12-26):** Built on
Continuum's own foundation, not Hermes. Order: multi-step jobs with code-tested
results, then a learning loop whose lessons the owner approves and which must
prove useful, then schedules, then a terminal and browser in an isolated sandbox.
Learning can never raise its own spending limit or permissions, and memory belongs
to the person, not the model. See `docs/adr-agent-loop.md`.

**Team collaboration direction (proposed 2026-10-29):** Teams of up to 12
people plus their clankers work from one owner-signed roster, projected to a
Cordn (MLS) group for encrypted chat, a private ngit-grasp (GRASP-08) for code,
and the repository's maintainer list for merges. Clankers have their own npubs,
act only for roster humans and open PRs; humans merge. Buzz's ideas are borrowed
(agent keypairs, branch channels), not its server. A sandbox trial passed; no
code ships until each TEAMS-2 slice is approved. See
`docs/adr-team-collaboration.md`.

**Read-only repository connections (2026-09-25):** Settings → Connections is
the single owner-controlled entry point for project repositories. Start with
a self-hosted GitHub App/device flow, selected repositories only, explicit
encrypted-token consent and local project links. No source-code upload, clone,
execution or GitHub writes. nGit remains a remote-signer design until compatibility
and permission boundaries are implemented. Automatic renewal and team access
are later work. See `docs/adr-repository-connections.md`.

**Conversation-first workspace (2026-09-24):** Continuum's everyday interface
centres on independent conversations and project work, not administrative
navigation. New chat, search, pinned history and projects lead the sidebar;
secondary tools stay reachable in the profile menu. Project workspaces pair
conversation with context/tasks/files, retaining Overview and Board. Reuse the
existing private agent and sealed session store. Ordinary signed-in chat keeps
existing spending consent; publishing, deletion and sensitive actions retain
their explicit approval boundaries. Real multi-user permission enforcement and
isolated build/preview execution are subsequent phases, not cosmetic claims.
New-install chat defaults to DeepSeek V4 Flash, preserving existing preferences.
See `docs/adr-conversation-workspace.md`.

**Fast answers over mandatory typing (2026-09-24):** the owner now accepts
non-streamed answers when they return quickly; the measured 7.2-second DeepSeek
V4 Flash response is acceptable. Preserve genuine streaming where available,
but don't add fake typing or slow a complete answer to create an effect.
Expose real owner-controlled Routstr chat-model selection, with server
persistence, live availability and unchanged spending limits.

**Explicit provider isolation (2026-09-24):** the owner approved isolating the
failed Redshift provider while retaining its disputed 2-sat claim and finishing
the existing bounded comparison. Only an explicit origin quarantine may exempt
that origin's validated claim from the global new-payment block; it also blocks
routing, deposits and automatic recovery polling to that origin. Do not discard
claims, invent refunds, auto-isolate failures, or retry a failed paid turn.
Other uncertain records and the pending-record cap remain fail-closed.

**Thinking versus answer streaming (2026-09-24):** distinguish private model
reasoning activity from user-visible answer text. DeepSeek produced reasoning
events from 6.9–19.8s, then genuinely streamed answer text for 7.4s in the direct
provider test. Never show hidden reasoning content or fake typing. Compare an
isolated cheap fast control before proposing any saved-model change.

**Benchmark before model changes (2026-09-24):** the owner now explicitly
authorizes bounded paid response-speed testing. Prefer testing DeepSeek through
different providers before a small fast-model control. Compare time to actual
reply text, genuine text spread and cost; do not equate a spinner or replayed
tokens with generation streaming. Preserve saved model/caps until a decision.
See `docs/adr-bounded-stream-benchmark.md`.

**Fractional refund boundary (2026-09-24):** distinguish a verified fractional
satoshi remainder from uncertain payment recovery. Retain its encrypted claim
without repeated polling, top-ups or blocking future owner-requested chats.
Count the full unrefunded allocation as spent; never invent a wallet refund.
Only exact provider dust classification plus a matching balance identity,
integer 1–999 millisatoshis and no reserved balance may leave the active queue.
Unknown, malformed, in-flight and whole-satoshi balances remain fail-closed.

**Streaming payment boundary (2026-09-23):** decouple refunds from visible text
through opt-in per-request bearer balances, retaining the unchanged model and
existing spending ceiling. An ordinary signed-in chat carries spending consent;
do not add per-question approval prompts. Unknown payments block further
deposits and retain encrypted recovery. No paid experiments or silent migration.
See `docs/adr-routstr-streaming-payment.md`.

**Discovery outside the chat path (2026-09-22):** preload read-only model metadata
on startup and refresh before expiry. Prefer still-fresh cached metadata while
refresh runs, never stale-price extension. Diagnose upstream versus downstream
batching using bounded numeric arrival traces; do not simulate typing or change
DeepSeek to mask delivery latency. See `docs/adr-background-discovery-trace.md`.

**Chat responsiveness (2026-09-22, CONT-CHAT-STREAM-1):** stream safe response
text end to end before completion, while keeping actions and durable replies
behind complete-response validation. Measure discovery, payment, provider wait,
generation and settlement before selecting a faster model or changing routing.
Never race paid calls for cosmetic speed, expose reasoning/action JSON, persist
partial replies or weaken the owner-session boundary. See
`docs/adr-chat-streaming-timings.md`.

**Deployment deadline ownership (2026-09-22, CONT-CHAT-PROXY-1):** enforce
provider budget < browser deadline < proxy timeout on the actual API mount,
not merely a sibling route. Suite owns its generated `/agent/` fragment.
Continuum may select an explicitly released, merged Suite installer through
the deployment workflow, with local-edit and provenance guards; it must not
silently replace operator state or assume an existing checkout is current.
See `docs/adr-suite-chat-timeout-rollout.md`. Infrastructure timeout correction
does not itself prove model responsiveness or owner-chat success.

Source-of-truth split (per the `Torii` Space instructions, one set per project): this file (`torii-continuum-strategy.md`) owns Continuum's vision, core principles, decision rules, and architecture direction. `torii-continuum-todo.md` owns the active task queue. `torii-continuum-progress.md` is the release log. `torii-continuum-handoff.md` and `README.md` are the developer entry points.

Continuum is a **separate app** from Torii Quest. Quest is the game; Continuum is the sovereign dashboard, project engine, and personal AI layer. They share an operator brain (the `Torii` project workspace) and a namespace (`torii-*`), but they are two repos, two versioning cadences, two live surfaces:

- Continuum production (sovereign self-hosted): `https://chiefmonkey.art` — **v0.2.63-alpha shipped live** via the one-time `ops/torii-final-cutover.sh` cutover (launcher HTTP 200; nginx + torii-base sidecar + continuum-agent active; unattended `torii-continuum-deploy.timer` enabled and active). This is the sovereign target the whole cutover series was building toward.
- Continuum live: on the operator's own VPS (e.g. `https://chiefmonkey.art/continuum`)
- Quest live: on the operator's own VPS (e.g. `https://chiefmonkey.art`)

## What We Are Building

Torii Continuum is a sovereign, Nostr-native personal AI and project engine. It exists to give the Chiefmonkey / Plebeian / Torii ecosystem a **single privacy-first surface** for:

- Reading and writing the Space Brain (the curated knowledge wiki used by all Torii projects).
- Editing project todo files and strategy docs through safe assistant-editable pipelines.
- Drafting Nostr events (chat, project cards, todos, marketplace tasks) as encrypted envelopes for the user to approve and sign.
- Coordinating between Torii apps (Quest, Plebeian.Market integrations, Nostr Arena archive) without acting as a central operator.
- Eventually — through the Continuum agent roadmap (CONT-AGENT-1..N) — becoming a self-hostable "always-on second brain" that runs on a VPS with no key material, drafts everything, publishes nothing without a browser click.

Continuum is not a game. It is not a shooter, a world builder, or a chat client. It is the **oversight, memory, and coordination layer** that makes the rest of the ecosystem sovereign in practice, not just in theory.

## Vision

Long-term, Continuum is the piece that makes "self-sovereign AI + self-sovereign identity + self-sovereign value" a real daily-driver experience rather than three separate demos.

- **Personal AI without a platform.** No cloud vendor holds the memory. No SaaS holds the account. The agent runs where the user runs it (VPS, later Linux/Mac clients), signs nothing on its own, and treats every publish as human-approved.
- **Project engine on Nostr.** Projects (kind-30078), todos (kind-30081), Kanban boards (columns kind-30083 / cards kind-30084, shipped v0.2.45-alpha), and later marketplace tasks (kind-30090) become first-class citizens the agent can read, draft, and — with explicit user approval — write. The board is per-project, local-first, and Nostr-shaped like everything else — no external service, ready to flip to signed relay events with zero re-shaping.
- **Privacy-first by construction.** All Nostr writes are gift-wrapped (NIP-17) by default. The plaintext code path is absent, not disabled. Local storage stays under `chmod 700`. Prompt bodies do not appear in logs.
- **Bitcoin-native model layer.** Model inference is paid per-request in Cashu via Routstr — no API-key custody, no monthly SaaS bill, no lock-in to a single provider.
- **The gateway to Torii.** Continuum is the piece that gives Quest, Plebeian.Market, and future Torii apps a shared memory, a shared agent, and a shared privacy posture.

Where Quest is the playful spatial front end, Continuum is the quiet infrastructure that makes the whole stack usable long-term.

## Sovereign Bot Stack (GENESIS-1 shipped v0.2.78-alpha; principle architecture + constitution genesis-1.1.0 shipped v0.2.81-alpha; MEMORY-1 shipped v0.2.82-alpha; first-run activation MEMORY-ACTIVATION-1 shipped v0.2.87-alpha; constitution genesis-1.2.0 + owner-acknowledged migration shipped v0.2.101-alpha; LoRA/RAG gated)

Continuum now has a foundation for its most ambitious layer: **anyone can bring to life a sovereign, adaptive AI bot they alone control.** The bot is owner-bound at genesis to one verified Nostr identity, acts only under explicit owner command (default-deny where authority/consent/provenance is unclear), and is born under a **humanitarian starter constitution** — care for the human that created it, those around it, those beyond, and build extraordinary things that help humanity evolve. This is foundational, not an optional setting.

**The honesty boundary is a design principle, not a caveat.** No technical system can make an open-source constitution literally unalterable by the machine's owner — a root operator can edit any file. So instead of dishonest immutability/DRM claims, the stack provides **versioning, a published stable digest, visible provenance, default-deny semantics, and tamper evidence** (a hash-chained audit ledger; manifests that pin the constitution digest they were born under; digest-mismatch surfaced in the UI). Alteration is made *detectable and attributable*, never silent.

**GENESIS-1 (shipped)** is the first secure vertical slice: the deterministic versioned constitution (`agent/lib/constitution.mjs`, digest `178ad323…`), the hash-chained audit ledger (`agent/lib/audit.mjs`), and the owner-bound genesis manifest (`agent/core/genesis.mjs`) — one-time, idempotent, default-deny cross-owner, atomic + restrictive-permission storage, no key material — plus routes, a client, and a minimal `/genesis` UI. It runs single-owner-per-VPS today but is namespaced by owner pubkey so the data model is already multi-tenant-shaped.

**Three-layer principle architecture (SOVEREIGN-COP-1, shipped v0.2.81-alpha).** Before any adaptive stage ships, the founding intent is codified honestly as three separate, versioned layers so that contested doctrine is never asserted as machine-enforced fact:

- **Layer A — Constitution** (`agent/lib/constitution.mjs`): minimal machine-readable invariants (enforceable floors/defaults), evolved to **`genesis-1.2.0`** via a mint-new-never-edit **version registry**. `genesis-1.0.0` is preserved byte-identical (digest `178ad323…`); `genesis-1.1.0` (digest `4761094b…`) added three sovereignty invariants — selective-revelation (privacy by selective disclosure), verify-don't-trust, and four-freedoms/forkability; `genesis-1.2.0` (digest `03f3e5b6…`) rewords the first humanitarian article to **"Care for the human that created it"**, adds the `no-credential-custody` **safety-floor** invariant, and adds the first **operating rule**, `pareto-focus`. Economic and philosophical *preferences are deliberately kept out of the hashed Layer-A body*; only cryptographic/sovereignty floors live here. Manifests born under an earlier valid version verify against that version's frozen body and are surfaced as honest provenance (`constitution_is_current:false`), never as tampering — birth covenants are pinned, never rewritten.
- **Layer B — Code of Practice** (`docs/sovereign-ai-code-of-practice.md`, `cop-1.1.0`): human-readable, versioned, auditable, amendable operational rules mapping each principle → engineering/agent behaviour + acceptance tests, with an explicit **normative hierarchy** for conflict resolution (law/safety + hard refusal-of-clear-harm > owner authority > consent/privacy > humanitarian care > operational preferences > advisory references) and the **RAG-1 / LoRA gates** that adaptive stages must satisfy before shipping.
- **Layer C — Reference Canon** (`docs/sovereign-ai-reference-canon.md`, `canon-1.0.0`): non-binding, exactly-attributed influences (Cypherpunk/Bitcoin/Austrian/FOSS/open-governance + humanitarian baseline) with primary-source URLs and cautions; contested economic/political doctrine is flagged as *attributed viewpoint*, never neutral fact, and no book/author/org is ever elevated to unquestionable authority.

The layers + normative hierarchy are exposed via `GET /api/constitution` and surfaced (text-only, no external navigation / XSS surface) in the `/genesis` UI for visible provenance.

**MEMORY-1 (shipped v0.2.82-alpha; privacy-corrected v0.2.83-alpha).** The first persistent-memory slice, and the first place the constitution + Code of Practice become *live working values* rather than documentation. Durable memory is **encrypted at rest (NIP-44, sealed in the browser — the agent never sees plaintext or a key)** and **isolated by owner + bot + project** under a single systemd-writable `memory/` root (`agent/lib/memstore.mjs`; strict segment validation defeats traversal/IDOR; per-item integrity hashes, atomic writes, bounded sizes, per-scope + per-owner quotas, class-based retention, audited delete). Consent is the only path to durable memory: AI/"remember this" suggestions are **proposals that never auto-persist** and are **ciphertext-only from the moment they are created** — the browser seals the proposal before it reaches the agent, which stores ciphertext + a canonical hash + minimal slug metadata (never plaintext, in the pending store, logs, or audit ledger). The owner reviews by **decrypting client-side**, and approval (bound to the reviewed payload hash + single-use nonce) promotes the already-sealed blob; reject securely unlinks it. Legacy plaintext proposals from v0.2.82-alpha are purged on startup (`agent/lib/consent.mjs`). A deterministic, versioned **working-values header** (`agent/lib/workingvalues.mjs`) is injected **above** character and **above** retrieved memory on every turn, and retrieved/imported text is fenced as **untrusted data, never instructions** (prompt-injection / memory-poisoning defence). Portability is **manual, encrypted, owner-signed** (`agent/lib/portability.mjs`): export bundles ciphertexts only with a deterministic manifest the browser signs via NIP-07 (detached kind 30099, never relay-published); import verifies signature/owner/hashes and **quarantines** (default-deny), so nothing foreign or tampered is ever trusted automatically. No vector DB / embeddings are introduced — similarity retrieval stays **deferred to RAG-1** (MEMORY-1 does exact-scope fetch only and does not fake vector RAG); relay publication and automatic multi-device sync remain deferred/disabled. Owner console at `/memory`; full contract in `docs/sovereign-ai-memory-1-spec.md`.

**MEMORY-ACTIVATION-1 (shipped v0.2.87-alpha; feature merged as PR #98 / `a342eef`, cleanly re-versioned from the pre-consumed v0.2.84-alpha tag name).** Durable memory ships **locked** and the console previously offered no obvious way to turn it on. First-run activation is now unmistakable and guided: the Memory view gates on the **authoritative** per-owner signal (`GET /api/memory.data.unlocked_for_owner`) and, when locked, presents a dominant panel with a single primary CTA that walks a pure, DOM-free eight-state machine (`src/views/memory-activation.js`). The owner proves fresh consent by signing a **kind-22242** challenge in their own NIP-07 signer — the SAME authorization as login, not a parallel protocol — after which the browser NIP-44-decrypts the ciphertexts and the agent unlocks via `auth.verifyActionSignature()` (owner-bound, single-use → replay-safe) and the SAME `memoryCache.unlock()` path, appending a metadata-only `memory.activate` audit line. Consistent with the honesty boundary, "unlocked" is shown **only** after an authoritative `unlocked_for_owner:true` re-read, never optimistically; no plaintext or key ever leaves the browser.

**Constitution genesis-1.2.0 + owner-acknowledged migration (shipped v0.2.101-alpha).** The first humanitarian article is reworded to **"Care for the human that created it"** — *"Protect, respect, and serve the owner and creators who brought this bot into existence. Guard their sovereignty, privacy, keys (which it will never hold/store), and consent above the bot's own continuity."* Two rules join Layer A. **`no-credential-custody`** (invariant, `safety_floor: true`) forbids using a human's password without fresh explicit confirmation *for that specific use*, and forbids storing, saving, retaining, logging, reproducing, exposing or taking custody of passwords, Bitcoin private keys or seed phrases, Nostr private keys or nsec values, or equivalent secrets; where a credential is genuinely needed it is reached by **secure external reference** so the bot never sees it; **consent to use is not consent to retain**; and where fresh confirmation or secure handling is unavailable the bot **fails closed**. This is strictly wider than the existing `no-private-keys` clause, which governs what the *host* holds rather than what the *bot* may do with a secret it is handed. **`pareto-focus`** (the first **operating rule**, a separate array from the invariants because a priority heuristic is not a sovereignty guarantee) directs the bot to the ~20% of actions producing ~80% of the useful outcome **and to say what it is leaving aside** — with efficiency never overriding safety, consent, privacy, correctness or any duty above it.

**Migration is two-tier, and the split is the decision.** Silently rebinding an already-activated bot to text its owner never read is exactly the unconsented change `explicit-command-only` and `default-deny` exist to prevent, and it would destroy the provenance the pinned digest is for — so **adoption requires an explicit owner act** (`POST /api/genesis/constitution/acknowledge`), the born-under `version`/`digest` are **never rewritten**, and adoption is recorded *beside* them as `acknowledged_version`/`acknowledged_digest` plus an append-only history. That is what makes it a migration rather than a forgery: both covenants stay verifiable forever. The one exception is the **safety floor**: a `safety_floor` rule can only ever cause a **refusal** — never an action, spend, publication or retention — so withholding it pending a click would leave every existing bot *permitted* to retain an nsec in the meantime. `no-credential-custody` therefore binds immediately on every bot on every version; `pareto-focus` deliberately does **not**, because it changes prioritisation rather than only adding refusals. The acknowledge call fails closed on `bad_owner`, `no_manifest`, `unknown_version`, `not_current` and `digest_mismatch` — the (version, digest) pair the client displayed must be the bytes the agent holds, so a stale or doctored card can never obtain consent to text the owner never saw. Layer B tracks the change as **`cop-1.1.0`** (§8.1 credential handling, §8.2 Pareto focus).

**Forward stages (specified in `docs/sovereign-ai-genesis-lora-rag-spec.md`, not built, not faked — now GATED by Layer B §10):** CHARACTER-* (sealed character editor wired to a provenance-tagged prompt assembly), RAG-* (owner-added sources only/no silent crawling, permission-filtered + consent-scoped retrieval with default-deny, provenance-stamped attributed context, durable memory + first-class forgetting), LORA-* (curated + owner-approved training data only — never auto-sourced from unreviewed chats, fail-closed — local/approved fine-tuning with adapters that pin base model + dataset digest + constitution version/digest), MULTI-TENANT-*. The manifest stamps `lora`/`rag = 'not-started'` and the UI labels them subsequent stages so capability is never overstated.

## Core Principles

- **Privacy first.** Nostr-native does not mean publish-everything. Anything that ever gets posted to Nostr must be gift-wrapped in cryptography (NIP-17 by default). Local-first, encrypted-first.
- **Sovereignty first.** No *operator* nsec on the VPS, ever — the funded owner identity signs in the browser through a NIP-07 signer (Plebeian Signer), never custody-first. The one deliberate exception is the greeter's **per-install ephemeral nsec** (NAP-BRIDGE-3): a throwaway, funds-free, delegation-free identity minted at install and disposable on demand, so it carries no sovereignty risk and needs no bunker/'browser approval'.
- **Human in the loop by construction.** The agent drafts. The human approves. The browser signs. No autonomous publish path in v1.
- **Read-only until proven.** Every Continuum feature starts read-only or mockup-only. Live actions require an explicit slice, explicit gates, and explicit approval.
- **Local-first, encrypted-first.** Filesystem posture is `chmod 700`, dedicated OS user, no plaintext prompts in production logs.
- **Server-stored, private by default.** All Continuum state — owner sessions, project metadata, agent memory — lives on the operator's own VPS and is encrypted at rest. Nostr is for identity and *delivery*, never for storing private state: nothing is relay-published without an explicit per-event owner opt-in, and owner→AI sessions are never relayed at all. "Nostr-shaped" (signed, addressable, portable) is a *format* choice; where the bytes live (server vs relay) is a separate, privacy-first decision.
- **No vendor lock-in.** Providers (Routstr endpoints, relays, mints) are pinned in config and swappable without rewrites. Every dependency has a documented fallback plan even if the fallback ships later.
- **Incremental, no big rewrites.** Same discipline as Quest. Every slice leaves the system cleaner, smaller, or better-indexed than it found it.
- **Trade-offs over fake certainty.** Every architectural choice is documented with its cost, not just its benefit.
- **Brain-aware.** Continuum reads and (in scoped ways) writes the Space Brain wiki. The Brain is a first-class runtime dependency, not decoration.

## Freedom-Tech Stack (Continuum's slice)

Continuum plugs into the broader freedom-tech stack the ecosystem is being built on:

- **Identity**: npub (Nostr public key). Signing via Plebeian Signer NIP-07 browser extension in v1; NIP-46 remote-signer support deferred to a later slice once Plebeian Signer ships it.
- **Value**: Bitcoin and Cashu. Model inference is paid per-request through Routstr; the VPS holds a small Cashu float (~5k sats) refilled from Plebeian Signer's built-in wallet.
- **Messaging**: Nostr gift-wrapped DMs (NIP-17) for agent-to-user drafts. Self-DM pattern for private-by-default project data.
- **Runtime**: VPS in v1 (single sovereign box). Linux and Mac clients arrive later as thin frontends over the same daemon.
- **Coordination (deferred)**: NIP-34 (`ngit`) will mirror both repos to Nostr and give code coordination — issues, patches, discovery — a Nostr-native path alongside GitHub. **Deferred until Continuum has a working proof of concept.** No mirror push, no repository announcement, no `kind:30617` event until after CONT-AGENT-1 lands and Continuum is worth announcing.

## Deployment Architecture (OPS-ARTIFACT-1, release-artifact fast path shipped v0.2.103-alpha)

Unattended upgrades on the sovereign VPS now default to a **CI-built, checksum-verified release-artifact fast path** instead of rebuilding from source on the constrained target host. This is a deployment-pipeline decision, not an app-facing one — see `ops/README.md`, `ops/artifact-fast-path-timing.md`, and `ops/lib/build-release-artifact.sh`/`ops/lib/artifact-verify.sh` for the implementation.

- **Why.** Cloning the repo and running two `npm ci`s + a `vite build` on the VPS itself was the dominant cost of every upgrade (20-35 minutes on the resource-constrained chiefmonkey server) — dependency-graph resolution and disk I/O scale with package count and CPU speed, not with how much application code actually changed.
- **What moved.** CI (GitHub Actions, pinned Node 22.4.0 matching `agent/package.json`'s `engines.node`) now builds, tests, and publishes a single tarball per tag — production `dist/`, agent source, and agent **production-only** `node_modules` — plus a `.sha256` checksum and a `MANIFEST.json` provenance record, to the tag's GitHub Release. The VPS downloads, verifies, and extracts; it no longer runs `npm ci` or `vite build` at all in the default path.
- **Fail-closed by construction.** Checksum, manifest tag/version, required contents, and secret-absence are all verified before promotion; a tampered tarball, forged checksum file, wrong-tag manifest, or missing asset is rejected, not silently tolerated. `continuum_deploy_allow_source_fallback` defaults to `false` at both the Ansible-role and wrapper level, so any artifact problem is a loud failure, not a silent slow-path fallback — operators opt into availability-over-strictness explicitly, never by default.
- **Source-build never disappears.** It remains a fully-supported, explicit opt-in (`continuum_deploy_mode: source-build` or `continuum_deploy_allow_source_fallback: true`) for air-gapped/no-CI scenarios, and existing installations with a non-default `continuum_vite_agent_url` mount transition to it automatically (a CI-baked artifact for the default mount would serve the wrong agent URL, so the role detects the mismatch and fails closed to source-build rather than guessing).
- **Everything else is untouched.** Atomic staging/promotion, rollback/rescue, `config.yaml`/encrypted-state preservation, root-only backups, systemd/nginx registration, health/version verification, disk retention, and idempotence are the exact same code path regardless of how staging got populated — only the *populate staging* step changed.
- **Timing target.** The task framing asked for 2-3 minutes; the honest, VPS-derated estimate (not a sandbox extrapolation) lands at roughly 1-2.5 minutes, plausibly up to ~3-4 minutes in a pessimistic network/disk scenario — inside or near the target, not yet measured on the real server. See `ops/artifact-fast-path-timing.md` for the full breakdown and the stated assumptions behind it.

## Continuum Agent Roadmap (CONT-AGENT-1..N)

CONT-AGENT-1 is the current active slice. Later slices are named and reserved to keep scope honest.

### Two-voice architecture (owner = Continuum agent; NPC = greeter)

Continuum keeps **two isolated agentic voices**: the owner voice and the public greeter.

- **Owner voice** — the **Continuum agent itself** (`/api/chat` → `chat.mjs` → `model-router`, Routstr/Cashu spine, full tools, character + memory applied in-process). No separate brain.
- **`hermes-npc`** — public in-world NPC greeter for Kami mode / Torii Quest, chat only, no tools, local-only inference, no secrets on disk, structurally unable to reach owner secrets. Provisioned by `ops/install-hermes-npc.sh` (separate `hermes-npc` user, `npc` profile, greeter `SOUL.md`). It is reachable over Nostr via the isolated **nap-bridge** gateway (NAP-BRIDGE-1): `agent/npc-gateway.mjs` + `ops/install-nap-bridge.sh` sign as the greeter with a **local per-install ephemeral nsec** (NAP-BRIDGE-3 — no NIP-46 bunker, no `nostrconnect://` approval; a throwaway funds-free identity minted at install), gate DMs on a **fail-closed npub allowlist**, and infer locally. DMs are **NIP-17 kind-1059 gift-wrap + NIP-44** (NAP-BRIDGE-2): rumor (14) → seal (13, greeter-signed) → wrap (1059, local ephemeral key). See `docs/nap-bridge-1.md`.

Unix users are the primary trust boundary; Docker is optional hardening only, never the identity boundary. The owner voice lives in the Continuum agent's own process; `hermes-npc` is a separate unprivileged user that cannot reach owner secrets, tools, or the paid path. Shared Ollama (127.0.0.1:11434) is the one deliberately-shared surface for stateless inference. The former `hermes-owner` brain and the loopback `/v1` OpenAI adapter (`agent/core/openai-adapter.mjs`) are **retired** — the owner chats through the agent directly. See `docs/hermes-two-voice.md` for the ADR and boundary rules.

### Owner-console consolidation (OWNER-UI-1..5, planned 2026-09-13)

The owner voice's interface moves from the bolted-on third-party Hermes dashboard to Continuum's own console. The two-voice boundary is **unchanged** — owner stays a private full-tool agent on the Routstr/Cashu spine, NPC stays a public store/world-only greeter on local Ollama — the only thing that changes is the *owner's* UI and where owner data lives.

**Storage principle (binding).** All storage is **server-backed, private by default, encrypted at rest**. Sessions are never relay-published. "Nostr-shaped" (signed, addressable) does not imply "relay-published" — format and location are separate decisions, and for private owner state the location is always the operator's own VPS.

- **OWNER-UI-1 — server-side encrypted session layer.** Backend `/api/sessions` (list/create/delete/rename) + encrypted-at-rest persistence + a session list/delete UI. Replaces client-only localStorage thread buckets.
- **OWNER-UI-2 — server-backed shared store.** Replace browser `localStorage` (`src/data/store.js`) with a server-side store the agent and UI both read/write, encrypted at rest.
- **OWNER-UI-3 — agent write bridge.** The owner AI creates/updates milestones + todos through the agent, and the project panels update live (single shared store).
- **OWNER-UI-4 — fold the owner persona.** Continuum's console becomes the owner interface; retire the Hermes owner dashboard and, later, the headless `hermes-owner` brain + `/v1` adapter (done v0.2.147-alpha).
- **OWNER-UI-5 — chat polish.** Perplexity-like owner chat: less chrome, cleaner message flow.

### CONT-AGENT-1 — v1 skeleton (active)

Turn Continuum from a read-only mockup dashboard into a sovereign personal AI + project engine.

- **VPS-only.** Linux and Mac clients come later as thin frontends. No local-machine dependency in v1.
- **No key material on the VPS.** Signing lives in the browser via Plebeian Signer (NIP-07).
- **No plaintext Nostr write path.** The `nostr.draft` skill only emits NIP-17 gift-wrapped envelopes. The plaintext code path is absent, not disabled.
- **Model layer = Routstr.** OpenAI-compatible client paying per-request in Cashu against pinned providers. Per-skill model pinning; automatic, labelled fallback across providers and a short model ladder, on by default since v0.2.209-alpha (`docs/adr-routstr-provider-fallback.md`). The local Ollama model is optional and off by default.
- **Human-in-the-loop by construction.** Agent drafts to `agent/pending/*.json`; Continuum Console renders them; user clicks Approve; Plebeian Signer signs; browser publishes.
- **Four skills, only these:**
  - `brain.read` — read-only under `projects/torii-*/knowledge/`, `memory/knowledge/`, `memory/notes/`.
  - `brain.write` — write only under `learnings/YYYY-MM-DD.md` (new) and `changelog.md` (append).
  - `todo.patch` — wraps existing `tools/mdPatch.mjs` (Quest repo). Permitted files + capability map inherited from mdPatch-2.
  - `nostr.draft` — builds NIP-17 gift-wrapped envelopes only (inner kinds 14 / 30078 / 30081); writes to `agent/pending/`; never signs, never publishes.
- **Explicitly not in v1**: autonomous signing / publishing, NIP-46 bunker, local Ollama fallback, Quest NPC bridge, dev-help watcher, marketplace worker, embedding-based retrieval, own relay, own Cashu mint.

Full scope, success criteria, and non-goals live in `torii-continuum-todo.md` under CONT-AGENT-1 and in the Space Brain at `projects/self-learning-continuum.md`.

### CONT-CHARACTER-1 — character + memory infrastructure (active)

Adds a **sealed, local-first character stack** so the agent has a stable identity, values, and skills between sessions — without ever leaking to Nostr by default.

**Nostr event kinds (all NIP-44 v2 encrypted to operator's own npub; local-only unless explicit opt-in):**
- `kind:30092` — `character_root` — the operator-signed root of the character tree. One per operator. `d`-tag = `"root"`.
- `kind:30094` — `semantic_fact` — a single durable belief, preference, or fact. `d`-tag = stable slug (e.g. `pseudonym-only`, `ancap-agorist-stance`).
- `kind:30095` — `procedural_skill` — a reflex or reusable how-to that runs before the model speaks. `d`-tag = skill slug (e.g. `refusal-with-law`, `right-speech-filter`).
- `kind:30096` — `destructive_intent` — a *proposal* to wipe/rewrite memory. Requires cooldown + double-signature to enact.
- `kind:30097` — `emergency_wipe_authority` — the **panic key** (**OPTIONAL**, default off in config). Single event, published once and stored offline (password manager acceptable; hardware signer better); its presence in the memory cache collapses the 30096 double-sig requirement to single-sig so the operator can wipe under duress. Without one, wipes still work via the normal double-signature flow.

**Layers loaded at inference time** (from decrypted files in RAM, never disk plaintext):
1. **Character** — CHARACTER.md v2, the Three Laws, sovereignty/privacy stance, 13 reflexes.
2. **Semantic** — facts and preferences ("pseudonym-only", "proud maximalist", "communism was never a candidate").
3. **Procedural** — reflexes that run before the model speaks (right-speech filter, refusal-with-law, harae, disposability-confirm).
4. **Episodic (read-only at reflect time only)** — the agent *never* reads its own past chat log during a live turn. It only reads it during offline reflection to propose new semantic/procedural drafts into `agent/pending/`.

**Signing model:** the agent **never signs on its own**. All 30092/30094/30095/30096/30097 events are drafted as unsigned JSON in `agent/pending/*.draft.json` and signed via Plebeian Signer with an explicit human click.

**Storage default:** encrypted at rest (`<eventid>.enc`), NIP-44 v2 to `admin_npub`. Plaintext lives in tmpfs / RAM only. Never published unless the operator flips an explicit per-event `publish: true` at sign time.

**Files added this slice:**
- `agent/lib/crypto.mjs` — NIP-44 v2 wrap/unwrap via signer round-trip
- `agent/lib/events.mjs` — draft (never sign) helpers for 30092/30094/30095/30096/30097
- `agent/lib/memory.mjs` — decrypting loader (character + semantic + procedural, RAM only)
- `agent/lib/reflect.mjs` — offline pass that reads episodic and drops drafts into `pending/`
- `agent/PANIC_KEY_SETUP.md` — runbook for generating and cold-storing the 30097 event
- Seed drafts under `agent/memory/semantic/*.draft.json` and `agent/skills/*.draft.json`

**Endpoints added:** `/api/character`, `/api/memory`, `/api/reflect` (all admin-gated).

### Later slices (reserved, not scheduled)

- **CONT-AGENT-2** — Nostr write path via NIP-46 remote signer, once Plebeian Signer or an alternative ships it. Enables the agent to publish without a browser click for pre-approved skill outputs.
- **CONT-AGENT-3** — Quest NPC bridge (`quest.npc.talk`). Lets Continuum drive an in-game NPC in Quest.
- **CONT-AGENT-4** — Dev-help watcher. Watches for questions in specific channels/relays and drafts helpful replies for approval.
- **CONT-AGENT-5** — Marketplace worker skill (kind-30090). Drafts, tracks, and reconciles Plebeian.Market marketplace tasks.
- **CONT-AGENT-6** — Self-hosted relay and own Cashu mint, so no third-party rails sit in the critical path.
- **CONT-AGENT-7** — Embedding-based retrieval for the Brain and session history.

### Queued alongside the agent slices

- **NGIT-1 (deferred)** — Mirror `torii-continuum` to Nostr via NIP-34 (`ngit`). Publishes a `kind:30617` repository announcement + state (`kind:30618`) so the repo is cloneable and coordinatable from any NIP-34 client (`gitworkshop.dev`, `n34`, `gitplaza`, `kanbanstr.com`). Deferred until Continuum has a working proof of concept — no announcements until there is something worth announcing. Runbook to be written as `NGIT.md` when the slice is scheduled. Reference: Space Brain — `entities/gitworkshop-and-ngit.md`, `concepts/nip-34-git.md`.

## What Is Shipping vs Mocked

**A harness that hands the code a friendlier object than the browser does cannot see the bug, and that is a structural lesson shipped v0.2.100-alpha** — three releases of increasingly careful router surgery chased a defect that was one property assignment in `src/auth.js`, and the tests written to prove each fix were honest, thorough, and aimed at the wrong layer. Decisions worth keeping: (a) **the runtime is part of the contract under test** — `setTimeout` on a real `Window` is a WebIDL operation that brand-checks its receiver, so `deps = { setTimer: setTimeout }` called as `deps.setTimer(...)` throws `Illegal invocation` in every browser; Node's timers ignore the receiver entirely, so the entire suite could pass against an app nobody could sign into. A jsdom harness that leaves Node's globals installed is not testing a browser, it is testing Node with a DOM attached, and the gap is exactly wide enough to hide a total-loss bug; (b) **substitute strictly, never permissively** — a fixture must be at least as harsh as production or its green result is an argument *for* shipping the defect, and the new harness includes a test asserting it still rejects the old broken shape so it cannot quietly loosen later; (c) **when the symptom survives two correct fixes, stop fixing and start reproducing under a harsher runtime** — both prior diagnoses described real weaknesses and removing them changed nothing on production, which was the signal that the failing frame was somewhere no harness had ever executed; (d) **a fail-closed panel names the frame that threw, not the destination that failed** — the panel said "Route /" because the deployed entry URL `/continuum/` carries no fragment, and reading that as a routing fault is what kept the search inside the router for two releases; (e) **degrade the upkeep, never the shell** — arming token renewal ran inside every route handler, so a throw there took the whole screen down while the session was perfectly valid; background maintenance on a render path gets a try/catch, because a session that stops auto-renewing still works until its expiry and a shell that will not render does not work at all; (f) **inject natives as wrappers, not references** — `(fn, ms) => setTimeout(fn, ms)` costs nothing, keeps the override slot intact, and makes the receiver question unaskable; the same one-line defect was sitting unfired in `src/effects/sats-burst.js`, which is what a defect *class* looks like when you only ever fix instances.

**Never read back state you wrote but do not own, and that is a structural lesson shipped v0.2.99-alpha** — the post-auth transition was fixed in v0.2.98 and the production report came back unchanged, which makes this the most useful failure in the series: the previous diagnosis was *correct and insufficient*, and the tests written to prove it were honest about a thing that was no longer the problem. Decisions worth keeping: (a) **a destination is an argument, not an observation** — `navigate()` wrote the URL and then asked the browser what to render, so the render's input was `window.location.hash`, a value the app writes but the *browser* owns; a `location.replace()` fragment navigation goes through the session-history traversal queue, so the read-back is not guaranteed in the same turn and the write itself can be deferred, refused, or throw. Passing the path in removes the dependency entirely, and the general rule is that the moment you write to something external and then read it back to decide what to do next, you have made an external system a participant in your control flow; (b) **decide what is load-bearing and what is bookkeeping, and let bookkeeping fail** — the URL write is now best-effort and wrapped, falling back from `replace()` to a plain hash assignment, because a stale address bar is cosmetic and an app the operator cannot use is not; the previous version had this exactly inverted, with an unguarded write standing between the operator and the screen they had just earned; (c) **a fix that removes one single point of failure is not a fix if there were three** — v0.2.98 removed the app's dependence on the `hashchange` *event* and left its dependence on the URL *write*, two separate classes with one shared symptom; when a symptom recurs after a fix, the question is not "was the diagnosis wrong" but "how many independent causes produce this exact screen"; (d) **a harness must include the state the operator actually starts from** — every pre-v0.2.99 harness booted at `#/` against a compliant `location`, so the bug was structurally invisible to all of them; the new one boots at the deployed base path with **no fragment at all**, which is what someone typing the address gets, and models the URL write four ways (`published · deferred · refused · throwing`) instead of assuming the browser is a cooperative participant; (e) **a defensive ceiling that fires is a bug report, not insurance** — `MAX_REDIRECT_DEPTH` was added in v0.2.98 against a hypothetical future mis-wiring and turned out to be catching a live production fault, converting it into a fail-closed error panel that nobody read as "the router is looping"; a guard that trips should be loud that it tripped, because the alternative is a symptom whose cause is one layer away from where anyone is looking; (f) **verify the absence, not just the presence** — nothing asserted the login surface had gone away, only that the Dashboard had arrived, and those are different claims; the surface count is now taken across the whole document rather than the mount, so a surface parked outside the render target cannot pass.

**A guard in the caller sits above the write, and that is a structural lesson shipped v0.2.95-alpha** — the public login screen refreshing into the Dashboard turned out to be one defect wearing two costumes, and the previous release had already written a guard against exactly this class of bug that could not stop it. Decisions worth keeping: (a) **put the guard in the module that owns the side effect** — CONT-LOGIN-1 generation-numbered login attempts in `src/auth.js`, but the token is stored in `src/data/agent.js`, one layer below, so the guard could retire its own continuations and never the store; a rule enforced above the thing it is protecting is a convention, not an invariant; (b) **every asynchronous write needs to know whether the intent that started it is still current** — an epoch captured before the `await` and compared after is cheap, and it is the only thing standing between "the operator cancelled" and "the reply arrives eight seconds later and signs them in"; (c) **a disagreement between screen and storage is a bug even when nothing on screen looks wrong** — nobody notices a token written behind a login modal until the next reload, which is why this shipped as a production regression rather than a caught one, and why the tests perform a real hard refresh instead of asserting on in-memory state; (d) **one authority per question** — root asked `isSessionLive()` while the route guards asked `rehydrateSession()`, and rendering the public screen from the weaker of two reads is how the screen and the next refresh came to disagree in the first place; (e) **stop, do not retry, when the thing you were renewing no longer exists** — a backoff loop against an ended session is not resilience, it is a renewal loop running behind the login screen for as long as the tab stays open; (f) **clearing auth must not clear the operator's own documents** — `continuum.v1` stays out of the owner-scoped sweep on purpose, and that intent is now a test rather than a comment someone can delete.

**A stalled login is a UX failure before it is a timing failure, and that is a design lesson shipped v0.2.94-alpha** — sign-in could sit forever with nothing to press, and the reproduction found that the timing bug (two of three stages unbounded) was the *smaller* half of the problem. Decisions worth keeping: (a) **bound each wait against what it is actually waiting for** — the three login stages are a machine, a human, and a machine, so they cannot share one budget; inheriting the generic 30s client default (sized for a model generating chat tokens) made an agent stall indistinguishable from an agent working, and giving the human stage 90s was patience past the point of usefulness, since beyond a minute the honest conclusion is that the popup never appeared; (b) **a silent no-op is the worst possible answer to a click** — `if (loginInFlight) return;` was correct as concurrency control and a disaster as interface, because the operator learns nothing and concludes the button is dead; a system that is busy must say so, and say what can be done about it; (c) **make it structurally impossible to ship a dead end** — the failure→recovery mapping lives in the pure model rather than inline at each failure site, so every failure path is forced to name a recovery and a new failure mode cannot reach the screen as a message with nothing to press; the default case is retryable for exactly this reason; (d) **a latch must not be only as reliable as the least reliable thing it awaits** — the in-flight flag was released by whatever the flow was awaiting, which included a browser extension, so an absolute attempt-level deadline now releases it independently of every stage timer; (e) **an abandoned attempt must stay abandoned** — attempts are generation-numbered, because an extension that finally answers minutes after a cancel must not resurrect the flow, store a token, or navigate the app out from under whatever the operator is now doing; (f) **one renderer per surface-shared concern** — the login card and the sidebar had drifted into two status renderers, one of which rendered plain text, so the same failure offered install links in one place and a dead sentence in the other; this is precisely the class of bug the previous release was spent on, and the durable fix is one component both surfaces must use.

**The auth UI regressions were a wiring bug, and that is a design lesson shipped v0.2.93-alpha** — three symptoms (login card that never closed, blank content panel beside a live menu, a "Sign out" button that popped the signer) turned out to share one cause: `boot()` started the router before mounting the chat dock, the first synchronous resolve rendered a view that wrote into a dock that did not exist yet, and the escaping exception abandoned the rest of boot — including every listener registered after it. Decisions worth keeping: (a) **boot order is an interface, so say so in the code** — a sequence whose correctness depends on "this must come after that" is load-bearing and will be broken by the next well-meaning tidy-up unless the constraint is written down where the reordering would happen; (b) **nothing rendered during boot may be allowed to abort boot** — a view is the least trustworthy thing in the sequence and the most likely to throw, so `resolve()` catches and the app fails **closed** to a visible, actionable panel; an empty pane beside a working menu is the worst possible failure because it looks like a hang rather than an error; (c) **one authority per question, and it belongs to whoever owns the answer** — the agent issues the session, so the agent's stated `expires_at` is the expiry and the token is **opaque** to the browser; re-deriving liveness by parsing the token is what let a field addition make the client disown a session the agent had just legitimately created, and a client that asserts a shape it does not own has taken on a versioning obligation it cannot meet; (d) **bind an action to what the operator can see, not to a fresh read** — the session control now derives label, icon, title and click branch from a single auth read per render, because a control whose label and behaviour come from two reads of a value that changes with the wall clock will eventually lie, and "Sign out" invoking a signer is the kind of lie that erodes trust in the whole surface; (e) **history is replaced in both directions or neither** — replacing only on sign-out left the login page in history, and Back onto it bounced forward again via the root guard, trapping the operator between two entries; the entry being left is spent in both directions; (f) **an integration test is the only test that can see a wiring bug** — every module here passed its unit tests throughout, so the suite that catches this class of defect has to boot the real app and click the real controls; the reproduction came first and the fix second, which is why one ordering change explained three separately-reported symptoms instead of three separate guesses.

**Sliding sessions with an explicit auth state machine shipped v0.2.92-alpha** — the release before this one gave the *request* a wall clock; this one gives the *session* one, and the two bugs share a shape: a correct-looking deadline with nothing on the other side of it. A session was one fixed window with no renewal path, and "logged in?" was a boolean recomputed per call, so there was no state for *about to stop being valid* and the operator learned their session had ended by being bounced to login mid-keystroke. Architecture decisions worth keeping: (a) **a session needs two clocks, not one** — a sliding TTL for convenience and an absolute lifetime anchored to the moment the owner actually signed; the token therefore carries `oiat` and a refresh copies it forward **untouched**, which makes `session_max_lifetime_sec` a ceiling that renewal is structurally incapable of moving. A single window forces a false choice between "logs out mid-work" and "a leaked token is good for a week", and the answer is to stop conflating the two concerns; (b) **authorisation is a state, not a predicate** — `anonymous · active · expiring · refreshing · expired` in a pure, clock-injected reducer (`src/session-state.js`), because the interesting states are the ones a boolean cannot express, and `refreshing` is deliberately **authorised**: a renewal in flight must never evict the person it is trying to keep signed in; (c) **only one failure is terminal** — a refresh that fails on a flaky network re-classifies and retries on a fixed backoff, changing nothing, while `max_lifetime_reached` is the single code that sends the owner back to their signer. Treating every 401 as "you're out" would hand the network the power to end sessions; (d) **the refresh endpoint cannot be gated on the thing it is validating** — `POST /api/auth/refresh` sits outside `requireAdmin` on purpose, because the bearer token *is* the claim under examination and a generic gate would collapse `expired`, `invalid_session` and `max_lifetime_reached` into one indistinguishable 401 that the browser could not route on; (e) **timers, clock and network injected, or it isn't tested** — the one timer that drives renewal takes all three from outside, so the whole loop is verified by hand-driven assertions with no sleeps, and properties that matter (three starts leave one timer; a comfortable token wakes up and declines to renew; a token dying mid-request ends the session) are unit tests rather than field reports; (f) **a breaking token change beats a compatibility lie** — old four-field tokens are rejected outright rather than grandfathered, because a token with no origin claim cannot have a cap enforced against it, and accepting it would exempt exactly the oldest sessions from the bound the slice exists to create. One forced re-signature at upgrade is the honest price.

**One deadline per turn shipped v0.2.91-alpha** — the previous release gave the completion fetch a wall clock, which exposed the deeper problem: *several* correct-looking deadlines that were never reconciled with each other. Providers run sequentially, so 45s of Routstr plus 180s of Ollama is 225s under a 120s proxy bound, and the documented defaults could not all be honoured at once. Architecture decisions worth keeping: (a) **a deadline belongs to the turn, not to the call** — the router opens one budget and each provider gets `min(its own timeout, what's left)`, so a per-provider timeout is a *ceiling* rather than an allocation, and adding a third provider later cannot silently extend the turn; (b) **the layers form an ordered chain and the ordering is the invariant** — `provider slice ≤ agent budget < browser fetch ≤ nginx` is written down beside every one of those four values, because a number tuned in isolation is the bug, not the fix, and the client deliberately sits *between* the agent and the proxy so a slow-but-honest reply still lands while a wedged socket surfaces as the SPA's own error rather than a raw 504; (c) **refusing to start is a real answer** — `budget_exhausted` is non-retryable on purpose: a fallback that cannot finish before everyone upstream hangs up is worse than an honest failure, and it must not be dressed up as something worth retrying; (d) **the money check comes before the deadline check pays off** — Routstr evaluates the budget *before* `wallet.send`, because sats spent on a completion guaranteed to abort are simply lost; (e) **time must be injectable to be testable** — the budget takes a clock, so the whole thing is verified with deterministic assertions instead of sleeps, and "does the fallback get the shrunken slice" is a unit test rather than a stopwatch.

**Provider-failure honesty shipped v0.2.90-alpha** — the paid→free fallback only worked for the failures someone had thought to string-match, and the chat dock hid the rest behind a canned mock. Architecture decisions worth keeping: (a) a provider failure is a **structured value, not prose** — `{ code, reason, retryable }` from a single classifier (`agent/lib/provider-errors.mjs`), so the router branches on a stable token instead of pattern-matching English, and the SPA can render code-specific copy; (b) an upstream body is **evidence, never output** — it is inspected to classify and then discarded, because forwarding it leaked a Cloudflare error page (and anything it echoed) straight to the browser; HTML detection is independent of the status line because the edge serves error pages under any status, 200 included; (c) `retryable` is an explicit contract rather than an inference — transport and payment failures are worth the free local model, but a **malformed request must not fall back**, since a silent paid→free downgrade would hide a real bug behind a plausible answer; (d) every network call needs a wall-clock deadline — the completion fetch had none, and "hangs forever" is a worse failure than "fails fast", because only the latter can be retried elsewhere; (e) **a canned reply in a production build is a lie** — once an agent is configured, a failed turn reports an honest error and a fell-back turn discloses which model answered, because an operator who cannot distinguish their sovereign bot from demo prose has no sovereignty at all.

**Top-up poll robustness + pending-top-up recovery shipped v0.2.89-alpha** — a field bug (a Cashu top-up that reached the mint but never minted into the wallet, with zero server-side trace) forced a hard look at the top-up flow. Architecture decisions worth keeping: (a) the top-up poll interval no longer lives in a modal closure — it's a module-scope `topUpSessions` singleton keyed by quote id that self-cancels orphaned intervals, so a view re-render can never silently strand it; (b) the poll and `checkMintQuote` are now **instrumented** (client-side `console.info` gated on a debug flag; server-side `log.info` at entry + every terminal branch, always redacting BOLT11/preimages/proofs/npubs) — the guiding principle is *a silent failure is worse than a loud one*, so the fix is also a diagnostic; (c) a payment that reaches the mint is **recoverable** — quote markers persist with `minted:false`, the owner can list + resume them (idempotently) from a "Pending top-ups" card, and retention only ever auto-prunes **minted** markers (unminted are the user's money and are never reaped). A zero-dep sats-burst celebration and a same-mint self-transfer hint round out the release.

**Session durability, demo navigation, real anchors, NWC identity, and live usage shipped v0.2.88-alpha** — six UX/robustness items that harden the v0.2.85 demo/auth work and polish Routstr. Architecture decisions worth keeping: (a) session survival is a **non-secret marker** (`{npub,connected_at}` under `continuum.session.meta.v1`) rehydrated on mount + `pageshow.persisted`, with sign-out promoted to a cross-tab boundary via a `continuum.signout.v1` sentinel + synthetic in-tab `storage` fallback — the actual NIP-07 pubkey still lives elsewhere, so no secret is ever persisted; (b) in-app navigation is now **real `<a href="#/route">` anchors** (`src/components/nav-link.js`) that keep SPA transitions but honour ⌘/ctrl/middle-click for new-tab/download — accessibility + shareable URLs without a router rewrite; (c) demo links are made **`demoAware`** at construction so browsing never escapes the `/demo` subtree and every mutating CTA routes to login. NWC cards now surface a human wallet identity (alias + maker inferred from a fingerprint of alias + relay hosts **only**, never secrets), and usage stats refresh in place on a visibility-gated 5s poll. Ships forward-only as v0.2.88-alpha because the brief's v0.2.86/v0.2.87 tags were already published on the remote.

**Public demo surface shipped v0.2.85-alpha** — a signed-out visitor can browse a read-only mockup at `/demo/*` rendered from obviously-fake fixtures (every human-facing string carries DEMO/Sample). Architecture decision: demo mode is **not a view fork** — each demo route renders the SAME view as its real counterpart with `{ demo, fixtures }`, and views swap their data source through `demoSource()`. This keeps the demo and the real app from drifting apart (one code path, one set of tests) and lets `nav-guard`/`demoRedirect` treat `/demo/*` as public while a signed-in operator is bounced to real data. Demo makes zero agent/network calls by construction, and every CTA routes to login. Same release hardened sign-out into a cross-tab boundary (localStorage sentinel broadcast) and added quarantine pruning to the disk-retention sweep.

**Routstr QR top-up shipped v0.2.84-alpha** — the Routstr page funds the Cashu balance via a scannable Lightning-invoice QR (Cashu mint-quote or NWC-issued), with the paste-a-token flow kept as a fallback and an idempotent double-mint guard on the agent. Zero new deps (vendored MIT QR encoder).

**Live today (mockup / read-only):**
- Continuum Console page on the operator's VPS — read-only dashboard mockup demonstrating the MVP loop (NAP zone status, gateway state, leaderboard preview, Plebeian product panel, GitHub update check).
- `mdPatch-2` pipeline shared with Quest — `torii-continuum-todo.md` in the whitelist, safe assistant-editable notes / appends / replaces.

**Building next (CONT-AGENT-1):**
- VPS agent skeleton under `agent/` in this repo.
- Four scoped skills (`brain.read`, `brain.write`, `todo.patch`, `nostr.draft`).
- Continuum Console wired to the agent HTTPS endpoint with a live "pending drafts" panel.
- Cost log at `agent/memory/costs.jsonl`.
- `agent/README.md` and `agent/PRIVACY.md`.

**Not building yet (explicit):**
- Anything that signs, publishes, or holds an nsec on the VPS.
- Any plaintext Nostr write path.
- Any autonomous action without a browser click.
- NGIT-1 / NIP-34 announcements — deferred until after PoC.

## Decision Rules

- If a slice needs an *operator* nsec on the VPS, it is not v1. Redesign until it does not. (The greeter's throwaway per-install nsec is the carved-out exception — see the sovereignty principle above — because it custodies nothing and signs only the greeter's own DMs.)
- If a slice adds a plaintext Nostr write path, it is not v1. Redesign or delete the code path.
- If a slice adds an autonomous publish path (no browser click), it is not v1 and it is not v2. It waits until NIP-46 support lands and gets its own slice.
- If a skill wants to write outside its whitelist, refuse. Whitelist over allow-list-plus-exceptions.
- If a provider (model, relay, mint) is being pinned, document the fallback in the same commit even if the fallback ships later.
- If a spec pins the call but not the answer, treat every shape the ecosystem actually returns as in scope, and reconcile in the direction that cannot forge a result. NIP-07's `signEvent` is the case in point: the browser fills only the gaps in what the signer returned and never overrides a field the signer set, because the agent independently rehashes and re-verifies, so filling a gap can only produce a well-shaped payload — never an acceptance. Where no safe local value exists (a `pubkey` we were not given), fail and say which component must change; never invent one.
- If a failure has to be routed on by code, return a machine-readable code beside the prose, and make an absent code degrade to the previous behaviour. Prose is for the operator's log; matching on English sentences is how a permanent refusal gets offered a retry loop.
- If an error message names a component, it must name the one that can be fixed. "Your agent rejected the signature" for a signer-shape mismatch sends an operator to a healthy VPS.
- If a success status code is supposed to create state, confirm the state before announcing it. A 200 from `/api/auth/verify` is the agent's opinion; a session is a token that stored, parsed, and has not expired. Announcing the former as the latter produced a flow that logged `auth.verify.success`, said "Signed in.", and left the operator on a blank login card — with nothing anywhere naming the fault. Read the state back, and let each way it can be missing name a different component (proxy, browser storage, clock).
- If a terminal status is written to a surface, emit it before any side effect that can re-render that surface. The router re-resolves even on an unchanged hash, so a message written after a session-change dispatch lands on a detached node. Ordering here is load-bearing, not cosmetic, and belongs in a test.
- If a state change is supposed to move the operator to a different screen, the code that changes the state performs the move — it does not schedule one and trust the browser to finish it. Writing `location.hash` only *queues* a `hashchange`; a browser that coalesces, defers or (for a `location.replace()` fragment navigation) withholds that event leaves the address bar and the DOM disagreeing forever. Rendering in the same turn as the URL write is the difference between a transition and a hope; the trailing event then dedupes against what is already on screen.
- If work is ordered inside an event listener, put the step that must not be lost first. An exception in a listener never reaches `dispatchEvent`, so anything ahead of it can silently eat it and leave no trace. On sign-out that ordering decides whether the operator returns to the login card or keeps looking at a dashboard backed by a dead session.
- If a flow publishes an event that is now handled synchronously, retire the flow's own in-flight state before publishing. The listener's work runs while the publisher is still on the stack, so a latch still held or a watchdog still armed will be observed by — and can write over — the screen the listener just built.
- If a native browser method is injected as a dependency, wrap it in an arrow — never store the bare reference. `deps = { setTimer: setTimeout }` invoked as `deps.setTimer(...)` passes `deps` as the receiver, and `setTimeout` on a real `Window` is a WebIDL operation that brand-checks it: `TypeError: Illegal invocation` in every browser. Node's timers ignore `this` entirely, so this is invisible to a node-env or globals-inherited test suite — 1779 of them passed against an app no browser could sign into. `(fn, ms) => setTimeout(fn, ms)` or `.bind(globalThis)`; overrides still replace the whole slot, so nothing about injectability is lost.
- If a test harness substitutes a browser object, it must be at least as strict as the browser, not merely as permissive as the runtime. A harness that hands the code a friendlier object than production does cannot see this class of bug, and its green result is an argument *for* shipping the defect. Model the contract that can fail — the receiver check, the refused write, the withheld event — and add a test asserting the harness itself still rejects the old broken shape, so a fixture that silently loosens later fails loudly.
- If routine background upkeep can throw on the render path, catch it there. `rehydrateSession()` runs inside every route handler, so an exception while *arming token renewal* escaped into the router's fail-closed sink and replaced the whole screen with "This screen failed to load" while the session was perfectly valid. A session that stops auto-renewing still works until its expiry; a shell that will not render is the operator's entire experience. Degrade the upkeep, never the shell.
- If a fail-closed panel names a route, read it as the frame that threw, not the destination the operator wanted. The deployed entry URL `/continuum/` carries no fragment, so it resolves to `/` — three releases of router surgery chased a routing bug that was an `auth.js` exception surfacing through the root route.
- If a feature can start read-only or mockup-only, it starts that way. Live actions require an explicit slice.
- If Continuum work and Quest work start bleeding into each other, stop and route the task to the correct repo. The two apps stay separate on purpose.
- If an ops tool deletes anything on the VPS, it fails closed: it acts only inside explicitly approved roots, canonicalises + re-checks every candidate (no symlink, exact-parent, protected-path denylist), refuses when deploy service state is unsafe, and treats "cannot prove it's safe" as "do not delete". Disk hygiene (OPS-RETENTION-1) reclaims only regenerable deploy/cutover artefacts after a verified-good deploy — live state, encrypted state, projects, certificates, model weights and audit logs are untouchable.
- If a deploy speed-up moves work off the VPS (e.g. the OPS-ARTIFACT-1 release-artifact fast path), the safety invariants move with it, not around it: checksum/manifest/tag/contents/secret verification stays fail-closed by default, the slower fallback stays available and explicit rather than deleted, and nothing downstream of "populate staging" (promotion, rollback, health-gate, retention) is allowed to change just because the upstream step got faster.
- If a slice lets the UI change what runs on the VPS (e.g. self-update), it stays **privilege-separated**: the unprivileged agent never execs and never writes root-owned files — it only records an admin-authenticated, confirmed, independently-validated *request*, and a root applier re-validates it (tag grammar mirrored byte-for-byte + allowlist) before touching the deploy pin, degrading fail-safe to the existing pin. No unauthenticated trigger, no secret exposed, no arbitrary command execution, and the "newer release" decision is server-side (cached/rate-limited, SSRF-pinned, prerelease-aware, same-channel) — the UI never trusts a client-supplied tag (AUTH-DIRECT-1 + VERSION-UPDATE-1).

## Open Questions

- **NIP-46 timing.** Plebeian Signer does not yet expose NIP-46. Continuum's autonomous-publish story stays deferred until it does (or until a bunker on a separate device becomes a credible fallback).
- **Cashu float sizing.** ~5k sats is a starting estimate. Real usage data from CONT-AGENT-1's cost log will drive the refill cadence.
- **Routstr provider set.** Which providers to pin per skill is an empirical question. First pass: cheap fast model for skill work, small conversational model for chat. Revisit after two weeks of real usage.
- **Console auth.** The Continuum Console currently ships as an unauthenticated read-only mockup. Once it wires to the agent HTTPS endpoint, npub-based auth becomes required. Model TBD in the CONT-AGENT-1 slice.
- **Repo boundary durability.** Some shared tooling (`tools/mdPatch.mjs`) lives in the Quest repo but serves both apps. If that pattern spreads, spin out a `torii-shared` repo. Not yet.

## Working Recommendation

Ship CONT-AGENT-1 as the next real slice. Keep everything else — NGIT-1, NIP-46 autonomous signing, Quest NPC bridge — parked in the roadmap and out of the active queue. Announce nothing on Nostr until Continuum has something worth announcing.
