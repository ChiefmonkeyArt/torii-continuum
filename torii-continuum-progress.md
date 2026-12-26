# Torii Continuum — Progress log

## v0.2.220-alpha: the assistant can do multi-step jobs

On a project page, Job hands a goal to a loop that plans, uses to-do and milestone tools, and keeps going until code confirms the result. The owner sets a sats limit, sees each step and can stop it. The project panel now redraws when the assistant changes something. Tested with simulated replies; no paid request was sent.

## v0.2.219-alpha: keep the proven route

Reproduced the 52-minute gap and loss of a successful alternate with simulated payments. Persist an opaque recent success and use explicit provider minimums only within existing caps. No paid acceptance request.

## v0.2.218-alpha: distinguish wallet balance from provider payment

Normal chat mistook the provider's 402 in a refund-status message for an empty wallet. Separated wallet, mint and provider errors and increased admission headroom within the existing limit. Tests exercise the frontend decision, provider return path, true local shortfall and capped funding. No second paid diagnostic.

## v0.2.217-alpha: bounded provider diagnostic

The single-deposit DeepSeek diagnostic now records HTTP status and a recognized provider error code, not response text. The existing maximum total wallet debit is two sats including fees. Normal chat routing and wallet settings are unchanged.

## v0.2.216-alpha: old top-ups and normal chat

Moved invoice recovery into collapsed Advanced, without changing any wallet record. The normal Routstr path now distinguishes provider rejections and can try one other host for the identical model after a verified complete refund. The first failed turn's exact HTTP status was not recorded by the previous version. New offline regression cases cover both answering and stopping safely.

## v0.2.215-alpha: optional QVAC (2026-11-20)

The same Llama model and prompt produced identical text on both runtimes. Median first text/full reply: QVAC 5.70/13.41 s, Ollama 0.52/16.49 s. Optional local chat is a separate authenticated, unprivileged, offline text path. DeepSeek, the wallet, Teams, GLiClass and normal chat routing are unchanged. Tests, footprint and acceptance criteria: `docs/adr-qvac-local-chat.md`.

## v0.2.214-alpha: a project AI member in the team chat (2026-11-18)

Owners can add "Continuum AI" to a project's team chat from the Team page. It answers when an Owner or Maintainer @mentions it, using the local model by default (questions stay on the server) or Routstr if the owner picks it. Its messages carry an "AI · Local · model" label in Teams, and anyone else who mentions it is told it won't answer them. It keeps working when people join while the owner is away.

## v0.2.213-alpha: the Continuum logo, the wave through the torii (2026-11-17)

Continuum has its own painted logo: a torii with a dark purple top bar and an endless orange-and-purple wave looping through it. It shows on the sign-in card, the About page and, as a flat version, in the sidebar and the browser tab. The Teams shisa stay as the Teams logo.

## v0.2.212-alpha: the team chat feels like part of Continuum (2026-11-12)

The Team tab opens at the latest message, with a "New messages" line above anything that arrived while you were elsewhere. Unread counts show on the Team tab and in the sidebar. A Search button opens the chat's search, voice notes work, and faces use the same colours as the chat. Reloading a project on a phone now shows "Loading project" with a small animated ring instead of "No project with that slug". Needs Teams torii.25 and Suite v0.9.73-alpha.

## v0.2.211-alpha: the project chat looks like Continuum (2026-11-12)

The Team tab's chat now uses Continuum's own colours and switches with Continuum's light and dark mode. There is one header instead of two: Continuum's strip shows the team count straight from the chat and opens Your computers. On a phone the extra buttons sit in a More menu. Needs Teams torii.22 (Teams ADR 0021).

## v0.2.210-alpha: stages for the optional choice model (2026-11-11)

Three new Suite stages, run with the owner's approval: `gliclass` installs GLiClass Edge (a small model that picks one of several options, offline on the CPU), `gliclass_bench` measures it on the server against Jev 1.13's recorded answers, and `gliclass_remove` takes it off and keeps it off. Continuum does not use the model yet. Needs Suite v0.9.65-alpha (Suite ADR 0004).

## v0.2.209-alpha: Routstr falls back automatically (2026-11-11)

When a Routstr provider fails before showing any reply, Continuum now tries the next provider in the same turn, then a backup model, and the reply says who answered. It only pays a second provider once the first one's balance is settled, and it pays only from mints that provider accepts. The local Ollama model is now off by default and can be removed from the server. Decision record: `docs/adr-routstr-provider-fallback.md` (Accepted).

## v0.2.208-alpha: Routstr turns that don't hang (2026-11-10)

Paid AI replies no longer get cut off at 45 seconds while they are still arriving. Continuum now waits for the provider to start (up to 30 s) and stops only if a reply goes silent. A provider that was slow is rested for a while so your next message goes elsewhere, and a stopped reply gets its refund retried straight away. Decision record: `docs/adr-routstr-turns-dont-hang.md` (Accepted 2026-11-11).

## v0.2.207-alpha: the assistant remembers the conversation (2026-11-10)

Follow-up questions now work: each message takes the recent turns of the conversation with it (up to 10 exchanges), so "use the second one" means something to the AI. The conversation stays encrypted in your browser; only the recent turns travel with each message. Error notices and greetings are never sent. Decision record: `docs/adr-chat-history.md` (Accepted).

## v0.2.206-alpha: one assistant bar everywhere (2026-11-10)

The chat bar to your AI is now the same on every page. The Context and This page buttons are gone: the assistant already knows which page you are on, and it is one running conversation. A new "+" button (or paste) adds pictures or text files to a message. Pictures need a model that can see images, chosen on the Routstr page. Decision record: `docs/adr-one-assistant-bar.md` (Accepted).

## v0.2.205-alpha: every project has its team chat (2026-11-10)

Creating a project now starts its encrypted team chat straight away, and each project has a Team tab with that chat and an "Add people" button. The Team page is just for people, roles and invites, with "Open chat" beside each project. Decision record: `docs/adr-project-team-chat.md` (Accepted), torii-teams ADR 0017.

## v0.2.204-alpha: your computers for private git (2026-11-10)

People on a project can now add up to three of their own computers in Torii Teams, so the project's private git lets them in without the operator editing files over SSH. Each person signs their own list. Continuum keeps it and writes one file for the node with every signed member list and invite link; the node's root helper checks all the signatures itself before it changes who may connect. Removing someone from every project drops their computers too. Decision records: `docs/adr-fips-default.md`, torii-teams ADR 0016.

## v0.2.203-alpha: node mesh card and peer introductions (2026-11-10)

The dashboard now has a "Node mesh (FIPS)" card: whether FIPS runs, this node's FIPS name with Copy, and its Quest peers (up to 8). To link two nodes, each operator makes an introduction card, signs it, and sends it; the other pastes it, Continuum checks the signature and the other node's public heartbeat, and the operator signs the new peer list. The node's own root helper checks that signature again before it changes anything, so no SSH is needed. Removing a peer works the same way. Decision record: `docs/adr-fips-default.md` (Accepted), torii-quest ADR-0151.

## ops: `auctions` stage for Suite v0.9.48-alpha (2026-11-09)

`suite-stages-vps.yml` and `ops/lib/run-suite-stages.sh` now allow `auctions` (Suite `install-auctions.sh`, flag `INSTALL_AUCTIONS`): Plebeian Auctions, team-only, at `auctions.<domain>`, no launcher card (Suite ADR 0002). No app change, no version bump.

## v0.2.202-alpha: removal finishes before you leave (2026-11-09)

When you remove someone and save, the Team page now waits a few seconds for your own Teams to take them out of the encrypted chat and says "is out of the chat" when it's done. If you close the tab first, the browser asks once; if it can't finish, it says they can't sign in any more and Teams finishes the job the next time you or a teammate opens it. Decision record: torii-teams ADR 0015, summarised in `docs/adr-team-collaboration.md`.

## v0.2.201-alpha: invite QR codes and the invite step (2026-11-07)

Invite links now come with a QR code to scan from a phone. When you start a project's team chat, the next screen gives each person you picked their own invite link, with an option to make a group link. Teams also now removes people you took off a project even while you're away, as long as any teammate has it open. Decision record: torii-teams ADR 0012, summarised in `docs/adr-team-collaboration.md`.

## v0.2.200-alpha: join while the owner is away (2026-11-07)

People you let in can now join the team chat whenever they like, even when nobody else is online. Continuum keeps a "join card" for each project chat that only people on the member list can fetch; it holds no key and can't read the chat. Decision record: torii-teams ADR 0011, summarised in `docs/adr-team-collaboration.md`.

## v0.2.199-alpha: joining that works (2026-11-06)

After the first real-team test, joining is fixed. A personal invite lets the person straight in with one click. A group link asks the owner first by default, or can let people straight in, and it now works for as many people as the project has room for instead of one. People waiting to join show in the account menu in the bottom-left corner, which also shows the owner's own Nostr picture and name. The team chat keeps adding people while Continuum is open on any page, and it no longer shows its own profile picture or Sign out button. "Roster" is now "Members". Decision record: torii-teams ADR 0010, summarised in `docs/adr-team-collaboration.md`.

## v0.2.198-alpha: invite links (2026-11-06)

The owner can now copy an invite link from the Team view and send it however they like. Someone opening it signs in once and waits; the owner sees "Wants to join" and presses Let in (one signature to update the roster) or Decline. Links expire, can be stopped at any time, and only a hash of each link is stored. A link for a named person signs only that person straight in. Decision record: torii-teams ADR 0009, summarised in `docs/adr-team-collaboration.md`.

## v0.2.197-alpha: one sign-in for Teams (2026-11-06)

Teams now asks the signer once. A team session lasts up to 7 days and renews quietly while the roster still lists the person, so reloads and new tabs need no new signature. The owner, already signed in to Continuum, gets the Team view's chat signed in with no extra prompt. Decision record: torii-teams ADR 0008, summarised in `docs/adr-teams-membership-signals.md`.

## v0.2.196-alpha: team files stay on your node (2026-11-05)

Images and files sent in Teams are now stored on your own server instead of public file hosts. Continuum gains one small check, `GET /api/team/files-ok`, which the node's file server asks before accepting an upload or delete: only the owner or someone on a project roster may store files. Decision record: torii-teams ADR 0007 (`docs/torii/adr-0007-node-files.md`), summarised in `docs/adr-teams-membership-signals.md`.

## Deploy: v0.2.195-alpha + Teams 0.6.1-torii.6 (2026-11-05, docs only)

Owner approved ("Deploy now"). `deploy-continuum-vps.yml` tag=v0.2.195-alpha suite_tag=v0.9.36-alpha, then `suite-stages-vps.yml` stages continuum_host,teams_app. Live: agent health 0.2.195-alpha, Teams MANIFEST 0.6.1-torii.6 (590d204), Continuum `microphone=()`, the new team routes answer 401 without a session.

## v0.2.195-alpha: team chats start and fill by themselves (2026-11-05)

Creating a project now offers its team chat straight away and asks who to invite. Finding teammates works by profile name, NIP-05 or npub, and every person shows their picture and display name, not just a key. Nobody needs to reload: when a teammate opens Teams, Continuum notes they are ready, the owner's Teams adds them within about a minute, and their chat opens by itself. Profiles and pictures come through your own Continuum, so browsers never contact public profile services. Decision record: `docs/adr-teams-membership-signals.md`.

## Deploy: Teams app 0.6.1-torii.5 (2026-11-05, docs only)

The owner reported endless signer-extension popups on `#/team`. The framed Teams app (torii.4) ran a roster check on window focus. Each check signs a coordinator request and decrypts the reply, and closing a popup refocused the page, so each popup opened the next. Continuum itself only signs on explicit clicks. torii.5 (torii-teams PR #11) removes the focus trigger and paces coordinator checks. Deployed from Suite v0.9.35-alpha with owner approval. A live check with a fake signer extension: 10 focus events and 60 s idle caused 0 prompts.

## Deploy: Teams app 0.6.1-torii.4 (2026-11-04, docs only)

`suite-stages-vps.yml` ran teams_app from Suite v0.9.34-alpha (owner approved "Deploy torii.4 when it's tagged"). Live MANIFEST shows 0.6.1-torii.4 (7382de5); manifest name "Teams", Permissions-Policy `microphone=()`, and the service worker installs. The app now shows its own simple Teams screens. The Continuum project roster is the chat membership: the owner starts each project chat once, then their open Teams page adds or removes people as the roster changes (torii-teams ADR 0005). No Continuum code change; the Team view still frames `<app_url>/chat?embed=1`. TEAMS-2c(a) UI work moved to this Teams UI session; the Teams services session handed it over.

## Deploy: Teams app 0.6.1-torii.3 (2026-11-04, docs only)

`suite-stages-vps.yml` ran teams_app from Suite v0.9.33-alpha (owner-approved). Live MANIFEST shows 0.6.1-torii.3 (ec2bc86); node file and frame-ancestors are unchanged.

## Deploy: Teams MVP on chiefmonkey.art (2026-11-04, docs only)

Owner approval ("do all the things immediately"), relayed by the Teams session. In order: Suite v0.9.31-alpha (Continuum host) merged and tagged; FIPS trial torn down (port 7334 freed, FIPS stays on); `deploy-continuum-vps.yml` deployed v0.2.194-alpha with `suite_tag=v0.9.31-alpha` (box Suite v0.9.25 to v0.9.31); `suite-stages-vps.yml` ran fips, teams, continuum_host and teams_app with `enable=true`. The live check found the Teams installer never detected Continuum (wrong config path); fixed in Suite v0.9.32-alpha and teams_app rerun. Verified: `https://continuum.chiefmonkey.art/continuum/` 200, main-domain `/continuum/*` 301 there, Teams node file `continuum` = the Continuum host, Teams `frame-ancestors` lists both hosts, CORS preflight from the Teams origin allowed, `/api/team/auth/verify` refuses non-members, forged `m1.` tokens get 401. The fips-trial teardown log printed a mesh address, so its logs were deleted and that workflow now masks output. Pending: owner browser sign-in on the new host and the Team view iframe.

## Ops: Suite stages workflow (2026-11-04, ops only)

Added `suite-stages-vps.yml` + `ops/lib/run-suite-stages.sh` so the owner-approved Teams MVP stages (FIPS refresh, Teams services, Continuum host, Teams app) run on the VPS from a merged Suite tag, with masked public logs. No app change, no version bump.

## Roadmap: FIPS on by default (2026-11-04, docs only)

Added a high-priority item to make FIPS the default across Plebeian, Quest, Continuum and the marketplace, after the Teams MVP. Each app gets an ADR first, and the market needs owner approval.

## v0.2.194-alpha: team chat inside Continuum (2026-11-04)

The Team view now shows the team chat inside Continuum, with a link to open it
in its own window. You can sign in to the Teams app with your Nostr key, and
the app only ever gets a limited team login, never your full owner login.

## v0.2.193-alpha: "Open team chat" link (2026-10-31)

When the Torii Teams app is installed, the Team view shows an "Open team chat"
button that opens the team's encrypted chat in a new tab. Without the app,
nothing changes. Deployed with v0.2.192 to chiefmonkey.art on 2026-11-04 (owner-approved).

## v0.2.192-alpha: TEAMS-2a slice 2, roster editor + member sign-in (2026-10-31)

The owner can now set who is on each project, and in what role, from the Team
view, and sign it with their Nostr signer. People on a roster can sign in with
their own key and see only the projects they are on. Removing someone takes
effect straight away. Their sign-in can never open the owner's settings. Not
deployed yet; it waits for the owner after the Plebeian test.

## TEAMS-2b packaging decision (2026-10-31, docs-only)

The permanent Teams services are now packaged in Torii Suite v0.9.26-alpha:
team chat runs through the node's public relay, and private code is reachable
only over the private mesh, as the owner chose. Recorded as an ADR addendum.
Nothing changes on the VPS until the Plebeian test is over and the owner
approves the switch from the trial.

## Teams FIPS trial automation (2026-10-29, ops-only)

The FIPS trial can now be run from GitHub with one button. A throwaway GitHub
machine joins the VPS over the private mesh and checks that team chat and the
private code server work there, that they are invisible from the public
internet, and that the mesh firewall is what keeps outsiders out. Two upstream
quirks were found and worked around.

The first full trial run passed on the real VPS and a second machine: private
team chat and a private git server work over the mesh, outsiders are shut
out, and nothing is exposed to the public internet. Members can join with
`docs/trials/teams-fips/MEMBERS.md`.

The first read-only status run showed the VPS already runs FIPS for Torii
Suite. The trial now shares that node instead of installing a second one,
and only adds removable allow rules to its mesh firewall.

## Teams FIPS trial plan (2026-10-29, docs-only)

`docs/trials/teams-fips/`: step-by-step plan for the VPS + second-machine
trial (Q1 services over `.fips`, Q2 no public exposure, Q3 peer ACL vs routed
sessions, Q4 `fips0` firewall gate), read-only `preflight.sh`, FIPS config
templates, firewall drop-in and trial service scripts. Templates checked
against the real FIPS v0.5.3 daemon in the sandbox (two nodes peered, TUN off).
Not run on any real machine yet. Torii Quest gets a matching ADR-0150.

## Teams FIPS private mode + napplet amendment (2026-10-29, docs-only)

Proposed in the team-collaboration ADR: Teams as a sandboxed napplet
(`nap-torii-team@1`) with the Continuum shell signing and checking the roster;
FIPS (v0.5.3, MIT, pre-1.0) as an optional private transport, with node
services on `fips0` reachable as `<node-npub>.fips` and HTTPS kept as the
fallback; per-device node keys on the roster; and a fourth roster projection to
FIPS peer admission and a `fips0` firewall drop-in. Added TEAMS-2d. No app
bytes, version, tag or VPS changed.

## v0.2.191-alpha — TEAMS-2a slice 1: owner-signed project roster (2026-10-29)

The roster now has a verifiable source of truth. The owner signs one kind-30098
event per project (d = slug) in the browser; the agent verifies and stores it at
`memory/team/<slug>.json` (0600, atomic, audited) via admin-gated
`GET`/`PUT /api/projects/:slug/roster` and returns the Cordn, ngit-private and
maintainer projections. Rejects foreign signers, tampered events, cross-project
replay, rollback, future dates, more than 12 people, duplicates and dangling or
chained agents; agents are capped at Contributor. Found while testing:
nostr-tools' cached verification flag survives object spread, so the module
re-verifies a rebuilt seven-field event. Browser builder `src/lib/roster.js`
plus client functions. Members cannot sign in yet (2a-2). Tests: agent 757 pass
/ 0 fail (+16 `roster.test.js`), vitest 1165/1165 (+4), build clean.
Also filed the Cordn handoff defect: https://github.com/Cordn-msg/cordn-web/issues/51

## Team collaboration ADR and sandbox trial (2026-10-29, docs-only)

Compared Buzz, its Cordn-based fork Zzub and a GRASP + Cordn + ContextVM design;
proposed the latter in `docs/adr-team-collaboration.md`. An isolated loopback
trial (throwaway keys; cordn-server v0.5.1-next.3, @cordn/cli 0.9.0, ngit 3.0.5,
ngit-grasp 3.0.10) passed encrypted group chat, plaintext-free coordinator
storage, member removal, coordinator handoff, private GRASP-08 access control,
a chat-driven clanker PR, refusal of the clanker's direct push, human merge and
code-access removal. Found: a Cordn CLI history gap after handoff, restart-only
GRASP membership, public index-relay lookups by default, and relay-owner
admission via announcements. No app bytes, version, tag or VPS changed;
scripts are in `docs/trials/teams-cordn-grasp/`.

## v0.2.190-alpha — structured Routstr refund compatibility (2026-10-29)

The v189 live acceptance call returned a DeepSeek V4 Flash reply in 6,578 ms
(first text 6,071 ms), making one deposit with a 1-sat net wallet debit. Its
remaining provider balance was 994 msat with zero reserved and matching API-key
identity, but the legacy string-only error parser left recovery pending.
Evidence: https://github.com/ChiefmonkeyArt/torii-continuum/actions/runs/40907244498
and https://github.com/ChiefmonkeyArt/torii-quest/actions/runs/40907908237

Upstream now returns typed codes for no balance, fractional dust and ongoing
requests. Support both the documented structured envelope/alias and exact legacy
strings. Dust still requires an authenticated matching key, zero reservation and
an integer 1–999 msat balance before preserving it in the encrypted dust archive.
Unknown, conflicting, ongoing, auth and server errors remain pending. No new paid
probe is authorized or needed for this protocol correction.

Upstream contract reviewed at commit 661898297111c3094bac29074bae429be9d24b58:
https://github.com/Routstr/routstr-core

## v0.2.189-alpha — recovery visibility and Coco preparation (2026-10-29)

Read-only diagnosis found a DeepSeek V4 Flash failure at roughly 45 seconds,
followed by a retained 1-sat Bartly claim. Two older isolated claims and 12 dust
records were also present. Existing logs do not prove whether the original delay
was generation or completion framing; timeout classification and the completed
SSE tail are now covered without relaxing payment safeguards.
Evidence: https://github.com/ChiefmonkeyArt/torii-quest/actions/runs/40791078188

Routstr now leads with real balance/top-up/model controls. Advanced retains NWC,
usage and local preferences. Balances start unknown, stale route responses cannot
overwrite a new mount, and recovery is shown without exposing tokens or keys.
Pending invoices are no longer described as definitely paid.
Missing legacy Routstr preference events now receive safe local defaults instead
of crashing the real balance/model screen after hydration.

The owner approved preserving Bartly's claim, isolating that provider and one
DeepSeek V4 test capped at 2 sats total including fees. Free discovery found other
advertised V4 offers, not yet proof of paid inference/refund compatibility:
https://github.com/ChiefmonkeyArt/torii-quest/actions/runs/40821168558

Coco remains an ADR/preparation, not a production wallet migration. No human seed,
private key or password is requested; no automatic top-up authority is added.
Deployment and paid acceptance must be verified from the release workflow receipt,
not inferred from passing offline tests.

## v0.2.188-alpha: read-only GitHub connections

Owner approved the connection-flow/permission draft, initial read-only GitHub
flow and Settings screen. Baseline main/tag/live v0.2.187-alpha matched commit
a7500d9f0760760e5dce0448a7260d0cc929f3d7. Added owner-gated fixed-origin GitHub
device-flow routes, encrypted expiring service credentials, selected-repository
permission checks, paginated metadata browsing and local project links.

Settings UI preserves the amber workspace, adds project entry points, consent,
pending/expired/retry/disconnect states and clearly planned nGit. Design/flow,
custody distinction, next phases and rollback are in the repository-connections
ADR. Existing payments, model selection and keys stay untouched. Real GitHub
authorization requires operator registration/approval and is not simulated.
Complete CI, browser QA, release/deploy and independent evidence on the PR.

Local verification: 1,156 frontend and 724 agent tests pass. Browser fixtures
exercise setup, consent, approval/cancel, repository pagination/search, project
link/reload/unlink, disconnect/cancel, expiry, permission-error retry and mobile
fit. Desktop/mobile and light/dark inspected; no paid model calls or real GitHub
authorization performed. Read-only guard/secret isolation remains the release
boundary, not an assertion of production account setup.

## v0.2.187-alpha: conversation workspace and private history

Implementation prepared on 2026-09-24 under explicit owner approval. Added
conversation-first navigation, upward profile tools, independent session IDs,
encrypted title/pin/project metadata, search, project context/tasks/files/chats,
and mobile detail disclosure. Existing chat transport and payment behavior are
reused, not duplicated. Session writes now serialize and support stale-digest
conflict rejection. Sign-out invalidates delayed private-history results.

Pre-change version check: main/tag f81ae2ad8a30e937ef9bd9b4c8141d0ecc5e0177,
v0.2.186-alpha, matching public health. New-install chat templates use V4 Flash;
existing config, saved model and caps are preserved. Local checks: 1,151 frontend
tests, 708 agent tests, all ops suites, production build and release-artifact
validation pass. Browser checks cover reload/pins, new project sessions, tabs,
search and mobile fit. CI and runtime evidence must be attached to the release
PR before marking rollout complete.

## v0.2.186-alpha: live model picker and approved no-thinking probe (2026-09-24)

The existing Routstr picker changed only browser preferences despite claiming
to control chat. The replacement reads the agent's actual catalog and selection,
shows declared rates/cap, searches model names/IDs, and saves only after the owner
clicks Use this model. Authenticated routes validate current priced availability;
private atomic persistence survives restarts, and the next chat uses the choice.
Explicit unavailable selections never silently downgrade to another remote model.

The owner approved testing DeepSeek with extended thinking disabled and said
streaming is optional if replies are fast (7.2 seconds is acceptable). A new
explicit diagnostic target sends at most two requests with `reasoning.enabled:
false`, one each to previously successful V3.2/GitHappens and V4 Flash/Bartly
routes. It does not modify saved settings, log reasoning text, or introduce
paid retries. Unknown/new cheapest providers are not selected.

Prior v185 is verified: two failed providers isolated; original encrypted
2-sat claim unchanged, second 1-sat claim retained, healthy-provider guard clear.
Saved model remains V3.2. [Verification](https://github.com/ChiefmonkeyArt/torii-quest/actions/runs/36036576578).

Update-All: model-settings/server/router/UI/benchmark/workflow + tests, four
package markers, README, strategy/todo/progress/handoff and new selection ADR.
Suite, other apps, unrelated version markers and Project mirrors unaffected.
CI, browser QA, merge/tag/deploy and approved live-test outcomes pending.

## v0.2.185-alpha: approved provider isolation and comparison repair (2026-09-24)

Independent verification of v184 found one pending Redshift claim. Its refund
decodes/prepares with the loaded native mint, but the mint reports its proof
SPENT and the wallet remains at 51,043 sats, last written at the original second
allocation. The consuming party/time is unknown. The owner approved isolation
without deleting the claim, keeping DeepSeek unchanged, and finishing the
existing test budget. [Diagnosis](https://github.com/ChiefmonkeyArt/torii-quest/actions/runs/36034073699),
[wallet reconciliation](https://github.com/ChiefmonkeyArt/torii-quest/actions/runs/36034473950).

Code adds opt-in origin quarantine to routing/funding/recovery; validated held
claims no longer block healthy providers. Corrupt/non-held claims still block
funding and all claims count toward the eight-record ceiling. A private-backed
atomic helper preserves every unrelated setting. No proof or claim is removed.

The prior fast-control run spent nothing: 582-model catalog, Llama at index443,
200-model output cap. Targeted filtering before that cap and explicit empty-plan
failure prevent this false success. The remaining comparison uses two available
cheap models twice each, never changes saved DeepSeek, and excludes held origins.

Update-All: code/tests/config-example/workflow, four package markers, README,
strategy/todo/progress/handoff and benchmark ADR. Other apps/Suite and unrelated
markers skipped. CI, merge/tag/deploy, held-claim checks and paid results pending.

## v0.2.184-alpha: refund keyset compatibility and control isolation (2026-09-24)

Live benchmark: GitHappens DeepSeek sent 156 private-reasoning events from
6.9–19.8s, then 114 reply-text events over 7.4s; total 27.8s. This demonstrates
real answer streaming in the provider/agent path and identifies reasoning
latency. Redshift failed and triggered the stop after two total allocations.

Sanitized refund inspection confirmed the retained claim is a valid 2-sat
Cashu-B token from configured Minibits with a shortened v2 keyset ID. The wallet
decoded too early without the mint's full ID map. v184 uses token metadata for
mint/unit gating and the loaded wallet for full decode/proof validation.
The separate fast-control target runs only two cheap Llama trials, avoiding
repeated DeepSeek charges. Saved settings remain intact.

Update-All: wallet/benchmark/workflow/tests, root and agent package/lock version,
README, strategy/todo/progress/handoff, benchmark ADR. No normal-model, limits,
Suite or other-app changes. Merge/tag/deploy/recovery/control evidence pending.

## v0.2.183-alpha: bounded streaming test tooling (2026-09-24)

The owner explicitly requested a paid comparison after reporting persistent
20-second waits and all-at-once answers. Added DeepSeek-first sequential
provider comparison, optional cheap control, hard allocation/attempt limits,
no automatic paid retries and unchanged saved settings. A transparent
byte-preserving observer counts reasoning events but never stores their text.

Manual workflow execution isolates the wallet by stopping the daemon and
restarting it on exit. Private durable run markers prevent duplicate paid
reruns. Reports contain only timing/cost/stream metadata for a synthetic prompt.
See `docs/adr-bounded-stream-benchmark.md`; live results remain pending until
the explicitly approved workflow executes.

Local gates: 684 agent tests, 1,137 frontend tests across 68 files, 17 ops
suites and production build pass. Benchmark tests use mocks, not real funds.

Update-All: benchmark/workflow/tests, root and agent package/lock markers,
README, strategy/todo/progress/handoff and ADR updated. Runtime chat behavior,
operator configuration, other apps and unrelated Project mirrors are unchanged.
Merge/tag/artifact/deploy/live alignment and result evidence remain release gates.

## v0.2.182-alpha: fractional refund deadlock (2026-09-24)

The owner reported immediate payment errors after sign-in. Read-only server
inspection found one retained 1-sat claim from September 23; provider info
confirmed 617 msats remaining, no reserved balance, one request and 383 msats
spent. The previous adapter treated unrefundable dust as uncertain forever and
blocked every new chat before funding.
[Evidence](https://github.com/ChiefmonkeyArt/torii-quest/actions/runs/36023790441).

The repair requires exact dust classification and an independently checked
matching balance identity, zero reservations and integer 1–999 msats. It flushes
an encrypted archive before removing the active claim, never refunds fictitious
money, never automatically tops up/reuses dust and never makes another paid
request during recovery. Unknown and whole-satoshi balances retain the old
blocking safety boundary. Timing details expose retained fractional value;
pre-deposit refusals accurately say no new payment was sent.

Local verification: 676 agent tests, 1,137 frontend tests across 68 files,
all 17 ops suites and the production build pass. Payment tests use synthetic
funds only; the live inspection was read-only. No paid model test was sent.

Update-All scope: code/tests, root/agent package and lock versions, README,
strategy/todo/progress/handoff and payment ADR. Other apps, Suite, deployment
workflow, config, models, limits and unrelated dirty Project mirrors are
unchanged. Repository-specific absent version markers are not introduced.
Merge/tag/artifact/deploy verification is required before calling this shipped.

## v0.2.181-alpha: per-request bearer streaming (2026-09-23)

Implements an opt-in payment path separating response streaming from refund
settlement, with encrypted pre-dispatch recovery claims, bounded refund-only
recovery and fail-closed prevention of duplicate funding. Keeps legacy default,
DeepSeek selection and spending limits unchanged. Adds a prominent waiting
panel, elapsed feedback, accessible status and duplicate-submit protection.
No per-question approval prompts. No paid automated test.
The owner approved rollout after preparation; both current DeepSeek providers'
declared contracts passed non-funded preflight. Guarded workflow activation
backs up and changes only the payment mode, preserving all other config and
restoring the prior mode on failed restart/boot health.
Local verification: 666 agent tests (including 17 new payment/configuration
tests), 1,136 frontend tests across 68 files, all 17 ops suites, and production
build pass. Desktop/mobile browser checks verified the visible 5-second waiting
state, no-text-yet explanation, disabled duplicate submission, partial text
before terminal completion, and controls restored afterwards. The 375px
viewport has no horizontal overflow. PR checks and live acceptance are separate.
Five additional activation tests cover exact private backup, non-mode config
preservation, owner/permissions, idempotence/rollback, invalid mode/YAML,
symlink refusal and private backup-directory enforcement.

Living release log for the `torii-continuum` repo. Newest first. One entry per release. Longer slice reports live alongside as `torii-continuum-v0.2.N-<slice>-report.md` when a release warrants deeper narration; this file is the fast scan.

Companion source-of-truth files (per the `Torii` Space instructions, one set per project):

- `torii-continuum-strategy.md` — vision, principles, decision rules, architecture direction.
- `torii-continuum-todo.md` — active task queue.
- `torii-continuum-progress.md` — this file, release log.
- `torii-continuum-handoff.md` — developer entry point / resume point.

## v0.2.180-alpha: background provider discovery and transport traces (2026-09-22)

Move metadata discovery to startup and refresh before cache expiry. Fresh chats
do not wait for an in-progress refresh. Single-flight, negative caching,
expiry checks and shutdown cleanup prevent stampedes or indefinite stale prices.
No inference or wallet work occurs in background discovery; DeepSeek, routing
policy and payment settings are untouched.

Add numeric upstream chunk/content-event counts and arrival spread, plus
independent browser arrival timing. The chat dock shows real elapsed waiting
time and a compact first-text/total summary with expandable details.
Tests contrast grouped and progressive upstream output. A real local nginx
test proves the streaming helper bypasses proxy buffering without a paid call.

Local tests: 644 agent tests (including the nginx test, no skips), 1,135 frontend
tests across 68 files, all 17 ops suites, and the production build. Browser
checks verified partial text before completion, waiting feedback, expandable
timing details, and a 375px-wide dock without horizontal overflow.
Source/live acceptance requires the merged tag rollout
and subsequent owner turn; no claim of faster model inference is made.

## v0.2.179-alpha: streaming owner chat and latency measurements (2026-09-22)

Routstr content now flows incrementally through an authenticated POST SSE response
to the chat dock; Ollama fallback supports the same path. The dock coalesces
paints, pins previews to their original owner/thread, resets on provider retry,
and replaces previews with the validated terminal reply or error. Action fences
stay hidden until complete-response parsing; partial replies are never persisted.

Agent numeric timings separate provider discovery, payment, model waiting,
generation and settlement, with first-text/total duration and attempt count.
Stage sums include failed attempts; total additionally includes finalization.
Measurements contain no message bodies, credentials or owner identifiers.
Provider selection and payment policy are unchanged.

Coverage includes actual Fastify HTTP streaming before completion, auth/input
guards, split UTF-8, malformed/truncated/error streams, bounded output, hidden
action fences, deferred writes, provider reset, payment/refund invariants,
legacy JSON, client deadlines, live DOM navigation/logout, and desktop/mobile
browser review with synthetic responses. Local gates: 1,134 frontend tests
across 68 files, 636 agent tests, all 17 ops test suites and production build.
No paid inference is used for tests.
See `docs/adr-chat-streaming-timings.md`. Release/live proof follows the merged
tag deployment; owner-paid acceptance is explicitly not inferred from mocks.

## v0.2.178-alpha: Suite-owned chat proxy timeout rollout (2026-09-22)

The observed `POST /agent/api/chat` 504 is recorded in nginx's error log at
10:54:29 UTC. Suite's generated `/agent/` route allowed only 60 seconds;
the live agent total budget is 100 seconds and the browser deadline 115 seconds.
Changing the separate `/api/` timeout cannot correct this request path.

Suite v0.9.23-alpha supplies proxy connect/read/send limits of 5/120/120 seconds.
Continuum adds a tested, optional `suite_tag` deployment input so the existing
installer checkout can be selected from a merged tag without overwriting local
tracked edits or operator `.env` state. Invalid tags, foreign origins, failed
fetches, unmerged releases, version mismatch and checkout collisions fail closed.

Verification includes rendered-fragment assertions and a real-nginx delayed
reply regression test in Suite, plus helper failure-path tests here. Deployment
and owner chat verification must be reported from actual results, not inferred
from these tests. The in-app updater's missing consumer remains open.

Local gates: 1,123 frontend tests across 66 files, 620 agent tests under Node 22,
all 17 ops shell suites, shellcheck at error severity, and a clean production
build. Suite's full test set passes, including the real nginx test; against the
old installer that test returns HTTP 504 as expected. The release pair must
still pass remote CI and live post-deployment checks.

## v0.2.174-alpha — Suite SB-02/04/26 ops hardening (nap identity, adopt stale state, legacy cutover pin) (2026-09-14)

**What shipped.** Three open Suite SB findings remediated in the Continuum ops layer.

- **SB-04 — nap-bridge identity generation.** The old `nsec_json()`/`nsec_field()` helpers wrote a supplied `NPC_NSEC` as an *expanded command word* (`${NPC_NSEC:+NPC_NSEC="$NPC_NSEC"}`), so a provided nsec was executed as a command name and leaked into stderr; `--generate` re-minted a *different* nsec per field because each field ran in its own command substitution. New `resolve_identity()` runs the `npc-nsec.mjs` helper once with a real env assignment, validates `nsec_hex`/`npub`/`nsec_bech32` in a single node pass, caches all three, and fails closed.
- **SB-02 — adopt stale state.** `layout_detect` treated `.git` as the sole managed-release proof, so an artifact-installed Continuum (`dist/`+`agent/`+`VERSION`, no `.git`) was misread as `partial-adoption` and the stale standalone state dir was preferred as authoritative over the running install. Now the artifact-only `VERSION` marker is recognised alongside `.git` as a verified managed release.
- **SB-26 — legacy final-cutover pin.** The version-frozen one-off cutover (base v0.1.4 + Continuum v0.2.67-alpha) silently downgrades a modern install and its rollback restores a config pin, not code. It now fails closed unless `FORCE_LEGACY_CUTOVER=1`, pointing to the Suite installer.

**Tests.** Regression asserts for each (SB-04 round-trip/leak/identity; SB-02 artifact `existing-ansible` + authoritative source; SB-26 consent-guard asserts). All **15 `ops/test/*.sh` suites green**. Agent 619 / frontend 1123.

**Version markers bumped.** 0.2.173 → 0.2.174-alpha (all four). Deployed live (VPS == tag == main HEAD).

## v0.2.173-alpha — A09 scope-aware unlock cache key (2026-09-14)

**What shipped.** The A09 memory-inventory follow-up (scope-aware unlock cache). `createMemoryCache` in `agent/lib/crypto.mjs` now keys scoped entries `${kind}:${project}:${dTag}` instead of the flat `${kind}:${dTag}`, so the same kind+d-tag stored under two projects no longer shadows one in the RAM prompt cache; flat identity/intents/panic (no scope) keep the legacy flat key. `unlock()` stores a per-entry `scope`; `get(kind, dTag, scope)` is scope-aware. The `/api/memory/unlock` + `/api/memory/activate` normalizers and the frontend `decryptEntries` carry the scoped entry's project forward. Regression tests: new `agent/test/memory-cache-scope.test.js` (shadowing, flat-vs-scoped isolation, within-scope dedupe) + two new `memory-activation.test.js` cases. `docs/memory-inventory.md` marks the follow-up resolved.

**Version markers bumped.** 0.2.172 → 0.2.173-alpha (all four). Agent 619 / frontend 1123 green.

## v0.2.172-alpha — A22 real-app test seam (deps injection + real route registration) (2026-09-14)

**What shipped.** `buildApp(cfg)` in `agent/index.mjs` now accepts an optional `deps = {}` injection seam exposing `auth` / `releaseChecker` / `updater` (each defaults to the production construction, so the entrypoint is unchanged). Two tests that previously copied inline route handlers into a minimal Fastify app now import `buildApp` and drive the REAL registrations via `app.inject()`: `auth-refresh-route.test.js` (fixed-clock `auth` double) and `update-routes.test.js` (in-memory `releaseChecker`/`updater` doubles + a real minted session token). This closes the audit’s A22 “copied route/fake passes independently of real wiring” gap — behaviour pins are now exercised against production wiring, not a drifting copy. The un-measured “cohesive domain-plugin split” of `index.mjs` remains deferred (the testability seam is now in place; the monolith split is a future maintainability pass, not a defect).

**Version markers bumped.** 0.2.171 → 0.2.172-alpha (all four). Agent 616 / frontend 1121 green.

## v0.2.171-alpha — FE-09 routstr follow-ups (honesty + disconnect-reconnect) (2026-09-14)

**What shipped.** Three honesty/correctness fixes: (1) the Routstr endpoint/budget card is relabelled “Endpoint + spending guide” with copy stating these are local-browser preferences while the live endpoint + any hard cap are server configuration and not yet enforced here — previously the UI implied these fields redirected traffic / capped spend when they only wrote local store state; (2) the balance poll no longer flips `connected` back to true on every tick, so a local Disconnect is no longer silently re-connected on the next balance result (new structural regression test); (3) the false “signed” claims in `projects.js` (“signed reference” → “local reference”) and `projectHome.js` (“signed, addressable nostr event” → “addressable record … kept locally”) match the null `sig`/`id` in `schema.js` until an event is actually signed.

**Tests.** 1120 → **1121** (66 files; one new regression assertion).

**Version markers bumped.** 0.2.170 → 0.2.171-alpha (all four).

**Update-All checklist.** Code [done]; tests [done]; version markers [done, all four]; continuity docs [done]; ops/ADR [n/a]; deploy workflow [n/a]; Space mirror [updated after merge].

## v0.2.170-alpha — FE-15 test-discovery config (2026-09-14)

**What shipped.** `vitest.config.js` now pins an explicit include list — current SPA (`src/**` + `test/**`) plus the current `.21` onboarding test only — and drops `passWithNoTests: true`. An archived/misplaced suite can no longer silently inflate the count, and a test-discovery failure now fails the run instead of green-passing empty (stale “root has no vitest suites” comment removed). The other FE-15 sub-items were covered by the FE-04/FE-05/FE-08 behavioural regressions. Tests **1120 green (66 files)**.

**Version markers bumped.** 0.2.169 → 0.2.170-alpha (all four package files).

**Update-All checklist.** Code [vitest config only]; version markers [done, all four]; continuity docs [done]; ops/ADR [n/a]; deploy workflow [n/a]; Space mirror [updated after merge].

## v0.2.169-alpha — FE-10/11/12/13/16 current onboarding hardening (2026-09-14)

**What shipped.** The current onboarding (`.21`) hardened across five audit findings: (FE-10) a late full-key reveal after leave/hide/expiry is now blocked by a post-await `sessionLive()` + `onStep5` re-check in reveal/copy/download, and NWC/Routstr secret inputs clear before the await; (FE-11) deck keyboard nav ignores form controls, the step-dot `active` state is reachable again, `inert`/`aria-hidden` make only the active panel reachable, and “Seed this project” is replaced with honest copy; (FE-12) the Fontshare CDN is gone in favour of the system font stack and heavy preloads are desktop-gated; (FE-13) a load-generation guard disposes stale GLB results so a stalled original that resolves late can't add a second model; (FE-16) `optimize-glb.mjs` refuses same-path source/output, captures provenance before writing, and derives the manifest asset name from the output path.

**Tests.** 1120 green (66 files). One structural assertion updated to the new `handleFailure('stall', gen)` wiring. `npm run build` unchanged (no SPA source touched).

**Deferred (documented in todo).** innerHTML→textContent sinks; NIP-46 unwired-surface note; RAF-tween/`animateLookAt` consolidation; optimize-glb atomic-write + tools lockfile + inspector hash-keyed verdicts. Preview files ship in the repo but the live onboarding endpoint still serves them via the separate cutover/rsync path (not the agent deploy workflow).

**Version markers bumped.** 0.2.168 → 0.2.169-alpha (all four package files).

**Update-All checklist.** Code [done]; version markers [done, all four]; continuity docs [done]; ops/ADR [n/a]; deploy workflow [n/a]; Space mirror [updated after merge]; onboarding preview live-sync [separate cutover/rsync step — not part of the agent deploy].

## v0.2.168-alpha — FE-01 historical preview archival (2026-09-14)

**What shipped.** `onboarding-v0.1.0`–`v0.1.20` and `releases/` (485 files / 381,496,875 bytes) are removed from the working tree and recorded in `preview-assets/archive-manifest.tsv` (per-file SHA-256 + bytes) + `preview-assets/ARCHIVE.md` (recovery via Git history; last-pre-archival commit `a8ecdc6`). The current `onboarding-v0.1.21/` — hard-referenced by `ops/torii-final-cutover.sh` — is untouched, and the README now points to the archive index. The release artifact already excludes `preview-assets/`, so the deployed app is byte-identical; this is a working-tree/checkout cleanup, not an app change.

**Tests.** Active test count drops **1871 → 1120** — the 751 removed tests are the old copied preview suites (`.12`–`.20`), beyond the archive boundary; this is the over-count FE-15 already flagged, not a loss of active-SPA coverage (all active SPA + `.21` onboarding + ops tests remain green). `npm run build` unchanged (202.21 kB JS).

**Version markers bumped.** 0.2.167 → 0.2.168-alpha (all four).

**Update-All checklist.** Code [n/a — archive only]; version markers [done, all four]; continuity docs [done]; ops/ADR [n/a]; deploy workflow [n/a]; Space mirror [updated after merge].

## v0.2.167-alpha — FE-04 route-scope teardown (2026-09-14)

**What shipped.** Three route-lifetime fixes: (1) the board's `refresh()` now repaints only while `currentRoute()` is `/projects/:slug/board` AND the slug matches, so a late imported-source response can no longer stamp the board back over the screen the operator navigated to; (2) `importState` and the hanging `mountEl`/`currentSlug` refs are cleared on `continuum:session-changed`, so a previous owner's imported GitHub issues/Markdown can never render into the next owner's board; (3) the Routstr balance + usage polls self-terminate the moment the operator leaves `/routstr` or `/demo/routstr`, with a post-await re-check so an in-flight balance can't mutate the store off-route.

**Tests.** No new unit tests — the route/session lifetime is exercised by the existing navigation + session integration suites (all green). Frontend 1871 unchanged.

**Version markers bumped.** 0.2.166 → 0.2.167-alpha (all four).

**Update-All checklist.** Code [done]; version markers [done, all four]; continuity docs [done]; ops/ADR [n/a — no server/ops change]; deploy workflow [n/a]; Space mirror [updated after merge].

## v0.2.166-alpha — FE-08 noticeboard approval integrity (2026-09-14)

**What shipped.** The review/sign surface no longer signs a malformed or generic (non-noticeboard) draft. A new `src/lib/noticeboard-validate.js` mirrors the agent's `noticeboard-contract` invariant (kind 30078, one `d="noticeboard"` replaceable tag, finite `created_at`, parseable non-empty well-formed notices array) and gates BOTH the review panel (no “Sign & publish” button on an invalid draft; the reason is shown inline, `Discard` still available) and `signAndPublish` (rechecks immediately before requesting a signature). `signAndPublish` now reconciles the signer's return through the shared `reconcileSignedEvent` adapter (used by auth/memory) and re-validates the reconciled event before it reaches the relay; a failed draft-discard after a successful publish is surfaced rather than swallowed; and each notice's outbound URL is shown in review so a link cannot be signed unseen.

**Tests.** Added `src/lib/noticeboard-validate.test.js` (8 tests). Frontend 1863 → **1871**.

**Version markers bumped.** 0.2.165 → 0.2.166-alpha (all four).

**Update-All checklist.** Code+tests [done]; version markers [done, all four]; continuity docs [done]; ops/ADR [n/a — no server/ops change]; deploy workflow [n/a]; Space mirror [updated after merge].

## v0.2.165-alpha — FE-05 concurrent top-up double-complete + FE-09 seed removal (2026-09-14)

**What shipped.**

- **FE-05** (`src/views/routstr.js`) — `topUpPollTick` now re-verifies it is still the current singleton (and not already completing) AFTER the async status await, before processing a `paid` result. Two overlapping ticks that both pass the pre-await guard and both observe `paid` now drain once and invoke `onPaid` exactly once; the loser returns `{ duplicate: true }`. New concurrency regression test drives two in-flight `topUpPollTick` calls through a deferred paid status and asserts `onPaid` fires once.
- **FE-09** (`src/data/store.js`) — the normal store's first-run state is now EMPTY: no phantom projects, sessions, milestones, todos, files, or fabricated marketplace bounties (demo examples stay in `src/demo/demo-fixtures.js`). `initStore` now gates on the presence of a VALID persisted blob (a present `projects` array), not `projects.length > 0`, so global `members` and board `columns`/`cards` survive an operator who deleted every project. Retains the Routstr placeholder event only because the Routstr view renders structurally from it (the hardcoded model pricing is a deferred follow-up to agent-authoritative catalog data).

**Tests.** Added `src/data/store-seed.test.js` (3 tests); updated `src/data/board.test.js` (persistence + isolation tests now create a real project instead of leaning on removed seeds). Frontend 1859 → **1863**.

**Version markers bumped.** 0.2.164 → 0.2.165-alpha (all four).

**Update-All checklist.** Code+tests [done]; version markers [done, all four]; continuity docs [done]; ops/ADR [n/a — no server/ops change]; deploy workflow [n/a]; Space mirror [updated after merge].

## v0.2.164-alpha — FE-14: deploy known-hosts pinning (2026-09-14)

**What shipped.** The deploy workflow no longer blindly pipes `ssh-keyscan` into `known_hosts` (which only proved the key was consistent with the SAME untrusted scan, not its identity). It now verifies the live VPS ed25519 host key against a pre-established `VPS_DEPLOY_HOST_KEY` fingerprint — an independently-provisioned repo secret — and fails closed before any remote command on mismatch. Secret set; box rotation is a deliberate secret edit. Updated the secrets comment in the workflow; `ops/deploy-bootstrap.sh` already advised out-of-band verification, so no change there.

**Tests.** No unit tests (workflow-only change); YAML validated. Agent 616 / frontend 1859 unchanged.

**Version markers bumped.** 0.2.163 → 0.2.164-alpha (all four).

**Update-All checklist.** Code/tests [n/a — workflow]; version markers [done]; continuity docs [done]; ops [already aligned]; ADR [n/a]; deploy workflow secret [provisioned].

## v0.2.163-alpha — frontend FE-02/03/06/07 session-lifetime + consent batch (2026-09-14)

**What shipped.** Four audit findings closed as one behavior-preserving batch:

- **FE-03** (`src/data/agent.js`) — `req()` snapshots the token + auth epoch before each request; a 401 now clears the session only when the failed request still belongs to the current session (same epoch, same token). An old request's 401 can no longer wipe a session freshly rotated/refreshed while it was in flight.
- **FE-06** (`src/data/agent.js`, `.env.production.example`) — `agentUrl()` returns `null` (no transport / offline demo) vs a string (configured; empty `''` = valid root mount). Explicit-empty `VITE_AGENT_URL` is now a configured root instead of being conflated with offline; `req()`/`logout()` use a null check. The env example documents omit-vs-empty.
- **FE-02** (`src/chat.js`) — `send()` snapshots `getStoredToken()` before awaiting the agent and drops a reply that lands after a sign-out/owner change, so a previous owner's reply is never repersisted into `continuum.chat.threads`.
- **FE-07** (`src/views/memory.js`) — activation consent now honestly states at-rest encryption, browser decryption, transient session-scoped plaintext hand-back, and re-lock, replacing the false “the agent never sees plaintext” promise.

**Tests.** Frontend 1850 → **1859** (+9: FE-03 session-integrity ×3, FE-06 root-mount ×2, FE-02 chat-integrity ×4; one memory-structure assertion updated to the corrected copy). Agent unchanged at 616.

**Version markers bumped.** 0.2.162 → 0.2.163-alpha (all four).

**Update-All checklist.** Code+tests [done]; version markers [done]; continuity docs [done]; env example [done]; ADR [not applicable — behavior-preserving bug fixes]; ops [unchanged].

## v0.2.162-alpha — audit A22: router monolith / CORS DELETE omission (2026-09-14)

**What shipped.** The confirmed defect in finding **A22** is fixed: the production CORS `methods` list now includes PUT and DELETE, so a cross-origin `DELETE /api/pending/:file` preflight is answered with a DELETE allow (previously the browser refused the request). The composition root is also now a testable seam — `index.mjs` exports `buildApp(cfg)` that constructs + registers the full app WITHOUT listening, and the server (sweep + listen + graceful shutdown) moved into an `isMain` guard. `buildapp-cors.test.js` drives the REAL app via `app.inject()` instead of copied inline routes: CORS preflight allows DELETE+PUT, the DELETE route is genuinely wired (401, not 404), and a built app has no bound port.

**Tests.** Agent 613 → **616** (+3). Frontend unchanged at **1850**.

**Version markers bumped.** 0.2.161 → 0.2.162-alpha (all four).

**Update-All checklist.** Code+tests [done]; version markers [done]; continuity docs [done]; ADR [not applicable — no decision, structural testability change]; ops [unchanged]. Deferred as explicit follow-up (not part of the defect): cohesive domain plugins + shared provider/relay doubles / deadline / persistence primitives.

## v0.2.161-alpha — audit A25: session-secret rotation safety hold (2026-09-14)

**What shipped.** Finding **A25** is closed. The encrypted-at-rest store (`lib/secretstore.mjs`) is now keyed by a DEDICATED `secretstore_key` (HKDF from that value, not `session_secret`), so rotating the login/session secret no longer destroys the saved NWC connection and Routstr key. Legacy installs that have no dedicated key fall back to `session_secret` for backward compatibility (and remain rotation-unsafe until they opt in). `config.mjs` validates the dedicated key when present (>=64 chars, no placeholder); `config.example.yaml` documents it. The distinct `/api/health/secrets` endpoint remains the honest post-rotation truth check.

**Tests.** Agent 611 → **613** (+2: dedicated key survives rotation; legacy coupling still destroys records). Frontend unchanged at **1850**.

**Version markers bumped.** 0.2.160 → 0.2.161-alpha (all four).

**Update-All checklist.** Code+tests [done]; version markers [done]; continuity docs [done]; config example [done]; ADR [not applicable — the memory-authority ADR covers A17's model, this is a config-level key separation documented inline]; ops [unchanged]; Suite rotation-helper [follow-up, separate repo].

## v0.2.160-alpha — audit A17: memory session-lifetime authority model (2026-09-14)

**What shipped.** Finding **A17** (memory signature/session-lifetime claims) is closed. The verified admin session (Nostr-signer login) is now the explicit single authority for memory, encoded in `createMemoryCache` and documented in `docs/memory-authority.md`. The plaintext RAM cache is LEASED for `session_ttl_sec` and auto-drops when the lease lapses (injectable clock), on lock/panic, and on shutdown — plaintext no longer outlives the session. The misleading "cache zeroed" wording is replaced with the accurate "references dropped; immutable JS strings are not cryptographically zeroized" caveat.

**Tests.** Agent 608 → **611** (+3 lease lifecycle). Frontend unchanged at **1850**.

**Version markers bumped.** 0.2.159 → 0.2.160-alpha (all four).

**Update-All checklist.** Code+tests [done]; version markers [done]; continuity docs [done]; ADR [done — `docs/memory-authority.md`]; strategy [unchanged]; ops [unchanged].

## v0.2.159-alpha — audit A19: discovery trust + fan-out policy (2026-09-14)

**What shipped.** Finding **A19** (discovery trust/fan-out) is closed:

- **Remote-origin guard.** Relay-announced provider URLs now pass `safeRemoteBaseUrl` — https-only, no embedded credentials, and rejection of private/loopback/link-local/reserved IP literals (IPv4 ranges + IPv6 `::1`/`::`/ULA/`fe80::/10`/multicast and IPv4-mapped `::ffff:a.b.c.d`), plus `localhost`/`.local`/`.internal`/`home.arpa` names. Operator-configured bootstrap endpoints stay exempt (a self-hosted private provider is a deliberate opt-in).
- **Redirect + bounds.** Catalog fetch uses `redirect:'error'`, a 1 MiB body cap, a per-provider model cap, and windowed concurrency (≤8) instead of unbounded `Promise.all`. Provider count is capped at 50.

**Tests.** Agent 605 → **608** (+3: remote-origin reject matrix incl. IPv4-mapped + metadata IP, announcement-vs-bootstrap boundary, redirect/concurrency). Frontend unchanged at **1850**.

**Version markers bumped.** 0.2.158 → 0.2.159-alpha (all four).

**Update-All checklist.** Code+tests [done]; version markers [done]; continuity docs [done]; ADR [N/A]; strategy [unchanged]; ops [unchanged].

## v0.2.158-alpha — audit A23: effective constitution version in working values (2026-09-14)

**What shipped.** Finding **A23** (runtime working values ignored the acknowledged constitution) is closed. `buildWorkingValues` now resolves the EFFECTIVE covenant — acknowledged version, else birth pin, else current — and renders the header from that version's frozen body, plus the CURRENT safety floor (which binds regardless of version). An unrecognised birth pin fails closed to the current covenant and is flagged. The `/api/chat` and `/api/memory/working-values` routes now resolve the caller's `constitution.version`/`acknowledged_version` from their genesis manifest and pass it through, so a bot declining non-floor upgrades is no longer told the latest header is binding.

**Tests.** Agent 602 → **605** (+3: older unacknowledged bot + floor, acknowledged-latest, unknown pin). Frontend unchanged at **1850**.

**Version markers bumped.** 0.2.157 → 0.2.158-alpha (all four).

**Update-All checklist.** Code+tests [done]; version markers [done]; continuity docs [done]; ADR [N/A]; strategy [unchanged]; ops [unchanged].

## v0.2.157-alpha — audit A24: safe diagnostics (2026-09-14)

**What shipped.** Finding **A24** (debug logging of upstream content) is closed. `debugProbe` no longer echoes the first 200 chars of the upstream body; it now records only `status`, `cf-ray`, refund-header presence, `content-type`, byte length and a SHA-256 fingerprint, plus the token prefix (never the full token). Truncation is not redaction, so no provider/generated/user content reaches the logger even under `ROUTSTR_DEBUG=1`.

**Tests.** Agent 600 → **602** (+2: canary never logged, off-by-default no-op). Frontend unchanged at **1850**.

**Version markers bumped.** 0.2.156 → 0.2.157-alpha (all four).

**Update-All checklist.** Code+tests [done]; version markers [done]; continuity docs [done]; ADR [N/A]; strategy [unchanged]; ops [unchanged].

## v0.2.156-alpha — audit A16: shared noticeboard schema + cache coalescing (2026-09-14)

**What shipped.** Finding **A16** (read/write contract drift) is closed:

- **One schema, one vocabulary.** `parseNoticeboard` (greeter read path) now runs through `normalizeNoticesRead`, which shares the writer's exact field bounds (`MAX_TITLE`/`MAX_BODY`/`MAX_URL`, `NOTICE_KINDS`, `MAX_NOTICES`) — so a signed board can no longer smuggle unbounded fields or a foreign `kind` into the model's system context. The writer (`normalizeNotices`) now rejects non-finite `starts_at`/`ends_at` instead of signing a poisoned `NaN`.
- **The reader renders the intended detail.** `formatNotices` now carries body, url, and start/end dates (previously dropped), and labels each notice's time status (`ongoing`/`ended`/`upcoming`) so the "current auctions and sales" framing is not a lie for expired/future entries.
- **Cache stampede closed.** `createNoticeboardCache` coalesces a burst of cold calls onto one in-flight fetch instead of fanning out one relay fetch per concurrent question.

**Tests.** Agent 595 → **600** (+5: reader bounding, kind/entry skip, time-status + detail rendering, cache coalescing, writer finite-date). Frontend unchanged at **1850**.

**Version markers bumped.** 0.2.155 → 0.2.156-alpha (all four).

**Update-All checklist.** Code+tests [done]; version markers [done]; continuity docs [done]; ADR [N/A]; strategy [unchanged]; ops [unchanged].

## v0.2.155-alpha — audit A20: config normalization + persistence contracts (2026-09-14)

**What shipped.** Finding **A20** (contradictory config contracts) is closed:

- **Null/empty YAML root** is normalized to `{}` before validation, so a `null` document reports clean invariant errors instead of a null-dereference `TypeError`.
- **Missing `routstr` block** is normalized (`cfg.routstr ??= {}`) before `limits`/`fallback`/`provider` are dereferenced — a minimal config with no `routstr:` now loads.
- **session_secret validation** no longer advertises a hex format it never enforced (the message now requires "at least 64 characters", matching the HKDF-over-UTF-8 derivation).
- **persistAdminNpub** adds a post-write read-back verify, so a torn truncate→write is surfaced loudly rather than silently persisting a partial config (temp+rename stays impossible under the single-file write sandbox).

**Tests.** Agent 592 → **595** (+3: null root, missing routstr, non-hex secret message). Frontend unchanged at **1850**.

**Version markers bumped.** 0.2.154 → 0.2.155-alpha (all four).

**Update-All checklist.** Code+tests [done]; version markers [done]; continuity docs [done]; ADR [N/A — behavior-fix]; strategy [unchanged]; ops [unchanged].

## v0.2.154-alpha — audit A21: storage location/ignore/retention drift (2026-09-14)

**What shipped.** Finding **A21** (three storage-lifecycle drifts) is closed:

- **Secret root.** `createSecretStore` is now pinned to `memory/secrets` under `AGENT_ROOT` in `index.mjs`, so launching from a different working directory can no longer silently relocate the encrypted NWC/Routstr secret blobs.
- **Ignore rules.** `agent/.gitignore` now excludes `memory/secrets/` (operator secrets), `memory/owners/` (scoped sealed memory + consent pending + quarantine), and `memory/procedural/` — so runtime ciphertext/credentials can never be accidentally committed.
- **Retention actually runs.** `memstore.sweepRetention()` enumerates every owner/bot/project scope and reaps past-window items (conversation 7d, episodic 365d; semantic/procedural/project stay permanent), invoked once at agent boot.

**Tests.** Agent 590 → **592** (+2: `sweepRetention` reaps conversation-but-keeps-semantic; gitignore path-coverage guard). Frontend unchanged at **1850**.

**Version markers bumped.** 0.2.153 → 0.2.154-alpha (all four).

**Update-All checklist.** Code+tests [done]; version markers [done]; continuity docs [done]; ADR [N/A — behavior-fix]; strategy [unchanged]; ops [unchanged — the systemd WritePaths already scopes to memory/, no change needed].

## v0.2.153-alpha — audit A18: funding confirmation bound to the stored quote (2026-09-14)

**What shipped.** Finding **A18** (pay flow could pay a caller-supplied invoice while the server held amount metadata for a different quote; recovery was dropped before key verification) is closed:

- `routstrPay`/`routstrRecover` now bind to the server's OWN stashed pending quote — a caller-supplied `invoice`/`quoteId`/`bolt11` that does not match the stashed quote is rejected (400), so the confirmed amount/quote tuple can't be split.
- `routstrQuote` stashes `payment_hash` alongside `quote_id`/`bolt11`/`amount_sats`/`expires_at` (immutable quote tuple).
- The `routstr_pending` recovery envelope is now removed **only after** `storeVerifiedKey` reports `ok` — a verify/store hiccup leaves the quote claimable for `routstrRecover` instead of destroying the recover path.
- `routstrPay`/`routstrRecover` serialize on a shared `routstr-pay` mutex (reuses the A12 `agent/lib/mutex.mjs` primitive).

**Tests.** Agent 587 → **590** (+3: mismatched invoice, mismatched quote_id, verify/store failure preserves the recoverable envelope). Frontend unchanged at **1850**.

**Version markers bumped.** 0.2.152 → 0.2.153-alpha (all four).

**Update-All checklist.** Code+tests [done]; version markers [done]; continuity docs [done]; ADR [N/A — behavior-fix]; strategy [unchanged]; ops [unchanged].

## v0.2.152-alpha — audit A12: atomic rename is not a concurrency lock (2026-09-14)

**What shipped.** Finding **A12** (three read-then-write races mistaken for locks) is closed with a shared resource-keyed serializer (`agent/lib/mutex.mjs`) plus a create-if-absent CAS at the genesis file boundary:

- **genesis `create`** — the existence-check + write now run inside `mutex.run(ownerHex, …)` and claim the manifest via a hard-link `writeManifestOnce` (EEXIST ⇒ a winner already claimed it, so the loser re-reads and returns `created:false`). `acknowledgeConstitution` keeps the in-place overwrite path deliberately.
- **updater `request`/`cancel`** — both serialize on the single spool key, so two concurrent requests (or a request racing a cancel) can no longer clobber the pending file.
- **consent `approve`/`reject`** — serialize per proposal, so a concurrent approve-vs-reject cannot both consume the nonce / both win the status write.

**Tests.** Agent 579 → **587** (+8: 4 `mutex` unit tests, 1 genesis concurrent-create, 2 updater concurrency, 1 consent approve-vs-reject). Frontend unchanged at **1850**.

**Version markers bumped.** 0.2.151 → 0.2.152-alpha (all four).

**Update-All checklist.** Code+tests [done]; version markers [done]; continuity docs [done]; ADR [N/A — behavior-fix, no architecture decision change]; strategy [unchanged]; ops [unchanged].

## v0.2.151-alpha — audit A09: write-path collapse + export boundary (2026-09-14)

**What shipped.** The two staged follow-ups that complete finding **A09**. **Write-path collapse:** `POST /api/memory/store` now routes facts (30094) and skills (30095) into the scoped store (`memstore.put` with the `_global` reserved project and the genesis `bot_id`), so new facts/skills land in exactly one place; identity root (30092), destructive intents (30096), and the panic key (30097) still go to the flat kind dirs. The `ciphertexts` activation enumeration now reads the flat **identity/intents/panic** dirs only (not the flat `semantic`/`procedural` dirs, which are superseded). **Export boundary:** `buildBundle` now returns an `excluded` list naming identity/intents/panic as intentionally not portable, rather than silently omitting them.

**Tests.** Agent 578 → **579** (+1: `buildBundle` names the three identity/safety kinds as excluded, and no portable item is one of them). Frontend unchanged at **1850**.

**Version markers bumped.** 0.2.150 → 0.2.151-alpha (all four).

**Update-All checklist.** Code+tests [done]; version markers [done]; continuity docs [done]; ADR [UPDATED — `docs/memory-inventory.md`]; strategy [unchanged]; ops [unchanged].

## v0.2.150-alpha — audit A09: unified memory inventory (read-path) + ADR (2026-09-14)

**What shipped.** The read half of finding **A09** (legacy and scoped memory had incompatible read lifecycles): `GET /api/memory/ciphertexts` now returns a single owner-level inventory — the **scoped store** (`memstore.listAllForOwner`, covering semantic/procedural/conversation/episodic/project) **plus** the flat identity/intents/panic kind dirs (and the legacy flat semantic/procedural dirs for read-back compatibility). Previously the activation enumeration read only the flat kind dirs, so a memory approved into the scoped store was invisible to unlock — that gap is closed. Each scoped entry carries `{ kind, d_tag, ciphertext, class, scope, sha256, integrity_ok }`, never plaintext. The frontend `decryptEntries` now carries a scoped entry's `d_tag` forward when the decrypted payload is a plain fact object (not a full Nostr event), so scoped memories round-trip their d-tag into the unlock cache.

**ADR.** `docs/memory-inventory.md` records the decision: scoped store = single durable source of truth for memory classes; identity (30092), destructive intents (30096), and the panic key (30097) stay flat and owner-level by design (single-writer/cold/double-sig semantics must not inherit quota/retention/dedupe). Privacy invariant unchanged: ciphertext at rest, browser decrypts, AI memory stays approval-gated.

**Tests.** Frontend 1848 → **1850** (+2: scoped d-tag carry-forward for plain-object payloads, and full-event d-tag wins over entry metadata). Agent unchanged at **578**.

**Version markers bumped.** 0.2.149 → 0.2.150-alpha (all four).

**Update-All checklist.** Code+tests [done]; version markers [done]; continuity docs [done]; ADR [ADDED — `docs/memory-inventory.md`]; strategy [unchanged]; ops [unchanged].

**Remaining (staged):** write-path collapse (route `/api/memory/store` facts/skills into the scoped store, then drop the flat facts/skills dirs) and naming identity/intents as intentionally excluded from portability export.

## v0.2.149-alpha — audit A10: bundle verification binds the exact imported item set (2026-09-14)

**What shipped.** Closes audit finding **A10** (bundle verification did not bind the full imported item set). `agent/lib/portability.mjs` `verifyBundle` previously matched imported items against the signed manifest by `project/class/d-tag/ciphertext-hash` only — omitting **item kind** and **bot scope** — and required no bijection/count match; import then consumed `it.kind` from the unsigned body. A genuinely signed manifest therefore still verified after altering a body item kind (30094→30095), dropping all body items, or injecting a mismatched item. The fix introduces a canonical per-item identity key (`bot_id`, project, class, kind, d-tag, sha256) computed for **both** the signed manifest and the unsigned body, and requires an exact 1:1 set binding — rejecting count mismatch, duplicates (either side), extra/unlisted items, and any kind/bot-scope divergence. Verification stays default-deny; import still quarantines (never auto-activates).

**Tests.** Agent 572 → **578** (+6: altered kind, altered bot scope, omission, duplicate, extra item, reordered-valid-set-still-verifies). Frontend unchanged at **1848**.

**Version markers bumped.** 0.2.148 → 0.2.149-alpha (all four).

**Update-All checklist.** Code+tests [done]; version markers [done]; continuity docs [done]; ADR [unchanged — no architecture change, verification hardening]; strategy [unchanged]; ops [unchanged].

## v0.2.148-alpha — audit A13/A14/A15: NPC delivery contracts + public-work bounds (2026-09-14)

**What shipped.** The reliability-contracts wave for the public greeter. **A13** — `routstr-discovery.mjs` no longer wraps the kind-38421 filter in `[{...}]`; it now passes the bare filter object `SimplePool.subscribeMany` actually expects (the same shape `npc-bridge.mjs` already documented), so live relay announcements stop being silently rejected. **A14** — `sendReply` no longer maps `pool.publish([url], wrap)` per URL and `allSettled`-over-the-outer-arrays (which fulfilled immediately and counted every relay as accepted); it publishes once to the relay set and settles the returned promise array, so rejections are observed and the fan-out count is real. **A15** — public-mode work is bounded: `createRateLimiter` now caps its per-sender bucket map (`maxBuckets` + stale-window eviction), inbound plaintext is truncated to `maxInputChars`, an in-memory `replayTtlMs` dedupe drops a re-delivered/re-wrapped gossip (`rumor.id`) so it isn't inferred+replied twice, and a drop-when-full semaphore (`maxConcurrent`) bounds concurrent handleEvent jobs. The two-voice boundary and fail-closed allowlist are untouched.

**Tests.** Agent 566 → **572** (+6: bare-filter shape, promise-array flatten, bucket cap, input cap, replay dedupe, concurrency bound). Frontend unchanged at **1848**.

**Version markers bumped.** 0.2.147 → 0.2.148-alpha (all four).

**Update-All checklist.** Code+tests [done]; version markers [done]; continuity docs [done]; ADR [unchanged — no architecture change, bounds are additive]; strategy [unchanged]; ops [unchanged — installer/env unchanged].

## v0.2.147-alpha — OWNER-UI close-out: retire the `/v1` adapter + `hermes-owner` brain (2026-09-14)

**What shipped.** The headless `hermes-owner` brain and the loopback `/v1`
OpenAI adapter are retired. The owner voice is now the Continuum agent itself
(console `POST /api/chat` → chat skill → model-router), so a separate vanilla
Hermes owner brain and its `/v1` bridge are dead weight. Removed
`agent/core/openai-adapter.mjs` + its registration in `agent/index.mjs` + the
`openai_adapter` config default (`agent/core/config.mjs`) + the
`openai_adapter` block in `agent/config.example.yaml` + the
`agent/test/openai-adapter.test.js` test; deleted `ops/install-hermes-owner.sh`,
`ops/hermes-owner/`, and `ops/test/install-hermes-owner.test.sh`. **Preserved:**
the two-voice boundary and the isolated `hermes-npc` greeter + nap-bridge; the
NPC installer already provisions Ollama itself, so no shared dependency was
lost. Updated `docs/hermes-two-voice.md` (owner = agent, NPC = greeter),
`docs/hermes-dashboard-auth.md`, `docs/project-store-trust.md`,
`torii-continuum-strategy.md`, `ops/README.md`, and the NPC installer headers.

**Tests.** Agent 586 → **566** (removed 20 openai-adapter cases). Frontend unchanged at **1848**. NPC installer shell test 22/22.

**Version markers bumped.** 0.2.146 → 0.2.147-alpha (all four).

**Update-All checklist.** Code+tests [done]; version markers [done]; continuity docs [done]; ADR [UPDATED — `docs/hermes-two-voice.md` owner-voice reframe]; strategy [UPDATED — two-voice section + OWNER-UI-4 note]; ops runbook + NPC installer headers [done].

## v0.2.146-alpha — OWNER-UI-5: Perplexity-like chat polish (2026-09-13)

**What shipped.** The chat dock reads as a clean thread instead of an avatar-and-bubble chat. Removed the per-turn "you"/"AI" avatar chrome (`src/chat.js` now emits a single bubble), and restyled `src/styles/chat.css`: assistant turns are flat text with no border/background (clean reading flow), user turns are right-aligned tinted pills, and the thinking indicator aligns with the assistant text. The conversation log stays an accessible live region (`role="log"` + `aria-live="polite"`). New `src/chat-polish.test.js` pins the no-avatar/flat-assistant treatment. **This closes OWNER-UI-1..5 — the owner interface now lives wholly in Continuum's own console.**

**Tests.** Frontend 1845 → **1848** (+3 chat-polish). Agent unchanged at **586**.

**Version markers bumped.** 0.2.145 → 0.2.146-alpha (all four).

**Update-All checklist.** Code+styles+tests [done]; version markers [done]; continuity docs [done]; ADR [unchanged]; strategy [unchanged — OWNER-UI-5 already enumerated].

## v0.2.145-alpha — OWNER-UI-4: retire the Hermes owner dashboard (2026-09-13)

**What shipped.** Continuum's console is now the sole owner interface; the bolted-on third-party Hermes Web Dashboard is retired. Removed the `/hermes/` launcher link + `iconHermes()` from the sidebar (`src/shell.js`), deleted the dashboard's install surface (`.github/workflows/install-hermes-dashboard.yml`, `ops/nginx/hermes.conf`, `ops/systemd/torii-hermes-dashboard.service`, `ops/hermes-dashboard.md` runbook), and marked `docs/hermes-dashboard-auth.md` RETIRED with a pointer in `docs/hermes-two-voice.md`. **Unchanged:** the two-voice boundary, the headless `hermes-owner` brain, and the `/v1` openai-adapter spine ("launch Hermes from within Continuum" stays possible through the headless brain). New `src/shell-hermes-retired.test.js` pins the removal.

**Tests.** Frontend 1846 → **1845** (−3 removed hermes-link, +2 retirement guard). Agent unchanged at **586**.

**Version markers bumped.** 0.2.144 → 0.2.145-alpha (all four).

**Update-All checklist.** Code+tests [done]; version markers [done]; continuity docs [done]; ADR [UPDATED — `docs/hermes-dashboard-auth.md` → RETIRED, `docs/hermes-two-voice.md` dashboard note]; strategy [unchanged — OWNER-UI-4 already enumerated].

## v0.2.144-alpha — hotfix: agent boot crash (2026-09-13)

**What shipped.** v0.2.143-alpha took the live agent down with a 502: a `const { reply, actions }` destructure inside `/api/chat` shadowed the Fastify `reply` parameter (a SyntaxError) that shipped because `node --test` never loads the entry point. Renamed the binding (`replyText`). Added `agent/test/syntax-guard.test.js` — a `node --check` guard over `index.mjs` + `skills/*.mjs`, the two blind spots no test imports transitively — so a syntax regression can never again reach the deploy. Agent 585 → **586**.

**Version markers bumped.** 0.2.143 → 0.2.144-alpha (all four).

**Update-All checklist.** Code+tests [done]; version markers [done]; continuity docs [done]; ADR [unchanged]; strategy [unchanged].

## v0.2.143-alpha — OWNER-UI-3: the agent write bridge (2026-09-13)

**What shipped.** The owner AI can now create/update milestones + todos straight from chat, and the project panels update live from the single shared document. New `agent/lib/store-events.mjs` mints todos (30081) + milestones (30080) in the exact client event shape, so an agent-written record is indistinguishable from one added by hand. New `agent/lib/store-actions.mjs` (`extractStoreActions`) parses a fenced `store` JSON block from the model's reply — allowlist verbs only, bounded titles/slugs, fence stripped from the visible reply. `projectstore.mjs` gains `addTodo`/`toggleTodo`/`addMilestone`/`setMilestoneStatus`/`applyAction` (default-deny: a write to an unknown project slug is refused). `/api/chat` now applies the model's actions in-process and returns `store_writes`; the chat skill carries a short always-on instruction teaching the model the protocol; the client re-hydrates the store when a turn reports writes so panels re-render live.

**Tests.** +15 agent (`store-events` 3, `store-actions` 7, `applyAction` 5); +2 frontend (`store-bridge`). Agent 570 → **585**; frontend 1844 → **1846**.

**Version markers bumped.** `package.json`, `agent/package.json`, both `package-lock.json`: 0.2.142 → 0.2.143-alpha.

**Update-All checklist.** Code+tests [done]; version markers [done]; continuity docs [done]; ADR [unchanged — the OWNER-UI-2 trust model governs the write bridge; no new decision]; strategy [unchanged].

## v0.2.142-alpha — OWNER-UI-2: server-backed shared store (2026-09-13)

**What shipped.** Replaced the browser-localStorage store with a single server-resident, encrypted-at-rest document shared by the UI and (next) the agent. New `agent/lib/projectstore.mjs` (`createProjectStore`) holds the full event document (projects/milestones/todos/board/files/members/routstr) and persists it via the existing `secretstore.mjs` (AES-256-GCM, HKDF-keyed from `session_secret`) — a cold disk shows only ciphertext, and a `session_secret` rotation fails closed to empty. `agent/index.mjs` gains admin-gated `GET`/`PUT /api/store` (whole-document read/replace). `src/data/store.js` keeps localStorage as the instant in-browser cache (and the demo build's only store) but now mirrors every mutation to the server and hydrates the authoritative copy on boot + sign-in. New ADR `docs/project-store-trust.md` records the one named exception to the no-key invariant (the store is server-side-encrypted, not client-sealed, because the agent must write it for OWNER-UI-3).

**Tests.** +5 agent (`projectstore.test.js`: ciphertext-on-disk, replace→load round-trip, rotated-secret fail-closed, shape sanitizer); +3 frontend (`store-server.test.js`: mirror/hydrate wired + session-gated + localStorage kept). Agent 565 → **570**; frontend 1841 → **1844**.

**Version markers bumped.** `package.json`, `agent/package.json`, both `package-lock.json`: 0.2.141 → 0.2.142-alpha.

**Update-All checklist.** Code+tests [done]; version markers [done]; continuity docs [done]; ADR [ADDED — `docs/project-store-trust.md`]; strategy [unchanged — OWNER-UI-2 already enumerated; trust model now codified in the ADR].

## v0.2.141-alpha — OWNER-UI-1: client sealing + session history/delete UI (2026-09-13)

**What shipped.** Second half of OWNER-UI-1 — the client side of the sealed session layer, completing milestone 1. New `src/session-crypto.js` (`sealSession`/`unsealSession`/`sanitizeMessages`: the browser NIP-44-seals each session as `{v, threadKey, messages}`, with `threadKey` riding inside the ciphertext so threads restore losslessly). New `sessionIdFor` in `chat-threads.js` maps a thread key to the server's slug-id grammar. `src/data/agent.js` gains `listSessions`/`readSession`/`saveSession`/`deleteSession` over the admin-gated `/api/sessions` routes. The chat dock (`src/chat.js`) now persists threads to the server best-effort — greeting-only threads are skipped (no empty-session spam), seal/network failures never break the dock, and server data is hydrated over the localStorage copy on mount. New `src/views/sessions.js` (`/sessions` route + sidebar entry) lists the owner's sessions (non-secret id + timestamp + size) and deletes any behind a `confirm()`, with no decrypt and no signer needed.

**Tests.** +16 frontend: `session-crypto.test.js` (+10: round-trip + threadKey, receiver-binding, foreign/corrupt rejection, missing-deps) and `views/sessions.test.js` (+6: label mapping + no-decrypt / confirm-gated / empty-state source-structure guards). Frontend 1825 → **1841**.

**Version markers bumped.** `package.json`, `agent/package.json`, both `package-lock.json`: 0.2.140 → 0.2.141-alpha.

**Update-All checklist.** Code+tests [done]; version markers [done]; continuity docs [done]; ADR [unchanged — trust model still `agent/lib/crypto.mjs`, no key material on the box]; strategy [unchanged — OWNER-UI-1 now complete, OWNER-UI-2 remains].

## v0.2.140-alpha — OWNER-UI-1: sealed session store + /api/sessions (2026-09-13)

**What shipped.** First slice of the owner-console consolidation: a server-side session store that moves owner chat sessions off browser `localStorage` and onto the agent under the same trust model as MEMORY-1. New `agent/lib/sessions.mjs` (`createSessionStore`) stores, per owner, one NIP-44-v2 ciphertext blob per session (`memory/owners/<ownerHex>/sessions/<id>.enc`) plus a minimal non-secret index (`id`, `created_at`/`updated_at`, `bytes`, `sha256`); the browser NIP-44-seals each session (title + messages live inside the blob), so the agent never sees plaintext at rest and never holds a key. Safety mirrors `memstore.mjs`: ownerHex is 64-hex, session ids are validated slugs, every resolved path re-checks containment (no traversal/IDOR), writes are atomic (temp+rename), payload is capped at NIP-44's 65535 bytes, and per-owner session count is quota-bounded. `agent/index.mjs` gains admin-gated routes: `GET /api/sessions` (list metadata), `POST /api/sessions` (`{id, ciphertext}` upsert), `GET /api/sessions/:id` (ciphertext, sha256-verified), `DELETE /api/sessions/:id` (unlink + index entry + audit).

**Tests.** New `agent/test/sessions.test.js` (+9): round-trip, idempotent replacement (created_at preserved), update-order sort, unlink on delete, unsafe-id rejection, empty/oversized rejection, tamper detection, session-count quota, cross-owner isolation. Agent suite 565/565.

**Version markers bumped.** `package.json`, `agent/package.json`, both `package-lock.json`: 0.2.139 → 0.2.140-alpha.

**Update-All checklist.** Code+tests [done]; version markers [done]; continuity docs [done]; ADR [unchanged — trust model already codified in `agent/lib/crypto.mjs` ("no key material on the box")]; strategy [unchanged — already carries OWNER-UI-1..5].

## v0.2.139-alpha — Hermes runtime chunks: blank Chat/System tabs fixed (2026-09-13)

**What shipped.** Fixed the blank screen on Hermes's **Chat** / **System** / **Sessions** / **Docs** tabs. Root cause: Hermes's SPA is built with `base: "/"`, so its **lazy-loaded route chunks** are resolved by the bundler at **runtime** as root-relative `/assets/<name>-<hash>.js|.css|.woff2` — `X-Forwarded-Prefix` only rewrites the static `index.html` and the `__HERMES_BASE_PATH__` used for `/api/*`, never the runtime chunk loader. Those chunk requests landed on the launcher's `/assets/` tree and 404'd, so the lazy routes never mounted. `ops/nginx/hermes.conf` now adds a regex location (`~ ^/assets/.+\.(js|css|woff2)$`) that **proxies** `/assets/*` to Hermes on loopback and falls back to the launcher on Hermes 404 (`proxy_intercept_errors` + `error_page 404 = @torii_launcher_assets`). It proxies rather than serving `web_dist` directly because that tree sits under the `0700` `hermes-owner` home, which nginx (www-data) cannot traverse. Static chunks carry no secrets (the session token is injected only into the gated index.html), so the `/assets/` route is intentionally ungated; the `/hermes/` index and every `/api/` call stay Nostr-session-gated. Verified live: Hermes chunks return `200` with correct MIME, launcher assets still `200`, unknown files still `404`.

**Tests.** N/A (nginx fragment only; validated with `nginx -t` + live curl).

**Version markers bumped.** `package.json`, `agent/package.json`, both `package-lock.json`: 0.2.138 → 0.2.139-alpha.

**Update-All checklist.** Code + tests [n/a — no app code; nginx config validated `nginx -t` + live]; version markers [done]; continuity docs [done]; ADR [unchanged — `docs/hermes-dashboard-auth.md` design intact; this corrects its over-broad "SPA honours X-Forwarded-Prefix" claim in the runbook]; strategy [skipped].

## v0.2.138-alpha — Continuum launcher opens Hermes at /hermes/ (2026-09-13)

**What shipped.** The Continuum sidebar now carries a **Hermes** entry under a new **Apps** section that opens the same-origin Hermes dashboard at `/hermes/` — full-page navigation to the sibling app (not an internal hash route), so the operator launches the owner brain from within Continuum with no second login: the `/hermes/` nginx gate re-checks the current Continuum Nostr session. `src/shell.js` renders a non-hash `<a href="/hermes/">` (which `navClickTarget` leaves to the browser) gated on `isAgentConfigured()` so it never appears in the `/demo` mockup, with `aria-label="Open Hermes (owner brain)"`. Added `src/shell-hermes-link.test.js` (3 source-structure assertions: absolute `/hermes/` path vs `#/hermes`, the configured-install gate, and the accessible label).

**Tests.** Frontend `vitest run` **1825/1825** (66 files); `npm run build` clean.

**Version markers bumped.** `package.json`, `agent/package.json`, both `package-lock.json`: 0.2.137 → 0.2.138-alpha.

**Update-All checklist.** Code + tests [done]; version markers [done]; continuity docs [done]; ADR [unchanged — `docs/hermes-dashboard-auth.md` governs the `/hermes/` design, no change]; strategy [skipped].

## v0.2.137-alpha — Hermes passwordless loopback behind the Nostr gateway (2026-09-13)

**What shipped.** Reverted the subdomain + `basic_auth` design (HERMES-DASHBOARD-2) to the correct model. Hermes now runs passwordless on loopback (no `dashboard.public_url`, no `basic_auth`) and is mounted at a same-origin `/hermes/` path, gated by the operator's Continuum Nostr session via nginx `auth_request`. Confirmed by live-read that Hermes's SPA honours `X-Forwarded-Prefix` (rewrites `/assets/*`/`/fonts/*`/`/favicon.ico` and injects `window.__HERMES_BASE_PATH__`), reversing the earlier "path mount impossible" conclusion. Proved the WS hand-off live: loopback Host + stripped Origin (CORS is a localhost/127.0.0.1 regex) + a URL-safe hex `?token=` session token (`HERMES_DASHBOARD_SESSION_TOKEN`) → `/api/ws` + `/api/pty` return `101` through nginx. Live-discovered and fixed the `+` token bug — a base64 token's `+` decodes to a space in `?token=`, yielding `token_mismatch`, so the token must be hex. Removed the subdomain vhost + cert + `basic_auth` + `dashboard-password`. No agent/frontend JS changed; the `hermes.chiefmonkey.art` A record is no longer needed.

**Live.** Hermes flipped passwordless (loopback root `200`); the `/hermes/` fragment installed in `/opt/torii/nginx-fragments/` (unauth → `302` → `/continuum/`); WS/PTY round-trip proven through nginx.

**Version markers bumped.** `package.json`, `agent/package.json`, both `package-lock.json`: 0.2.136 → 0.2.137-alpha.

**Update-All checklist.** Code + tests [n/a — ops/docs only]; version markers [done]; continuity docs [done]; ADR [updated — docs/hermes-dashboard-auth.md supersedes HERMES-DASHBOARD-2]; strategy [skipped — no strategy change].

## v0.2.136-alpha — cert-check fix (install false-negative on existing cert) (2026-09-13)

**What shipped.** Live-running the idempotent install exposed a real flake: `/etc/letsencrypt/live` is mode `0700` (root-only), so the workflow's unprivileged `[[ -f ]]` cert checks returned false on a valid existing cert — certbot ran (`--keep-until-expiring` → "no action"), then the fallback check also false-negatived and the install exited 1. Both checks are now `sudo test -f`, and the challenge-only vhost is only built when the cert is genuinely absent (so a re-run no longer tears down the 443 block into a transient HTTPS outage). Re-ran the workflow green end-to-end against the live VPS. No agent/frontend change.

**Version markers bumped.** `package.json`, `agent/package.json`, both `package-lock.json`: 0.2.135 → 0.2.136-alpha.

**Update-All checklist.** Code + tests [n/a — ops only]; version markers [done]; continuity docs [done]; ADR [unchanged]; strategy [skipped].

## v0.2.135-alpha — Hermes dashboard subdomain + basic_auth (HERMES-DASHBOARD-2) (2026-09-13)

**What shipped.** Retired the `/hermes/` path mount. Hermes's v0.21.x SPA ignores `X-Forwarded-Prefix` for its root-relative login form (`/auth/password-login`) and asset chunks (`/assets/`), and the June-2026 hardening makes any non-loopback `dashboard.public_url` require a Hermes auth provider that can't be disabled — so a path mount 404s on login and the Chat tab can't load. The dashboard now serves at the root of `hermes.chiefmonkey.art`, gated by Hermes's own `dashboard.basic_auth`, with the process still loopback-only (127.0.0.1:9119) and nginx a plain reverse proxy. Rewrote `install-hermes-dashboard.yml` to configure via `hermes config set` (dot-notation keys) + `hermes config path`/`env-path` (no hand-edited YAML, no internal `hash_password` module), generate credentials idempotently (password to a 0600 file, `HERMES_DASHBOARD_BASIC_AUTH_SECRET` reused on re-run), preflight DNS, issue the cert, and verify + rollback. Added `docs/hermes-dashboard-auth.md` (decision + rejected alternatives); updated `ops/hermes-dashboard.md`, `ops/nginx/hermes.conf`, `ops/systemd/torii-hermes-dashboard.service`, and the `docs/hermes-two-voice.md` section.

**Live.** The dashboard was cut over to the subdomain + basic_auth on the VPS during this work (login + Chat/pty WebSocket round-trip verified end to end). No agent/frontend code changed.

**Version markers bumped.** `package.json`, `agent/package.json`, both `package-lock.json`: 0.2.134 → 0.2.135-alpha.

**Update-All checklist.** Code + tests [n/a — ops/docs only, no agent/frontend change]; version markers [done]; continuity docs [done]; ADR [done — `docs/hermes-dashboard-auth.md`]; strategy [skipped — no direction change]; Start9 packaging [deferred — separate follow-on].

## v0.2.134-alpha — Hermes installer idempotency hardening (2026-09-12)

**What shipped.** `install_hermes()` in both `ops/install-hermes-owner.sh` and `-npc.sh` gated on `command -v hermes` (wrapper presence), so a broken Hermes venv (Nous bad-interpreter #21457 — the wrapper resolves but `~/.hermes/hermes-agent/venv/bin/python` is gone) was silently skipped on reinstall. The gate is now `hermes_runs()` → `hermes --version`, so a vanished venv is detected and re-installed. This closes the exact "the idempotent installer would wrongly skip" gap the parallel session's Repair runbook documented — that session also landed `install-hermes-dashboard.yml` + the Repair section (PRs #160–162) without a version bump.

**Tests.** ops shell suites 18→**19** (owner) and 21→**22** (npc): +1 source-lock each asserting the install gate probes `hermes --version` via `hermes_runs` rather than `command -v hermes` (the real probe needs runuser + a live venv, so the gate's shape is locked at source). Agent/frontend unchanged.

**Version markers bumped.** `package.json`, `agent/package.json`, both `package-lock.json`: 0.2.133 → 0.2.134-alpha.

**Live + follow-up (2026-09-12).** The broken owner venv was repaired on the VPS (backup `.env`/`state.db`/`profiles`/config → remove broken runtime → Nous reinstall → `hermes --version` v0.21.2, `owner` profile intact). Continuum deployed to v0.2.134 (main == tag == VPS). Dashboard installed + gated: systemd unit active on loopback 9119, nginx snippet at server level, `/hermes/` unauth → 302 → `/continuum/`. Live-discovered + fixed a bug in `install-hermes-dashboard.yml` (PR #164, workflow-only, no version bump): its nginx discovery matched nested `location /continuum/assets/`, double-inserting the snippet and failing `nginx -t`; now anchored on the `include /opt/torii/nginx-fragments/*.conf;` server-level line.

## v0.2.133-alpha — audit A02/A03 wallet durability (2026-09-11)

**What shipped.** The two funds-durability findings. **A02** — `checkMintQuote` no longer writes `minted:true` before `mintProofsBolt11`/persistence (which left a crash window reporting success with no proofs). Proofs are now persisted FIRST, then the marker flips; the `ISSUED` branch recovers proofs idempotently (`mintProofsBolt11` is NUT-04-idempotent by quote id) instead of marking minted without them. **A03** — `writeProofs` is now atomic-and-durable (temp + fsync + rename, no torn JSON), and a per-wallet async mutex (`withMutationLock`) serialises every read-modify-write (receive / send / mint-append / rollback / markSpent), with idempotent-by-`proofKey` dedupe on append.

**Tests.** agent 555→**556**: +1 concurrency (25 simultaneous receives retain all 25 sats), ISSUED test updated to assert recovery re-mint, +1 cached-result-never-double-counts. Full `node --test` green.

**Version markers bumped.** `package.json`, `agent/package.json`, both `package-lock.json`: 0.2.132 → 0.2.133-alpha.

**Update-All checklist.** Code + tests [done]; version markers [done]; markers not present [n/a]; continuity docs [done]; strategy [skipped]; ADR [skipped — no architecture change].

## v0.2.132-alpha — audit A25 encrypted-store health (2026-09-11)

**What shipped.** `lib/secretstore.mjs` gains `health()` — decrypts every stored secret under the current key and reports `undecryptable` names (a rotated `session_secret` fails each GCM tag). Admin-only `GET /api/health/secrets` in `index.mjs` exposes `{ ok, count, undecryptable }` (names only). This is the encrypted-store health the Suite rotation hold needs, distinct from HTTP health/login. Matching Suite change shipped separately (v0.9.12).

**Tests.** agent 554→**555**: +1 rotation-flips-records-to-undecryptable.

**Version markers bumped.** `package.json`, `agent/package.json`, both `package-lock.json`: 0.2.131 → 0.2.132-alpha.

**Update-All checklist.** Code + tests [done]; version markers [done]; continuity docs [done]; strategy [skipped]; ADR [skipped].

## v0.2.131-alpha — audit A05 end-to-end deadlines + A08 quota delta (2026-09-11)

**What shipped.** Two audit findings. **A05** — `ollama.mjs`, `routstr-provider.mjs`, `project-sources.mjs`, `release-check.mjs` each cleared their request timer right after headers arrived, so a slow response *body* ran outside the deadline (reproduced for Ollama: a 10 ms timeout let a 61 ms body succeed). The timeout is now armed through body consumption (cleared in a `finally`), and an abort during body read surfaces as `timeout`/`UPSTREAM_TIMEOUT` rather than bad JSON. **A08** — `memstore.mjs` `put()` skipped every quota check on replacement, so a 5-byte item was replaced by 100 bytes under a 10-byte cap. Replacement quota is now enforced on the signed byte delta (`byteLen − prevSize`), so a growing replacement is rejected and a shrinking one still lands.

**Tests.** agent 552→**553** (+1 A05 slow-body regression, `{ timeout: 2000 }` guard; +1 A08 growing/shrinking replacement already in 552). Full `node --test` green.

**Version markers bumped.** `package.json`, `agent/package.json`, both `package-lock.json`: 0.2.130 → 0.2.131-alpha.

**Update-All checklist.** Code + tests [done]; version markers [done]; `src/config.js VERSION`/`sw.js`/`regression-check`/`index.html`/`MVP_APPROVAL_STATE`/`NEXT_ACTION_STATE` [n/a — not present]; continuity docs `progress`+`todo`+`handoff` [done]; strategy [skipped — no strategy change]; ADR [skipped — no architecture change].

## v0.2.130-alpha — audit funds/privacy batch (A01 + A04 + A06 + A07) (2026-09-11)

**What shipped.** Four audit findings in the funds/privacy correctness slice. **A01** — `model-router.mjs` now honours the allowlisted `strategy` override (`KNOWN_STRATEGIES` + `turnStrategy`), so a caller-supplied `strategy: local` can no longer silently become a paid remote call; `openai-adapter.mjs` threads `strategy: modelPick.strategy`. **A06** — `satsFor()` clamps provider-derived `estimateSatsForModel` to the configured `max_sats_per_request` and rejects non-finite/negative catalog prices; `chat()` reserves a total turn allowance, halts on terminal (non-retryable) failure before paying more candidates, and reports `sats_reserved` across all attempts (not just success spend). **A04** — private memory/draft writes and their parent dirs now use 0600/0700 instead of umask-default 0644 (`reflect.mjs`, `index.mjs`, `seed-drafts.mjs`). **A07** — quota/export enumeration now uses the canonical `validProjectSlug` predicate (which includes `_global`), so `_global` memory no longer vanishes from export and quota totals.

**Tests.** agent 550→**551** (+1 A06 clamp regression). Full `node --test` green.

**Version markers bumped.** `package.json`, `agent/package.json`, both `package-lock.json`: 0.2.129 → 0.2.130-alpha.

**Update-All checklist.** Code + tests [done]; version markers [done]; markers not present in this repo [n/a]; continuity docs [done]; strategy [skipped]; ADR [skipped — all are bug fixes, no architecture change]. **VPS** deployed from the tag (`1b4b7a5`) — VPS == tag == main.

## v0.2.129-alpha — audit destructive-test fix (install-hermes tmp fixtures) (2026-09-11)

**What shipped.** `ops/test/install-hermes-{owner,npc}.test.sh` no longer `rm -rf /home/hermes-*`; installers honour `HERMES_{OWNER,NPC}_HOME` override; tests use `mktemp` fixtures. Both green (16/19 passing).

**Version markers bumped.** `package.json`, `agent/package.json`, both `package-lock.json`: 0.2.128 → 0.2.129-alpha.

**Update-All checklist.** Code + tests [done]; version markers [done]; continuity docs [done]; strategy [skipped]; ADR [skipped].

## v0.2.128-alpha — continuity-doc backfill (NAP-BRIDGE-4→8 + HERMES-DASHBOARD) (2026-09-11)

**What shipped.** `torii-continuum-{todo,progress,handoff}.md` were backfilled from the Space mirror to close a silent drift: they had stopped being committed around v0.2.113 (NAP-BRIDGE-3), so NAP-BRIDGE-4 through NAP-BRIDGE-8 (v0.2.114–v0.2.124), the Hermes Web Dashboard slices (v0.2.125/v0.2.126), and the paused noticeboard intent-gating backlog note existed only in the Space mirror, never in the repo. This release restores them so the git history is the single source of truth again. **Docs only — no code change**: agent 546/546 and frontend 1822/1822 are untouched and remain green.

**Version markers bumped.** `package.json`, `agent/package.json`, both `package-lock.json`: 0.2.127-alpha → 0.2.128-alpha.

**Update-All checklist.**
- Code + tests: [n/a] no code change.
- Version markers: [done] both `package.json` + both lockfiles.
- `src/config.js VERSION` / `public/sw.js CACHE_VERSION` / `tools/regression-check.mjs` / `index.html` labels / `MVP_APPROVAL_STATE.json` / `NEXT_ACTION_STATE.json`: [n/a] not present in this repo.
- Continuity docs: [done] `torii-continuum-todo.md`, `torii-continuum-progress.md`, `torii-continuum-handoff.md` backfilled and now byte-synced with the Space mirror. `torii-continuum-strategy.md` skipped — already in sync.
- ADR: [n/a] no architecture change.

## v0.2.127-alpha — audit append O(1) + queue recovery (2026-09-11)

**What shipped.** `agent/lib/audit.mjs` appends no longer re-read the whole log. Previously `append()` called `lastHash()` and `seqCount()`, each of which read the entire JSONL, so append cost grew with history (twice per append); and the `tail` promise chain had no rejection recovery, so one failed append poisoned every later append. The recovered tail (last hash + sequence) is now cached in memory (read once on first append, or re-read after a failure invalidates the cache), and the internal continuation is separated from each caller's rejected promise so a failed append can never poison the queue.

**Tests.** `agent/test/audit.test.js` 6→11 (+5): a rejected append does not poison the queue; a transient write failure recovers cleanly; a benchmark asserts the log is read exactly once across 50 appends (O(1) appends — `verify()` still reads the whole chain once); a fresh instance resumes the chain; a fresh instance fails closed on a corrupt tail. Full agent `node --test` **546/546** green.

**Version markers bumped.** `package.json`, `agent/package.json`, both `package-lock.json`: 0.2.126-alpha → 0.2.127-alpha.

**Update-All checklist.**
- Code + tests: [done].
- Version markers: [done] `package.json`, `agent/package.json`, both lockfiles.
- `src/config.js VERSION` / `public/sw.js CACHE_VERSION` / `tools/regression-check.mjs` / `index.html` labels / `MVP_APPROVAL_STATE.json` / `NEXT_ACTION_STATE.json`: [n/a] not present in this repo.
- Continuity docs: [done] `torii-continuum-progress.md` (this entry) + `torii-continuum-todo.md` + `torii-continuum-handoff.md`. `torii-continuum-strategy.md` skipped — no strategy change.
- ADR: [skipped] no architecture change.

## v0.2.126-alpha — Hermes Web Dashboard operator-side wiring (nginx + systemd) (HERMES-DASHBOARD-1) (2026-09-11)

**What shipped.** PR #152 (merge-committed, tagged `v0.2.126-alpha`) adds the operator-side wiring that mounts the Hermes Web Dashboard at `/hermes/` behind the Continuum admin session, building on the v0.2.125 auth primitive. Purely additive ops artifacts, no application code: `ops/nginx/hermes.conf` (`location /hermes/` gated by `auth_request` to the agent's `GET /api/auth/session`, `/api/pty` WebSocket upgrade, 302 → `/continuum/` on 401), `ops/systemd/torii-hermes-dashboard.service` (loopback `hermes dashboard` as `hermes-owner`, `__HERMES_BIN__` placeholder), `ops/hermes-dashboard.md` (apply + verify runbook). The `__Host-` cookie is host-locked to the apex origin, so the dashboard must stay on `/hermes/` (a subdomain would never receive the cookie).

**Surfaces touched.** three new `ops/` files only. Version 0.2.125 → 0.2.126-alpha (repo convention: every merged change bumps + tags to keep `main == tag`); no code, no tests.

**Deploy.** NOT done — merged + tagged only (VPS still on v0.2.124). Next: deploy v0.2.126-alpha via torii-suite, then install/enable the unit + nginx fragment and run the four verify-at-implementation checks.

## v0.2.125-alpha — Hermes Web Dashboard auth primitive: session cookie + /api/auth/session (HERMES-DASHBOARD-1) (2026-09-11)

**What shipped.** PR #151 (merge-committed, tagged `v0.2.125-alpha`) adds the one primitive needed to gate Nous Research's first-party Hermes Web Dashboard at `/hermes/` behind the Continuum admin session. Continuum auth was Bearer-only, so nginx `auth_request` (which forwards a browser-auto-sent credential) could not gate a separate same-origin SPA. `agent/index.mjs` now registers `@fastify/cookie` (parse-only); `POST /api/auth/verify` + `/refresh` success set an HttpOnly/Secure/SameSite=Lax `__Host-torii_session` cookie mirroring the bearer (expires in step with the token clock); new `POST /api/auth/logout` clears it; new `GET /api/auth/session` is the read-only 200/401 `auth_request` target accepting cookie OR bearer. `requireAdmin` is unchanged (bearer-only). Frontend `logout()` fires a best-effort cookie-clear POST. ADR in `docs/hermes-two-voice.md`.

**Surfaces touched.** `agent/index.mjs`, `agent/package.json` (+`@fastify/cookie`), `agent/test/auth-cookie.test.js` (new, +8), `src/data/agent.js` + `src/data/agent.test.js` (+1), `docs/hermes-two-voice.md`, package.json/agent/package.json + both lockfiles. Version → 0.2.125-alpha.

**Deploy.** NOT done — merged + tagged only. Operator-side wiring prepared (uncommitted): `ops/nginx/hermes.conf`, `ops/systemd/torii-hermes-dashboard.service`, `ops/hermes-dashboard.md` (runbook + verify checklist).

## v0.2.124-alpha — noticeboard publish surface + deterministic budget-clamp test (NAP-BRIDGE-8) (2026-09-10)

**What shipped.** Two items, one PR (#150, squash-merged, tagged `v0.2.124-alpha`). (1) The flaky `provider-budget-clamp` test is root-caused and fixed: `createRoutstr` threads an injectable `deps.now` clock into `createBudget` (the model-router pattern), and the minimum-slice test freezes the boundary with `now: () => 0` — the real-wall-clock race that failed ~1/15 is gone. (2) The Continuum **draft→approve→sign→publish** surface for the noticeboard. `noticeboard-contract.mjs` is the single source of `NOTICEBOARD_KIND`/`NOTICEBOARD_D` (+ kinds/cap), re-exported by `npc-bridge` so read and write can't drift. Pure `noticeboard.mjs` (`normalizeNotices`/`composeNoticeboard`) builds the unsigned kind-30078 `d="noticeboard"` event — no key, no signing, no relay. `POST /api/noticeboard/draft` (admin-gated, rate-limited) validates and writes `noticeboard.draft.json` (event + `_relay` + `_proposed_at`) to the pending shelf, returning `{file,event,relay}`. The **Noticeboard** view (`/noticeboard` route + sidebar, agent client + `relay-publish` WebSocket helper) composes notices, reviews the rendered board, signs via NIP-07 in-browser (no nsec on the VPS), publishes the signed event to `noticeboard.relay` (config.yaml → `NOTICEBOARD_RELAY` → `wss://relay.chiefmonkey.art`), and discards the draft on success. Shelf metadata is stripped before signing — the signer sees exactly `{kind,content,created_at,tags}`. Nakama keeps **no** publish path.

**Surfaces touched.** `agent/core/noticeboard-contract.mjs` + `agent/core/noticeboard.mjs` (new), `npc-bridge.mjs` (re-export), `agent/index.mjs` (route), `agent/config.example.yaml`, `agent/core/routstr.mjs` + `agent/test/provider-budget-clamp.test.js` (clock fix), `agent/test/noticeboard.test.js` (+5), `src/data/agent.js`, `src/lib/relay-publish.js` + `src/views/noticeboard.js` (new), `src/views/noticeboard-structure.test.js` (+8), `src/shell.js`, `src/main.js`, `docs/nap-bridge-live-feed.md` (status → publish surface implemented). Version → 0.2.124-alpha.

**Tests.** agent 528→**533**, frontend 1813→**1821**, ops 46.

**Deploy.** DONE — torii-suite `install-continuum.sh` ran with `TORII_CONTINUUM_REF=v0.2.124-alpha`: frontend rebuilt + `current` flipped to release `20260910T122808Z-1674832`, agent checked out + restarted, registry → 0.2.124-alpha. Verified: agent `/api/health` → 0.2.124-alpha, `https://chiefmonkey.art/continuum/` → 200, built bundle contains the Noticeboard view. VPS == tag == `main` HEAD (`1674832`).

## v0.2.122 + v0.2.123-alpha — read-only noticeboard read path (NAP-BRIDGE-8) (2026-09-10)

**What shipped.** The three noticeboard decisions were settled and the Nakama read path built, deployed, and enabled. Settled: kind `30078` + `d="noticeboard"`, author = operator npub; the operator publishes (draft→approve→sign); in-memory 60s cache. `npc-bridge.mjs` gained pure `parseNoticeboard`/`formatNotices`/`createNoticeboardCache` and an optional `getNoticeboard` dep appended to the system turn (a fetch failure degrades to "answer without notices", never drops the reply). `npc-gateway.mjs` reads `NPC_NOTICE_AUTHOR`/`NPC_NOTICE_TTL_MS`, fetches the operator's latest 30078 under a 5s timeout. v0.2.123 adds `normalizePubkeyHex` so `NPC_NOTICE_AUTHOR` accepts hex **or npub1**. Nakama still has **no publish path**.

**Surfaces touched.** `npc-bridge.mjs`, `npc-gateway.mjs`, `agent/test/npc-bridge.test.js` (+7), `install-nap-bridge.sh`, `nap-bridge/.env.example`, `install-nap-bridge.test.sh` (+4), `docs/nap-bridge-live-feed.md` (status → decided + implemented). Version → 0.2.123-alpha.

**Tests.** agent 521→**528**, frontend **1813/1813**, ops 42→**46**.

**Deploy.** DONE — VPS pulled to `v0.2.123-alpha`; `NPC_NOTICE_AUTHOR=npub1a3um269…` set; both restarted; startup logs "noticeboard enabled (author ec79b568…)". **Remaining:** the operator publish surface (not built).

## v0.2.121-alpha — lore refined + read-only noticeboard spec (2026-09-10)

**What shipped.** Two non-code items. (1) `ops/nap-bridge/TORII_LORE.md` refined against the actual design — open-travel heartbeat gateway (not a peer handshake), NIP-07 identity, per-request AI value, two-zone structure, future items clearly marked. (2) New spec `docs/nap-bridge-live-feed.md` for the read-only world noticeboard: a single NIP-33 replaceable event (kind 30078, `d=noticeboard`) signed by the operator, read on-demand by Nakama. Nakama never publishes. Spec only — not built. Also filled the first world's `WORLD.md` (deployed to VPS profile; durable reference at `torii-quest-world.md` in the file repo).

**Surfaces touched.** `ops/nap-bridge/TORII_LORE.md` (rewritten), `docs/nap-bridge-live-feed.md` (new). No code, no tests. Version markers → 0.2.121-alpha.

**Deploy.** DONE — VPS pulled to `v0.2.121-alpha`; `WORLD.md` (filled) + `TORII_LORE.md` (refined) placed in the profile dir; both services restarted; agent health `0.2.121-alpha`.

## v0.2.120-alpha — Nakama lore layer (world + metaverse knowledge) (NAP-BRIDGE-7) (2026-09-10)

**What shipped.** Nakama now loads two static knowledge layers beyond its SOUL — `WORLD.md` (this owner's world) and `TORII_LORE.md` (shared Torii metaverse) — combined into the system prompt. This makes each Nakama an expert in its owner's world + the metaverse, still on free local inference with **no paid tokens and no Nostr traffic at all** (pure local files).

**Surfaces touched.** `npc-bridge.mjs` (`buildSystemPrompt(soul, world, lore)` stacks the layers with `## This world` / `## Torii metaverse` section markers, skipping empties), `npc-gateway.mjs` (reads optional `NPC_WORLD_FILE`/`NPC_LORE_FILE`, loads both, passes the combined context as the bridge's soul), `ops/nap-bridge/TORII_LORE.md` (curated shared lore: worlds/nodes, gateway protocol, identity, nap-zone, value, player actions — new), `ops/nap-bridge/WORLD.md.example` (per-owner template — new), `install-nap-bridge.sh` (renders the two env vars with defaults; seeds both files on first install only, never overwriting edits), `ops/nap-bridge/.env.example` (synced).

**Security note.** The lore layer adds no publish surface — Nakama emits nothing; it only reads local files into its prompt, so this slice cannot be spam or leak anything.

**Tests.** Agent `node --test` **520→521** (+1 `buildSystemPrompt`). Frontend `vitest run` **1813/1813**. `install-nap-bridge.test.sh` **39→42** (+3 world/lore env assertions). `bash -n` + `shellcheck` clean.

**Version markers bumped.** 4 package files → 0.2.120-alpha.

**Deploy.** DONE — pulled `/apps/continuum/agent/repo` to `v0.2.120-alpha`, placed `TORII_LORE.md` + seeded `WORLD.md` template into `/home/hermes-npc/.hermes/profiles/npc/`, wired `NPC_WORLD_FILE`/`NPC_LORE_FILE`, restarted both services; agent health `version 0.2.120-alpha`.

## v0.2.119-alpha — open Nakama to the public (NPC_PUBLIC) (NAP-BRIDGE-6) (2026-09-10)

**What shipped.** Nakama can now run in **public mode**: `NPC_PUBLIC=1` admits every authenticated sender and ignores the allowlist — the per-sender rate limit (NAP-BRIDGE-5) becomes the only throttle. Default stays fail-closed (allowlist required), so opening up is an explicit opt-in, never an accident. The greeter remains fully isolated (no router / owner memory / Cashu float), so "public" means public *persona*, not public *secrets*.

**Surfaces touched.** `npc-bridge.mjs` (access gate → `!cfg.public && !isSenderAllowed(...)`; public skips the allowlist), `npc-gateway.mjs` (reads `NPC_PUBLIC`, passes `public` into cfg; startup guard only refuses an empty allowlist when public is off), `install-nap-bridge.sh` (renders `NPC_PUBLIC` default 0; allowlist validator conditional; `render_env` `${NPC_ALLOWLIST:-}` fixes a `set -u` unbound-var crash on the public path; post-install hint reflects public mode).

**Security note.** Public + the NAP-BRIDGE-5 rate limit is the intended pair — admit everyone, bound the cost. The gift-wrap decrypt stays the only per-message cost an attacker can force; inference never runs for a rate-limited sender.

**Tests.** Agent `node --test` **518→520** (+2: public admits with empty allowlist; public still rate-limits). Frontend `vitest run` **1813/1813**. `install-nap-bridge.test.sh` **34→39** (+5 NPC_PUBLIC default/override/public-no-allowlist/help). `bash -n` + `shellcheck` clean.

**Version markers bumped.** 4 package files → 0.2.119-alpha.

**Deploy.** DONE — pulled `/apps/continuum/agent/repo` to `v0.2.119-alpha`, set `NPC_PUBLIC=1` in the greeter `.env`, restarted `torii-nap-bridge` + `continuum-agent`; agent health reports `version 0.2.119-alpha`.

## v0.2.118-alpha — per-pubkey Nakama spam rate limit (NAP-BRIDGE-5) (2026-09-10)

**What shipped.** Nakama is rate-limited per sender pubkey, checked BEFORE inference. Its inference is free (local `llama3.2:1b`) so a spammer can never spend AI credits — but flooding DMs can still peg the host CPU and slow replies for everyone. The limiter bounds that: a sender gets `maxPerWindow` replies per fixed window; the first over-limit message earns a single throttle notice; the rest drop silently until the window resets.

**Surfaces touched.**

1. `agent/core/npc-bridge.mjs` — new pure `createRateLimiter({ windowMs, maxPerWindow, now })` (in-memory, per-pubkey, fixed window, injectable clock). A gate in `handleEvent` runs AFTER the allowlist check and BEFORE inference; over-limit senders get one `RATE_LIMIT_NOTICE` (itself pre-inference, so even the notice is rate-limited). Extracted the rumor→seal→wrap→publish path into a shared `sendReply` used by both the normal reply and the throttle notice.
2. `agent/npc-gateway.mjs` — reads `NPC_RATE_WINDOW_MS` (default 60000) and `NPC_RATE_MAX_PER_WINDOW` (default 6), passes them via `cfg.rateLimit`; invalid/absent values fall back inside the limiter.
3. `ops/install-nap-bridge.sh` — renders the two env vars with defaults; header + security-posture docs updated.

**Security note.** Pre-inference: the expensive local `chat()` never runs for an over-limit sender. A spammer can still force the decrypt (the standing sender-anonymity cost) but can never force inference or more than one throttle notice per window. No change to the paid Kami path, which stays per-player on the player's own float.

**Tests.** Agent `node --test` **513→518** (+4 pure-limiter cases +1 end-to-end throttle case asserting `chat` does NOT re-run and exactly one notice publishes). Frontend `vitest run` **1813/1813**. `install-nap-bridge.test.sh` **30→34** (+2 default-env +2 override assertions). `bash -n` + `shellcheck` clean.

**Version markers bumped.** `package.json`, `agent/package.json`, both `package-lock.json`: 0.2.117-alpha → 0.2.118-alpha.

**Deploy.** DONE — pulled `/apps/continuum/agent/repo` to `v0.2.118-alpha` (was 5 versions behind at `v0.2.113-alpha`), added `NPC_RATE_WINDOW_MS=60000` / `NPC_RATE_MAX_PER_WINDOW=6` to the greeter `.env`, restarted `torii-nap-bridge` + `continuum-agent`. Both active; agent health reports `version 0.2.118-alpha`. The limiter fired immediately on the restart re-delivery burst (the operator's own allowlisted key → 6 allowed + 1 throttle notice + 11 silent drops, one-off and self-corrected), proving it is live.

## v0.2.117-alpha — single fallback model everywhere; drop model tier-guide debt (NAP-BRIDGE-4-SIMPLIFY) (2026-09-10)

**What shipped.** The Ollama fallback is now **one model** — `llama3.2:1b` — for every skill (chat and reflect alike), with the multi-model tier-guide and per-skill overrides removed. The operator's call: a fallback + Nakama should be light, fast, simple and small, not a config surface with six models and a separate bigger `reflect` model.

**Surfaces touched.**

1. `agent/config.example.yaml` — dropped the 6-entry tier guide and the `models:` per-skill block (`chat`/`reflect`); now a single `model: "llama3.2:1b"` with a short advisory comment (incl. the qwen3 thinking-mode warning).
2. `agent/core/ollama.mjs` — doc comment simplified to the single-model config. (The `modelForSkill` mechanism stays, so an operator *can* still override per skill, but the shipped default is one model.)
3. `agent/README.md` — tier-guide table replaced with a "Single fallback model" paragraph; config example + `ollama pull` line updated to `llama3.2:1b`.
4. `ops/ansible/` — `group_vars/all.yml.example` (`ollama_pull_models` → `llama3.2:1b`, `ollama_chat_model` → `llama3.2:1b`, removed `ollama_reflect_model` + the qwen2.5:7b reflection-tier comment); `roles/continuum/templates/config.yaml.j2` (single `model`, no `models:` overrides); `site.yml` (summary string).

**Trade-off noted.** The offline `reflect` skill now uses the tiny `llama3.2:1b` too, so offline reflection quality drops. It's not the fallback chatbot and only runs offline on demand, so this is the accepted simplicity trade.

**Tests.** Agent `node --test` **513/513**, frontend `vitest run` **1813/1813**, `install-hermes-owner`/`-npc`/`-nap-bridge` all pass, `bash -n` clean. No new tests — config-default simplification, no behaviour surface added.

**Version markers bumped.** `package.json`, `agent/package.json`, both `package-lock.json`: 0.2.116-alpha → 0.2.117-alpha.

**Deploy.** Live owner config already reads `model:"llama3.2:1b"`; collapsed `reflect` override to `llama3.2:1b` and removed the unused `qwen3:0.6b` model off the VPS (~522 MB reclaimed). Greeter `.env` already `llama3.2:1b`.

## v0.2.116-alpha — fix owner-agent Ollama fallback (qwen3 thinking-mode) (NAP-BRIDGE-4-OWNER-FALLBACK) (2026-09-10)

**What shipped.** The owner agent's Ollama *fallback* (`agent/core/ollama.mjs`, driven by `config.yaml` `ollama.model`) had the exact same qwen3 thinking-mode bug fixed for the greeter in NAP-BRIDGE-4 — every qwen3 model returns empty `content` over `/v1/chat/completions`, so an `ollama_only`/`ollama_first` operator (or a `routstr_first` turn that degrades) got silence instead of a reply.

**Surfaces touched.**

1. `agent/config.example.yaml` — `ollama.model` + `models.chat` `qwen3:0.6b` → `llama3.2:1b`; tier guide rewritten with a `llama3.2:1b` (RECOMMENDED) entry and an explicit note that qwen3 models are unusable over the `/v1` fallback. `reflect` stays `qwen2.5:7b` (non-thinking).
2. `agent/core/ollama.mjs` — code-level fallback `llama3.2:3b` → `llama3.2:1b`; **new defensive guard** so a reasoning-only response (empty `content` + non-empty `reasoning`) returns a loud, actionable `upstream_empty` error naming the thinking-mode cause and pointing at a non-thinking model — instead of the generic "empty completion" that sent the operator chasing a phantom timeout.
3. `ops/install-hermes-owner.sh` — `OLLAMA_MODEL` default `qwen3:4b` → `llama3.2:1b` (the owner installer's pulled model, also wrong tier per the standing "4b too slow on 8 GB" note), + header/help/doc comments.
4. `agent/npc-gateway.mjs` — code-level fallback `NPC_MODEL || 'qwen3:4b'` → `llama3.2:1b`. This was a leftover landmine from NAP-BRIDGE-4: the installer sets `NPC_MODEL` so it rarely triggered, but a manual run without the `.env` would have fallen back to the broken qwen3:4b.

**Tests.** Agent `node --test` **513/513** (+1 new `ollama-request-shape.test.js` case asserting the reasoning-only response surfaces an `upstream_empty` error that names the cause and the remedy). Frontend `vitest run` **1813/1813** (64 files). `ops/test/install-hermes-owner.test.sh` **16/16** (qwen3:4b expectation strings → llama3.2:1b), `install-hermes-npc.test.sh` 19/19, `install-nap-bridge.test.sh` 30/30. `bash -n` + `shellcheck -S error` clean.

**Version markers bumped.** `package.json`, `agent/package.json`, both `package-lock.json`: 0.2.115-alpha → 0.2.116-alpha.

**Deploy.** Live owner agent `config.yaml` `ollama.model`/`models.chat` still read `qwen3:0.6b` — updated to `llama3.2:1b` and the agent restarted (see ship report). Model already present on the VPS from the greeter fix (no re-pull).

## v0.2.115-alpha — greeter named Nakama + fix silent-inference (NAP-BRIDGE-4) (2026-09-10)

**What shipped.** Two changes, both greeter-facing.

1. **Identity: the greeter is now named *Nakama*** (comrade, companion, fellow). `ops/hermes-npc/SOUL.md.example` and the inline `render_soul_md()` in `ops/install-hermes-npc.sh` both gained the line *"Your name is Nakama — comrade, companion, fellow. You will never invent or adopt another name."* — binding the name explicitly so the model no longer free-associates an identity (it had invented "Kyrios").

2. **Inference: default greeter model `qwen3:0.6b` → `llama3.2:1b`.** Root cause of the greeter going silent: every `qwen3` model over Ollama's OpenAI-compat `/v1/chat/completions` surface emits its entire reply into the `reasoning` field and returns an empty `content` string (qwen3's mandatory thinking scratchpad). The nap-bridge treats empty `content` as `UPSTREAM_EMPTY`, surfaced in the journal as `no reply from inference unreachable`. **Verified empirically on the live VPS:** the `chat_template_kwargs: {enable_thinking:false}` and `think:false` toggles are both IGNORED over `/v1/chat/completions` (they only work over Ollama's native `/api/chat`), so the *only* verified fix that keeps the existing `/v1/chat/completions` endpoint is switching to a **non-thinking** model. `llama3.2:1b` (~1.3 GB, non-thinking) replied to a direct probe in **2.1 s** where qwen3:0.6b returned empty.

**Surfaces touched.** `ops/install-nap-bridge.sh` (`NPC_MODEL` default + header comment documenting why qwen3 is no longer valid); `ops/install-hermes-npc.sh` (`OLLAMA_MODEL` default qwen3:4b → llama3.2:1b for a single coherent greeter model, + header/help + the SOUL heredoc); `ops/hermes-npc/SOUL.md.example`.

**Tests.** `ops/test/install-nap-bridge.test.sh` **30/30** (default-model assertion updated); `ops/test/install-hermes-npc.test.sh` **19/19** (+1 New assertion that the SOUL names itself Nakama; all `qwen3:4b` expectation strings updated to `llama3.2:1b`). Agent `node --test` **512/512**, frontend `vitest run` **1813/1813** (64 files), `bash -n` + `shellcheck -S error` clean.

**Version markers bumped.** `package.json`, `agent/package.json`, both `package-lock.json`: 0.2.114-alpha → 0.2.115-alpha. Version is derived dynamically in the SPA (`appVersion()` reads `package.json`); no hardcoded stamp to change.

**Follow-on flagged (NOT done here — separate surface):** the **owner** agent's Ollama *fallback* (`agent/core/ollama.mjs`, driven by `config.yaml` `ollama.model: "qwen3:0.6b"`) hits the exact same qwen3 thinking-mode empty-content bug over `/v1/chat/completions`. It defaults to `routstr_first` so Ollama is only the degraded path, but any operator who runs `ollama_only`/`ollama_first` with a qwen3 model will see the same silence. Fix is the same model-swap (or teaching `ollama.mjs` to use `/api/chat` + `think:false`). Left out of this slice to keep scope on the greeter; queued as NAP-BRIDGE-4-OWNER-FALLBACK.

## v0.2.114-alpha — nap-bridge auto-defaults NPC_RELAYS to relay.<TORII_DOMAIN> (NAP-BRIDGE-DEFAULT-RELAY-1) (2026-09-10)

**What shipped.** `ops/install-nap-bridge.sh` now derives `NPC_RELAYS` from `TORII_DOMAIN` when unset: `NPC_RELAYS="wss://relay.${TORII_DOMAIN}"`. Explicit `NPC_RELAYS=` still wins. Matches the torii-suite v0.9.8-alpha default (subdomain relay). An operator installing the whole stack in one shot with only `TORII_DOMAIN` set now gets a working NIP-17 gateway pointed at their own sovereign relay — no more "which relay?" cliff.

**Fail-closed behavior preserved.** When both `NPC_RELAYS` and `TORII_DOMAIN` are unset, the installer still exits non-zero with the same FATAL message pattern (test 5 still green). Only the derived case is new.

**Tests.** `ops/test/install-nap-bridge.test.sh` **30/30** (28 pre + 2 new for the `TORII_DOMAIN`-derived path). Agent `node --test` **512/512**, frontend `vitest run` **1813/1813**, `npm run build` clean.

**Version markers bumped.** `package.json`, `agent/package.json`, both `package-lock.json`: 0.2.113-alpha → 0.2.114-alpha.

**Update-All checklist.**

- Code + tests: [done] installer default-derive + 2-test regression + full suites green.
- Version markers: [done] `package.json`, `agent/package.json`, both `package-lock.json`.
- `src/config.js VERSION`: [n/a] not present in this repo.
- `public/sw.js CACHE_VERSION`: [n/a] not present.
- `index.html` labels: [n/a].
- `tools/regression-check.mjs EXPECTED_VERSION`: [n/a] not present.
- Dashboard data: [n/a].
- `MVP_APPROVAL_STATE.json`: [n/a].
- `NEXT_ACTION_STATE.json`: [n/a].
- Continuity docs: progress (this file, done), todo (updated), handoff (updated); strategy unchanged (this is a defaults-only slice).
- ADRs: [none] no architecture change; the installer contract still says NPC_RELAYS wins.
- GitHub: PR to be merged squash on `main`; tag `v0.2.114-alpha` cut from that merge.
- VPS: no code deploy required — operator's `/home/hermes-npc/.nap-bridge/.env` already has an explicit `NPC_RELAYS=wss://relay.chiefmonkey.art`, which continues to take priority. Fresh installs pick up the default automatically.

**Follow-on / paired work.** Shipped alongside `torii-suite` v0.9.8-alpha (SUITE-RELAY-SUBDOMAIN-1), which provisions the `relay.<TORII_DOMAIN>` vhost + cert in `install-nostr-git.sh` and adds DNS preflight for the subdomain in `bootstrap.sh`. The two slices together turn the manually-configured `wss://relay.chiefmonkey.art` on the live VPS into the default operator experience.

---

## v0.2.113-alpha — NAP-BRIDGE-3 wire-shape fix + gateway keepalive + greeter model default (2026-09-09)

**What shipped.** Three hot-patches that were proven live on the VPS during the NAP-BRIDGE-3 round-trip work now roll up into a proper slice, tests, and docs.

**Fix 1 — subscribeMany filter shape (`agent/core/npc-bridge.mjs`).** nostr-tools `SimplePool.subscribeMany(relays, filter, params)` takes a BARE filter object as arg 2. NAP-BRIDGE-3 v0.2.112-alpha was passing `[{ kinds:[1059], '#p':[greeterHex] }]`, which serialised on the wire as `["REQ","sub:1",[{...}]]` — every relay strfry/damus/nos.lol/nostr.band/primal/wine/snort/wellorder/nostrplebs tested rejected with `bad req: provided filter is not an object`. The greeter appeared "subscribed" but received zero events. Fix drops the outer array wrap. Reproduced end-to-end on the operator's own strfry (own-relay stack landed alongside; see suite-side slice below): before-fix subscription returned 0 events; after-fix a spy WebSocket saw all 5 queued gift wraps delivered and the gateway processed them.

**Fix 2 — gateway keepalive (`agent/npc-gateway.mjs`).** Node's event loop needs at least one active handle to stay alive between gift-wrap events. The websocket connections opened by `SimplePool` are not sufficient on their own — a socket-only process can exit as soon as `bridge.start()` resolves. Added `const keepAlive = setInterval(() => {}, 60_000);` — the cheapest active handle; cleared on SIGINT/SIGTERM. Deliberately NOT `await new Promise(() => {})`: Node 22 rejects an unsettled top-level await with exit code 13, which is exactly the symptom we hit on the VPS before hot-patching.

**Fix 3 — greeter model default (`ops/install-nap-bridge.sh`, `docs/nap-bridge-1.md`, `ops/test/install-nap-bridge.test.sh`).** Default `NPC_MODEL` was `qwen3:4b` (2.5 GB, ~0.7 t/s on the 8 GB no-swap VPS — replies took 4+ minutes and exceeded Node's default 300s headers timeout, surfacing as `no reply from inference unreachable`). New default `qwen3:0.6b` (~522 MB, 3 t/s, replies in seconds). Documented that larger models are opt-in for hosts with the RAM + t/s budget. Owner-side Continuum config remains `qwen3:4b` in `ops/README.md` (Routstr-primary; Ollama is the degraded fallback there, not the primary).

**Tests.** New `agent/test/npc-bridge-wire.test.js` (+2 tests) spies on the pool and asserts the filter argument's runtime shape is a bare object (`!Array.isArray(filter)`), and that manually stringifying `[filter]` yields a well-formed JSON array whose sole element is a plain object. A future refactor that re-introduces the array wrap turns this test red. Agent `node --test` **512/512** green (was 464 pre-slice; +2 new + 46 from the parallel v0.2.108–v0.2.112 slices already merged). Frontend `vitest run` **1813/1813** green (64 files). `ops/test/install-nap-bridge.test.sh` **28/28** green (env default updated). `npm run build` clean (44 modules, 191.77 kB / gzip 59.93 kB).

**Version markers bumped.** `package.json`, `agent/package.json`, both `package-lock.json` files: 0.2.112-alpha → 0.2.113-alpha.

**Update-All checklist.**

- Code + tests: [done] three fixes + 2-test regression harness + full suites green.
- Version markers: [done] `package.json`, `agent/package.json`, both `package-lock.json`.
- `src/config.js VERSION`: [n/a] not present in this repo.
- `public/sw.js CACHE_VERSION`: [n/a] not present.
- `tools/regression-check.mjs EXPECTED_VERSION`: [n/a] not present.
- `index.html` labels: [n/a] no version label in the shipped HTML entry.
- `MVP_APPROVAL_STATE.json` / `NEXT_ACTION_STATE.json`: [n/a] not present.
- Continuity docs: [done] `torii-continuum-progress.md` (this entry), `torii-continuum-todo.md` (NAP-BRIDGE-3-FIXES-1 added + marked DONE), `torii-continuum-handoff.md` (next-boot line updated). `torii-continuum-strategy.md` skipped — no strategy change.
- ADR: [skipped] no architecture change; the fix reverts a wrong wire shape to what nostr-tools's contract already required.
- GitHub: PR to main + tag → handled below.

**Follow-on (separate torii-suite slice, not this repo).** `install-nostr-git.sh` should provision `nginx` + certbot for `relay.<domain>` on operators who want an own-relay by default; `install-nap-bridge.sh` should default `NPC_RELAYS` to the operator's own relay URL if that relay is up. Own-relay path proved this session (strfry on `127.0.0.1:7777`, nginx WebSocket-proxy at `wss://relay.chiefmonkey.art`, cert via `certbot --webroot`, kind-10050 inbox event published on the own relay only). Deferred to a torii-suite PR.

---

## v0.2.107-alpha — remove third-party AI-agent hosting refs; keep Continuum sovereign (2026-09-08)

**What shipped.** DOCS-PPLX-PURGE-1: audit and remove every reference to a third-party AI-agent hosting environment from Continuum source and docs. The operator's directive: Continuum runs sovereign on the operator's own VPS — nothing referenced to that third party in any doc, and no runtime dependency on it. 82 hits across 40 files fixed.

**Source changes.** `.env.production.example`, `agent/config.example.yaml`, `agent/core/model-router.mjs`, `agent/scripts/seed-drafts.mjs`, `ops/nginx/continuum.conf.template`, `README.md`, `agent/README.md`, `ops/README.md`, `src/data/agent.js`, `src/styles/{chat,layout,pages,theme}.css`, `src/views/{dashboard,landing}.js`, `vite.config.js`. The stale `*.pplx.app` CORS allowlist in the agent is removed; example configs, docs, and dashboard/landing copy replace hosted-preview URLs with the sovereign VPS pattern (`https://chiefmonkey.art` for this repo's operator; generic "operator's own VPS" in reusable templates). GitHub remote references switched to `github.com/ChiefmonkeyArt/torii-continuum` (agent access via the `github` credential).

**Doc changes.** `docs/handoff.md` and `torii-continuum-handoff.md` deploy chapters rewritten: the sequence is now PR to main → tag the merge → deploy that tag → verify `VPS == tag == main HEAD`. Hard-constraint #6 rewritten around generic strict-proxy cookie stripping (Continuum's own nginx or a downstream operator's) rather than a specific third-party proxy. Hard-constraint #7 rewritten around operator-controlled providers only (Routstr / Ollama), removing every reference to a hosted credential proxy. "Perplexity-style composer" UI-vocabulary refs in `src/styles/chat.css`, `torii-continuum-progress.md`, and `torii-continuum-todo.md` neutralised to "floating composer".

**Preserved (intentionally).** `preview-assets/onboarding-v0.1.*` (frozen historical onboarding pages) left as-is — rewriting them would either be dishonest to the historical record or break their integrity. This is Option B from the pre-work review.

**Tests.** Frontend `vitest run` **1813/1813** green (64 files). Agent `node --test` **464/464** green. `npm run build` clean (44 modules, `dist/assets/index-*.js` 191.77 kB / gzip 59.93 kB).

**Version markers bumped.** `package.json`, `agent/package.json`, both `package-lock.json` files: 0.2.106-alpha → 0.2.107-alpha.

**Update-All checklist.**

- Code + tests: [done] source cleanup + full suite green.
- Version markers: [done] `package.json`, `agent/package.json`, both `package-lock.json`.
- `src/config.js VERSION`: [n/a] this repo has no such file (dashboard reads the version from `package.json` at build time).
- `public/sw.js CACHE_VERSION`: [n/a] not present.
- `tools/regression-check.mjs EXPECTED_VERSION`: [n/a] not present.
- `MVP_APPROVAL_STATE.json` / `NEXT_ACTION_STATE.json`: [n/a] not present.
- Continuity docs: [done] `torii-continuum-todo.md`, `torii-continuum-progress.md`, `torii-continuum-handoff.md`. `torii-continuum-strategy.md` skipped — no strategy change.
- ADR: [skipped] no architecture change.
- GitHub: PR to main + tag → handled below.

**Deployed 2026-09-08** via the suite installer (`install-continuum.sh`, `TORII_CONTINUUM_REF=v0.2.107-alpha`): VPS now runs 0.2.107-alpha end-to-end (agent `current: 0.2.107-alpha`, frontend serving `index-BD2wGCS1.js` from `/apps/continuum/current`), matching tag `v0.2.107-alpha` → `8683ec1` → main. `OLLAMA_MODELS` was unset, so the installer pulled `qwen3:0.6b` (the current default). **Lesson recorded** (see handoff deploy-trap note): the frontend is served from the `current` release symlink, not the checkout, so a manual in-checkout build yields a mixed-version state; the installer is the correct deploy path.

---

## v0.2.106-alpha — Ollama fallback tune-up + qwen3:0.6b swap (2026-09-05)

**What shipped.**

- `agent/core/ollama.mjs` now sends `keep_alive: -1` and `options.num_ctx: 4096` on every `/v1/chat/completions` request, both overridable via `cfg.ollama.keep_alive` and `cfg.ollama.num_ctx`. Ollama's OpenAI-compat endpoint silently truncates at 4096 tokens without an explicit `options.num_ctx`, and defaults `keep_alive` to 5 minutes — so the router's fallback path was paying a 2–8s cold-start every time it degraded from Routstr. This closes both gaps in code so it survives Ollama restarts and doesn't require any systemd env changes (Ollama is not in the torii-admin-run allowlist).
- `agent/config.example.yaml` now defaults `ollama.model` and `ollama.models.chat` to `qwen3:0.6b`, adds first-class `keep_alive: -1` / `num_ctx: 4096` config knobs, and documents the qwen3 tier in the CPU sizing table. Rationale: qwen3:0.6b has the same disk/RAM footprint as qwen2.5:0.5b but scores 0.880 vs 0.640 on Mike Veerman's agent-loop tool-calling benchmark ([mikeveerman.be, Feb 2026](https://mikeveerman.be/blog/github-2026-02-06-tool-calling-benchmark/)), which is exactly the workload the chat skill exercises. This is a template swap only — the installer preserves existing live configs; VPS `agent/config.yaml` will need a separate targeted edit.
- New test file `agent/test/ollama-request-shape.test.js` (4 tests) locks in that `keep_alive` and `options.num_ctx` are always sent, that config overrides win, and that the endpoint path stays `/v1/chat/completions`. Prevents silent regression if a future refactor drops one of these fields. 464 agent tests green.

**Not yet deployed.** Suite-side PR (adds a `qwen3:0.6b` pull step to `install-continuum.sh`) is the deploy blocker; then live VPS `agent/config.yaml` needs `ollama.models.chat: qwen3:0.6b`, `OLLAMA_MODELS="qwen3:0.6b"` appended to `/opt/torii-suite/checkout/.env`, and `run-installer install-continuum.sh` to pull the model + apply.

## v0.2.105-alpha — Routstr Core v0.1.0 provider discovery (2026-09-05)

`api.routstr.com` is decommissioned (Routstr shipped Core v0.1.0), so the hard-coded
endpoint + pinned `deepseek-v3.2` model 404'd, and the emergency `ollama_first` strategy
504'd on the CPU-only `qwen2.5:0.5b`. Reworked the client to discovery-driven routing:
`core/routstr-discovery.mjs` finds providers via Nostr kind-38421 announcements (base URL in
the `u` tag) plus an operator-pinned bootstrap list, fetches each provider's `GET /v1/models`
catalog (with `sats_pricing`), and `chat()` routes to the cheapest provider for the requested
model with failover. A stale pinned model degrades to the cheapest available model instead of
a 404. Payment stays stateless `X-Cashu`; the best-effort reclaim path moved
`/v1/wallet/refund` → `/v1/balance/refund`. 460 agent tests pass.

## v0.2.103-alpha — release-artifact fast path for VPS upgrades (2026-08-05)

One slice, OPS-ARTIFACT-1. **Not deployed from the subagent** — the parent hands the operator the deploy command block. Ops/deployment work only; no app-facing changes.

- **Problem.** Every unattended VPS upgrade re-cloned the frontend repo, ran `npm ci` (dev deps) + `vite build`, then ran a second `npm ci --omit=dev` for the agent — all on the target VPS itself. On the resource-constrained "chiefmonkey" server this commonly took 20-35 minutes per upgrade, dominated by dependency-graph resolution and disk I/O across hundreds of packages on a constrained shared vCPU, not by the actual application code changing.
- **Design.** Release artifacts are now built and verified in CI (`.github/workflows/release-artifact.yml`, triggered on `v*.*.*`/`v*.*.*-*` tag push): a single tarball containing the production `dist/` SPA build, the agent source, and the agent's **production-only** `node_modules` (`npm ci --omit=dev`), plus a `.sha256` checksum and a `MANIFEST.json` (tag, version, commit, build time, builder platform/node/npm, subtree hashes). `ops/lib/build-release-artifact.sh` enforces tag grammar, version alignment (root == agent == tag), portability (fails closed if any native `*.node` addon is ever introduced — today's deps are all pure JS), and secret exclusion (test/config.yaml/memory/ciphertexts/pending/.env* are never staged). The VPS-side `continuum` Ansible role (`ops/ansible/roles/continuum/tasks/main.yml`) now branches on `continuum_deploy_mode` (default `artifact`): it downloads the tag's release assets via `ops/deploy-unattended.sh`'s new `download_release_artifact()` (GitHub Releases API, atomic `.part`→`mv` writes, cache reuse), verifies the artifact with `ops/lib/artifact-verify.sh` / `continuum-adopt.sh artifact-verify` (checksum incl. checksum-filename-matches-tarball-basename, manifest tag/version match, required-contents check, no-secrets check — composite fail-closed), and extracts it directly into the existing atomic staging dir with `--strip-components=1`. **No `npm ci`, no `vite build`, run on the VPS in the default path.** Source-build remains as an explicit opt-in fallback (`continuum_deploy_allow_source_fallback: true` or `continuum_deploy_mode: source-build`) — both the Ansible role and the wrapper default to **false**, so any artifact problem (missing release, checksum/tag/manifest mismatch, non-default `continuum_vite_agent_url` mount) fails closed loudly rather than silently falling back to the 20-35 minute path. Everything downstream of staging population — atomic promote, health/version gate, rollback/rescue, disk retention, systemd/nginx registration — is completely unchanged; only how staging gets populated changed. `ops/ansible/site.yml`'s fact gathering was narrowed from the full default gather to `gather_subset: [min, date_time]` (the only facts anything in the playbook/role actually consumes), trimming unnecessary hardware/network probing on every run.
- **Security properties.** Checksum + manifest + tag + contents + no-secrets verification is fail-closed by default at both the wrapper and the Ansible-role level; a tampered tarball, a forged checksum-file, a wrong-tag manifest, or a missing asset are all rejected before promotion. The artifact never contains live state, config, or secrets — verified by an explicit assertion in the builder, not just by convention. CI builds the agent portion with a floating current Node 22.x (matching `agent/package.json`'s `engines.node >=22.4.0` floor — see the CI-fix note below for why the initial exact `22.4.0` pin was changed to floating) so the shipped `node_modules` ABI matches what ships to the VPS.
- **Migration.** Existing installations transition automatically: `continuum_deploy_mode` defaults to `artifact`, and if a target VPS has a non-default `continuum_vite_agent_url` (i.e. wasn't using the CI-baked default mount), the role fails closed to source-build rather than silently serving an artifact baked for the wrong mount path — no existing installation can silently receive a broken deploy.
- **Timing.** See `ops/artifact-fast-path-timing.md` for the full breakdown. Sandbox-measured artifact build: ~14s, 5.6 MB tarball; sandbox extraction ~0.12s, checksum ~0.02s — explicitly **not** representative of the constrained VPS. VPS-realistic derated estimate: download+verify+extract ≈30-90s, plus the unchanged tens-of-seconds of promote/health-gate/retention/Ansible overhead that already exists today → **a realistic end-to-end estimate of roughly 1-2.5 minutes**, plausibly up to ~3-4 minutes in a pessimistic network/disk scenario. This lands inside or near the task's 2-3 minute target; it has not been measured on the real chiefmonkey server (out of scope — no deploy was performed).
- **Tests (+72 this slice across 3 new files, plus 704 pre-existing ops tests re-confirmed passing).** `ops/test/release-artifact.test.sh` (27): builder success, verifier end-to-end acceptance, tampered-tarball rejection, forged-checksum-filename rejection, wrong-tag-manifest rejection, missing-tarball/checksum/manifest rejection, secret-injection rejection, incomplete-contents rejection, malformed-tag/version-misaligned-tag builder refusal, tag-grammar unit tests. `ops/test/deploy-artifact-mode.test.sh` (20): `artifact_repo_slug` parsing, `write_extra_vars` carrying the new artifact/mode/fallback fields as valid secret-free JSON, `download_release_artifact` happy path / checksum-tamper rejection / manifest-tag-mismatch rejection / missing-release rejection / missing-asset rejection / cache-reuse (no redundant network calls), and static assertions on `run_deploy`'s fail-closed wiring. `ops/test/continuum-role-artifact-path.test.sh` (25): Ansible YAML validity, artifact-mode defaults, both artifact and source-build task blocks present (fallback never removed), fail-closed guards for non-default mount / verification failure / implicit fallback, extraction gated strictly on `verify.rc == 0`, `continuum-adopt.sh` CLI wiring, and the narrowed-but-present `gather_subset`. Full frontend suite **1813/1813 pass** (64 files), agent suite **450/450 pass** (incl. `version-alignment.test.js` and `release-check.test.js`), full existing `ops/test/*.sh` suite (**704 tests across 9 pre-existing files**) all still pass with zero regressions. `shellcheck -S error` clean on all touched/new shell; `ansible-lint` shows zero new regressions vs. the `main` baseline (confirmed by diffing warnings against `git show main:...`).
- **Docs.** `ops/README.md` gained an artifact-mode architecture section and simple upgrade/recovery instructions; `torii-continuum-strategy.md`/`-todo.md`/`-handoff.md` updated for this slice.
- **CI, PR, merge, tag, release (added after the above was first written).** Two real Node-version bugs surfaced only once this slice's new GitHub Actions CI (`.github/workflows/ci.yml`) actually ran the existing suites for the first time (the repo had no CI before this PR): (1) `ci.yml`'s frontend job originally pinned exact `node-version: '22.4.0'`, which predates Node's stable unflagged `require(esm)` and broke jsdom's `html-encoding-sniffer` → `@exodus/bytes` (`type:module`) require chain — fixed by pinning the frontend job to Node 20 and floating the agent/release jobs to `'22'` (latest patch). (2) Three ops shell test files (`torii-final-cutover.test.sh`, `deploy-restart.test.sh`, `installer-preflight.test.sh`) had a pre-existing latent `grep <large-file> | head/tail` SIGPIPE-under-`pipefail` hazard, also never caught before this PR's CI — fixed with scoped `set +o pipefail`/`set -o pipefail` around the affected pipelines, stress-tested 15× with zero flakes after the fix. PR [#117](https://github.com/ChiefmonkeyArt/torii-continuum/pull/117) merged to `main` (merge commit `40d7ba5fb4863925e5ccb74fd376c17ba42dfa22`) after all 4 CI jobs passed clean. A third, narrower bug then surfaced only when the `v0.2.103-alpha` tag itself was pushed: `.github/workflows/release-artifact.yml`'s single job ran the frontend and agent test suites back-to-back under one shared Node 22 setup step, and Node 22+'s `navigator` global is a getter-only accessor (Node 20 has no built-in `navigator` at all) — breaking 9 pre-existing frontend test helpers that do `globalThis.navigator = window.navigator`. Fixed via PR [#118](https://github.com/ChiefmonkeyArt/torii-continuum/pull/118) (merge commit `0cd4d2f63bdfe66427ccfc2d3e8373c283461229`): split the release-artifact job into two `setup-node` steps, Node 20 for the frontend suite then Node 22 for the agent suite and the artifact build. The `v0.2.103-alpha` annotated tag was then (re)created against `0cd4d2f63bdfe66427ccfc2d3e8373c283461229` and pushed; the `release-artifact.yml` workflow ran clean and published all three assets (`torii-continuum-v0.2.103-alpha.tar.gz`, `.sha256`, `.manifest.json`) to the [GitHub Release](https://github.com/ChiefmonkeyArt/torii-continuum/releases/tag/v0.2.103-alpha) — independently re-downloaded and re-verified end-to-end (`artifact-verify.sh all` → `OK`; manifest commit field matches `0cd4d2f6…` exactly). **Still not deployed to the real server** — explicitly out of scope for both PRs.

## v0.2.102-alpha — clicking any project crashed the detail screen (2026-08-05)

One slice, CONT-PROJDETAIL-1. **Not deployed from the subagent** — the parent hands the operator the deploy command block.

- **Report.** Production v0.2.101-alpha: the Projects screen loaded, but clicking any project produced the fail-closed panel — *"This screen failed to load / Your session is still valid. Reloading usually clears this. / Route /projects/:slug"*.
- **Cause.** `src/views/projectHome.js` builds a demo-aware data source as the local `S` (`demoSource(opts, store)`) and correctly calls `S.milestonesFor(slug)`, `S.todosFor(slug)`, `S.filesFor(slug)` and `S.sessionsFor(slug)` throughout the view — except **line 87**, in the Overview strip's Sessions stat card, which called the bare identifier `sessionsFor(slug)`. `sessionsFor` is never imported as a named export in this file (only `import * as store from '../data/store.js'`, a namespace import, never destructured), so the call threw `ReferenceError: sessionsFor is not defined` the instant *any* project's Overview rendered. Every click on every project hit the identical line, which is why the production report was universal rather than intermittent. `git blame` traces the defect to commit `25fc752` (v0.2.98-alpha, CONT-NAVSYNC-1), which rewrote `projectHome.js` from scratch as part of unrelated router work; it shipped unnoticed through v0.2.99, v0.2.100 and v0.2.101 because no test in this repo exercised `renderProjectHome` by simulating a real project-card click or a direct route resolve — every existing view test either mounted a different screen or asserted on structure without triggering this code path.
- **Reproduction.** Booted the real app via JSDOM at the deployed base path `https://torii.test/continuum/#/projects/torii-bazaar`, with a seeded authenticated session (`continuum.session.v1`/`.exp.v1`/`.meta.v1`) and a realistic `continuum.v1` project store, and captured the exact stack: `ReferenceError: sessionsFor is not defined` at `projectHome.js:87:43`, surfaced through `main.js`'s `guarded()` route wrapper and `router.js`'s `resolve()`/`navigate()`, caught by `setRouteErrorHandler` in `main.js` and rendered as the reported panel — a byte-for-byte match to the production report, including the `/projects/:slug` route name.
- **Fix.** `src/views/projectHome.js:87`: `String(sessionsFor(slug).length)` → `String(S.sessionsFor(slug).length)`. This is the entire crash-critical change.
- **Hardening (scoped to what was verified to actually throw, not speculative).** `projectHome.js` falls back to `slug` when `p.content.name` is missing and to `'local'` when `p.content.source` is missing, rather than rendering literal `undefined`. `src/views/projects.js`'s list loop now skips (`continue`) any stored project record whose `content` object is missing entirely — previously `p.content.slug` on such a record threw `Cannot read properties of undefined (reading 'slug')` and took down the whole Projects list; now the malformed record is silently skipped and every valid sibling still renders. `src/data/store.js` and `src/demo/demo-fixtures.js` both hardened `getProject(slug)` from `state.projects.find((p) => p.content.slug === slug)` to `state.projects.find((p) => p && p.content && p.content.slug === slug)`, so a malformed record earlier in the array can no longer crash the lookup for a valid one later in it.
- **Investigated and confirmed not bugs (no changes made).** Slug decoding/encoding — `router.js`'s `toRegex()` plus `decodeURIComponent()` round-trips unusual slugs correctly (spaces, unicode, encoded slashes such as `%2F`), verified by direct regex testing against realistic hash paths; the browser's native `location.hash` setter auto-encodes non-ASCII/special characters on write, so `navigate()` interpolating a raw slug is not an encoding bug. Missing optional fields on milestones/todos/sessions/files (`status`, `title`, `index`, `note`, `text`, `kind`, `path`, `size`) do not throw — they render literal `"undefined"` text or produce a cosmetic `NaN` in a sort comparator, not a crash, so no changes were made there; the fix stays precise to the actual risk. `board.js`'s direct (non-demo) imports of `getProject`, `boardColumnsFor`, `cardsFor` and `todosFor` were already correct and needed no `S.`-prefix fix. The most recent release, v0.2.101-alpha (CONT-COVENANT-1), touched only genesis/constitution files and did not introduce or worsen this defect — confirmed via `git show --stat` — so this bug predates it by three releases.
- **Tests (+8 this slice).** New permanent suite `src/project-detail-crash.test.js`, `describe('project detail route (/projects/:slug) does not crash')`, 8 tests: opens a normal project by clicking its card from the Projects list; renders the Sessions stat correctly instead of throwing (the exact regression, asserts the stat text is `'1'`); opens a project whose optional fields (description/source/sourceUrl/tags) are missing; opens a project with an unusual mixed-case/space/unicode slug (`Torii Ünïcode Проект`) via direct hash navigation; shows a safe not-found state — not a crash — for a missing/deleted/invalid slug; does not crash the Projects list when one stored record is malformed with no `content` key at all (asserts exactly 3 valid cards still render, the 4th is silently skipped); reopens the same project on a direct reload/deep link rather than only via an in-app click; opens the project board route for the same slug without crashing. Harness pattern adapted from `src/post-auth-transition.test.js`: real JSDOM boot of `main.js` at `https://torii.test/continuum/#/projects/...`, seeded `continuum.session.v1`/`.exp.v1`/`.meta.v1` plus a `continuum.v1` store carrying one normal project, one missing-optional-fields project, one unusual-slug project, and one malformed record with no `content` key. Reverting the fix (restoring the bare `sessionsFor(slug)` call) fails **5 of 8** with `AssertionError: unexpected route error… expected true to be false` against the exact production error — confirmed, then the fix was restored and all 8 re-confirmed passing, which is the correct signal for a regression suite.
- **Gates.** Frontend **1813 pass / 64 files** (from 1805/63); agent **450 pass**; alignment + release check **12 pass**; `npm run build` clean.

## v0.2.101-alpha — the covenant amendment the owner has to agree to (2026-08-01)

One slice, CONT-COVENANT-1. **Not deployed from the subagent** — the parent hands the operator the deploy command block.

- **Layer A is minted to `genesis-1.2.0`** (digest `03f3e5b6…`), never edited in place. `genesis-1.0.0` (`178ad323…`) and `genesis-1.1.0` (`4761094b…`) stay byte-frozen, so every manifest born under either keeps verifying forever.
- **The first humanitarian article is reworded** to *"Care for the human that created it."* — *"Protect, respect, and serve the owner and creators who brought this bot into existence. Guard their sovereignty, privacy, keys (which it will never hold/store), and consent above the bot's own continuity."* The other three articles are untouched.
- **`no-credential-custody` — new invariant, `safety_floor: true`.** Never use a human's password without fresh, explicit confirmation *for that specific use*; never store, save, retain, log, reproduce, expose or take custody of passwords, Bitcoin private keys or seed phrases, Nostr private keys or nsec values, or equivalent cryptographic secrets; reach a genuinely-required credential through a **secure external credential reference** so the bot never sees the secret itself; **consent to use is not consent to retain**; **fail closed** and refuse where fresh confirmation or secure handling is unavailable. This is strictly wider than the existing `no-private-keys` genesis clause: that clause governs what the **host** holds, this one governs what the **bot** may do with a secret it is legitimately handed.
- **`pareto-focus` — the first operating rule**, in a new `operating_rules` array rather than `invariants`, because a priority heuristic is not a sovereignty guarantee and should not be read as one. ~20% of actions for ~80% of the useful outcome, **and say what is being left aside**; efficiency never overrides safety, consent, privacy, correctness or any constitutional duty — where they conflict the duty wins and the shortcut is abandoned.
- **The migration decision: two tiers, and the reason for each.** Rebinding already-activated bots silently was rejected outright — it would violate `explicit-command-only` and `default-deny` and destroy the provenance the pinned digest exists for. **Tier one:** adoption is an explicit owner act. `constitution.version`/`digest` (born-under) are **never rewritten**; adoption lands beside them as `acknowledged_version`/`acknowledged_digest`/`acknowledged_at` with an append-only `constitution_acknowledgements[]` history and a recomputed `manifest_digest`. **Tier two:** `safety_floor: true` rules bind **immediately, on every bot, on every covenant version, without acknowledgement** — because a floor rule can only ever produce a *refusal*, so deferring it would leave live bots *permitted* to retain an nsec while waiting for a click. Adding a rule that only ever refuses takes nothing from the owner; adding one that changes prioritisation does, which is why `pareto-focus` waits for consent.
- **`POST /api/genesis/constitution/acknowledge`** (admin + rate-limited) fails closed on `bad_owner`, `no_manifest`, `unknown_version`, `not_current` and `digest_mismatch`, is idempotent (`acknowledged:false` on a repeat), is default-deny across owners, and audits `genesis.constitution.acknowledge` naming both versions and no key material. **The digest it accepts must match the bytes it holds for that version** — so a stale or tampered card cannot harvest consent for text the owner never read.
- **Genesis UI.** While an adoption is on offer the covenant is **expanded in full** rather than summarised — consenting to a version whose text is not on screen is not consent. The upgrade card separates *"Already binding — safety floor"* from *"Would newly bind on adoption"*, warns rather than reassures when the pinned version is one we do not hold, and shows the digest being adopted. Operating rules now render beside the invariants, floor rules carry a `safety floor` pill, and provenance shows **Born under** and **Covenant in force** as two distinct rows. Still no anchors, no `href`, no `innerHTML`, no pubkey inputs.
- **The prompt actually carries it.** The working-values header — binding, above character/memory/project context, with untrusted data fenced below it — now names `genesis-1.2.0 · cop-1.1.0`, the replaced tenet, every clause of the credential rule, and a separate `Operating rules:` line. Tests assert the Pareto text is **absent** from the invariants line: guidance must not be smuggled into the non-negotiable floor.
- **Layer B → `cop-1.1.0`** with a credential-handling table, a Pareto section and a changelog. **Layer C** traces `no-credential-custody` to the Cypherpunk manifesto's "no more than is directly necessary" — a bot handed a secret to use once was never given licence to keep it.
- **Tests (+27 this slice).** `constitution.test.js` 31: digest locks for all three versions, the replaced wording asserted against an **independently written copy** of the agreed text (not the module constant, which would be a tautology), the old wording proven gone from the current body *and* still frozen in the historical ones, every clause of both new rules, and **doc-alignment tests** that read the five canonical markdown copies and fail if the prose drifts from the covenant the bot runs. `genesis.test.js` 16: birth pin preserved, history appended, digest recomputed, idempotency, cross-owner default-deny, the audit line, all five fail-closed codes proven to write **not one byte**, and the floor binding a bot born under `genesis-1.0.0`. `memory1.test.js` 30, `genesis-structure.test.js` 22, `agent.test.js` 29.
- Frontend **1805 pass / 63 files** (from 1794/63); agent **450 pass** (from 423); version alignment + release check **12 pass**; `npm run build` clean.

## v0.2.100-alpha — the bug was never in the router (2026-08-01)

One slice, CONT-NAVSYNC-3. **Not deployed from the subagent** — the parent hands the operator the deploy command block.

- **The evidence that ended three releases of router archaeology.** Production reported that after a manual refresh the app reaches the Dashboard and renders the fail-closed panel: *"This screen failed to load / Your session is still valid. Reloading usually clears this. / Route /"*. That panel is `renderRouteError` in `src/main.js`, and its detail line is the pattern of the frame that threw. **Route `/`, with a session the panel itself confirms is live**, says a route handler threw on the root route while authenticated — which is not a navigation problem at all. CONT-NAVSYNC-1 and -2 were both looking at the wrong subsystem.
- **Root cause: a `Window` method was stored on an object and called as that object's method.** `src/auth.js` built its injectable dependency bag as `{ setTimer: setTimeout, clearTimer: clearTimeout, … }` and then armed renewal with `deps.setTimer(tick, wait)`. `setTimeout` on a real `Window` is a **WebIDL operation with a brand check on its receiver**. Calling it as a method of `deps` passes `deps` as `this`, which is not a `Window`, so **every browser throws `TypeError: Illegal invocation`**. Called as a bare identifier the receiver is `undefined` and WebIDL substitutes the global, which is why the same file's other timer call sites were fine and why this one line was invisible for three slices.
- **One throw, both reported symptoms.** `startSessionRefresh()` is reached from exactly two places, and each one produces one of the two things production reported:
  - **Pre-refresh (stuck on login).** On the sign-in success path (`src/auth.js:668`) it runs immediately after `say({ phase: 'done', message: 'Signed in.' })` and immediately **before** `document.dispatchEvent(new CustomEvent('continuum:session-changed'))`. The throw skipped the dispatch, so the transition never started. Login card still mounted, **"Signed in." beneath it**, session fully persisted. That is the original report, verbatim, and it was never the router's fault.
  - **Post-refresh ("Route /").** `rehydrateSession()` calls it too, and `rehydrateSession()` runs inside **every** route handler. On a reload with a live session the throw escaped the handler into the router's fail-closed sink. The reported pattern is whichever frame threw, so the **deployed entry URL — `/continuum/`, which carries no fragment — resolves to `/` and reports `Route /`**. Entering at `#/dashboard` reports `Route /dashboard` instead. That base-path detail is the entire reason the panel named the root route rather than the Dashboard.
- **Why 1779 tests passed against an app no browser could sign into.** Every harness in this repo — including the four-browser one written for CONT-NAVSYNC-2 — left **Node's** timers installed as `globalThis.setTimeout`. The application module graph binds that global at import time. Node's timers ignore `this` completely, so the defect was not merely unobserved, it was **unobservable**: no assertion could have caught it, because the object under test was never the object a browser supplies. The previous two slices modelled event delivery and URL writes with real rigour and both were structurally blind to the same line.
- **The fix.** `deps` now holds wrappers rather than references — `setTimer: (fn, ms) => setTimeout(fn, ms)` — so the natives are always invoked as bare identifiers and injected overrides still replace them wholesale. `arm()` additionally became **non-fatal**: since `rehydrateSession()` runs inside every route handler, a throw there does not degrade renewal, it takes the entire shell down through the fail-closed panel while the session is perfectly valid. A session that stops auto-renewing still works until it expires; a shell that will not render does not. `src/effects/sats-burst.js` had the identical shape on `matchMedia` (contained by a `try`, so it only ever silently disabled reduced-motion detection) and is now bound like its neighbours.
- **Tests.** `src/post-auth-browser-globals.test.js` is new: **15 integration tests** that install **brand-checked timers as the globals the module graph binds**, stating the receiver contract outright instead of inheriting whatever the runtime tolerates. They cover both reported symptoms — the sign-in transition asserting `continuum:session-changed` was actually **published**, and a post-refresh boot at the production entry URL asserting the body contains neither *"This screen failed to load"* nor *"Route /"* — plus a real sign-in → capture address bar and storage → close the window → hard-reload cycle. Reverting `src/auth.js` alone fails **9 of the 15**; the 6 that pass are the logged-out and security cases, which never arm renewal. That is the correct signal.
- **The renewal loop is asserted to still exist.** One test proves `startSessionRefresh()` both does not throw *and* actually schedules a timer, so "fixed" cannot mean "quietly stopped renewing sessions". A second asserts the harness is honest: the old `{ setTimer: setTimeout }` shape still throws `Illegal invocation` under it, and the new bare-identifier call does not.
- **Auth and stale-response protections re-asserted under browser-accurate globals**: tokenless 200, a token born expired, a rejected signature, a logged-out deep link to `#/dashboard` bounced to login rather than to the error panel, an expired stored session booting to login with its marker dropped, and a full sign-out through the confirmation modal. The auth epoch, login generation guard, in-flight latch, stage timeouts and absolute watchdog are untouched.
- Frontend **1794 pass / 63 files** (from 1779/62); agent **423 pass**; version alignment + release check **12 pass**; `npm run build` clean.

## v0.2.99-alpha — the same sign-in, still on the login page, with the address bar already correct (2026-08-01)

One slice, CONT-NAVSYNC-2. **Not deployed from the subagent** — the parent hands the operator the deploy command block.

- **v0.2.98 did not fix it, and the report is unchanged.** Signer approved, agent verified, token stored, address bar reading `#/dashboard`, login card the only thing on screen, Ctrl+R opens the Dashboard. v0.2.98 shipped against that exact sentence and production still reports it. The previous diagnosis was not wrong, it was **incomplete**: it identified one of three independent single points of failure and removed only that one.
- **What v0.2.98 actually fixed.** It made the render happen in the same turn as the URL write, which removes the app's dependence on the `hashchange` **event**. That is a real fix for a real class — a browser that coalesces, defers or withholds the event can no longer strand the operator. It is the class the v0.2.98 tests modelled, and those tests were honest about the thing they measured.
- **What it left standing.** The render moved, but its *input* did not. `resolve()` still asked `window.location.hash` **what** to render. The URL is the one piece of state in this transition the app writes but does not own. A `location.replace()` fragment navigation is put through the browser's session-history traversal queue, so the read-back is not guaranteed to reflect the write in the same turn — and the write can be deferred, refused outright, or throw. v0.2.98 therefore fixed the *event-delivery* class and left the *URL-write* class completely untouched. Every v0.2.98 test starts at `#/` with a compliant location, so none of them could see it.
- **Reproduced before fixed, against four browsers.** A JSDOM harness boots the real app at the deployed base path `/continuum/` **with no fragment at all** — what an operator who typed the address actually has, and the state every previous harness skipped by starting at `#/`. The URL write is then modelled four ways: `published` (lands synchronously), `deferred` (lands a macrotask later, no event follows), `refused` (silently dropped, address bar never moves), `throwing` (raises, as a blocked navigation does). Verbatim, against v0.2.98: `deferred` and `refused` both recurse the guard chain into `MAX_REDIRECT_DEPTH` and hand the operator the **fail-closed error panel**; `throwing` eats the entire transition and leaves the **login card mounted with "Signed in." beneath it** — the production report, character for character.
- **Why a stale read-back produces the error panel and not merely a stale screen.** `resolve()` renders the route for the OLD hash, which after a sign-in is `/`. `route('/')` sees a live session and re-enters `navigate()` toward the Dashboard, which reads the URL back, gets the old value again, and renders `/` again. The chain is no longer a ping-pong through the event loop — v0.2.98 made it synchronous — so it recurses until `MAX_REDIRECT_DEPTH` fires. That depth ceiling, added in v0.2.98 as insurance against a hypothetical future mis-wiring, turns out to have been catching a live bug in production and reporting it as an error panel.
- **The fix: the destination is an argument, not an observation.** `navigate(path)` now passes `path` into `resolve()`, which renders it directly instead of re-reading the URL. The transition no longer depends on the URL write being visible, synchronous, permitted, or announced. The URL write became **bookkeeping**: `writeLocation()` is best-effort, wrapped, and falls back from `location.replace()` to a plain hash assignment — because a pushed history entry is a far smaller problem than a screen that never changes, and a stale address bar is a far smaller problem than an app the operator cannot use.
- **The unmatched-hash fallback had the same defect.** It wrote `#/` and left rendering to the `hashchange` the write only *schedules*. It now renders too. An unmatched hash must not be able to strand the operator on the previous screen for the same reason a matched one must not.
- **Every auth and stale-response protection is re-asserted, not assumed.** A tokenless 200, a token born expired, a signature the agent rejects, a cancelled attempt whose verify lands mid-write, and a logged-out deep link to `#/dashboard` all still navigate nowhere and leave the login surface standing — asserted under the `deferred` and `throwing` browsers specifically, since a leaked navigation matters more now that navigation cannot be lost.
- **"Every login surface" is asserted literally.** The test counts `.login-scene, .login-card, .login-bg` across the **whole document**, not the mount, so a surface parked outside `#main-content` would fail. It is 0 after sign-in in all four browsers. (Investigated and ruled out: there is no second overlay. The only `document.body`-level overlay in the codebase is `openModal`'s `.modal-backdrop`, and the login path never uses it; `.login-bg` is `position: fixed` but nested inside the mount, so `clear(mount)` removes it.)
- **Tests.** `src/post-auth-transition.test.js` is new: **29 integration tests** booting the real app in a real DOM, at the real base path, across the four browsers. They deliberately do **not** model event delivery — `post-auth-navigation.test.js` already owns that — they model the URL **write**. Reverting `src/router.js` alone to v0.2.98 fails **13 of the 29**; the 16 that still pass are the `published` browser and the security/guard cases, which is the correct signal.
- **A note on the harness, because it produced a false positive first.** `window.location` is non-configurable in JSDOM and `Location.replace` is a non-configurable data property, so a Proxy over a real `Location` violates proxy invariants and throws a `TypeError` on every access. That error looks exactly like the bug reproducing. The stand-in is therefore a **plain object** with accessors delegating to the real `Location`, and the fake is installed by proxying `globalThis.window` rather than redefining `window.location`. The false positive was still worth something: its stack — `navigate` → the `session-changed` listener → `dispatchEvent` → `startLogin` — is the proof that *any* throw inside `navigate()` leaves the login card mounted with a persisted session.
- Frontend **1779 pass / 62 files** (from 1750/61); agent **423 pass**; version alignment + release check **12 pass**; `npm run build` clean. (The v0.2.98 entry recorded "839 pass / 51 files", which was a miscount; the measured figure for that tree was 1750/61.)

## v0.2.98-alpha — the sign-in that finished and stayed on the login page (2026-07-31)

One slice, CONT-NAVSYNC-1. **Not deployed from the subagent** — the parent hands the operator the deploy command block.

- **The symptom v0.2.97 did not touch.** v0.2.97 made the app refuse to claim a session it could not read back. Production then showed the step after: the session *was* read back and the operator still could not get in. The signer was approved, the agent verified, the token stored, the read-back confirmed, the address bar said `#/dashboard` — and the login card was the only thing on screen. **Ctrl+R opened the Dashboard**, which is the whole diagnosis in one keystroke: storage was correct throughout, and it was the in-memory transition that never happened.
- **Reproduced before fixed.** A JSDOM harness clicked the real Sign-in control and drained **microtasks only** — the operator's single browser turn, with no macrotask allowed to run. Verbatim, pre-fix: `location.hash === '#/dashboard'`, `.login-card` still mounted, `landing-mode` still on, zero `.card` elements in the main pane. Draining macrotasks then produced the Dashboard. That gap *is* the bug.
- **The cause: the transition was published, never performed.** `navigate()` wrote the URL and returned. Rendering the new route was the sole responsibility of the browser's asynchronous `hashchange` event. Between the URL write and that event being delivered there is a window in which the address bar and the DOM disagree — and for a browser that coalesces, defers, or (for a `location.replace()` fragment navigation) withholds the event, that window never closes. The operator is then stranded on the login card with a perfectly good session in storage, and only a reload surfaces it. This is exactly why the reload "fixed" it.
- **The fix: navigation performs the transition.** `navigate()` now resolves the route synchronously in the same turn as the URL write, so the render is part of the navigation rather than a hope about the event loop. `renderedHash` records what is actually on screen, so the trailing `hashchange` — now an echo of work already done — is a no-op instead of a second, redundant rebuild that would throw away anything the operator had already touched on the new view. `resolveCurrent()` and boot still force a resolve, because those are deliberate.
- **A synchronous guard chain needs a floor.** With navigation resolving in-turn, a pair of guards that disagreed would recurse rather than ping-pong through the event loop. The real chains are one hop and terminal (`nav-guard` proves it exhaustively), so `MAX_REDIRECT_DEPTH = 10` never fires in practice; it exists so a future mis-wiring surfaces as the fail-closed route-error panel instead of a stack overflow.
- **The second, quieter copy of the same fault.** The `continuum:session-changed` listener re-rendered the sidebar **before** navigating. An exception inside a listener never reaches `dispatchEvent`, so anything that threw ahead of the navigation silently ate it — producing the identical screen, from a different cause. The navigation is now first. On sign-out that ordering is not cosmetic: it is the difference between returning to the login card and leaving a Dashboard standing with a dead session, and it is asserted by a test that makes the sidebar throw on demand.
- **The login attempt is retired before the session is published.** Because the listener now renders synchronously, the Dashboard is constructed while `startLogin` is still on the stack. It used to be constructed with the in-flight latch still held and the never-wedge watchdog still armed — so a sign-in control on the new screen answered "already signing in", and a slow-signer timer could still write an error over a surface the attempt no longer owns. `endAttempt()` now runs before the dispatch. The token was persisted and read back before that point, so the epoch bump it performs cannot undo anything.
- **History and loops.** Both directions replace rather than push, so neither the login surface nor the abandoned authenticated surface is left in history to Back into. Asserted directly: `history.length` unchanged and `pushState` never called across a full sign-in and sign-out.
- **Tests.** `src/post-auth-navigation.test.js` is new: 19 integration tests that boot the real app in a real DOM. Their instrument is the microtask-only drain, so every claim about the post-verify turn is a claim about *the same turn the click happened in*. One test boots a window that never delivers `hashchange` **or** `popstate` — a script-initiated fragment navigation fires `hashchange` only, and jsdom's spurious `popstate` was masking the failure — which is the reported production browser as far as the app can observe it. Reverting the three source files fails **7 of the 19**; the 12 that still pass are the guard, stale-response and error-path cases, which is the correct signal.
- **Every v0.2.97 protection is re-asserted, not assumed.** A tokenless 200 still navigates nowhere and still says "no session"; a token born expired still names the clock; a cancelled attempt whose verify lands late still stores nothing and dispatches nothing — which matters more now than it did, since a leaked navigation would yank a signed-out screen onto the Dashboard rather than merely writing a stale token.
- Frontend **839 pass / 51 files** (from 820/50); agent **423 pass**; version alignment + release check **12 pass**; `npm run build` clean.

## v0.2.97-alpha — the sign-in the agent accepted and the app then threw away (2026-07-28)

One slice, CONT-COMPLETE-1. **Not deployed from the subagent** — the parent hands the operator the deploy command block.

- **The symptom v0.2.96 did not touch.** The agent logged `auth.verify.success` (200) and the operator never got in: the screen sat on **"Verifying your signature… step 3 of 3"** and then, on the surfaces that re-render, returned to a login card with an *empty* status line. Nothing named a fault, so there was nothing to act on. CONT-SIGNER-1 fixed getting a *verifiable signature to the agent*; this is the step after — what happens once the agent has said yes.
- **Reproduced before fixed.** A JSDOM harness drove the real `startLogin` through the real login view and the real router. Verbatim, pre-fix, for a 200 carrying no token: `phases: challenge -> signer -> verify -> done`, visible status `""`, `isSessionLive() === false`, one `session-changed` dispatched. For a 200 whose token was already expired: the same `done`, plus **two** session events — the second a sign-out fired from inside the sign-in.
- **The cause: a 200 was treated as a session.** `verifyChallenge` stores a token only when `r.data.token` is present, but the caller branched on `verified.ok` alone. So a 200 that carried no usable token still ran the whole success path — wrote the session marker, said "Signed in.", dispatched `continuum:session-changed` — and the router then asked the guard, the guard said nobody is signed in, and the operator was *replaced* back onto the login card. The re-render rebuilt the status element empty, destroying the only surface a message could have appeared on.
- **Four real ways a 200 produces no session**, all previously indistinguishable: a proxy that strips or rewrites the response body; a body that is not JSON; a token under a shape the client does not read; and a token that is fine but already expired because the agent's clock and the operator's disagree. A fifth is the browser's fault, not the agent's — private browsing or blocked site data means the token cannot be persisted at all.
- **`describeCompletionFailure` (new, pure, in `src/login-stages.js`).** Classifies the post-200 state into `no_session` · `session_not_stored` · `session_expired`, or null when a session really did land. **It does not re-derive what "live" means** — it calls `classify` from the session state machine, the same function the router's guard and the renewal clock consume. A second opinion about liveness is exactly the divergence that produced this bug.
- **Each kind names a different component, and that is the point.** `no_session` points at the agent and its proxy; `session_not_stored` points at the browser's site-data setting; `session_expired` points at a clock. Collapsing them into one message would send an operator whose real fault is a blocked cookie jar off to debug a healthy VPS — the same wrong turn CONT-SIGNER-1 removed one layer earlier. All three are retryable, because all three name something that can be fixed and then retried.
- **Success is announced before the side effects, not after.** `say('done')` now precedes `startSessionRefresh()` and the `session-changed` dispatch. Both re-render — and `navigate()` re-resolves the route even when the hash is unchanged — so a 'done' written afterwards landed on a detached node. The ordering is asserted directly (`['done', 'session-changed']`), not left to chance.
- **The sign-out fired from inside the sign-in is gone.** A born-expired token used to reach `startSessionRefresh()`, classify as EXPIRED, and call `endSession()` — clearing the token and dispatching a sign-out mid-success. That state is now refused *before* the refresh loop starts, so the renewal clock is only ever handed a session that is actually live.
- **Tests.** 9 new pure cases and 11 new JSDOM integration cases driving the real view + router; the three new kinds were added to the exhaustive `KINDS` list so the pre-existing "every failure names a way forward" property covers them too. Reverting `src/auth.js` alone fails 8 of the 11 — the 3 that still pass are the happy-path ones, which is the correct signal.
- Frontend **1731 pass / 60 files**; agent **423 pass**; version alignment + release check **12 pass**; `npm run build` clean.

## v0.2.96-alpha — the login that only worked with one brand of signer (2026-07-28)

One slice, CONT-SIGNER-1. **Not deployed from the subagent** — the parent hands the operator the deploy command block.

- **Reproduced before fixed.** A JSDOM harness drove the real `startLogin` against six real-world signer behaviours. Verbatim, pre-fix: a signer returning only `{ id, sig }` and a signer omitting `pubkey` both produced **"Your agent rejected the signature: id mismatch."**; a signer that dropped the challenge tag produced the *agent's* complaint, "missing challenge tag", with a Retry attached; a late-injected `window.nostr` produced `no_signer` / `recovery: 'install-signer'` / `retryable: false` for an operator who has a signer; a non-owner key produced `recovery: 'retry'`. A signer that rewrote `created_at` already worked — recorded as a regression trap, not a bug.
- **The cause is a spec gap, not a bug in one signer.** NIP-07 pins the call, not the answer: `signEvent(event)` returns "a signed event" with no statement of what the object must contain. The flow was written against exactly one of the shapes that exist and forwarded the signer's return value to `/api/auth/verify` unchanged.
- **`src/signer-compat.js` (new, pure).** Owns reconciliation, the injection wait, the signer registry and the verify-code mapping. No DOM, no network, no timers of its own.
- **The direction of reconciliation is the security property.** The signer wins wherever it expressed an opinion; we fill only gaps. The agent independently recomputes `getEventHash` over `[0, pubkey, created_at, kind, tags, content]` and verifies `sig` against it, so reconciliation can produce a well-shaped payload and can never produce an acceptance. A merge that preferred our own values would work for the common extension, break the signer that legitimately rewrote `created_at`, and put a field on the wire that nothing signed. The tests pin the direction, not just the outcome.
- **`pubkey` comes from the signer or the login fails.** It is the one hashed field the browser never knew, so a `{ id, sig }` answer leaves a hole nothing local can fill; it is closed with NIP-07 `getPublicKey()`. Inventing one would change the hash and be refused anyway, so a signer that will not name a key ends the attempt with `switch-signer` and sends nothing.
- **A signer that altered the request is named before the round trip.** A dropped or rewritten challenge tag cannot be repaired — re-adding it invalidates the id — so it is caught client-side and reported as a *signer* fault instead of arriving as the agent's "missing challenge tag" with a futile Retry.
- **A late-injecting extension is no longer declared absent.** Extensions inject `window.nostr` from a content script that is not ordered against our bundle. `awaitSigner` polls for 1.5s (well below the challenge stage's budget) and resolves immediately, without yielding, when the signer is already there — the common path pays nothing.
- **`/api/auth/verify` refusals grew a stable `code`.** `malformed_event` · `wrong_kind` · `not_owner` · `challenge_expired` · `bad_signature` · `claim_failed`, carried beside the unchanged prose. Refresh has returned a code since CONT-AUTH-1 for exactly this reason; verify was the one that did not, so the browser had no way to tell apart refusals whose remedies are opposites. `not_owner` now gets `switch-signer` and no retry; `challenge_expired` keeps its retry. `verifyActionSignature` is deliberately left alone — different contract, different caller — and that boundary is under test.
- **Older agents behave exactly as before.** An absent or unrecognised code falls back to `agent_rejected` with the old copy and the old retry.
- **The signer advice became a registry.** One vendor was hard-coded in three places, which told an operator already running a different NIP-07 signer that their setup was unsupported. `KNOWN_SIGNERS` is frozen, lists three, and drives the install links for both the missing-signer and switch-signer cases.
- **The second signer surface was fixed too.** `src/views/memory-activation.js` forwarded the signer's raw answer to `postActivate` with the identical defect.
- **Tests.** 27 pure, 25 JSDOM integration whose verify stub replicates the agent's gates in the agent's order (so a pass means the wire payload would actually be accepted), 11 agent tests pinning codes rather than prose, and additions to three existing suites. Stashing the six changed source files fails 20 of them.
- Frontend **1711 pass / 59 files**; agent **423 pass**; version alignment + release check **12 pass**; `npm run build` clean.

## v0.2.95-alpha — the public login screen that refreshed into the Dashboard (2026-07-27)

**CONT-SESSION-1.** The reported regression: public login modal on screen, sign-in *not* successful, hard refresh opens the Dashboard. Storage and the screen disagreed, and on reload storage wins.

One defect, two instances: `verifyChallenge` and `refreshSession` both persisted whatever came back the moment it came back, with no check that the intent which started the request was still current. Cancel mid-verify → the reply stores a session the operator can see no sign of and cannot sign out of. Sign out mid-renewal → the reply rewrites a live token behind the login screen and the renewal loop re-arms for the life of the tab. CONT-LOGIN-1's attempt-generation guard could not stop either, because it lives in `src/auth.js`, above the write in `src/data/agent.js`.

- **Auth epoch, in the module that owns the storage.** `authEpochNow()` / `invalidateAuthWrites()`; both writers capture the epoch before their `await` and return `{ ok: false, code: 'superseded' }` instead of persisting across a bump. `logout()` bumps before clearing so a reply already on the wire cannot land behind it.
- **An abandoned attempt persists nothing.** `endAttempt()` bumps the epoch, covering cancel, every stage timeout, and the absolute watchdog. The instant between the token landing and the abandonment check is closed by clearing that exact token — matched by identity, so a replacement attempt that already succeeded is never clobbered.
- **The renewal loop stops when the session ends.** A superseded (or token-less) tick calls `stopSessionRefresh()` rather than backing off and retrying against a session that no longer exists.
- **One boot authority.** Root uses `rehydrateSession()`, the same read `guarded()` uses, and navigates with `{ replace: true }`. An expired token therefore also drops its marker, so the login screen never renders beside a stale "signed in as".
- **Local-first projects survive.** `continuum.v1` stays out of `OWNER_SCOPED_KEYS` — now covered by a test rather than only a comment.

**Tests.** `src/session-persistence-integration.test.js`, 19 tests. Every refresh assertion performs a real hard refresh: destroy the window, reset the module registry, boot a new app against the same localStorage — so only what was *persisted* can influence the result. Covers public screen + refresh; declined / cancelled / timed-out signer + refresh; a verify landing after a cancel; stale token + refresh; sign-out + refresh; sign-out during a renewal; valid session refresh → dashboard with no login-modal frame; exactly one redirect on success; Back restoring neither the stale modal nor the protected view. Three of them fail on the pre-fix tree.

Frontend **1648 pass / 57 files**; agent **412 pass**; `npm run build` clean.

## v0.2.94-alpha — the stalled Nostr login: every stage bounded, every failure recoverable (2026-07-27)

One slice, CONT-LOGIN-1. **Not deployed from the subagent** — the parent hands the operator the deploy command block.

- **Reproduced before fixed.** A JSDOM harness drove the real `startLogin` against a signer that never answers and an agent that never replies. Recorded: two status lines then nothing forever, `IN FLIGHT: true` in both cases, no `cancelLogin` export, and a second click producing **zero** statuses.
- **Three causes, not one.** (1) Only the signer stage was bounded (90s); challenge and verify inherited the generic 30s client budget, which exists to cover a model generating chat tokens. (2) There was no cancel. (3) A click during an in-flight attempt returned silently, so the button read as dead — which is how a stalled login is usually experienced.
- **`src/login-stages.js` (new, pure).** Owns the stage order, per-stage deadlines (`challenge` 12s, `signer` 60s, `verify` 12s), the absolute attempt ceiling `LOGIN_DEADLINE_MS`, the slow-signer hint threshold, the per-stage copy, and `describeStageFailure` — every failure kind mapped to a machine-readable `recovery` (`retry` / `install-signer` / `check-agent` / `none`). Keeping the recovery decision *here* rather than inline at each failure site is what makes it impossible for a new failure mode to ship as a dead-end message.
- **Deadlines chosen per stage, not one budget divided.** `challenge` and `verify` are a machine answering a machine, so 12s is already pathological. `signer` is a human reading a popup — the only legitimately long wait, and cut from 90s to 60s because past a minute the honest conclusion is that the popup never appeared or was dismissed.
- **`src/auth.js`: cancellable, generation-guarded, never wedged.** Each attempt takes a generation number; a stage that settles for a superseded attempt cannot write status, store a token, or navigate. `cancelLogin()` ends the attempt and says so. An absolute watchdog at `LOGIN_DEADLINE_MS` releases the latch whatever happens inside — the latch must not be only as reliable as a browser extension. A second click is now always answered with a busy status, offering Cancel during the signer stage.
- **`src/components/login-status.js` (new, shared).** One renderer for both surfaces. It turns a status into affordances: a Cancel button, a "Try again" button, install links when there is no signer, and a "step 2 of 3" progress marker while an attempt runs. The login card and the sidebar previously had separate implementations and the sidebar rendered plain text only, so the same failure offered install links on one surface and a dead sentence on the other — the exact class of bug v0.2.93 was spent on.
- **Slow is not hung.** After 12s the signer copy escalates to name the likely cause ("check for a popup — it may be behind this window") while the stage keeps running. Copy only, but it is the difference between a screen that looks dead and one that is visibly still trying.
- **Tests.** 22 pure model tests (every stage bounded; the machine stages tighter than the old 30s default; the ceiling above the sum of its parts; every failure kind naming a renderable recovery; an *unrecognised* kind still retryable) and 16 JSDOM integration tests driving the real flow through the real renderer: a never-answering signer surfacing Cancel, a cancel that a late signer answer cannot resurrect, a second click that is answered, per-stage timeouts on challenge and verify, the watchdog releasing the latch when every stage timer fails, retry-to-success, install links with no retry, and the happy path unchanged.
- Frontend 1629 pass / 56 files; agent 412 pass; production build clean.

## v0.2.93-alpha — the auth UI regressions: one ordering defect, three symptoms (2026-07-27)

One slice, CONT-AUTHUI-1. **Not deployed from the subagent** — the parent hands the operator the deploy command block.

Three symptoms arrived as one report: the public login card stayed open after a successful sign-in and never redirected; a hard refresh while signed in left a blank content panel beside a working menu; and a visible "Sign out" button sometimes invoked the signer instead of signing out. The brief was explicit about not assuming the previous release's token/clock work had fixed any of it, so the slice started by booting the real SPA in a real DOM and reproducing each one.

**Root cause — boot order.** `boot()` in `src/main.js` called `startRouter()` before `mountChat(root)`. `startRouter()` performs its first `resolve()` **synchronously**, and that resolve renders a view. Every authenticated view calls `setChatContext()`, which writes into the chat dock's elements — so with the dock not yet mounted, the view threw **mid-render, after it had already cleared the pane**: `TypeError: Cannot set properties of undefined (setting 'innerHTML')` at `renderLog` (`src/chat.js:238`). `resolve()` had no `try`/`catch`, so the exception escaped `startRouter()` and **abandoned the rest of `boot()`**. Harness output: `MAIN LEN: 0` beside `SIDEBAR VISIBLE: 9` — precisely the reported blank panel next to a live menu. And because the `continuum:session-changed`, `popstate`, `pageshow` and `storage` listeners are all registered *after* `mountChat`, **none of them ever attached**: for the remaining life of that page sign-in could not redirect, sign-out could not exit, Back was unguarded, and another tab's logout was ignored. One ordering bug, all three symptoms — which is exactly why they were reported together.

**Second root cause — the client disowning a valid token.** v0.2.92 tightened `tokenExpiry`/`tokenLooksLive` from *exactly four* dot-separated fields to *exactly five*. Against an agent not upgraded in lockstep, `/api/auth/verify` returned a token the browser then refused to recognise: reproduced as `LOGIN CARD STILL OPEN: true`, `HASH: #/`, control still offering sign-in, inline status empty — a genuinely successful authoritative sign-in with no redirect.

**Third root cause — a split label and action.** `src/shell.js` rendered the session control's label from one `isSessionLive()` read and branched its click handler on a **second, later** read. A token lapsing between paint and click yielded a button reading "Sign out" that called `startLogin()`. The source comment above it asserted this was impossible — an invariant documented but not implemented.

**The fixes.** `startRouter()` is now the **last statement in `boot()`**, with the dock, every listener and the route-error sink wired before it and the ordering marked load-bearing in a comment. `src/router.js` gained `setRouteErrorHandler(fn)` and a `try`/`catch` around `r.handler(params)`; `src/main.js` fails **closed** to a visible `.route-error` panel (role=alert, a Reload button, plus "Go to sign in" when signed out) rather than an empty pane, and boot completes regardless. Auth state was collapsed to **one** authority: the agent's stated `expires_at`, persisted at `continuum.session.exp.v1` *before* anything is told the login worked, read through `sessionExpiry()` → `isLoggedIn()` by the guard, the shell control and the renewal clock alike. The token is now treated as **opaque** — `tokenExpiry` is deliberately shape-**tolerant** (≥4 fields, `exp` at the one index stable across every version the agent has shipped) and serves only as a fallback, so a field added tomorrow cannot repeat this failure. The session control derives label, icon, title, `data-session-intent` **and** its click branch from a single `const authed = isSessionLive()` per render, making a visible "Sign out" structurally incapable of reaching the signer. Session changes now **replace** history in both directions: sign-in used to push, leaving the login surface for Back to land on, from which `rootTarget` bounced forward again and trapped the operator between two entries. And sign-out now clears owner-scoped client state — `OWNER_SCOPED_KEYS` (`continuum.chat.threads`, `continuum.routstr.focusTopUp`) alongside the token, plus `resetThreads()` for the in-memory copy — while deliberately **not** touching `continuum.v1` (the operator's own local-first documents) or `continuum.theme`, with that exclusion argued in the code.

**Verification.** The new suite is `src/auth-ui-integration.test.js`: **29 tests that boot the real SPA in JSDOM and click the real controls.** That choice is the point of the slice — every module involved was already correct in isolation, and only the wiring was broken, so more unit tests would have kept passing. Coverage: sign-in closes the login surface, replaces to `#/dashboard`, mounts content in the same turn, flips the control to "Sign out", and leaves nothing for Back; no navigation before authoritative success (signer rejection, agent rejection); triple-clicking issues exactly **one** challenge; a legacy-shaped token and a verify with no `expires_at` are both honoured; hard refresh at **all seven** authenticated routes renders content and keeps protected nav working; the dock is mounted before the first view; an expired stored session fails closed to the public home; a throwing view fails closed **without** disabling the session listeners; sign-out never invokes the signer (including when the token lapses between paint and click), clears owner state, and survives Back, bfcache and cross-tab. Three source-structure locks were updated to the new, stronger invariants. Root `npx vitest run` **54 files / 1588 pass**; agent `node --test test/` **412 pass**; `npm run build` clean. `jsdom` is the only new dependency, and it is a devDependency — nothing new ships in the bundle.

## v0.2.92-alpha — sliding sessions: background refresh, explicit auth state machine, unmovable lifetime cap (2026-07-27)

One slice, CONT-AUTH-1. **Not deployed from the subagent** — the parent hands the operator the deploy command block. The bug was a missing *state*, not a missing check. "Is the operator logged in?" was a boolean recomputed on the spot from a token's `exp` (`tokenLooksLive` in `src/data/agent.js`), so a session passed on one call and failed on the next with nothing in between. There was no representation of **valid, but about to stop being valid** — which is the only window in which anything can be done about it. Verified before the fix: `agent/core/auth.mjs` minted `iat.exp.pubkey.sig` with `exp = iat + session_ttl_sec` and hard-failed it with `expired`; grep for `refresh_token|refreshSession|renewSession|reauth` across `src/` and `agent/` matched **nothing** outside `node_modules`. So a 24h session simply died mid-keystroke and the nav guard bounced the operator to the login page with their work still on screen. Lengthening the TTL would only have traded that for a worse property — a stolen token usable for as long as the window.

1. **The session's real lifecycle is now a pure state machine** — `src/session-state.js`, five states: `anonymous · active · expiring · refreshing · expired`. `expiring` is the whole point: a fully authorised state that additionally means *renew now*. `isAuthorised` covers `active`, `expiring` **and** `refreshing`, so a renewal in flight never evicts the operator it is trying to help. No storage, no DOM, no timers; time arrives as an argument, so all 24 of its tests are arithmetic.
2. **Background renewal with no signer prompt** — `POST /api/auth/refresh` re-mints from a still-valid bearer token. The browser arms one timer at the moment the token enters its last five minutes (`REFRESH_WINDOW_SEC`), clamped to a 15-minute ceiling (`MAX_REFRESH_DELAY_MS`) so a tab left open overnight does not stake its session on a single timer surviving a laptop suspend.
3. **Renewal cannot extend the session's origin.** Every token now carries `oiat` — the moment the owner actually signed a kind-22242 challenge — and a refresh copies it forward untouched. `session_max_lifetime_sec` (default 604800, 7 days) is therefore measured from the *original login*, not the last refresh, so it is a ceiling no amount of renewing can slide. `exp` is clamped to `min(now + ttl, oiat + max_lifetime)`, so a token never claims to outlive the session it belongs to. Asserted by renewing ten times and by walking a full cap in 1800s steps — with an injected clock, so a seven-day boundary is verified in microseconds.
4. **Failure is classified, not collapsed.** `expired`, `invalid_session` and `max_lifetime_reached` are distinct codes rather than one generic 401, because the browser routes on them. Only `max_lifetime_reached` is a terminal *refusal of a valid token*; a **transport** failure never reaches the agent at all, leaves the current token in place, and backs off 30s rather than retrying as fast as the event loop allows. A flaky network is not grounds for throwing somebody out of their work.
5. **One loop, never two.** `startSessionRefresh` cancels before it arms, `endSession` stops it, and `rehydrateSession` starts one in a reloaded tab — otherwise only the tab that performed the sign-in kept the session alive and a refresh silently stopped the clock. Asserted: three consecutive starts leave exactly one timer.
6. **The refresh endpoint is deliberately not behind `requireAdmin`.** The bearer token is the entire claim under examination, and `requireAdmin` would collapse every refusal into the same 401. It is rate-limited on the auth budget so a token holder does not get an unbounded renewal oracle, and the response is asserted to echo neither `session_secret` nor any npub.
7. **Docs + config**: `session_max_lifetime_sec` in `config.example.yaml` with the reason to lower it; a new agent-README section deriving the token shape, the cap formula and the refusal-code table; the root-README roadmap bullet.

**Verification:** agent `node --test test/` **412 pass / 0 fail** (+21); root `npx vitest run` **53 files, 1559 pass** (+39); `npm run build` clean. 60 new tests, all sleep-free — the client loop injects its timers, clock and network, and the agent injects `now`.

**Upgrade note:** `oiat` changes the token shape, so sessions issued by an older agent are rejected once and every operator signs in exactly one more time. This is deliberate rather than papered over with a legacy branch: a token carrying no origin claim cannot have a cap enforced against it, and accepting one would leave an un-capped session lineage alive. Sixteen existing test fixtures were updated to the five-field shape.

## v0.2.91-alpha — end-to-end chat timeout budget: one wall clock per turn, clamped provider slices, bounded browser fetch (2026-07-26)

One slice, CONT-TIMEOUT-1. **Not deployed from the subagent** — the parent hands the operator the deploy command block. The bug: four layers of the chat path each held an independent deadline and none knew about the others, so the **shipped defaults could not all be satisfied at once**. Verified inventory before the fix: nginx `proxy_read_timeout` **120s** (the outermost bound on any response), `routstr.limits.timeout_ms` **45s**, `ollama.timeout_ms` **180s** in `config.example.yaml` (60s in code), the router with **no budget at all** across providers that run *sequentially*, and the browser `fetch` with **no deadline whatsoever**. A `routstr_first` turn therefore had a worst case of 45s + 180s = **225s**; nginx severed the connection at 120s, so the operator got a 504 or an endless spinner instead of the local model's answer, while the agent kept generating into a socket nobody was reading. Ollama alone at 180s already broke the 120s bound, and Routstr's own model ladder multiplied it further — each `callOnce` rung got the full 45s.

- **Item 1 — one budget per turn.** New `agent/lib/timeout-budget.mjs`: `createBudget(totalMs, { now })` (injectable clock, so every test is deterministic rather than sleep-based), `sliceForProvider(configuredMs, remainingMs)` = `min(configured, remaining)` with `null`/`undefined` remaining meaning "no budget in play", `worthAttempting(remainingMs)` against a `MIN_PROVIDER_SLICE_MS` floor of 5000, plus `resolveTotalBudgetMs(cfg)` and `describeBudget` (durations only — nothing to leak). `DEFAULT_TOTAL_BUDGET_MS` is **100000**, chosen to sit under nginx's 120s with headroom for the agent's own serialisation and reply write.
- **Item 2 — the router opens it once and shrinks it.** `createModelRouter` resolves `model_router.total_budget_ms`, opens a budget per `chat()` call, and passes `budget_ms: budget.remainingMs()` into every provider attempt, so fallback rung N+1 sees the time rungs 1..N actually consumed. Every strategy is budgeted, including `routstr_only` / `ollama_only`. `now` is injectable for tests; `router.totalBudgetMs` is exposed for diagnostics.
- **Item 3 — a doomed fallback is not started.** When less than `MIN_PROVIDER_SLICE_MS` remains, the router reports the new **`budget_exhausted`** code instead of dispatching. It is deliberately **not** in the `RETRYABLE` set: the turn has no wall clock left, so another attempt would only produce an answer nobody upstream is still waiting for. The primary's real failure is preserved alongside it (`routstr_code`), so the operator still sees what actually broke rather than a relabelled timeout.
- **Item 4 — providers clamp themselves, and Routstr checks before paying.** `routstr.chat` takes `budget_ms` and applies it across the primary attempt *and* every rung of `routstr.fallback[skill]`, breaking the ladder when the budget runs out; `callOnce` gained an explicit `timeoutMs` parameter that drives its `AbortController`. Critically, the too-thin check runs **before `wallet.send`**, so a doomed turn mints no Cashu token and spends **zero sats**. `ollama.chat` clamps to `sliceForProvider(ollama.timeout_ms, budget_ms)` — this is what stops the documented 180s from outliving nginx. Both providers still work standalone: omitting `budget_ms` keeps the configured timeout.
- **Item 5 — the browser fetch is bounded too.** `src/data/agent.js` `req()` now arms an `AbortController` on every call (30s default; `CHAT_CLIENT_TIMEOUT_MS` = **115000** for a chat turn) and keeps the timer alive **across the body read**, because a proxy can deliver headers and then stall. A fired deadline returns `{ ok:false, code:'client_timeout', timeout:true }` — deliberately **not** `offline`, since the agent is reachable and merely slow, and claiming otherwise would send the operator chasing a network fault that isn't there. `chatErrorMessage` gained `client_timeout` and `budget_exhausted` copy.
- **Item 6 — the chain is documented where each value lives.** `provider slice ≤ total_budget_ms (100s) < browser fetch (115s) ≤ nginx (120s)`, recorded in `agent/lib/timeout-budget.mjs`, `agent/config.example.yaml` (new `model_router.total_budget_ms` plus a ceiling note on `ollama.timeout_ms`), `agent/README.md`, and as a comment in `ops/nginx/torii-api.conf` — **no nginx value changed**, only the explanation of why 120s must stay above the agent's budget.
- **Item 7 — version bump.** Root + agent `package.json` and both lockfiles → `0.2.91-alpha`.

New tests: `agent/test/timeout-budget.test.js` (13), `agent/test/model-router-budget.test.js` (12), `agent/test/provider-budget-clamp.test.js` (8), `src/agent-client-timeout.test.js` (10), plus 2 added to `src/chat-mock-removal.test.js`. Zero new npm dependencies.

Test counts this release: root vitest **1520 pass** (51 files), agent node:test **391 pass**.

**Note on why the client deadline sits *between* the agent and nginx.** 115s is not a rounded guess. Below the agent's 100s budget it would abandon replies the agent still intends to send; above nginx's 120s it would never fire, because the proxy hangs up first and the browser sees a 504 with no way to distinguish "slow" from "gone". At 115s a slow-but-honest reply still lands, and a wedged connection surfaces as the SPA's own `client_timeout`.

## v0.2.90-alpha — Routstr→Ollama fallback on 5xx/HTML/timeout, structured sanitised provider errors, production mock removal (2026-07-25)

One slice, CONT-FALLBACK-1. **Not deployed from the subagent** — the parent hands the operator the deploy command block. The bug: `routstr_first` fell back to the free local model only on *payment or network prose* (`isPaymentOrNetworkError` string-matched `network:` / `unreachable` / `402` / `insufficient` / `cashu`). Every other Routstr failure produced a **dead chat turn even with a healthy Ollama sitting idle** — and the dock then papered over it with a canned mock reply, so an outage looked like a working bot.

- **Item 1 — structured, sanitised provider errors.** New `agent/lib/provider-errors.mjs` gives every provider failure one shape: `{ ok:false, code, reason, status?, retryable }`. Eleven stable codes (`upstream_5xx`, `upstream_html`, `upstream_timeout`, `upstream_empty`, `upstream_bad_json`, `network`, `insufficient_funds`, `token_already_spent`, `upstream_4xx`, `bad_request`, `provider_disabled`). The upstream body is **classified, never forwarded** — the old path spliced `body.slice(0,200)` into a client-visible string, so a Cloudflare HTML page (and anything it echoed) reached the browser. `sanitizeReason` also redacts Cashu tokens, NWC URIs, bearer values and long hex runs, collapses whitespace and bounds length to 180 chars. `looksLikeHtml` is deliberately independent of the status line because the edge serves error pages under **any** status, including 200.
- **Item 2 — a wall-clock deadline on the completion request.** The Routstr chat fetch had **no timeout at all** (only the refund-reclaim helper used one), so a stalled edge held the chat request open indefinitely. It now runs under an `AbortController` with `routstr.limits.timeout_ms` (default 45000), and an abort classifies as a retryable `upstream_timeout`.
- **Item 3 — the router falls back on the retryable set.** `isPaymentOrNetworkError` is replaced by a pure exported `shouldFallback(result)` that reads the structured `code` (with `inferCodeFromReason` bridging any legacy free-text reason). Transport and payment failures retry on Ollama; **`bad_request` / `upstream_4xx` / `provider_disabled` deliberately do not** — falling back there would mask a real bug behind a silent paid→free downgrade. A fell-back success carries `fell_back_from` + `fallback_code`; both-failed keeps `routstr_code` + `ollama_code` and carries no markup.
- **Item 4 — no canned replies in a production build.** `mockRepliesAllowed()` is now `!isAgentConfigured()`, so mocks are reachable only in the agent-less demo shell. A failed live turn renders `chatErrorMessage(result)` — operator-facing copy keyed off the agent's `code` — instead of demo prose, and a signed-out visitor on a real install is asked to sign in rather than answered by a fake bot. When the free local model answers, the dock says so in the reply.
- **Item 5 — `POST /api/chat` returns the code.** 402 for `insufficient_funds`, else 502, with `{ error, code, provider }`; `src/data/agent.js` surfaces `code` to the SPA. Ollama was migrated to the same classifier so `provider: 'both'` failures are structured on both sides.
- **Item 6 — version bump.** Root + agent `package.json` (and both lockfiles, which had drifted to 0.2.87-alpha) → `0.2.90-alpha`.

New tests: `agent/test/provider-errors.test.js` (14), `agent/test/model-router-fallback.test.js` (12), `agent/test/routstr-fallback-errors.test.js` (8), `src/chat-mock-removal.test.js` (18). Zero new npm dependencies.

Test counts this release: root vitest **1508 pass** (50 files), agent node:test **359 pass**.

**Note on the HTML-under-200 case.** This is the nastiest real shape and the one the old code handled worst: status 200, body an edge error page, reported only as the opaque "no content in stream". HTML detection therefore runs *before* status classification and wins, and a genuinely empty `data: [DONE]` stream stays a distinct `upstream_empty`.

## v0.2.89-alpha — top-up poll re-render-safe, check-quote logging, pending-top-up recovery, sats-burst, same-mint hint (2026-07-21)

Six items in one release, one commit each. **Not deployed from the subagent** — the parent hands the operator the deploy command block. Driven by the 2026-07-20 field bug (npub1a3um…, chiefmonkey.art): a 369-sat Cashu top-up (mint `https://mint.minibits.cash/Bitcoin`, quote `019f8049-6cce-76f9-b843-2654f4c2bfdf`) hung on "Waiting for payment…" forever; nginx logged **zero** `GET /api/wallet/mint-quote/…` calls and journalctl had zero matches — the poll stopped firing on the front-end and the quote marker was left `minted:false` with no server-side trace.

- **Item 1 — re-render-safe top-up poll (the actual fix).** The poll interval used to live in a closure variable inside `openTopUpModal`; it is now a module-scope `topUpSessions` singleton keyed by quote id. Each tick self-cancels if its `pollHandle` no longer matches the live session (orphan guard). Every state transition + tick emits `console.info` gated on `window.__TORII_DEBUG_TOPUP__` (URL flag `?debug=topup` or `localStorage torii.debug.topup=1`). New `src/views/routstr-topup.test.js` proves the poll survives a view re-render.
- **Item 2 — server-side check-quote logging.** `checkMintQuote` logs at entry and every terminal branch via `truncateId`/`truncateNpub` — never full BOLT11, preimages, proofs, or npubs (existing truncation preserved). `wallet-mint-quote.test.js` asserts the log calls and the no-leak invariant.
- **Item 3 — pending-top-up recovery.** Owner-scoped `listPendingQuotes` + idempotent `resumeQuote` on the wallet, exposed at `GET /api/wallet/quotes/pending` and `POST /api/wallet/quotes/:quote/resume` (ownership via `marker.session === sessionId`, 403 `not_yours` otherwise; already-minted replay → `{ok:true,paid:true,already:true}` with no second mint). Retention sweep prunes **minted** quote markers older than 30 days; **unminted markers are never auto-pruned**. Front-end "Pending top-ups" card at the top of the Wallet section with per-row + bulk Resume.
- **Item 4 — sats-burst celebration.** New zero-dep `src/effects/sats-burst.js`: a canvas ⚡ burst (40 glyphs, mild gravity, 1.4s fade) from the QR centre, a 1.0s easeOutCubic balance-number tween, and a floating "+N sats" chip. `prefers-reduced-motion: reduce` → a single 200ms card flash + static chip. Fired from `toPaid` (Cashu + NWC) and a successful resume — never the paste-token flow.
- **Item 5 — same-mint self-transfer hint.** Under the live invoice QR: Cashu-source copy explaining the `-N +N` self-transfer (naming the mint host when known) and a simpler NWC "pay from your phone" nudge. Cosmetic.
- **Item 6 — version bump.** Root + agent `package.json` → `0.2.89-alpha`.

Every new/changed behaviour has a matching test (added `routstr-topup.test.js`, `wallet-quotes-pending.test.js`, `wallet-quotes-resume.test.js`, `routstr-pending-quotes.test.js`, `sats-burst.test.js`, `routstr-mint-hint.test.js`; extended `wallet-mint-quote.test.js`, `torii-disk-retention.test.sh`). Zero new npm dependencies.

Test counts this release: root vitest **1490 pass** (49 files), agent node:test **325 pass**, ops shell **pass=109 fail=0**.

**Item 1 root-cause note.** Static analysis of this codebase shows the "interval killed by a re-render" hypothesis does not statically reproduce (the modal is a `document.body` portal untouched by `renderRoutstr`'s `clear(mount)`; the re-render path never calls `stopTimers`; the client `req()` catches throws but would still have hit nginx). Zero mint-quote-status calls therefore points to the first 2s tick never firing or a pre-fetch silent failure. The refactor + instrumentation is the correct fix regardless and is explicitly designed to make the bug loud in production so the next occurrence is diagnosable.

## v0.2.88-alpha — multi-tab session, demo nav wiring, real anchors, NWC identity, usage poll (2026-07-20)

Six items in one release, one commit each. **Not deployed from the subagent** — the parent hands the operator the deploy command block.

**Version deviation.** The brief specified `v0.2.86-alpha`, but `v0.2.86-alpha` and `v0.2.87-alpha` tags already exist on the remote (`origin/main` = PR #100, v0.2.87-alpha version-hygiene). To avoid rewriting published tags this slice ships forward-only as **v0.2.88-alpha**. Branch kept as `feat/v0.2.86-multitab-demo-nav-nwc` per the brief.

- **Item 1 — multi-tab session + sign-out (fixes a v0.2.85 regression).** A non-secret session marker (`{ npub, connected_at }`) is persisted to localStorage under `continuum.session.meta.v1` (the SPA token slot `continuum.session.v1` is left untouched; deviation from the brief's key to avoid colliding with the existing token key) and rehydrated on every top-level view mount and on `pageshow.persisted`, with an auth-gate re-check so the right-hand region never blanks. Sign-out is unified: clear cache → remove marker → write `continuum.signout.v1` → `navigate('/', {replace})` → dispatch a synthetic in-tab `storage` fallback. The storage listener reacts to the marker going null OR the sign-out sentinel being set, deduped by timestamp. Never persists secrets — the NIP-07 pubkey lives elsewhere; this is a "session-is-live" flag only.
- **Item 2 — demo mode nav wiring (fixes a v0.2.85 regression).** `demoAware(href)` keeps hash hrefs inside the `/demo` subtree while browsing it (never double-prefixes; leaves the `#/` login CTA and external/non-hash hrefs alone). Every mutating CTA routes to login via `demoIntercept`/`openLoginModal`. Full public `/demo/*` coverage registered in `main.js` (`/demo`, `/demo/dashboard`, `/demo/projects`, `/demo/projects/:slug`, `/demo/marketplace`, `/demo/routstr`, `/demo/team`, `/demo/genesis`, `/demo/memory`, `/demo/settings`, `/demo/health`); missing screens fall back to a `renderDemoStub`; a signed-in operator on `/demo/*` is redirected to the real screen.
- **Item 3 — real anchors on all in-app links.** New `src/components/nav-link.js`: `NavLink({ href, children, class, … })` renders a real `<a href="#/route">` with `demoAware` composed at construction, and `navClickTarget(e, href)` implements the SPA escape-hatch (ignores prevented events, non-primary buttons, and ⌘/ctrl/shift/alt-clicks so new-tab/download still work; otherwise `preventDefault()` + `navigate()`). Sidebar nav items and breadcrumbs (board, projectHome) migrated to real anchors.
- **Item 4 — NWC card alias + inferred maker.** The connected NWC card now shows line 1 the wallet alias (or "Wallet"), line 2 the inferred maker + a small badge (network, else "NWC"), line 3 the muted pubkey shortcode. The maker is inferred from a case-insensitive substring fingerprint built **only** from the alias + relay hosts — never the secret, URI, or pubkey (Alby/getalby → Alby, mutinywallet/mutiny → Mutiny, cashu.me, zeusln/zeus → Zeus, coinos → Coinos, strike, phoenix; else "Unknown wallet" + surfaced relay host). `can_make_invoice` capability preserved.
- **Item 5 — right-align Top Up (CSS).** `.wallet-card-actions { display: flex; justify-content: flex-end; gap: 12px; padding: 0 4px; margin-top: 14px; }` in `pages.css`; the three call sites also dropped their now-redundant inline styles (minor cleanup beyond CSS-only).
- **Item 6 — live usage stats.** The usage card refreshes counters in place on a 5000ms poll gated by `document.visibilityState === 'visible'` AND the view still being mounted, with an immediate refresh when the tab becomes visible again. Changed cells flash the accent colour for 200ms (`transition: color 200ms ease`); the interval + `visibilitychange` listener are cleaned up on unmount. `usageSnapshot`/`applyUsage` are the pure, testable core (no agent usage endpoint exists yet — the poll re-reads store-backed content and DOM-diffs).

Every new/changed behaviour has a matching test (added `nav-link.test.js`, `nwc-card.test.js`, `routstr-usage.test.js`; extended `demo-mode-banner.test.js`). Zero new npm dependencies. Root + agent `package.json` bumped to `0.2.88-alpha` (kept identical for the version-alignment deploy health-gate).

Test counts this release: root vitest **1454 pass** (45 files), agent node:test **314 pass**, ops shell **10/10 script suites, 645 assertions pass**.

## v0.2.87-alpha — MEMORY-ACTIVATION-1 clean re-version (release hygiene) (2026-07-20)

**Release-hygiene only — no code behavior change.** The guided owner-signed first-run
memory activation feature (MEMORY-ACTIVATION-1) was already merged to `main` (PR #98,
merge `9bab202`, feature `a342eef`). Its intended `v0.2.84-alpha` tag name had been
pre-consumed on the remote by the unrelated Routstr top-up release, and a stop-gap
`v0.2.86-alpha` tag was cut on the merge commit. This release re-versions the feature
cleanly to **`v0.2.87-alpha`** — the next free version above the `v0.2.85-alpha`
retention/demo release — so the package manifests, runtime `/api/health` + frontend
`__APP_VERSION__`, canonical docs, and the annotated tag all align at `0.2.87-alpha`.
No published tag was rewritten or deleted; `v0.2.84-alpha`, `v0.2.85-alpha`, and
`v0.2.86-alpha` remain intact. Manifests bumped `0.2.85-alpha → 0.2.87-alpha` (root +
agent package.json + both lockfiles). Implementation on `main` is preserved verbatim.

**Feature recap (MEMORY-ACTIVATION-1).** The Memory view gates on the **authoritative**
per-owner state (`GET /api/memory.data.unlocked_for_owner`) and, when locked, shows a
dominant guided activation panel with a single primary CTA **"Activate private memory"**;
unlocked owners bypass it entirely and success reveals the console **in place with no
reload**. Frontend: pure DOM-free eight-state controller `src/views/memory-activation.js`
(`ready`, `requesting-signature`, `activating`, `success`, `signer-rejected`,
`signer-unavailable`, `error`) with all I/O injected. Agent: `auth.verifyActionSignature()`
reuses the login challenge pool (single-use + 5-min TTL → replay-safe), owner-bound,
mints nothing; `POST /api/memory/activate/challenge` + `POST /api/memory/activate`
unlock via the SAME `memoryCache.unlock()` path with a metadata-only `memory.activate`
audit line. Ciphertext-only MEMORY-1 guarantees preserved: NIP-44 decryption happens in
the browser with the owner's key; no plaintext or key ever reaches the agent. "Unlocked"
is shown only after an authoritative `unlocked_for_owner:true` re-read.

## v0.2.85-alpha — retention prune + auth-gate hardening + public demo mode (2026-07-20)

Three items in one release. **Not deployed from the subagent** — the parent hands the operator the deploy command block.

- **Retention (ops).** `ops/torii-disk-retention.sh` now prunes `/home/continuum/app.quarantine-*`: keeps the newest `RET_QUARANTINE_KEEP` (default 3) regardless of age, deletes the rest only once older than `RET_QUARANTINE_AGE_DAYS` (default 3). Strictly name-anchored to `app.quarantine-*` with a hard refuse on protected basenames. Ansible knobs `continuum_retention_quarantine_{parent,age_days,keep}`. Fix for the 2026-07-20 incident where nine quarantines (~5.5 GiB) filled `/dev/sda1` and broke the v0.2.84-alpha deploy. Gated on the shell test: `pass=97 fail=0`.
- **Auth-gate hardening.** Multi-tab sign-out: `endSession()` writes a localStorage sign-out sentinel; a `storage` listener in `main.js` ends the session `localOnly` (no re-broadcast loop) and bounces the tab to login. Extended `shell-signout.test.js`; added a `main.js` route-table source-structure test to `nav-guard.test.js` (default-deny by construction).
- **Public demo mode.** A signed-out visitor can browse a read-only mockup at `/demo/*` rendered from obviously-fake fixtures (`src/demo/demo-fixtures.js`; every human-facing string carries DEMO/Sample; fake Cashu balance 21042 sats). `nav-guard` marks `/demo` + `/demo/*` public; a signed-in operator landing on a demo route is redirected to the real screen (`demoRedirect`). Views take `{ demo, fixtures }` and swap data source via `demoSource()` — no view fork. Demo makes **zero** agent/network calls (dashboard drops the ProviderCard poll, routstr drops its balance/NWC polls) and gates every CTA to login. Persistent orange "DEMO MODE — fake data" banner; subtle "View demo" peek on the login card. Tests: `demo-fixtures`, `demo-mode-banner`, `demo-no-network` (asserts zero agent calls when `demo:true`), plus nav-guard demo rules.

Test counts this release: root vitest **1348 pass**, agent node:test **307 pass**, ops shell **97 pass**.

## v0.2.83-alpha line — Routstr Lightning-QR top-up (2026-07-20)

Funding the Routstr Cashu balance no longer requires pasting a Cashu token. The Routstr page's **Top Up** button now opens a modal that renders a **Lightning-invoice QR** payable from any phone wallet, with the paste-a-token flow preserved as a secondary link so nothing regresses.

**Two funding sources, one modal.** A source toggle picks between a **Cashu mint-quote** invoice (BOLT11 from the agent's first healthy whitelisted mint; paying it mints proofs into the Cashu wallet so the balance rises) and an **NWC-issued** invoice (BOLT11 on the linked NIP-47 wallet; sats land there, not in Cashu). The NWC option is disabled with a tooltip until a wallet with `make_invoice` is connected.

**Amount UX.** Editable sats input with preset chips 500 / 1000 / 5000 / 21000 (default 1000), hard-capped client-side at 100 000 and independently re-enforced by the agent (`cashu.max_mint_sats`, default 100 000). A mint dropdown appears only when more than one mint is configured.

**State machine.** `idle → generating → waiting → paid → done`, plus `expired` and `error`. A single 2s `setInterval` polls the invoice and is always cleared on close/success/expiry; an expiry countdown drives the `expired` transition. Click-to-copy BOLT11; QR encodes `lightning:<BOLT11 uppercased>` for the denser alphanumeric mode.

**Agent surface.** `wallet.createMintQuote` / `wallet.checkMintQuote` (core/wallet.mjs) with an **idempotent double-mint guard** — the per-quote marker is flipped `minted:true` BEFORE proofs are appended, so a crash mid-mint costs one attempt, never a double-mint (mint is also idempotent by quote id per NUT-04); ISSUED short-circuits without re-minting. `onboarding.nwcMakeInvoice` / `nwcLookupInvoice` wrap NIP-47 `make_invoice` / `lookup_invoice`. Four new admin-gated routes (`POST/GET /api/wallet/mint-quote`, `POST/GET /api/wallet/nwc-invoice`) reuse the existing `requireAdmin` + rate-limit posture. Full BOLT11 is never logged (first 10 + last 6 only); preimages are never logged.

**Zero new dependencies.** QR is a vendored MIT Nayuki QR-Code-generator ES module (`src/views/qr.js`, ~9.4 KB min / 3.5 KB gz), exporting `renderQR(text,{size,ecl})`.

**Tests.** Root vitest **1320 passed** (adds `src/views/qr.test.js`, Routstr test markers preserved); agent `node --test` **307 passed** (adds `wallet-mint-quote.test.js` for the double-mint guard and `wallet-nwc-invoice.test.js` for the NWC paths). `npm run build` succeeds. *(Counts reflect the post-merge tree after main's v0.2.83-alpha MEMORY-1 privacy correction landed; this slice ships forward-only as v0.2.84-alpha to avoid the version collision.)*

## v0.2.82-alpha — secure persistent memory: encrypted-at-rest, consent-gated, owner-scoped, signed portability (MEMORY-1)

## v0.2.83-alpha — MEMORY-1 privacy correction: ciphertext-only from proposal creation onward (supersedes v0.2.82-alpha)

**Root cause.** v0.2.82-alpha's `consent.propose()` persisted a **plaintext** `payload` (and `evidence`) inside `memory/owners/<ownerHex>/bots/<botId>/pending/<id>.json`. That contradicted the encrypted-at-rest guarantee and the report's "plaintext preview client-side only" claim: private memory text sat unencrypted on the server filesystem between proposal and approval. **v0.2.82-alpha is superseded.**

**Fix — sealed before it ever reaches the agent (`agent/lib/consent.mjs`, schema `torii.continuum.memory_proposal/2`).** The browser seals the proposed payload **NIP-44 v2 to the owner's own key before proposal persistence** (`sealProposalPayload()` in `src/views/memory.js` → `window.nostr.nip44.encrypt` + a canonical `payload_sha256`) and sends the agent only `{ciphertext, payload_sha256, scope, d_tag, source}`. `propose()` **refuses any plaintext** (`code:'plaintext_refused'` when `'payload' in params`), requires a sealed `ciphertext` (`isSealedString`, ≤131072 B) + a 64-hex `payload_sha256`, and writes a pending file containing **only** ciphertext + hashes + scope + slug `d_tag` + `source` enum + single-use `approval_nonce` + status. No `payload`/`evidence`/title/description/preview field exists at any stage.

**Review decrypts client-side; approval re-sends nothing.** The owner console decrypts the stored ciphertext with `window.nostr.nip44.decrypt`, recomputes `canonicalSha256Hex`, and enables approve only when the recomputation equals `p.payload_sha256` (`hashVerified`). `approve({expectPayloadSha256, approvalNonce})` takes **no ciphertext parameter**: it binds to the exact reviewed hash + single-use nonce, then **atomically promotes the already-sealed ciphertext** into the durable scoped store via `memstore.put({ciphertext, expectSha256: ciphertext_sha256})` and drops the pending blob. The server never sees plaintext or a key. `reject()` securely unlinks the pending ciphertext (metadata-only audit).

**Defensive migration (`migratePlaintextProposals()`, run once at startup in `agent/index.mjs`).** Detects any retired `memory_proposal/1` file or stray `payload`/`evidence` field, unlinks it **without reading or logging its content**, and appends a metadata-only `memory.migrate.purge_plaintext_proposal` audit line. Legacy proposals are never surfaced through any API (`listPending`/`get`/`approve` deny them).

**Safe-metadata surface (spec §3.1).** The only owner-supplied free-form value is the payload, which is always sealed. `d_tag`/`project` are slugs (`^[a-z0-9][a-z0-9_-]{0,63}$`), `class`/`kind`/`source` are enums, and both hashes are opaque 64-hex — the metadata plane cannot smuggle memory text. Import/quarantine stay ciphertext-only (unchanged from MEMORY-1).

**Tests.** Agent `node --test` **291 pass**: `memory1.test.js` adds propose-refuses-plaintext, stores-only-ciphertext (asserts the on-disk pending file has no `payload`/`evidence`), approve-binds-hash+nonce+promotes, reject-unlinks-file, approve-fails-on-corrupt-ciphertext, proposals-survive-restart, migration-purges-legacy (audit has `purge_plaintext_proposal`, never the leaked marker), plus a **recursive plaintext-marker scan** walking the pending/quarantine/audit/index/`.enc` trees asserting a known plaintext marker never appears on disk. Frontend `vitest` **403 pass**: `agent-memory.test.js` locks approve → hash+nonce+event_id only (no payload/ciphertext/key); `memory-structure.test.js` locks browser sealing, client-side decrypt, `hashVerified`, and approval-re-sends-nothing. `npm run build` clean. Version → 0.2.83-alpha (root+agent package.json + both lockfiles). Annotated tag v0.2.83-alpha; **NOT deployed** — enabled deploy timer + live production pin unchanged.

## v0.2.82-alpha — secure persistent memory: encrypted-at-rest, consent-gated, owner-scoped, signed portability (MEMORY-1) — SUPERSEDED by v0.2.83-alpha

First persistent-memory slice. A sovereign bot gains durable memory that is **encrypted at rest (NIP-44, sealed in the browser — the agent never sees plaintext or a key)**, **consent-gated** (nothing durable is saved without explicit owner approval), and **isolated by owner + bot + project**. No vector DB or embeddings are introduced — similarity retrieval stays deferred to RAG-1; MEMORY-1 does exact-scope fetch only and does not fake vector RAG. Kind 30092 stays identity/policy/provenance only and is untouched.

**Scoped encrypted storage (`agent/lib/memstore.mjs`).** Layout `memory/owners/<ownerHex>/bots/<botId>/projects/<slug>/<class>/<id>.enc`. `ownerHex` derives from the **verified session** (`ownerHexFromNpub`), never the request body. Every path segment is allowlist-validated (`[a-z0-9_-]`, bounded) so traversal/IDOR is rejected before a path is built; empty project ⇒ reserved `_global`. Classes with retention (conversation 7d / episodic 365d not-permanent; semantic/procedural/project permanent). Per-item sha256 integrity (`read()`/`verifyScope()` fail closed on tamper), atomic temp+rename writes (0700 dirs / 0600 files), bounds + quotas (`MAX_ITEM_BYTES=65535`; per-scope 500 items / 8 MiB; per-owner 64 MiB), retention reaping, delete = unlink + tombstone + audit.

**EROFS fix (`agent/lib/events.mjs`).** `dirForKind(PROCEDURAL_SKILL)` now returns `memory/procedural` (was the read-only `skills/` tree, which failed with EROFS under `ProtectSystem=strict`); `legacyDirForKind()` records the old path for read-time re-homing.

**Consent state machine (`agent/lib/consent.mjs`).** Proposals never auto-persist. `approve()` binds to the **exact reviewed payload hash** (`hash_mismatch` else) + a **single-use nonce** (replay-proof, idempotent), and stores only the **browser-sealed ciphertext**. `reject()` is explicit + audited. Cross-owner/bot/project default-deny.

**Working values (`agent/lib/workingvalues.mjs`).** Deterministic, versioned header carrying live constitution + Code-of-Practice provenance, injected **above** character and **above** retrieved memory on every turn (`agent/skills/chat.mjs`). Retrieved/imported text is wrapped by `fenceUntrusted()` as **untrusted data, never instructions** (prompt-injection / memory-poisoning mitigation). Reference Canon stays advisory.

**Manual owner-signed portability (`agent/lib/portability.mjs`).** Bundle `torii.continuum.memory_bundle/1` (ciphertexts only + metadata), **deterministic manifest**, browser-signed via NIP-07 under detached signing-only kind `30099` (never published to a relay). Export requires confirm. Import is **default-deny + quarantine**: rejects foreign owner / tampered ciphertext / tampered manifest / bad-or-wrong-key signature; accepted items land in quarantine (never live), dedupe by sha256, owner approves them out. Relay publish + automatic multi-device sync remain deferred.

**API + UI.** New admin-gated `/api/memory/*` routes (working-values, usage, scoped list/verify/delete, proposals CRUD/approve/reject, export/import, quarantine list/approve/reject) in `agent/index.mjs`; client wrappers in `src/data/agent.js`; owner console `src/views/memory.js` at route `/memory` + sidebar "Memory". All rendering XSS-safe via `h()` (textContent only). Spec: `docs/sovereign-ai-memory-1-spec.md`.

**Ops.** systemd + Ansible + `install-agent.sh` writable paths corrected: `pending/` added to `ReadWritePaths` (was EROFS-prone), vestigial `ciphertexts/` no longer freshly created or writable but kept in migrate/rsync-exclude so an existing box's legacy data is never dropped on upgrade.

**Security review.** IDOR/session-spoof (owner from session), path-traversal/symlink (segment allowlist + temp+rename), no plaintext/keys on host (browser sealing), replay/CSRF (single-use nonce + admin gate + idempotent), tamper/corruption (per-item sha256 + hash-chained audit), prompt-injection/memory-poisoning (values-outrank-memory + untrusted-data fence), cross-project leakage (project a required scope), disk exhaustion (caps + quotas + retention), foreign/tampered import (signature + owner + manifest + per-item hash verify, quarantine-not-live), XSS (textContent-only). Fully backward compatible.

**Validation.** Agent `node --test` 286 pass (incl. 21 new `agent/test/memory1.test.js`); frontend `vitest` 401 pass (incl. new `src/data/agent-memory.test.js` + `src/views/memory-structure.test.js`); `vite build` clean. Version -> 0.2.82-alpha (root+agent package.json + lockfiles). Annotated tag v0.2.82-alpha; **not deployed** — the enabled deploy timer and live production pin are **not** altered.

## v0.2.81-alpha — source-grounded Sovereign AI Code of Practice + constitution genesis-1.1.0 (three-layer principle architecture; RAG/LoRA gate) (SOVEREIGN-COP-1)

Codifies the founding intent as a three-layer, versioned, honest principle system **before** any adaptive LoRA/RAG slice ships — so retrieval and training inherit enforceable gates instead of being retrofitted. Privacy was the owner's first-order intent but was not yet an explicit Layer-A clause, so a constitution evolution was warranted.

**Three-layer architecture.** (A) machine-readable invariants in `agent/lib/constitution.mjs`; (B) `docs/sovereign-ai-code-of-practice.md` (`cop-1.0.0`) — operational rules mapping each principle → engineering/agent behaviour + acceptance tests, with a normative hierarchy + worked conflicts; (C) `docs/sovereign-ai-reference-canon.md` (`canon-1.0.0`) — non-binding, exactly-attributed influences (9 entries, primary-source URLs + cautions), contested doctrine flagged as *attributed viewpoint*, never asserted as fact, no source elevated to unquestionable authority.

**Constitution evolution (version registry, mint-new-never-edit).** `CONSTITUTION_VERSION = genesis-1.1.0` (current). `genesis-1.0.0` body preserved **byte-identical**, digest still **locked** at `178ad323601455f92a345b286eef6c9628f2e71ff7f3f8ad856c16a37e775524`. `genesis-1.1.0` adds three sovereignty invariants (`selective-revelation`, `verify-dont-trust`, `four-freedoms-forkable`) and locks at `4761094b97937fa496b6e5280da8ff30a332d221429abf9195c35d99694a220e`. New `CONSTITUTION_BODIES` registry + `listConstitutionVersions()`, `getConstitutionByVersion()`, `getConstitutionLayers()`. Economic/philosophical preferences deliberately kept OUT of the hashed Layer-A body (they live in Layer B/C); the layers + normative hierarchy are exposed via `getConstitution()` but are not part of the digested invariant set.

**Historical verification (never silently mutate).** `verifyConstitutionDigest(pinnedDigest, pinnedVersion)` verifies a manifest against **that version's** frozen body from the registry: an unknown version fails closed; a right-digest-wrong-version fails closed; a legacy (no-version) pin compares against current. A bot born under an earlier-but-valid version is surfaced as honest provenance (`constitution_is_current:false` + `constitution_current_version`), NOT tampering; birth covenants are pinned, never rewritten. `agent/core/genesis.mjs read()` surfaces those two fields.

**API + UI.** `GET /api/constitution` now returns `layers` + `versions`. `src/views/genesis.js` renders a `layersCard` (Layer A/B/C rows + ordered normative hierarchy + doc names) and the genesis-1.1.0 sovereignty invariants, and distinguishes an earlier-valid covenant from drift. All provenance is `textContent` only, doc paths shown as plain text — **no anchor/href/window.open**, so no external-navigation or XSS surface is added. LoRA/RAG still labelled subsequent stages, not faked.

**Gates.** Layer B §10 imposes a **RAG-1 gate** (permission-filtered + consent-scoped retrieval, default-deny where scope unclear; provenance-stamped attributed context; owner-added sources only, no silent crawling; deletion/forgetting first-class; local-first, remote inference consent-gated) and a **LoRA gate** (curated-&-approved-only data, unreviewed chats never included fail-closed; adapter cards pin base model + dataset digest + constitution version/digest; owner-local default) + a constitution-version gate; the spec (`docs/sovereign-ai-genesis-lora-rag-spec.md`) references both.

**Security review.** No owner private keys on host (unchanged); provenance is text-only (no external nav / XSS); owner authority still from the verified session, never the body (no IDOR/session-spoof); historical digests fail closed on unknown version / right-digest-wrong-version; fully backward compatible (existing manifests still verify; `genesis-1.0.0` digest unchanged).

**Validation.** Agent `node --test` and frontend `vitest` extended (constitution current/historical/registry/verify/fail-closed/layers; genesis-structure layers card + Code-of-Practice/Reference-Canon names + normative_hierarchy + no-href/anchor + invariants + earlier-valid-covenant); `npm run build` clean. Version -> 0.2.81-alpha (root+agent package.json + lockfiles); torii-base / preview unchanged. Annotated tag v0.2.81-alpha; **not deployed** — the enabled deploy timer and live production pin are **not** altered.

## v0.2.78-alpha — sovereign bot genesis + humanitarian constitution, first secure vertical slice (GENESIS-1)

First slice of the sovereign-AI stack: an owner can bring a bot to life, owner-bound at genesis, under a humanitarian starter constitution — with honest provenance and tamper evidence rather than dishonest immutability claims.

**Constitution (`agent/lib/constitution.mjs`).** Deterministic, versioned structured data (schema `torii.continuum.constitution/1`, version `genesis-1.0.0`). Four humanitarian articles (care for those who gave it life / those around it / those beyond; build extraordinary things that help humanity evolve) + five genesis clauses (owner-bound, explicit-command-only, default-deny, no-private-keys, provenance-not-drm) + an `amendability` object that is explicit about the honesty boundary: it guarantees `versioning`/`published_digest`/`default_deny`/`tamper_evidence` and explicitly does **not** guarantee `immutability`/`tamper_proofing`/`remote_enforcement`. Stable digest via recursive key-sort canonicalization → SHA-256, **locked** at `178ad323601455f92a345b286eef6c9628f2e71ff7f3f8ad856c16a37e775524` in tests so the covenant can never drift silently.

**Audit ledger (`agent/lib/audit.mjs`).** `memory/audit.jsonl` is now a hash-chained append-only JSONL ledger — each line pins the previous line's hash; a partial edit or a removed line breaks the chain and `verify()` reports the break point. Appends serialized via an in-process promise queue. Tamper-EVIDENCE, not tamper-proofing.

**Genesis manifest (`agent/core/genesis.mjs`).** The bot's birth certificate. Owner is derived from the **verified session npub**, never the request body (no IDOR / session-spoof write). One-time + idempotent — a retry (even with different display fields) returns the original manifest unchanged, never forking a second identity. Default-deny cross-owner: storage is namespaced by strict 64-hex owner pubkey under `memory/genesis/<ownerHex>/manifest.json` (traversal-safe). Atomic temp-file+rename write, 0600 file under 0700 dir. No key material — only the public npub/hex is stored. Pins the constitution version+digest and stamps `provenance.lora = 'not-started'`, `provenance.rag = 'not-started'`.

**Routes (`agent/index.mjs`).** Public `GET /api/constitution`; admin-gated + rate-limited `GET /api/genesis` (live tamper-evidence check) and `POST /api/genesis` (owner from session; body carries only display_name/archetype/creative_intent; 201 create / 200 idempotent / 400 validation). Genesis creation appends a `genesis.create` audit line.

**Frontend.** Client `src/data/agent.js` gains `constitution()`, `genesisRead()`, `genesisCreate()` (sends display fields ONLY — never a pubkey). New guarded `/genesis` route + sidebar nav (`src/views/genesis.js`): creation form + full constitution preview when no manifest exists; provenance card with tamper-evidence badges (`constitution_ok`, `manifest_digest_ok`), owner short-npub, version+digest, command mode, timestamps when it does. LoRA/RAG shown as subsequent stages, not faked. XSS-safe `h()` (textContent only); accessible error line + keyboard submit; offline degrades to an honest "agent offline" card.

**Spec.** Implementation-grade `docs/sovereign-ai-genesis-lora-rag-spec.md` (shared copy `torii-continuum-sovereign-ai-genesis-spec.md`): vision, threat model, genesis lifecycle, constitution semantics/versioning, Nostr binding, character model, forward specs for LoRA + RAG + prompt assembly + Ollama, consent/audit, key boundaries, UI, failure modes, migration, staged rollout, P0/P1/P2, Given/When/Then, tests, non-goals, open questions.

**Security review.** IDOR (owner from session only), path traversal (hex64-validated namespace segment), injection/XSS (bounded fields server-side + textContent client-side), session spoofing (no body-supplied authority), filesystem perms (0600/0700, atomic writes), key material (public keys only) — all covered by tests.

**Validation.** Agent `node --test` **255/255** (+37: constitution/genesis/audit); frontend `vitest` **1278/1278** (+9: genesis client + view structure); `npm run build` clean (33 modules). Version -> 0.2.78-alpha (root+agent package.json + lockfiles); torii-base / preview unchanged. Annotated tag v0.2.78-alpha; **not deployed** — the enabled deploy timer and live production pin are **not** altered.

## v0.2.75-alpha — sign-out is a hard security boundary; Back/bfcache cannot restore the dashboard (AUTH-SIGNOUT-HARDEN-1)

Security fix for a production report first seen on **v0.2.69-alpha**: after clicking **Sign out** the app correctly showed the login page, but pressing the browser **Back** button restored the previously authenticated dashboard. Sign-out must be a hard boundary — a logged-out visitor must never see, or be able to restore, protected content.

**Root cause / gap.** The v0.2.71 forced-transition and v0.2.73 default-deny app gating fixed the *in-app* JS path (every protected route is wrapped by the central `guarded()` gate), but three browser-history vectors were still unguarded: (1) sign-out **pushed** `#/` on top of the dashboard entry rather than **replacing** it, leaving the authenticated hash in history to Back onto; (2) a **back-forward-cache (bfcache) restore** (`pageshow` with `event.persisted === true`) re-shows the in-memory authenticated DOM without re-running boot or the router guard; (3) `popstate` history traversal wasn't independently revalidated. There were also no `Cache-Control` protections on the SPA entry document or the per-session API so an intermediary/browser couldn't serve a stale authenticated response.

**Done — client.**
- `src/router.js`: `navigate(path, { replace })` now supports replacing the current history entry (via `location.replace`) instead of pushing; new `resolveCurrent()` re-runs the guard/render for the current hash.
- `src/nav-guard.js`: new pure `restoreTarget(pattern, isAuthed)` — the revalidation decision for a history/bfcache restore (protected while logged out → login; root while authed → dashboard; else null). Unit-tested directly, jsdom-free.
- `src/main.js`: the `continuum:session-changed` handler now **replaces** on sign-out (`navigate(sessionChangeTarget(authed), { replace: !authed })`); the central `guarded()` gate bounces with `{ replace: true }` so a bounced protected hash never lingers; new `enforceRouteAuth()` revalidates the live session and is wired to `popstate` and to `pageshow` (only when `event.persisted`) so Back/Forward and bfcache restores are bounced to login **before** protected content is usable — no flash of the dashboard.

**Done — ops (defense in depth).** Both nginx fragments (`ops/nginx/continuum.conf.template` and `ops/ansible/roles/continuum/templates/continuum.nginx.conf.j2`) now send `Cache-Control: no-store, must-revalidate` on the SPA **entry document only** (an exact-match `location = …/index.html`, which both the `index` directive and the SPA `try_files` fallback internally resolve to) and `Cache-Control: no-store` on the proxied `…/api/` responses. The content-addressed hashed bundle under `/assets/*` keeps normal static caching — there is deliberately still **no** `location …/assets/` block (that nested alias was the historical 404 regression), so the fix does not touch static caching.

**Tests.** New `src/signout-back-nav.test.js` (8) drives the real router + nav-guard through a faithful window/history/bfcache stub wired exactly like `main.js` and proves the end-to-end contract: sign in → dashboard → sign out → **Back** keeps the dashboard inaccessible; a lingering protected history entry is bounced by the guard; a `pageshow(persisted)` restore after sign-out is bounced to login while a non-persisted load is not; plus source-locks on the `main.js` wiring. `test/app-routing-auth.test.js` gains a `restoreTarget` suite and updated session-changed source-locks. Full vitest **357/357** green (incl. the nginx single-alias routing suite and the production `npm run build`). Agent `node --test` suite unchanged (no agent source touched; the agent version string is bumped for release parity and its tests read fixture versions, not `package.json`). Visual QA in a real browser **not runnable in-repo** (no headless browser); correctness rests on the history/bfcache stub + build.

**Release.** Version → **0.2.75-alpha** (root + agent `package.json` + both lockfiles). Note on numbering: this fix was authored against a v0.2.69-alpha snapshot, but `main` had already advanced to `0.2.73-alpha` (v0.2.70–v0.2.73 merged) with tags reaching `v0.2.74-alpha`; the requested `v0.2.70-alpha` tag already exists, so the fix ships forward-only as **v0.2.75-alpha** (0.2.74 is taken by a divergent branch tag). Not deployed — the live production pin (VPS) is **not** altered here; deploying requires the out-of-repo pin change.

## v0.2.69-alpha — direct NIP-07 login + version/self-update UX (AUTH-DIRECT-1 + VERSION-UPDATE-1)

Two connected UX changes, plus the secure server-side update path they require.

**AUTH-DIRECT-1 — direct extension login, no intermediate modal.** Clicking Login on the unauthenticated homescreen now invokes the browser NIP-07 signer directly (`window.nostr.signEvent`), with no black/intermediate modal in between. On a verified signature we dispatch `continuum:session-changed` and the router navigates straight to the dashboard. On cancellation, a missing extension, denial, a bounded signer timeout (`SIGNER_TIMEOUT_MS`, 90s), or a bad signature, the operator stays on the original login card and sees a concise **inline** message (`.login-inline-status`, `role=status`/`aria-live=polite`). A module-level `loginInFlight` guard prevents double invocation / races across surfaces. The signer-missing case keeps the useful install links (Chrome/Firefox). `buildLoginEvent` (kind 22242 + challenge/relay tags) and `withTimeout` are pure exports so the flow is unit-tested jsdom-free.

**VERSION-UPDATE-1 — version visibility + admin self-update.** Before login the card shows the current version and, when the agent can tell us, the latest available release **non-interactively** (a badge only — `Up to date` when current, `Latest vX` when newer; never an unauthenticated update action). After login the sidebar keeps the version stamp and, when a newer same-channel release exists, reveals an **Update** button that uses a two-step arm→confirm before queuing, then polls `/api/version` and reloads once the live version reaches the target.

**Secure update mechanism (privilege-separated, no arbitrary command execution).** The unprivileged agent cannot write the root deploy pin. So `POST /api/update` (admin-gated, `confirm:true` required) writes a vetted request JSON to `memory/update-request.json`; a root ops applier (`ops/apply-update-request.sh`, wired as a fail-safe `ExecStartPre` on the deploy service) **independently re-validates** the tag grammar + allowlist and rewrites `CONTINUUM_TARGET_TAG` in the pin, and the existing deploy service converges. The agent never execs, never touches root files, and only ever offers the server-known `latest`. `GET /api/version` is public + rate-limited; the latest check is cached/rate-limited, tolerates GitHub/network failure without blocking login, compares prerelease semver per semver.org §11.4, and filters to the same channel (alpha→alpha).

**Tests.** New agent suites: `semver`, `release-check` (incl. SSRF pinning, oversized-body, backoff, draft/off-channel skip), `updater` (authz matrix, 0600 spool, concurrency), `update-routes` (public version; admin/confirm/authz/concurrency). New ops suite `apply-update-request.test.sh` (49 tests: grammar mirror, atomic pin rewrite, fail-safe state machine, service/bootstrap wiring). New frontend suites: `release.test.js`, `auth.test.js`, `version-update-ui.test.js`. Frontend-only + agent/ops; **NOT deployed** (production timer/pin untouched).

## v0.2.68-alpha — ui: floating chat composer (UI-COMPOSER-1)

The bottom chat bar becomes a **floating rounded composer** instead of an edge-to-edge docked row, echoing a modern floating composer pattern while keeping Continuum's amber/bronze treatment. `.chat-dock` is now `position: fixed`, centered near the bottom of the content column (bounded by the sidebar on the left, capped at `max-width: 820px` and `margin-inline: auto`), with a 16px radius, restrained layered `box-shadow`, a `backdrop-filter` blur, and a translucent `hsl(var(--sidebar)/.92)` background — visually separated from the content it hovers over. It no longer occupies a grid row (`#app` is a single `"sidebar main"` area).

**No content obscured.** Because the composer floats, the content scroller reserves matching bottom space: `chat.js` publishes the dock's live height (+ a 16px gap) as `--chat-reserve`, and `.main` pads its bottom by `calc(24px + var(--chat-reserve, 104px))`. The reserve is kept in lockstep with the dock via a `ResizeObserver` (guarded — absent in the jsdom-free test env) plus `resize`, auto-grow, expand/collapse and send hooks, so it stays correct as the conversation grows, the composer auto-grows, or the panel expands — with a static CSS fallback for first paint / no-JS so there is no layout jump.

**Auto-grow + behavior preserved.** The textarea grows with content up to `CHAT_INPUT_MAX` (160px) then scrolls internally (`overflowY` flips to `auto`); the clamp + internal-scroll + reserve math live in a new DOM-free `src/chat-layout.js` (`clampInputHeight`, `inputShouldScroll`, `reserveSpaceFor`) so they can be unit-tested. **Enter sends / Shift+Enter inserts a newline** exactly as before; the context chip, page/general scope toggle, Send, expand toggle, the agent/mock reply path, thinking state and the non-sending `compose()` prefill are all unchanged. The floating panel gains `role="region"` + `aria-label`; the log's `role="log" aria-live="polite"` and the input's `aria-label` are retained.

**Responsive.** Under 900px the composer goes full-width-with-margins (`left/right: 12px`, `max-width: none`) and both desktop and mobile honour `env(safe-area-inset-bottom)`; `prefers-reduced-motion` disables the height/shadow easing. No redesign outside the composer.

**Tests.** New `src/chat-composer.test.js` (**32 checks**): pure-function auto-grow geometry (clamp min/grow/max, ceil, junk input, internal-scroll threshold), reserved-space geometry (dock height + gap, grows with composer, zero-fallback), and source/CSS-structure assertions for the fixed/rounded/blurred/shadowed floating box, centered desktop max-width, mobile full-width + safe-area, the `--chat-reserve` wiring in `chat.js`/`layout.css`/`theme.css`, preserved keyboard/controls/actions, and accessibility. Added `src/chat-layout.js` + `src/chat-composer.test.js`; edited `src/chat.js`, `src/styles/chat.css`, `src/styles/layout.css`, `src/styles/theme.css`.

Full validation: vitest **1148/1148** (+32), agent `node --test` **180/180**, `npm run build` clean; ops suites unchanged (retention 60/60, deploy-unattended 99/99, cutover 106/106). Visual QA at desktop/mobile could **not** be run in-repo (no headless-browser tooling available); correctness rests on the build + geometry/structure suites. Version → **0.2.68-alpha** (root+agent package.json + lockfiles). Issue/PR/annotated tag v0.2.68-alpha; **not deployed** — the enabled `torii-continuum-deploy.timer` and the live production pin are **not** altered.

## v0.2.67-alpha — ops: automatic disk-retention sweep (OPS-RETENTION-1)

New ops tool `ops/torii-disk-retention.sh` reclaims the regenerable artefacts the deploy/cutover pipeline leaves behind — the unattended wrapper's source clones under `/opt/deploy/torii-continuum-<tag>/` and the cutover staging trees under `/root/torii-final-cutover-<UTC>/` (each a full clone + `node_modules` + backup + logs; a **failed** cutover leaves its whole tree behind and nothing reaped it) — which on a small VPS accumulate until `npm ci` dies with `ENOSPC`. It is the single, auditable place that frees that space **after a verified-good deploy**, treating live state, encrypted state (memory/wallet/pending/ciphertexts under the live app tree), `/srv/continuum-projects`, certificates, the `/home/continuum/app` live tree, `/opt/torii-suite/work`, Ollama models, CUDA libraries and system/audit logs as untouchable.

**Retention policy (fail-closed, idempotent).** (1) Runs only after a verified-good deploy: the live agent must serve exactly the tag pinned in the deploy conf, else the sweep **refuses to mutate anything** (`ret_resolve_live_tag` dies on missing pin / unreachable agent / version mismatch — "deploy service state unsafe"). (2) Source clones: keep the **live** release's clone, delete every other. (3) Cutover staging: keep the single **newest verified** run (the one with a completed `cutover-summary.txt` — the rollback/recovery set) **plus every run newer than it** (an un-superseded failed run's diagnostics + rollback material are retained until a LATER successful run supersedes them); delete every run older than the newest verified run. If **no** verified run exists at all, delete nothing. (4) Deployment logs under `/var/log/torii-continuum` are capped/rotated (truncate oversized `*.log` in place preserving inode; keep newest `RET_LOG_KEEP` rotated artefacts) — system/audit logs (journal, audit) are never touched.

**Safety model.** Deletion may only happen strictly inside the approved roots (`/opt/deploy`, the `/root` cutover-staging namespace, `/var/log/torii-continuum`). Every candidate is canonicalised (`realpath`) and re-checked through `ret_safe_target`: not a symlink, its parent is **exactly** the approved root (depth 1, no traversal/re-parenting), not on/under any protected path, and not the root itself or `/`. A candidate that fails any check is **skipped and warned** (per-path fail-closed), never deleted. Enumeration is NUL-safe `find -print0` (never a glob or eval), so hostile directory names (spaces, newlines, `$(...)`, backticks, `../`) cannot break out; `rm` is always quoted. `flock` serialises concurrent runs; a second sweep reclaims nothing. The deploy conf is parsed **line-wise** for the target tag only (never sourced), so a hostile conf cannot execute. No secret is read, written, or logged.

**Wiring + reporting.** `ops/deploy-unattended.sh` runs the sweep as an **isolated process** after a verified-good deploy + `prune_releases`; a sweep failure is logged and ignored (cleanup must never fail a deploy that already succeeded). `ret_report` prints reclaimed item count + bytes and, per approved mount, the current used-percent and free MiB, with an **80% capacity warning** and the retained **2 GiB fail-before-mutation** floor echoed. The cutover's `preflight_free_space` gains a matching non-fatal **80% warning** (`PREFLIGHT_WARN_PCT=80`) while keeping the `PREFLIGHT_MIN_FREE_MB=2048` die-gate unchanged.

**Tests.** New `ops/test/torii-disk-retention.test.sh` (**60 checks**) sources the tool into a `mktemp` sandbox and drives the pure + FS functions: `is_within`/`is_protected`/`safe_target` (symlink refusal, `../` escape, depth>1, root-itself, protected candidate, missing path), success/failed classification, the full retention matrix including the **failed-deploy retention rule** (a failed run is kept until a later verified run supersedes it) and no-verified-run fail-safe, idempotency, a **hostile dir name** with an embedded `$(...)`+backticks proving no command executes and the quoted `rm` still prunes it, source-clone pruning (keeps live, never follows a symlink into a protected path), log rotation (in-place truncate with inode preserved, keep newest N, refuse a non-approved dir), reporting (reclaimed>0, MiB formatting, integer FS%, stubbed 95%→warns), the fail-closed pin/health/service-state gates (conf never executed), and static safety guards (strict mode, non-root refusal, flock, `print0`, no bare glob-rm, every delete gated through `ret_safe_target`, sourceable dispatcher, protected-list membership, never sources the conf). `deploy-unattended.test.sh` adds asserts that the wrapper invokes the sweep and treats its failure as non-fatal.

Full validation: retention **60/60**, deploy-unattended **99/99**, cutover **106/106**, vitest **1116/1116**, agent `node --test` **180/180**, `npm run build` clean. Version → **0.2.67-alpha** (root+agent package.json + lockfiles); the cutover now pins its own tag **v0.2.67-alpha**; torii-base v0.1.4 / preview v0.1.21-preview unchanged. Issue/PR/annotated tag v0.2.67-alpha; **not deployed** — the enabled `torii-continuum-deploy.timer` and the live production pin are **not** altered.

## v0.2.66-alpha — fix: align agent self-reported version with root + guard against drift

Ops/release-hygiene hotfix (PR #74, merged): the deploy health gate compares the deployed tag to the version the agent reports at `GET /api/health` (read from `agent/package.json`). A prior release bumped the root `package.json` without bumping the agent's, so the agent kept reporting the old version and the gate failed + rolled back. Root and agent (both `package.json` + lockfiles) are bumped together so they stay identical, plus a new `agent/test/version-alignment.test.js` asserts the agent's health-version source equals the root `package.json` so this cannot drift silently again. No runtime behaviour changed. Merged to main; superseded in the release line by v0.2.67-alpha (OPS-RETENTION-1) above.

## v0.2.65-alpha — ops: robust onboarding CTA detection (OPS-CUTOVER-6) + live-cutover closeout

**Mission close-out: v0.2.63-alpha is LIVE on `chiefmonkey.art`.** The one-time final cutover completed and live acceptance passed: root launcher **HTTP 200**; `nginx`, torii-base **sidecar**, and **continuum-agent** services **active**; Kanban acceptance passed with the v0.2.63 read-only todo overlay — **Torii Quest** 6 cards (3 Todo / 0 Doing / 3 Done), **Continuum** 7 cards (6 Todo / 0 Doing / 1 Done); onboarding preview passed; the unattended **`torii-continuum-deploy.timer` is enabled and active** (enabled only after the successful converge per OPS-CUTOVER-3); the OPS-CUTOVER-5 **free-space preflight** and rollback protections were verified in the live run. The one-time cutover, live-acceptance, and deployment-automation tasks are now **DONE**.

**The fix (OPS-CUTOVER-6).** The live run surfaced one post-deploy false-failure: the onboarding **CTA probe** rejected a valid, live page. Root cause: the probe required an **exact substring** (`Sign in with browser extension`), but the live button label is wrapped in an icon `<svg>`/`<span>` and the CTA wording can drift across preview revisions. Fix in `ops/torii-final-cutover.sh`: **intent-based, markup-tolerant** detection — `normalize_cta_text()` strips tags→spaces, collapses whitespace, lowercases; `text_has_cta()` matches `PREVIEW_CTA_REGEX` (`sign[ -]?in (with|using)( [a-z0-9]+)* extension`); the public probes (`url_has_cta`/`wait_url_has_cta`) and the pre-mutation asset check all use it. A reworded-but-valid CTA (`Sign in with a browser extension`, `Sign in using a Nostr extension`) or a label split across `<span>`/`<svg>` now passes, while a blank/error page still **fails closed**. The canonical `PREVIEW_CTA` string is retained only as a log/summary label, never for matching. Tests (OPS-CUTOVER-6, +15): static asserts that no exact-substring CTA check remains, plus functional replays that `source` the actual matcher + regex from the script and prove markup-wrapped/reworded CTAs (incl. the shipped `v0.1.21` asset) pass and blank/error pages fail. Full validation: cutover **103/103**, deploy-unattended **97/97**, vitest **1116/1116**, agent `node --test` **178/178**, `npm run build` clean. Version → **0.2.65-alpha** (root+agent package.json + lockfiles); the cutover now pins its own tag **v0.2.65-alpha**; torii-base v0.1.4 / preview v0.1.21-preview unchanged. Issue/PR/annotated tag v0.2.65-alpha; **not re-deployed** and the now-enabled timer is **not** altered.

## v0.2.64-alpha — ui: gate index on stored session, never auto-login on boot

Frontend-only fix (PR #71, merged): the index route now gates on a stored session and never auto-logs-in on boot. Root `package.json` bumped to `0.2.64-alpha`. Not separately tagged; superseded in the deploy line by the v0.2.65-alpha cutover release (which pins v0.2.65-alpha). Recorded here for release-log completeness.

## v0.2.63-alpha — board: project todos surface as read-only Kanban cards (KANBAN-TODO-OVERLAY) + ops disk-safety (OPS-CUTOVER-5) — LIVE on chiefmonkey.art

Fix for a **live v0.2.62-alpha acceptance blocker**: both `/projects/{slug}/board` routes rendered Todo/Doing/Done with **0 cards** even though the projects had nonzero open todos (Continuum 6 open, Torii Quest 3 open). Root cause: project **todos** (kind 30081, edited on the Overview tab) and board **cards** (kind 30084) are distinct entities and were never bridged — the board read only `cardsFor` (empty until a card is manually added) plus the agent import set (empty when logged out), so every fresh/migrated board showed 0 cards. Fix: a **read-only overlay** in `src/views/board.js` renders each project todo as a read-only board card (open→Todo-conventional column, done→Done-conventional column via the shared `columnForStatus`), included in the header total, per-column counts, and empty-check, and linking back to the Overview tab to edit. The overlay is **never written to the store** (mirrors the existing agent-import overlay), needs no migration, works logged-out, and is deliberately kept out of `boardStatsFor` (dashboard progress stays card-based per KANBAN-PROG-1, consistent with imported cards). New pure primitive `filterTodosForColumn` is unit-tested. **Auth/dashboard observations were EXPECTED, not defects:** `#/dashboard`→`#/` is the unit-tested `guardRedirect` protecting `/dashboard` when unauthenticated; the root "sign in" shell renders when there is no Continuum NIP-07 session (a browser nostr extension present ≠ an app session). Ops (OPS-CUTOVER-5): disk-safety hardening — a **preflight free-space gate** (`preflight_free_space`, ≥2048 MiB on `/root`,`/home`,`/opt`,`/var/www`, deduped by mountpoint) runs FIRST in `main` and fails closed before any clone/mutation; the rollback backup tar now **excludes regenerable cache/build artifacts** (`node_modules`,`.git`,`.cache`,`.npm`,`dist`,`.vite`) while still capturing `env`/`registry.json`/`root_app.conf` byte-for-byte. Tests: vitest 1114/1114 (adds `board-todos.test.js`, +11), agent `node --test` 178/178, cutover 88/88, deploy-unattended 97/97, `npm run build` green; root+agent package.json 0.2.63-alpha; cutover pins its own tag v0.2.63-alpha; torii-base v0.1.4 / preview v0.1.21-preview unchanged. Issue/PR/annotated tag v0.2.63-alpha. **Subsequently deployed to `chiefmonkey.art` and accepted live** (see the v0.2.65-alpha closeout entry above): launcher HTTP 200; nginx/sidecar/continuum-agent active; Kanban acceptance Torii Quest 3/0/3, Continuum 6/0/1; onboarding passed; `torii-continuum-deploy.timer` enabled + active; free-space preflight + rollback verified.

## v0.2.62-alpha — ops: prune stale cutover staging dirs after success (OPS-CUTOVER-4)

Ops-only hotfix from a live run that hit **`ENOSPC` at `npm ci`** on a small host: every cutover leaves a ~629M timestamped staging dir under `/root/torii-final-cutover-<UTC>/` (clone + `node_modules`) and nothing pruned them, so repeats accumulated 2.5G+. Fix: `prune_old_staging_dirs` runs **last** in `main` (reached only after a fully successful cutover, so a failed run keeps its newest staging dir for inspection), keeps only the newest `KEEP_STAGING_DIRS`=1 (always including the just-created `RUN_ROOT`), and removes older ones via NUL-safe `find … -print0` (no bare `rm` glob). Scoped strictly to the `/root/torii-final-cutover-*` namespace — never touches `/home/continuum/app` or the live webroot. Root+agent package.json 0.2.62-alpha; torii-base v0.1.4 / preview v0.1.21-preview unchanged. Not deployed.

## v0.2.61-alpha — ops: unattended Ansible role-var resolution + retry-storm fix (OPS-CUTOVER-3)

Ops-only hotfix from a **live v0.2.59-alpha run** that passed the torii-base phase and then failed the Continuum unattended converge at the first role task with `continuum_user is undefined` (no app/agent runtime code changed). Root cause: the server-side pull (`ops/deploy-unattended.sh`) never created the hand-copied, gitignored `group_vars/all.yml` that manual installs rely on for the role's structural identity vars; it wrote only `torii_domain`+`continuum_version`. Fixes: (1) the role now ships `continuum_user`, `continuum_repo`, `continuum_agent_host`, `continuum_agent_port`, `continuum_mount_path`, `continuum_vite_agent_url` as defaults, and the wrapper passes per-host values via a validated `-e @continuum-deploy.extra.json` (no `group_vars/all.yml`), with `continuum_version` kept required/fail-closed and domain+repo validated before interpolation; live config preserved byte-for-byte, vault-free. (2) The cutover installs the deploy timer with `--no-enable-timer`, runs the first converge manually + health-gates it, and enables the timer only after a fully successful cutover (no retry storm). Tests: deploy-unattended 97/97, cutover 65/65; root+agent package.json 0.2.61-alpha; torii-base v0.1.4 / preview v0.1.21-preview unchanged. Not deployed.
## v0.2.60-alpha — ui: raise login muted text to WCAG AA contrast

Frontend-only release (`src/styles/landing.css` only — **no agent code changed**, `src/views/login.js` untouched; onboarding preview stays **v0.1.21-preview**). Root `package.json` + lockfile bumped `0.2.59-alpha → 0.2.60-alpha`. (v0.2.59-alpha was already claimed by OPS-CUTOVER-2 on main, so this ships as 0.2.60.)

**Why.** The fancy glass login card's muted text (body lede, the "agent reachable · No account…" status line, the version footer, and the link separator) inherited the dim `--muted-foreground` grey (≈ rgb(166,160,150)). Over the translucent glass — where the blurred Vermilion Dawn torii glow can lighten the effective background to ≈ #3a2c22 — that grey drops to ~5:1 and can fall below the 4.5:1 WCAG AA floor on brighter spots.

**Change.** Login-scoped colour overrides (landing.css loads after theme.css at equal specificity, so these win over `.muted` without touching the global token or any other surface): lede → `rgba(255,246,236,0.92)`; status → `rgba(255,244,232,0.88)`; version footer → `rgba(255,238,220,0.85)`; link separator → `rgba(255,238,220,0.75)`. All land ~8–14:1 against the dark glass, comfortably clearing AA (4.5:1 normal / 3:1 large). Warm off-whites preserve the amber-on-bronze aesthetic. No layout, glass treatment, background image, buttons, or subtitle/link colours changed (subtitle amber ~9.5:1 and links `--foreground/.9` already pass).

**Tests.** Root `vitest run` **1103/1103** (unchanged — CSS-only, no source-structure assertions affected). `npm run build` clean; login webp still emitted/referenced.

## v0.2.59-alpha — ops: cutover public-webroot 403 + rollback hotfix (OPS-CUTOVER-2)

Ops-only hotfix to `ops/torii-final-cutover.sh` from a **live v0.2.58-alpha run** (no app/agent runtime code changed; onboarding preview stays **v0.1.21-preview**; root + agent package.json bumped 0.2.58→0.2.59-alpha). Two bugs observed live and fixed:

1. **Public launcher served HTTP 403.** The script sets `umask 077` (correct for root-only backups/state), but the git checkout inherited it, producing 0600 files / 0700 dirs. torii-base copies its launcher with mode-preserving `cp -a`, so those private modes landed in `/opt/torii/launcher` and nginx answered 403. **Fix:** `clone_annotated_tag` checks out sources under a public `umask 022` (restoring the prior umask after); `deploy_torii_base` runs the sanctioned bootstrap under `umask 022` in a subshell; and a new `enforce_public_static_modes` forces the launcher webroot to **0755 dirs / 0644 files** — the exact manual recovery the operator ran. Widening is strictly scoped to `/opt/torii/launcher`; `/opt/torii/env` (0640, holds `TORII_ADMIN_TOKEN`), `registry.json` and `root_app.conf` sit above it and are never chmodded. The onboarding-preview stage (a `mktemp -d` at 0700) is normalised through the same shared `set_public_tree_modes` helper before its atomic swap.
2. **A fatal error after mutation did not roll back.** `die(){ exit 1; }` bypassed the `ERR` trap, so `FATAL: public launcher probe failed with HTTP 403` exited with **no rollback**. **Fix:** rollback is now driven by a single recursion-guarded **`EXIT`-trap** chokepoint (`on_exit` → `rollback`) reached by every exit path — a `set -e` abort, a `cmd || die` short-circuit, or an explicit `die`/`exit`. `rollback` is reentrant (`ROLLBACK_ACTIVE` guard + `set +e`) and never calls `exit` itself; a failure before any mutation is a safe no-op.

**Recovery / scope of the interrupted run.** The failed run stopped in `validate_torii_base`, which precedes `bootstrap_and_deploy_continuum` and `deploy_preview`. By phase order, **no Continuum pin or onboarding-preview state was mutated** — only torii-base was redeployed. Re-running v0.2.59-alpha from the verified clone is idempotent for the base redeploy and proceeds through the remaining phases.

**Tests.** `ops/test/torii-final-cutover.test.sh` retargeted to v0.2.59-alpha and extended to **59 checks**: static asserts (umask 022 in checkout + bootstrap, `enforce_public_static_modes` on the launcher webroot, 0755/0644 pins, no chmod on env/registry/root_app, `trap on_exit EXIT`, rollback recursion guard + no-op guard + never-exits) plus functional replays (0600/0700 under `umask 077` → find-chmod → 0755/0644; backup→mutate→restore + absent-path cleanup; a `die`-after-mutation harness proving the EXIT-trap rolls back, and that a pre-mutation die is a no-op; recursion-guard runs the body exactly once).

**Validation (Node 20.20.1).** `bash -n` clean; ops cutover suite 59/59; vitest and agent `node --test` green; `npm run build` clean; no conflict markers. `shellcheck` unavailable in this environment. **Not deployed** (per instruction).

## v0.2.58-alpha — ui: fancy glass login with blurred Vermilion Dawn torii background

Frontend-only release (`src/views/login.js` + `src/styles/landing.css` + new `src/assets/torii-login-bg.webp`; **no agent code changed**; onboarding preview stays **v0.1.20-preview**). Root `package.json` + lockfile bumped `0.2.57-alpha → 0.2.58-alpha`.

**Why.** The unauthenticated login screen was a plain card. This redesigns it into a premium, branded surface without touching *when* it appears (the auth gate is unchanged — login still shows only when there is no live session).

**Change.** Login now renders a full-viewport blurred "Vermilion Dawn" torii backdrop (`.login-bg`, `aria-hidden`) under a centered frosted-**glass** modal (`.login-card.glass`, `backdrop-filter: blur(22px) saturate(140%)`). The torii image ships as `src/assets/torii-login-bg.webp` (64 KB) referenced via CSS `url()` so Vite hashes/emits it for cache-busting. Premium wordmark ("Continuum" display + tracked "PROJECT ENGINE" subtitle with a vermilion accent rule), a full-width vermilion→gold gradient sign-in button, and secondary links below. Subtle motion (slow ken-burns on the backdrop + modal entrance) is fully disabled under `prefers-reduced-motion`. Reuses the existing `--font-display` system stack (no external fonts — strict no-CDN policy). Version stamp preserved as a small muted modal footer line. All rendering stays `h()`/textContent (no innerHTML); NIP-07 sign-in, "Explore the demo", and About links preserved verbatim.

**Tests.** Root `vitest run` **1103/1103** (unchanged — source-structure login assertions still hold). `npm run build` clean; `dist/assets/torii-login-bg-*.webp` emitted and referenced from the hashed CSS.
## v0.2.58-alpha — OPS-CUTOVER-1: audited combined cutover as an in-repo, root-owned operator script

Ops-only release (**no app/agent runtime code changed** — a new script + test + README under `ops/`, docs, and the version stamps; onboarding preview stays **v0.1.21-preview**). Root + agent `package.json` bumped `0.2.51-alpha → 0.2.52-alpha` (the script targets its own release tag and the Continuum health gate asserts that version).

**Why.** A prior delivery pasted the standalone cutover script body straight into an interactive VPS shell and the paste **truncated mid-function**. An interactive shell executes whatever it has received, so a truncated paste can begin a partial, dangerous run. This release incorporates the same audited cutover into the repo so it is fetched from **one immutable annotated release tag** and invoked with a short command from a verified clone: `sudo bash ops/torii-final-cutover.sh`.

**Two structural defenses replace the broken delivery.**
- **Anti-partial-delivery brace group.** The entire executable body lives inside a single `{ … }` group whose closing brace is the last line. `bash` parses to the matching brace before running anything, so a truncated copy is missing the brace, fails `bash -n`, and runs **nothing** (verified at four truncation depths).
- **No `exec sudo -- bash "$0"`.** When pasted/sourced, `$0` is the interactive shell (e.g. `-bash`), so that idiom re-execs the wrong thing. The script instead **requires root** (dies with the documented invocation) and **refuses to be sourced** (`BASH_SOURCE[0]` ≠ `$0`).

**Behaviour preserved from the audited source** (`/home/user/workspace/torii-final-cutover.sh`, reviewed line-by-line against the current repos): exact annotated-tag verification (`git cat-file -t` == `tag`) + version markers for torii-base **v0.1.4** (VERSION / sidecar `package.json` / `const VERSION = '0.1.4';` / launcher 'Continuum amber'), torii-continuum **v0.2.58-alpha**, onboarding preview **v0.1.21-preview** (VERSION + exact CTA "Sign in with browser extension"); root-only timestamped backups under `/root/torii-final-cutover-<UTC>/`; torii-base redeploy via its sanctioned bootstrap (`TORII_DOMAIN` + `SKIP_CERTBOT=1`); Continuum OPS-DEPLOY-2 bootstrap + root-only pin + `systemctl start` with a `/api/health` **version gate**; **fail-closed** onboarding-preview layout detection (root-symlink vs continuum-dir; ambiguity/absence aborts) with an atomic stage → `mv -T` → `.prev` swap that keeps exactly one rollback; registry `root_app` / app-name preservation checks; ERR-trap rollback. Also fixed the source draft's mixed-case `SIDEcar_HEALTH_URL` typo.

**Security / privacy.** Public HTTPS clones only; no secret read, written, or printed; no broad sudoers, no `NOPASSWD`, no auth weakened; existing `config.yaml` / `session_secret` / funded key preserved byte-for-byte by the hardened role (the script delegates, never reimplements). This script does **not** deploy on your behalf.

**Docs.** New `ops/torii-final-cutover.README.md` (invocation, rollback locations, and a **preflight** confirming the prior truncated paste made no mutations).

**Tests / verification (Node 20.20.1).** New `ops/test/torii-final-cutover.test.sh` **36/36** (brace-group structure + truncation-fails-`bash -n`, root/source guards, no `exec sudo`, pinned annotated tags + version markers, fail-closed preview detection, atomic swap + single rollback, health gates, backups, no-secrets / no-broad-sudoers, HTTPS-only). All ops shell suites green (`continuum-adopt` 219, `deploy-unattended` 55, `deploy-restart` 25, `installer-preflight` 18, `installer-shared-parent` 10, `installer-signal` 9, `nginx-install` 13), root `vitest run` **1032/1032**, `npm run build` clean (0.2.52-alpha, `dist/` free of `preview-assets/`). shellcheck UNAVAILABLE in sandbox (`bash -n` clean on every ops script). Sole attribution Chiefmonkey. Code + PR only — **not merged, tagged, or deployed.**

## v0.2.57-alpha — ui: build-time version stamp in sidebar footer + login modal

Frontend-only release (`src/shell.js` + `src/styles/landing.css` + `vitest.config.js` + new `src/version-stamp.test.js`; **no agent code changed**; onboarding preview stays **v0.1.20-preview**). Root `package.json` + lockfile bumped `0.2.56-alpha → 0.2.57-alpha`.

**Why.** The UI showed no version anywhere in the shell, so an operator couldn't tell which build was deployed. The Vite build already baked `__APP_VERSION__` (read from `package.json`) into the bundle — the login card + landing eyebrow used it, but the always-visible sidebar did not.

**Change.** The sidebar footer now renders a small muted `v0.2.57-alpha` stamp beneath the "Local-first…" blurb, visible to both logged-in and demo/unauthenticated users. New exported `appVersion()` helper in `src/shell.js` returns `v${__APP_VERSION__}` (falls back to `v—` outside Vite); `renderSidebar()` fills a `data-app-version` placeholder via **textContent** (never innerHTML, even though the constant is a trusted build value). New `.sidebar-version` style reuses existing muted tokens (no new design language — the login redesign is a separate later PR). The login modal already surfaces the version in its eyebrow; unchanged.



## v0.2.56-alpha — npub: add independent NIP-19 oracle test vectors (cross-validated against nostr-tools)

Test-only release (frontend; `src/lib/npub.test.js` only — **no runtime code changed**, `src/lib/npub.js` untouched; onboarding preview stays **v0.1.20-preview**). Root `package.json` + lockfile bumped `0.2.55-alpha → 0.2.56-alpha`.

**Why.** The hand-rolled Bech32 codec (`parseNpub`/`toNpub`/`shortNpub`) was cross-validated against nostr-tools `nip19` (the de-facto NIP-19 reference) on 131 checks, but the committed suite only asserted a single canonical vector + self round-trips. Two of those known-good real-world vectors are now permanent regression tests, tying the codec to the reference rather than to its own round-trip.

**Change.** New `describe('npub — independent NIP-19 oracle vectors')` block asserting, per vector, `toNpub(hex) === npub`, `parseNpub(npub) === { ok:true, hex }`, and cross-form canonicalization (`parseNpub(npub).hex === parseNpub(hex).hex`). Vectors: fiatjaf `npub180cvv07tjdrrgpa0j7j7tmnymzyc8huy2kl8le9cy49xcrn63edql23cv2` and `npub1xtscya34g58tk0z605fvr788k263gsu6cy9x0mhnm87echycx3ys7gdt7w`.

**Tests.** Root `vitest run` **938/938** (was 932, +6). `src/lib/npub.test.js` 12 → 18.

## v0.2.55-alpha / agent v0.2.50-alpha — FIXUP-1: accept npub1 operator input + scrub error logs + dashboard caption

Reviewer-remediation release on the `feature/continuum-extra-jobs-batch` branch, touching BOTH frontend and agent (new `src/lib/npub.js` + `src/lib/npub.test.js`, `src/data/store.js`, `src/views/team.js`, `src/data/members.test.js`, `src/views/dashboard.js`; new `agent/lib/scrub.mjs` + `agent/test/scrub.test.js`, `agent/index.mjs`). Root `package.json` bumped `0.2.54-alpha → 0.2.55-alpha`; agent `package.json` bumped `0.2.49-alpha → 0.2.50-alpha` (both lockfiles synced). Onboarding preview stays **v0.1.20-preview**.

**FIX A (BLOCKING) — accept Bech32 `npub1…` operator input.** TEAMS-1 validated the operator npub as 64-hex only, so real `npub1…` keys were rejected. New **dependency-free** Bech32 codec `src/lib/npub.js` (`parseNpub`/`toNpub`/`shortNpub`; standard BIP-173 polymod, generator `[0x3b6a57b2,…]`, final XOR 1 — root frontend stays vite+vitest-only): `parseNpub` accepts a checksum-verified `npub1…` OR a raw 64-hex key, returning canonical lowercase hex. `store.js addMember` validates+normalizes via `parseNpub` and stores canonical hex so dedupe holds across equivalent forms; `team.js` uses the shared `shortNpub` and accepts either input form. Tests: `src/lib/npub.test.js` (12, canonical NIP-19 vector) + `members.test.js` +3.

**FIX B — scrub the generic error-handler logging.** `agent/index.mjs`'s `setErrorHandler` logged the full `err` (stack/secret-bearing). Now logs `{url, code, name, msg: scrub(err.message)}` only. New `agent/lib/scrub.mjs` redacts ≥16-hex runs + `nostr+?walletconnect://…` URIs then truncates to 200 chars — its own module so it's testable without booting Fastify. <500 pass-through + sanitized 5xx unchanged. Test: `agent/test/scrub.test.js` (6).

**FIX C — document a dashboard progress limitation.** `dashboard.js` per-project progress gains a muted caption ("Counts local board cards; imported read-only cards not included.") — imported read-only source-sync cards aren't persisted so `boardStatsFor` can't count them; folding them in is deferred as **KANBAN-PROG-2** (new not-started TODO).

**Tests.** Root `vitest run` **913/913** (was 898, +15). Agent `node --test` **178/178** (+6). `npm run build` clean (version stamp 0.2.55-alpha). Code + local commit only — not pushed, not a PR.

## v0.2.54-alpha — CARD-AGENT-1: Kanban card → agent "vibe code" action (prefill-only)

Frontend-only release (`src/chat.js` + `src/views/board.js` + new `src/views/card-prompt.js` + new `src/views/card-prompt.test.js`; **no agent code changed, no agent version bump**; onboarding preview stays **v0.1.20-preview**). Root `package.json` bumped `0.2.53-alpha → 0.2.54-alpha` (agent stays at `0.2.49-alpha`).

**Ask (job #1 tail).** *"The team can get tasks and vibe code their responses."*

**Change.** Each Kanban card gains one new action button (glyph `✦`, aria-label "Ask Continuum to work on this task") in the existing `.card-moves` row. Clicking it drafts a bounded task prompt from the card and **prefills it into the chat dock — it does not send it.** A new chat export `compose(text)` (`src/chat.js`) sets `mode='page'`, re-derives the active thread via `syncActiveThread()` (so the turn lands in the project board thread), fills + autosizes the input, expands + focuses the dock, and re-renders the context chip — it never calls `send()` and no-ops if the dock isn't mounted. In `board.js`, the new iconBtn calls `askContinuum(slug, card, columns)`, which derives the project name (+ slug) and column name, re-asserts the board chat context, and calls `compose(prompt)`; the button is always enabled (works in mock mode too). The pure DOM-free `buildCardPrompt(card, projectName, columnName)` (`src/views/card-prompt.js`) composes `Work on this task.\nTitle: …` + optional `Details: …` (omitted when empty) + `Project: …` + `Status: …`, trims each field, and caps the total at ~600 chars.

**Consent boundary (critical).** The agent spends sats per request, so `compose()` only prefills/expands/focuses — the operator reviews the drafted turn and explicitly hits Send. A consent gate on `/api/chat` itself and the agent-side "task → pending draft" skill (vibe-coded output landing in `agent/pending/` for human approve + sign/publish) are deferred to **CARD-AGENT-2** (new not-started TODO); no `agent/` code changed here.

**Tests.** New `src/views/card-prompt.test.js` (6 cases: full shape; Details omitted on empty/missing description; each field trimmed; ~600-char cap; bare content object). Root `vitest run` **898/898** (was 892, +6). `npm run build` clean. Code + local commit only — not pushed, not a PR.

## v0.2.53-alpha — TEAMS-1: operator roster + Kanban card attribution (local-first foundation)

Frontend-only release (`src/data/schema.js` + `src/data/store.js` + new `src/views/team.js` + `src/main.js` + `src/shell.js` + `src/views/board.js` + new `src/data/members.test.js`; **no agent code changed, no agent version bump**; onboarding preview stays **v0.1.20-preview**). Root `package.json` bumped `0.2.52-alpha → 0.2.53-alpha` (agent stays at `0.2.49-alpha`).

**Ask (job #1).** *"Lets open up teams… the admin can invite other npubs to an editors level… maybe we should call them operators… the team can all add their own notes and tasks… and these can be entered on the kanban and moved around."*

**Scope decision.** LOCAL-FIRST FOUNDATION only. The roster is a local list of operator npubs the admin has designated; it carries **no authorization weight** and the agent's `requireAdmin` is untouched. Real server-side operator authorization + relay multi-user sync are explicitly deferred to TEAMS-2.

**Change.** New addressable kind `KIND.TEAM_MEMBER = 30093` (`d = member:<npub>`). `emptyState()` gains a **global** `members: []` (workspace-wide, so `deleteProject` does NOT cascade to it), with defensive `initStore()` coercion. Three exported store helpers mirror `addTodo`/`addCard`: `listMembers()` (sorted by `addedAt`), `addMember({npub,label})` (validates a 64-hex npub, lowercases + trims, rejects duplicates, clamps label to 40 via `cleanText`, role `'operator'`, `addedBy 'admin'`), and `removeMember(npub)` (case-insensitive, no-op on unknown). A new Team view (`src/views/team.js`, route `/team`, nav item after Dashboard) lets the admin add operator npubs (with optional labels) and remove them; every row renders via `h()`/`textContent` only and re-renders in place through a `subscribe()` handler. On the Kanban, `openCardEditor`'s free-text assignee input becomes a `<select>` populated from the roster ("Unassigned" + operator display strings), reusing the existing `assignee` field unchanged; an empty roster degrades to just "Unassigned" and a pre-roster assignee is preserved as a "(not on roster)" option.

**Tests.** New `src/data/members.test.js` (17 cases: npub validate/lowercase/trim, empty/short/non-hex reject, duplicate reject, label clamp, default empty label, `listMembers` sort + copy, `removeMember` variants, persistence, legacy coercion, no `deleteProject` cascade). Root `vitest run` **892/892** (was 875, +17). `npm run build` clean. Code + local commit only — not pushed, not a PR.

## v0.2.52-alpha — CHAT-CONTEXT-1: project-scoped + page-aware chat threads

Frontend-only release (`src/chat.js` + new `src/chat-threads.js` + `src/chat-threads.test.js` + `src/styles/chat.css`; **no agent code changed, no agent version bump**; onboarding preview stays **v0.1.20-preview**). Root `package.json` bumped `0.2.51-alpha → 0.2.52-alpha` (agent stays at `0.2.49-alpha`).

**Ask (jobs #5 + #6).** #5 *"The chat should be page aware… a side conversation like, whilst you're doing that job on continuum, can you find me the best things to do in Costa Rica."* #6 *"The chat in the Projects area however are specific to that project… these apps are all interoperable."*

**Change.** The chat dock's single global message array is replaced by a per-thread map keyed by context+mode. A new pure DOM-free module `src/chat-threads.js` exports `threadKeyFor(ctx, mode)`: general mode → one shared `'general'` thread; page mode inside a project → `'project:<slug>'` (all pages of that project share the thread); page mode elsewhere → `'page:<route>'` (per page). Slug comes from an explicit router `projectSlug` else parsed from the view `where` (`project:<slug>`/`project-board:<slug>`; the `projects` index has no colon so it is a page thread). A small accessible `<button class="chat-mode">` next to the context chip flips "This page" (default) ↔ "General" (`aria-pressed` + dynamic `aria-label`; chip reads `context · general` in general mode). The context object sent to the agent is enriched with `label`, `where`, `mode`, `route`, `pageType` (via `pageTypeFor`), `projectSlug`, and best-effort `columnId`/`cardId` (null); the agent ignores unknown fields and mock replies still work. Threads persist to `localStorage['continuum.chat.threads']`, each bounded to `THREAD_CAP=100` (oldest trimmed via `trimThread`), loaded defensively (`sanitizeThreads`, try/catch → in-memory only on failure). `send()` pins the turn to `activeKey` before the await so a late AI reply lands in the originating thread. User/AI text is still rendered only via `textContent`. True in-app agent editing is **not in scope** — a follow-up TODO is recorded.

**Tests.** New `src/chat-threads.test.js` (19 cases: thread-key derivation across project board/home/dashboard/marketplace/projects-index/general/missing-route, slug parsing, page-type mapping, trim cap, sanitize drop/cap). Root `vitest run` **875/875** (was 856, +19). Code + local commit only — not pushed, not a PR.

## v0.2.51-alpha — KANBAN-PROG-1: dashboard progress from real kanban data

Frontend-only release (`src/data/store.js` + `src/views/dashboard.js` + `src/data/board.test.js`; **no agent code changed**; onboarding preview stays **v0.1.20-preview**). Root `package.json` bumped `0.2.50-alpha → 0.2.51-alpha` (agent stays at `0.2.49-alpha`).

**Ask (job #2).** *"Connect the progress to the data on the Kanban."*

**Root cause.** The dashboard's per-project progress and the top "Overall progress" card were both derived from milestone status (`milestonesFor`), which is mock-ish seed data disconnected from what the operator actually manages on the Kanban boards.

**Change.** New pure store helper `boardStatsFor(slug)` (exported) returns `{ total, backlog, todo, doing, done, percent }` by counting cards per column and folding each column name into a status bucket via `bucketForColumnName()` — the inverse of `board.js`'s `columnForStatus()`, sharing its regex vocabulary (done|complete|shipped → done; doing|progress|active|wip|review → doing; backlog|icebox|someday → backlog; todo|to do|to-do|inbox → todo; default → todo) so board placement and dashboard progress agree. `percent` = done/total rounded, 0 when total is 0; safe for a project with no board/cards. The dashboard's "Overall progress" card now aggregates board stats across all projects (done/total cards), and the "By project" section shows per-project total, a Done/Doing/Todo/Backlog breakdown line, and a done/total progress bar. The per-project section is now re-rendered in place via a `subscribe()` handler (cleaned up alongside the provider poll on leaving `#/dashboard`) so adding/moving a card reflects immediately.

**Tests.** `src/data/board.test.js` +3: default Todo/Doing/Done buckets + percent; empty board → all zeros/percent 0; custom names (Review → doing, Icebox → backlog). Root suite 856 pass.

## v0.2.51-alpha — ONBOARD-UI-1: clearer signer-extension login copy + stronger step wayfinding

Onboarding-preview UI release (**no app/agent runtime code changed** — the change is confined to the vendored design-review mockup under `preview-assets/`, which `vite build` never bundles). Closes GitHub issue **#57**. Root + agent `package.json` bumped `0.2.50-alpha → 0.2.51-alpha`; onboarding preview advanced to **v0.1.21-preview** (`preview-assets/onboarding-v0.1.21/`, cut as a fresh self-contained version dir from v0.1.20 per the repo convention; v0.1.20 stays frozen).

**Why.** Live review flagged two onboarding rough edges: the Step-1 login button named a specific product ("Sign with Plebeian Signer") rather than the signer *mechanism*, and the numbered step indicators didn't make "where am I / what's done" obvious enough.

**Changes.**
- **Login copy.** Primary Step-1 CTA now reads exactly **"Sign in with browser extension"**; the lede names the mechanism ("a browser extension such as Plebeian Signer, nos2x or Alby"); ghost button → "Use a remote signer instead"; no-signer message → "No browser extension signer found — install a NIP-07 extension (e.g. Plebeian Signer, nos2x or Alby)". No tracking/CDN/key material added; `onboarding-client.js` is byte-identical to v0.1.20 apart from that one message string (routing, `CONTINUUM_HOME`, `data-claimed`, `renderSuccessAdvance`, duplicate-pay guards all intact).
- **Step wayfinding (`shared.css`).** Completed steps are **filled** (bronze `--bronze` chip, dark numeral, weight 600); the current step gets a **brighter** amber-bright 3px ring + glow + weight 600 (was a 2px `--amber` ring), 36px chip size preserved. Added `.step-dot:focus-visible` amber-bright outline for keyboard nav. No new animation (reduced-motion safe). Colour-blind safe via size + fill + ring cues.
- **Doc fix.** Stale onboarding `README.md` header `0.1.19-preview` → `0.1.21-preview`; top-level `preview-assets/README.md` "Current preview" pointer → v0.1.21 with a rewritten deploy example.

**Preserved.** Claimed-Routstr simplified terminal state + routing to app/login/dashboard unchanged.

**Accessibility.** WCAG: completed numeral on bronze **5.78:1** (AA small text), current numeral on amber **10.75:1**, current/focus ring vs bar **14.15:1** (≥3 UI); keyboard focus ring added; reduced-motion honoured.

**Tests / verification (Node 20.x).** New v0.1.21 tests assert the new button copy (+ absence of the old string), the browser-extension/Plebeian-Signer step-1 context, the new signer-not-found message + NIP-07 mention, the step-dot wayfinding states, and the README version header. Root `vitest run` **1032/1032** (19 files, +160), `npm run build` clean (0.2.51-alpha, `dist/` free of `preview-assets/`). No headed browser in sandbox → static QA artifact (desktop + mobile step strips, all states) + programmatic WCAG audit. Sole attribution Chiefmonkey. Code + PR only — **not merged, tagged, or deployed.**

## v0.2.50-alpha — LAYOUT-1: constrain chat dock to the main column + full-height sidebar

Frontend-only release (CSS only — `src/styles/layout.css` + `src/styles/chat.css`; **no JS/shell/agent code changed**; onboarding preview stays **v0.1.20-preview**). Root `package.json` bumped `0.2.48-alpha → 0.2.50-alpha` (agent stays at `0.2.49-alpha` from the NWC-ERR-1 slice on this batch branch; root lockfile top-level `version` left as-is per prior convention).

**Ask (job #4).** *"Make the chat bar at the bottom stay within the page content… and the left sidebar should extend to the bottom of the page 100%."*

**Root cause.** `#app` is a CSS grid (`grid-template-columns: var(--sidebar-w) 1fr; grid-template-rows: 1fr auto`) whose areas were `"sidebar main" / "chat chat"` — so the chat dock spanned **both** columns at the bottom, sitting under the sidebar too, and the sidebar stopped at the top of that chat row instead of running full height.

**Fix.** Changed the grid areas to `"sidebar main" / "sidebar chat"`: the sidebar now spans **both** rows (full height to the very bottom), and the chat dock occupies only the second column under `main`, so it's constrained to the main content width. Rows stay `1fr auto` (the `auto` row sizes to the chat dock's collapsed `--chat-h` / expanded `46vh`; `main` keeps `overflow-y: auto` and takes the `1fr` remainder, so there's no page overflow or double scrollbar). Aligned the chat dock's horizontal padding with the main column (`12px 16px → 12px 32px`, matching main's `32px` side padding) so the input row's edges line up with the content; on mobile (`max-width: 900px`, grid `68px 1fr`) the dock padding drops to `16px` to match the narrower mobile main padding. The chat dock remains a direct child of `#app` (`mountChat(root)` in `src/main.js`), so `grid-area: chat` still applies — no shell restructuring. `.sidebar { overflow-y: auto }` and `.sidebar-footer { margin-top: auto }` continue to scroll internally and pin the footer to the bottom of the now-full-height sidebar. Both light and dark themes unaffected (structural change only).

**Tests.** No new tests (pure CSS). Full root suite green: `vitest run` **853/853** (incl. the `dist/`-building `no-external-cdn` + `nginx-continuum-routing` checks).


## v0.2.50-alpha — OPS-DEPLOY-2: safe unattended deployment (server-side pull)

Ops-only release (**no app/agent runtime code changed** — only new files under `ops/`, docs, and the version stamps). Closes GitHub issue **#54**. Root + agent `package.json` bumped `0.2.49-alpha → 0.2.50-alpha` for the health-gate version invariant.

**Why.** Local-device automation cannot make outbound SSH and interactive VPS SSH prompts for a password, so a push deploy is impossible; the existing role's redeploy still needed a human to run `ansible-playbook` on the box. This adds a **server-side pull** so releasing a version is a single root-only pin-file edit, with no SSH in the deploy loop.

**Design — delegate, don't reimplement.** A small, root-owned wrapper drives the *already-hardened* `continuum` role. State backup, the atomic staging→swap cutover, the version-asserting health gate, rescue rollback, and cleanup all stay in the role; the wrapper only adds the safe transport + tag-verification layer on top.

**New files (all `ops/`):**
- `deploy-unattended.sh` → `/usr/local/sbin/torii-continuum-deploy`. Strict `^v<semver>(-prerelease)?$` tag grammar (rejects branches/SHAs/shell+YAML metacharacters); optional fail-closed allowlist; optional `git tag -v` signed-tag gate (`CONTINUUM_REQUIRE_SIGNED_TAGS=1`); **idempotent no-op** when live `/api/health` version already matches; fresh per-tag clone under `/opt/deploy`; renders localhost vault-free inventory (`continuum_version`+`torii_domain` only); runs `--tags continuum`; **independently re-verifies** the live version; prunes old releases keeping newest N and never the live one. `flock`-guarded, `set -euo pipefail`, refuses non-root, sourceable for in-process tests.
- `systemd/torii-continuum-deploy.{service,timer}` — oneshot + ~5min timer, no inbound SSH/ports.
- `sudoers/torii-continuum-deploy.example` — OPTIONAL remote/CI trigger; locked non-login `toriideploy` principal, `NOPASSWD` on **exactly the wrapper, no args**; never general passwordless sudo.
- `deploy-bootstrap.sh` — idempotent, fail-closed one-time installer (wrapper 0755 root:root; units; root-only `0600` pin-file skeleton it never clobbers; optional principal+sudoers validated with `visudo -cf`; optional dedicated ed25519 key + host-key-pinning guidance).

**Security.** No secret is read, written, or logged — the vault-free path preserves `config.yaml` / `session_secret` / the funded Routstr key byte-for-byte. No auth weakened, no general sudo, no ports opened. A bad release fails closed and self-reverts via the role's rollback.

**Tests / verification.** New `ops/test/deploy-unattended.test.sh` **55/55** (tag grammar incl. injection strings, version gate, allowlist fail-closed, version extraction, localhost/vault-free inventory, prune-keeps-live, wrapper fail-closed guards, oneshot/timer wiring, scoped-sudo/no-`NOPASSWD: ALL`, bootstrap modes/visudo/locked-principal/host-key-pin/no-clobber). Existing `deploy-restart` **25/25**, root `npx vitest run` **872/872**, `npm run build` clean (0.2.50-alpha). No hostnames/devices/secrets. Sole attribution Chiefmonkey. Code + PR only — not merged/tagged/deployed.

## v0.2.49-alpha — NWC-ERR-1: harden NWC onboarding Step 2 error paths

Agent-only release (onboarding preview stays **v0.1.20-preview**; only `agent/` changed). Agent `package.json` + lockfile bumped `0.2.48-alpha → 0.2.49-alpha`; root untouched.

**Root cause.** Step 2 of onboarding (connecting an NWC wallet) surfaced a raw "Internal Server Error" to the operator. `walletConnect()` / `walletTest()` in `agent/core/onboarding.mjs` called `client.getInfo()` inside a `try { … } finally { close() }` with **no catch**. The live NIP-47 path can *throw* (relay unreachable, nip04 encrypt/decrypt failure, JSON parse) rather than returning `{ ok:false }`; the uncaught exception propagated out of the thin Fastify route adapter, and with no app-level error handler Fastify answered a bare `500 "Internal Server Error"`.

**Fix.**
- `agent/core/onboarding.mjs`: wrapped `getInfo()` in `walletConnect()` and `walletTest()` (and `payInvoice()` in `routstrPay()`) with `try/catch`, keeping the `finally { close() }`. A throw now folds into the existing sanitized `502 { ok:false, error:'wallet did not respond to get_info' }` shape so the frontend treats it identically to a non-throwing failure. A new `sanitizeReason()` helper logs a short, bounded reason with any long hex run (secret/pubkey) redacted — the URI/secret never enters a log line or response.
- `agent/index.mjs`: added an app-level `app.setErrorHandler` — defense in depth. Client errors (`statusCode < 500`, e.g. Fastify validation/empty-body 400s) pass through unchanged; any 5xx/unexpected throw is logged in full server-side and answered with a sanitized JSON `500 { ok:false, error:'internal error' }` (no stack, no message, no secret). Structured `{code,body}` onboarding responses, auth 401/403, and rate-limit 429s are all sent via `reply.code().send()` / the rate-limit `errorResponseBuilder`, so they never reach the handler.

**Tests.** Extended `agent/test/onboarding.test.js`: a throwing `getInfo` in `walletConnect()` and `walletTest()` each return 502 (not a bare 500) with `close()` still called; a throwing `payInvoice` in `routstrPay()` returns 502 with `close()` still called; and a secret-discipline test proves the URI/secret never appears in the response body or any log line even when the thrown error message embeds them. Full agent suite: **172 pass / 0 fail**.

## v0.2.49-alpha — CONT-LIVE-UI-1: surface live provider/wallet/kanban data in the UI

Frontend-only release (onboarding preview stays **v0.1.20-preview**; **no agent runtime code changed** — only `src/views/{dashboard,routstr,board}.js`, three new vitest files, docs, and the version stamps). Closes GitHub issue **#52**. Root + agent `package.json` bumped `0.2.48-alpha → 0.2.49-alpha` for the health-gate version invariant.

**Live v0.2.48-alpha acceptance (authenticated) found three UI regressions** where correct backend data never reached the operator:

1. **Dashboard Providers panel blank** despite "Polling every 20s". Root cause: `ProviderCard()` ran the first `tickProvider(body)` synchronously *before* the card was appended, so `body.isConnected` was `false`, the tick bailed (and cleared its own poll), and the body stayed empty until the first 20s interval — a slow/erroring probe made it look permanently blank. Fix: render a synchronous "Checking providers…" placeholder and defer the first tick to `queueMicrotask(() => tickProvider(body))` (the card is in the DOM by the time the microtask runs); the 20s interval is unchanged.

2. **Routstr shows a green `connected` pill but an em-dash Cashu balance.** Root cause: field-name mismatch — `GET /api/wallet/balance` returns `{ total_sats, per_mint, ... }`, but the balance poll read `r.data.balance_sats` → `undefined` → `formatSats(undefined)` → `—`, while the same tick still set `connected:true` and persisted `cashuBalanceSats:undefined`, so the em dash stuck across re-renders. The top-up modal shared the bug (read `received_sats`/`balance_sats`; the endpoint returns `added_sats` only). Fix: pure exported `readBalanceSats()` (prefers `total_sats`, `balance_sats` fallback, returns `null` — not `0` — when absent); the poll writes the number in place (`balanceNumEl.textContent`, no page tear); the receive modal reads `added_sats` then re-reads the authoritative balance.

3. **Kanban header total + per-column counts exclude imported read-only cards.** Root cause: `totalCards` and each `col-count` summed only native store cards (`cardsFor`), never `importedCardsFor`, so a board/column of only imported work read `0`. Fix: both counts now add the imported cards; the distribution primitive is extracted as a pure exported `filterImportedForColumn()`.

**Security.** Fail-closed posture unchanged: every wallet/health/source route remains `requireAdmin`; no proofs, tokens, secrets, or full mint endpoints are rendered; the wallet probe stays a read-only NUT-07/identity check. These are pure client-side field/ordering fixes with no new network or storage surface.

**Note on "expected blank" vs bug.** The dashboard wallet card already states `disabled`/`unreachable`/`degraded` honestly for an unconfigured/missing wallet. The Routstr hero previously rendered `—` for a *configured* wallet purely because of the field bug; with the fix a funded-but-empty or freshly-configured wallet now shows an honest `0 sats` (`/api/wallet/balance` sums to 0 across mints) rather than an em dash. Requirement to see a non-zero balance: one or more `cashu.mints` configured on the agent AND proofs redeemed via top-up (`/api/wallet/receive`).

**Tests.** `src/views/routstr.test.js` (8), `src/views/board-counts.test.js` (7), `src/views/dashboard-structure.test.js` (4). Verification (Node 20.x): root `npx vitest run` **872/872** (18 files, +19), agent `node --test` **168/168** (unchanged), `npm run build` clean (0.2.49-alpha), `npm audit --omit=dev` root prod **0** / agent prod **0**; root full audit **5** dev-only (vite/vitest/esbuild). Sole attribution Chiefmonkey. Code + PR only — not merged/tagged/deployed.


## v0.2.48-alpha — OPS-DEPLOY-1: restart the promoted agent + verify the deployed version

Ops-only release (onboarding preview stays **v0.1.20-preview**; **no app/agent runtime code changed** — only `ops/ansible/roles/continuum/tasks/main.yml`, a new ops test, and the version stamps). Closes GitHub issue **#49**. Root + agent `package.json` bumped `0.2.47-alpha → 0.2.48-alpha` for the version invariant; lockfile top-level `version` fields left as-is (prior releases never bumped them; `npm ci` validates the dependency tree, not that field).

**Root cause (diagnosed from the live 0.2.43-vs-0.2.47 incident).** The `continuum-agent` systemd unit file is version-independent (`ExecStart=/usr/bin/node index.mjs`, no version baked in). So a code-only redeploy atomically promotes a new release tree WITHOUT changing the unit file → the role's `restart continuum-agent` handler is never notified, and the pre-existing `state: started` task is a no-op against the already-running PID. The atomic swap changed the code on disk, but the live process kept serving the PREVIOUS release: `/api/health` reported the stale version and the v0.2.47 routes (`/api/wallet/health`, `/api/projects/:slug/sources`) 404'd. The old readiness gate accepted any HTTP 200, so the broken deploy passed as "green".

**Fix (`ops/ansible/roles/continuum/tasks/main.yml`).**
- The unit-install task now `register:`s `continuum_unit_install` (change detection).
- After the V8 JIT smoke test, the role runs `meta: flush_handlers` so any unit-file-change restart fires BEFORE readiness. Handlers run in definition order (`reload systemd` daemon-reload, then `restart continuum-agent`), so daemon-reload always precedes the restart.
- An explicit `state: restarted` task runs **only when `continuum_promote.changed` AND NOT `continuum_unit_install.changed`** — the exact code-only case the handler misses. The `not unit_install.changed` guard prevents a double restart when the unit file itself changed (that path is the handler's job). Exactly one restart happens per real deploy.
- A final enabled+`state: started` ensure is a genuine no-op when the process is already up (idempotent reruns don't churn the service).
- Readiness is strengthened: `uri` now sets `return_content: true` and the `until` requires HTTP 200 AND `agent_health.json.version == (continuum_version | regex_replace('^v',''))`. A stale process left running by a missed restart reports the OLD version and FAILS readiness, tripping the existing block/rescue rollback instead of passing a broken deploy. The gate always inspects the post-restart process.

**Preserved verbatim:** block/rescue rollback semantics (quarantine restore + webroot rollback + standalone re-enable + secret-free failure message), fail-closed pre-mutation backup, authoritative config/state verbatim copy (`session_secret` and the funded Routstr key never rotated/regenerated), all adoption modes, the V8 JIT smoke test, standalone-unit disabling, and `no_log` secret hygiene. The unit template stays version-independent — that is precisely why the explicit restart is required — and a regression test locks that assumption so a future version leak into the unit is caught.

**Tests.** New `ops/test/deploy-restart.test.sh` (**25** hermetic assertions): restart-before-readiness wiring (register / flush_handlers / guarded `state: restarted` / idempotent ensure); the version-asserting health gate (return_content + version equality + 200); strict task ordering (flush < restart < ensure < health) and handler ordering (reload systemd before restart); the version-independent-unit lock; survival of rescue rollback / webroot rollback / standalone re-enable / JIT smoke / config-state copy; `no_log` retention + no secret rendered in any `msg`; and pure version-equality cases proving a **stale 0.2.43-alpha live version FAILS** readiness while the **correct 0.2.48-alpha PASSES** (leading `v` stripped; empty version fails).

**Full verification (Node 20.20.1 sandbox; agent code unchanged).** ops shell: `deploy-restart` **25/25**, `continuum-adopt` **219/219**, `installer-preflight` **18/18**, `installer-shared-parent` **10/10**, `installer-signal` **9/9**, `nginx-install` **13/13**. Root `npx vitest run` **853/853** (15 files). Agent `node --test` **168/168**. `npm run build` clean (index.html 1.31 kB, CSS 39.56 kB/7.30 gz, JS 81.15 kB/25.20 gz; version stamps 0.2.48-alpha). `npm audit`: root prod (`--omit=dev`) **0**, agent prod **0**, agent full **0**; root **full** **5** (3 moderate/1 high/1 critical) all dev-only `@vitest/mocker`/`esbuild`/`vite`/`vite-node`/`vitest` toolchain (not in `dist/`; breaking major-vite fix deferred). No hostnames/devices/secrets in code, tests, or docs. Sole attribution Chiefmonkey. Code + PR only — **not merged, tagged, or deployed.**

**Post-review metadata correction (PR #50).** Both lockfiles' self `version` fields were synchronized to `0.2.48-alpha` (root `package-lock.json` `0.2.46-alpha` → `0.2.48-alpha`; `agent/package-lock.json` `0.2.43-alpha` → `0.2.48-alpha`) — 4 lines total, top-level `version` + `packages[""].version` only, **no dependency churn**. `npm ci` reverified clean in both roots (root: 5 dev-only vulns unchanged; agent: 0 vulns). The tag-only `continuum_version` constraint was documented (see below); no expected-version variable was added in this release.

**Deploy / rollback notes.** Redeploy as usual (`ansible-playbook -i inventory.yml site.yml --tags continuum`, `continuum_version: v0.2.48-alpha`, config preserved). On this deploy the agent is guaranteed to restart onto the promoted tree and readiness will refuse to pass unless `/api/health` reports `0.2.48-alpha`. If the deployed process reports the wrong version, readiness fails and the block/rescue automatically rolls the previous tree back from quarantine, restores the prior webroot, and restarts the restored unit — no manual step needed beyond reading the printed backup/quarantine paths.

**`continuum_version` must be a v-prefixed release tag in production.** As of this release it is BOTH the git checkout ref AND the expected live version the readiness gate asserts (`/api/health` version == `continuum_version` with a leading `v` stripped). Deploying a **branch** (`main`) or a **commit SHA** checks out fine but never matches `package.json`, so readiness fails and the deploy **intentionally rolls back** (fails closed). This coupling is deliberate for v0.2.48-alpha — no separate expected-version variable was introduced; branch/SHA refs are for local/dev only. Keep the git tag and both `package.json` versions in lockstep. Documented in `ops/README.md` and `group_vars/all.yml.example`.

## v0.2.47-alpha — KANBAN-SYNC + wallet health: read-only project-source import + real Cashu wallet probe

Feature release across agent + frontend (onboarding preview stays **v0.1.20-preview**). Closes GitHub issues **#44** (DOCS-CURRENT-1), **#45** (CONT-KANBAN-SYNC-2), **#46** (CONT-KANBAN-SYNC-1), **#47** (CONT-HEALTH-2). Both package.json + lockfiles bumped `0.2.46-alpha → 0.2.47-alpha`.

**#46 — read-only server-side project-source adapters (agent).** New `agent/core/project-sources.mjs` + `agent/lib/markdown-todo.mjs` import from two source types, both **strictly allowlisted and fail-closed**:
- **Local Markdown todos.** Only files whose fully-resolved real path (symlinks resolved) stays inside a configured `local_root`; `../` traversal and symlink-escape are rejected before any read; file size bounded (`max_file_bytes`, default 256 KiB). The parser (`parseMarkdownTodos`, frozen `MD_LIMITS`) maps checkbox state and section headings to status conservatively — a checked box → done, an open box → todo/doing by heading, plain bullets counted only under a mapped heading, checkbox wins over heading — with `maxTasks`/`maxLines`/title-length bounds and pathological-long-line skipping.
- **Public GitHub issues.** Only `owner/repo` pairs on the configured `allow_github` allowlist; **no credential required** (public API). The GitHub base URL is pinned (`_ghPin`, `redirect:'error'`) so a redirect cannot pivot off-origin (SSRF guard). Bounded per-response bytes, `max_issues` (default 200), `max_pages`, request timeout, and rate-limit detection (`x-ratelimit-remaining: 0` / 403 → graceful `rate_limited`, last snapshot retained). PRs are excluded; open→todo, closed→done, useful labels lift priority.

Records normalize to `{ fingerprint, project, source{type,ref,label,id}, title, description, status, priority, labels[], url, readOnly:true, createdAt, updatedAt }` with a content-stable fingerprint; `dedupeRecords` collapses repeated imports + duplicate representations by (project, type, lowercased title). The last valid normalized snapshot is cached per project and **retained on partial/offline/error**, so a transient failure never wipes the board. Nothing logs content, tokens, full identifiers, or credentials.

Config: new `project_sources:` block (`enabled` default false, `local_root`, `allow_github[]`, `sources[]`, `max_issues` 200, `max_pages`, `github_api` default `https://api.github.com`) validated in `loadConfig` — an enabled source outside its allowlist, a markdown source without `local_root`, a malformed `allow_github` entry, or an unknown type all **refuse boot** (`process.exit(1)`). New knob `rate_limit.project_sources_refresh_per_min` (default 12). New admin-gated endpoints in `index.mjs`: `GET /api/projects/:slug/sources` and `POST /api/projects/:slug/sources/refresh` (rate-limited), both slug-validated against `PROJECT_SLUG_RE`.

**#45 — imported source cards on every per-project Kanban (frontend, non-mutating).** `src/views/board.js` holds imported records in an **ephemeral per-slug `importState` Map that is never written to the board store** — the local kinds 30083/30084 mutators are never called with imported records, so manual cards are never overwritten and **repeated refreshes never duplicate** anything (records keyed by fingerprint; re-render replaces the map). Each record maps to the best-fit column via `columnForStatus` (name-aware done/doing/backlog/todo with positional fallbacks) and renders as a `board-card imported` container: **not draggable, no move/edit controls**, a source badge, priority + label pills, an explicit read-only `imported-badge`, an aria-label `Read-only imported card: …`, and a safe external source link (`target:'_blank'`, `rel:'noopener noreferrer'`). A `renderSyncBar` adds source + status filters, a manual **Refresh** button (`doRefresh` → `refreshProjectSources`), a last-sync line (server `syncedAt` is MILLISECONDS → converted to seconds for `timeAgo`), and a `sync-banner` surfacing stale/partial/error states with the sanitized reason; empty/loading/offline states handled. New client fns `walletHealth`/`projectSources`/`refreshProjectSources` in `src/data/agent.js` (GET bodyless / GET slug-encoded / POST JSON; offline short-circuit). The mounted `/continuum/` base path, accessibility (link/nav semantics, non-interactive cards + explicit controls), mobile layout, dark canonical styling, and existing login/dashboard/about behavior are preserved. New CSS in `pages.css` (`.sync-bar`, `.board-card.imported`, `.imported-badge`, filters, banners, mobile).

**#47 — real Cashu wallet health probe (agent + frontend).** New admin-gated `GET /api/wallet/health` (returns `{ version, ... }`) backed by a **non-mutating** `wallet.health()` in `agent/core/wallet.mjs` using only read primitives of the pinned cashu-ts (^3.7.1) v3 API — `loadMint()` + `getMintInfo()` identity getters (`.name`/`.pubkey`/`.version`, `.isSupported(7)` for NUT-07) and `groupProofsByState(proofs)` for a balance breakdown. **No mint/melt/swap or proof/wallet-state mutation**, so the serialized on-disk wallet (`memory/wallet/*.json`) is untouched and existing wallets stay compatible. Honest per-mint states — **disabled / healthy / degraded / unreachable** — each with an actionable sanitized reason; output carries mint identity (name or a `mint_fingerprint`) and `balance_sats` and **never** exposes tokens, proofs, secrets, or private material; logs stay prefix-only. `src/views/dashboard.js` adds a wallet-health row to the existing Provider card (`renderWalletHealth`, polled alongside `healthModels()` via `Promise.all`).

**#44 — docs refreshed.** `torii-continuum-todo.md`, this file, `torii-continuum-handoff.md`, and `README.md` brought current through v0.2.46 (stale "next-action" claims removed — the CONT-HEALTH-2 "(next)" line is now DONE) with the full history preserved, then this release recorded with the evidence below. All examples are generic/configurable — no real hostnames, credentials, or personal identifiers, and no other Torii project's queue is imported.

**Security posture.** Privacy/security-first: strict allowlists for both local paths and GitHub repos; traversal + symlink-escape rejected; SSRF-pinned GitHub origin with `redirect:'error'`; bounded file/response/issue/page counts, redirects, and timeouts; graceful rate-limit/network degradation with snapshot retention; imported sources are strictly **read-only** (no write-back to Markdown or GitHub, never persisted to the local store); wallet probe is strictly read-only; no secrets, tokens, proofs, or full identifiers ever logged or returned. No new runtime dependencies added.

**Tests / build / audit (all green):**
- New agent tests: `project-sources.test.js` (**29**), `markdown-todo.test.js` (**12**), `project-sources-config.test.js` (**9**, subprocess-driven — validation exits the process), `wallet-health.test.js` (**14**). Extended frontend tests: `src/data/agent.test.js` (**23**, +4 client-fn cases), `src/views/board-structure.test.js` (**14**, +6 imported-card guardrails).
- **Root `vitest run` 853/853** (15 files); agent **`node --test` 168/168**.
- `npm run build` clean — `dist/index.html` 1.31 kB, CSS 39.56 kB / 7.30 kB gzip, JS 81.08 kB / 25.17 kB gzip.
- `npm audit`: **0 vulnerabilities** — root prod (`--omit=dev`), agent prod, agent full. Root **full** audit shows **5 dev-only** findings (3 moderate / 1 high / 1 critical) in the `esbuild`/`vite`/`vitest` build toolchain — dev dependencies not shipped in `dist/`; the fix is a breaking `npm audit fix --force` (major vite bump) deferred as out-of-scope for this release.
- Ops shell suites: `continuum-adopt` **219**, `installer-preflight` **18**, `installer-shared-parent` **10**, `installer-signal` **9**, `nginx-install` **13**.

**Migration / deployment.** Additive and backward-compatible: `project_sources` defaults to disabled, so an existing config boots unchanged; enabling it requires the operator to set `enabled: true` + `local_root` and/or `allow_github` (an enabled-but-unallowlisted source fails closed at boot). The wallet health probe reads existing serialized wallet state without mutation — no migration needed. Deploy is the normal operator step (re-run `ops/install-agent.sh` on the Node 22 LTS host, or the Ansible `--tags continuum` redeploy). Code + PR only — **not merged, tagged, or deployed.**

**Review remediation (PR #48, same branch — version held at v0.2.47-alpha).** A blocking review was addressed in place (no new PR/merge/deploy):
- **M1 — partial-refresh data loss.** `project-sources.mjs refresh()` now keeps a per-source last-valid cache (`bySource` Map keyed by a stable `sourceKey`). On a partial refresh it replaces only the healthy sources and **carries forward the failed sources' last-valid records** (`partial:true, retained:true`) instead of shrinking the board; a total failure preserves the **full** last-valid snapshot + its `syncedAt` and reports `stale:true`. New tests prove partial-failure retention, healthy-source updates still apply, recovery replaces retained data, and total failure preserves the full snapshot.
- **M2 — dedupe dropped distinct same-title GitHub issues.** `dedupeRecords` now collapses exact duplicates by stable native `fingerprint` first (GitHub `gh:issue:<n>` includes the number), then applies title-collapse **only to Markdown** records (which lack a stable native id). Distinct same-title issues and cross-repo same-title pairs are retained; exact repeats and duplicate Markdown tasks still collapse. Documented + tested.
- **M3 — wallet connected path untested.** `mintHealth({ url, wallet, proofs, timeoutMs })` extracted + exported (proofs injected, not disk-read) and covered with a mocked cashu-ts v3 wallet across healthy/degraded (no NUT-07, spent/pending, proof-state failure, info unavailable)/unreachable/timeout, plus balance/state derivation, reason sanitization, proof non-mutation, and no-secret-leak. Verified against the cashu-ts 3.7.1 read API (`loadMint`/`getMintInfo`/`groupProofsByState`).
- **Lower findings.** `GET /api/wallet/health` bounded by `rate_limit.wallet_health_per_min` (default 6) + a 15 s server cache (**L4**); manual-card `insertionIndex` ignores imported cards (**L5**); `local_root` must be absolute (**L6**); numeric bounds hard-ceilinged in code via `CEILINGS` (**L7**); dead `cache_ttl_sec` option + docs removed (**L8**); redundant `|| allOk` simplified to `ok: anyOk` (**L9**); empty sync bar suppressed when no sources are configured (**L10**); doc/PR wording corrected so the wallet probe is described as a read-only identity/NUT-07 probe (no "cryptographically signed" claim) and the board/wallet tests as source/behaviour + mocked-wallet unit guards, not live-browser interaction tests (**N11/N12**).
- **Re-verification:** agent `node --test` **168/168** (+18), root `vitest run` **853/853**, `npm run build` clean (index.html 1.31 kB, CSS 39.56 kB/7.30 kB gz, JS 81.15 kB/25.20 kB gz), `npm audit` **0** on root prod / agent prod / agent full (root full unchanged at 5 dev-only toolchain findings). No ops files touched. Sole attribution Chiefmonkey.

## v0.2.46-alpha — LOGIN-FIX: sidebar/demo Login "Could not reach agent: Bad Request"

Frontend-only release (no agent code changed; agent stays **v0.2.43-alpha**, onboarding preview stays **v0.1.20-preview**). Fixes a live production bug: in the demo shell (`#/projects`), clicking the bottom-left sidebar **Login** with Plebeian Signer installed failed with *"Could not reach agent: Bad Request"*.

- **Root cause.** The SPA↔agent client `req()` in `src/data/agent.js` always sent `Content-Type: application/json`, even for the **bodyless** `POST /api/auth/challenge`. Fastify v5's JSON parser rejects an empty body carrying that content-type with **400 `FST_ERR_CTP_EMPTY_JSON_BODY`** (`error: "Bad Request"`) *before* the handler runs, so the challenge never issued. The onboarding client's `postJson` was already hardened against this (see `preview-assets/onboarding-v0.1.20`, and the pinning test in `agent/test/fastify-v5-api.test.js`); the SPA client had **drifted** and never got the same fix.
- **Fix.** `req()` now declares `Content-Type: application/json` **only when a JSON body is actually sent** (`hasBody`), mirroring the onboarding client exactly so the two agent clients cannot drift apart again. The bodyless challenge POST now reaches the handler and 200s. No agent/protocol change — the agent's empty-body 400 is correct, standard Fastify v5 behaviour.
- **Safer error detail.** New pure exported `errorReason(json, status)` surfaces the specific Fastify `message` over the generic `error` label (capped at 200 chars, server-controlled strings only — never stack traces), so future failures read e.g. `"Bad Request: Body cannot be empty…"` instead of a bare label.
- **Consolidation.** Both login entry points — the dedicated login view (`src/views/login.js`) and the sidebar button (`src/shell.js`) — already call the single `startLogin()` in `src/auth.js`; no duplicate flow remained to merge. The drift was in the shared HTTP client beneath them, now fixed in one place.
- **Privacy/keys unchanged.** nsec never leaves the extension; the agent still fully verifies event id + signature + admin pubkey + challenge freshness. No secrets logged.
- **Tests.** New regression coverage in `src/data/agent.test.js` (12 cases): mocks a NIP-07 signer + fetch and asserts the challenge POST carries **no** content-type and no body, the verify POST carries the exact `{event}` body with a JSON content-type and adopts the returned token, plus the full `errorReason` mapping. `vitest run` **843/843**; agent `node --test` **104/104**; ops shell suites all green; `npm run build` clean (74.5 kB / 23.2 kB gzip). Root version → v0.2.46-alpha. Code + PR only — not merged/tagged/deployed.
- **Kanban discoverability (reported, not redesigned).** The board lives at `#/projects/:slug/board`, reached via the **Overview · Board** switcher on a project's page; all three project routes are demo-browsable (only `/dashboard` is auth-gated), so the Board link **is** visible in demo mode — but only after opening a specific project (no Board affordance on the `#/projects` index cards).

## v0.2.45-alpha — KANBAN: production Kanban board for every project

Frontend-only release (no agent code changed; onboarding preview stays **v0.1.20-preview**). Every Continuum project now has a first-class Kanban board, integrated into the project's Amber multi-view navigation (an **Overview · Board** switcher in the project header, plus route `#/projects/:slug/board`) — not a disconnected demo.

- **Default columns** Todo · Doing · Done, created lazily per project by `ensureBoard(slug)` so existing and freshly-created projects alike get a board on first access with no destructive rewrite of persisted state.
- **Custom columns**: add, rename, reorder (drag or accessible `‹ ›` buttons), delete. Deleting a non-empty column requires choosing a destination — every card is relocated first (`deleteColumn` → `moveToColumnId`); the final column can't be deleted. Cards are never lost.
- **Cards** (lean model): title + description + optional assignee + due date. Create/edit/delete via modal; move within/between columns by HTML5 drag-drop **or** accessible `‹ ↑ ↓ ›` controls for keyboard/touch. Both paths share one `moveCard` primitive with dense `order` reindexing.
- **Data**: new Nostr-shaped kinds 30083 (column, `d=<slug>:col:<id>`) and 30084 (card, `d=<slug>:card:<id>`), persisted via the existing local store; per-project isolation by `projectSlug`; `deleteProject` cascades. Migration is additive and fail-closed.
- **Safety/limits** (`BOARD_LIMITS`): ≤20 columns, ≤200 cards/column, title ≤120, description ≤2000, assignee ≤80, name ≤40; due date accepts only `YYYY-MM-DD`. All rendering via the XSS-safe `util.h()` (textContent, no raw HTML). Responsive scroller + dark-Amber styling; empty states throughout.
- **Tests**: new `src/data/board.test.js` (32 cases). `vitest run` 43/43; `npm run build` clean (74.6 kB / 23.2 kB gzip). No headed browser in sandbox — logic proven via the pure store layer (repo's no-DOM convention). Root version → v0.2.45-alpha; agent unchanged. Code + PR only — not merged/tagged/deployed.

## v0.2.44-alpha — APP-ROUTING: application-first root (login + dashboard), sales page isolated to #/about

Frontend-only release (no agent code changed; onboarding preview stays **v0.1.20-preview**). The root (`/continuum/`) was the marketing/sales page; it is now the application. Fulfils the operator ask: *"separate out that sales page from the root of continuum and replace it with a login page and the dashboard."*

**1. Root is application-first.** A pure guard layer (`src/nav-guard.js`) decides root behaviour: **logged in → redirect to `#/dashboard`; logged out → render a branded Amber login page in place at root.** The root never renders the sales page.

**2. Dedicated login page (`src/views/login.js`).** A branded Continuum Amber surface (shared torii mark, amber-on-bronze), full-bleed inside `landing-mode`. It drives the **existing NIP-07 / Plebeian Signer flow** via `startLogin()` — no password auth invented, no key material in the DOM. Small non-primary links lead to `#/about` and the read-only demo shell.

**3. Sales/marketing isolated to `#/about`.** The former landing view (`src/views/landing.js`) is reframed and exported as `renderAbout`; it is reachable only from the non-primary About link and is **never** the root or an onboarding-completion target. `toriiSvg` is exported from it and reused by the login page.

**4. Dashboard protected, no loops.** `#/dashboard` is guarded by `guardRedirect('/dashboard', …)`: a logged-out visitor (including a refresh or a deep link) is bounced to the login page at root. Because root renders login **in place** (it never itself bounces when logged out), `protected → root → login` is terminal — no redirect loop. Session-drop while on a protected view (sign-out / 401 expiry) reactively returns to login via the `continuum:session-changed` listener.

**5. Onboarding handoff preserved.** `adoptOnboardingSession()` still runs before first render, so a freshly onboarded operator arriving at `/continuum/#/dashboard` with a live `torii.session` is adopted into `continuum.session.v1` and lands authenticated on the dashboard — no login bounce. Demo shell views (`#/projects`, `#/marketplace`, `#/routstr`) and all Amber navigation are preserved.

**No external requests.** No Google/gstatic/Fontshare/CDN/analytics added; login/about use only local/system assets and inline SVG. Verified by the (rebuilding) `test/no-external-cdn.test.js` and per-source assertions in the new suite.

**Browser QA note:** the sandbox has no headless/headed browser and no jsdom/happy-dom, so an interactive `#/dashboard` walkthrough could not be run here. The routing/auth contract is instead proven by (a) the exhaustive pure guard-decision tests and (b) source-structure locks on `main.js`/views that pin the app-first mapping and sales-page isolation, plus the rebuilding no-external-request scan. The guards run on every router resolve — including the initial resolve, which is exactly what a refresh / deep link triggers — so refresh and deep-link behaviour is covered by the same decision layer.

**Changes:** new `src/nav-guard.js` (pure guard decisions), new `src/views/login.js`, `src/views/landing.js` (`renderLanding → renderAbout`, `toriiSvg` exported, header reframed), `src/main.js` (app-first routes + `/about` + dashboard guard + reactive session handling), `src/styles/landing.css` (login-page styling), new `test/app-routing-auth.test.js` (20 tests). Root `package.json` **0.2.43-alpha → 0.2.44-alpha**.

**Addendum — root-app selector correction (ops).** A live v0.2.43 rerun surfaced one more exact bug: `group_vars/all.yml.example` shipped `torii_root_app: launcher`, but the installed CLI/API accepts `torii set-root <registered-name|none>` and returned **404 `{error: app_not_installed, name: launcher}`** — the Torii Suite launcher at `/` is the sentinel **`none`**, not a registered app — so the deploy rolled back (rollback worked; the operator reran with `-e torii_root_app=none`). Fix, entirely additive and no-Google/no-CDN preserving: the example default is now **`torii_root_app: "none"`**; the role no longer calls `set-root` raw but routes through **`continuum-adopt.sh set-root-safe`**, which `normalize_root_app`-maps legacy/empty/`launcher` (+ `torii`/`base`/`root`/`home`/`homepage`/`default`) → `none`, sources the admin token silently from `/opt/torii/env`, **skips** when `torii get-root` already matches, and returns 0 for the default so a normal install can never trip the rescue. An explicit **registered** app still passes through; `continuum`-as-root warns (discouraged) but is honoured when deliberate. **Continuum is never made root by its own installer.** `ops/README.md` gains a "Root-app selector correction (v0.2.44-alpha)" subsection; `continuum-adopt.test.sh` 188 → **219** (mock CLI reproducing the exact 404; `launcher`→`none`; default skip/idempotent; explicit-app honoured; no-token-leak; example/role anti-drift greps).

**Tests / build / audit (all green):** `vitest run` **795/795** (775 prior + 20 new); agent `node --test` **104/104**; `continuum-adopt.test.sh` **219**, installer-preflight 18, shared-parent 10, signal 9, nginx-install 13; root `npm run build` clean, `dist/` free of external loading vectors (only the inert Plebeian-Signer store anchor remains); `npm audit --omit=dev` 0 vulns (root + agent). Code + PR only — **not merged, tagged, or deployed.**

## v0.2.43-alpha — OPS-HARDENING: encode three live-discovered cutover corrections

Ops-only release (no app/agent code paths changed; onboarding preview stays **v0.1.20-preview**). The v0.2.42-alpha cutover succeeded manually on the live box, but three environment realities had to be worked around by hand. This release encodes all three permanently so a clean re-run needs no manual steps.

**1. Torii CLI `register` uses flags, not positionals.** The installed CLI is `torii register <name> [--display …] [--desc …] [--version …]`; the old positional form failed live with `unknown flag: Continuum`. The role now calls `torii register {{ continuum_register_name }} --display … --desc … --version <bare-semver>`, deriving the bare version from `continuum_version` via `regex_replace('^v','')`. New `continuum_register_name` / `_display` / `_desc` defaults.

**2. `MemoryDenyWriteExecute` must be `no` for Node 22.** V8 JITs with W^X memory; `MemoryDenyWriteExecute=yes` makes the kernel refuse the mprotect and V8 aborts on startup (fatal `SetPermissions` / errno 12 / `SIGTRAP`). The rendered `continuum-agent.service.j2` now sets `MemoryDenyWriteExecute=no` with an inline rationale, retaining every other compatible directive (`NoNewPrivileges`, the `Protect*` set, `RestrictNamespaces`, `LockPersonality`, empty `CapabilityBoundingSet`). The role runs a **Node V8 JIT smoke test** under the rendered MDWE value (transient `systemd-run` scope) before starting the real service, so a reintroduced `=yes` fails fast instead of crash-looping.

**3. nginx cannot traverse `/home/continuum`.** The `0750` home + the unit's `ProtectHome` mean www-data cannot descend into it, so aliasing the SPA out of the private app dir returned HTTP 500. The build is now published to a **public webroot `/var/www/torii/continuum`** (root-owned, dirs `0755` / files `0644`) via `deploy_webroot` — an atomic staged swap that keeps the prior webroot as a timestamped backup. Only the static bundle is copied out; the app/agent **source + encrypted state stay private** under `/home/continuum/app`. A **single** `location /continuum/` prefix alias serves both the SPA entry and the hashed `assets/*` bundle (no regex-alias, no `/home`).

**Transactionality:** the cutover `rescue` now also rolls the webroot back from its backup (`rollback_webroot`) and reloads nginx on failure. Re-running against the now-live v0.2.42 Ansible layout is idempotent — re-detects `existing-ansible`, **preserves** config (never rotates `session_secret`, never touches the funded key), re-publishes the webroot keeping the prior bundle as backup.

### Amendment (pre-merge, same PR #40): frontend zero-external-request hardening + asset-route 404 fix

Three further corrections landed on the same branch after live browser testing of the v0.2.42 box:

**4. No third-party CDNs / no Google in production.** The production `index.html` preconnected to and loaded webfonts from `fonts.googleapis.com`, `fonts.gstatic.com`, and `api.fontshare.com`. All such preconnects/stylesheets are removed; typography now uses a **deliberate local system font stack** (`src/styles/theme.css` — `system-ui`/`-apple-system`/`ui-monospace` families), so production makes **zero external requests**. No fonts were downloaded or vendored. Enforced by a new `test/no-external-cdn.test.js` that builds `dist/` and asserts index + every emitted asset are free of banned CDN/font hosts and of any external stylesheet/font/preconnect **loading** vector (same-origin `/continuum/api` allowed; inert outbound `<a target="_blank">` links are not loading vectors).

**5. Hashed asset 404 (black page) fixed permanently.** The nested `location /continuum/assets/` alias+`try_files` re-mapped the path and returned 404 for the hashed `.js`/`.css`, so the live page rendered black. Removing that nested block lets the parent `/continuum/` alias serve the bundle directly (verified live: Amber dashboard, zero console/network errors). Both nginx templates now carry a single parent alias only; a new `test/nginx-continuum-routing.test.js` stands up an HTTP server modelling the nginx `alias`+`try_files` semantics and, using the **actual hashed filenames** from `dist/index.html`, proves `/continuum/` (index), the hashed `.js` and `.css` all return **200** and a deep SPA route falls back to `index.html`. The ops bash suite's nginx section is inverted to a **regression lock** (fails if any nested `location .../assets/` reappears).

**6. Operator upgrade instructions corrected to the real live paths.** The live v0.2.42 checkout is `/opt/deploy/torii-continuum-v0.2.42-alpha` with the app at `/home/continuum/app` — the previously documented `/opt/torii/src/torii-continuum` does **not** exist. `ops/README.md` now prescribes a fresh, version-specific public clone of the final tag into a parallel dir, a localhost inventory, and a vault-free `existing-ansible` redeploy.

**Browser QA note:** the sandbox has no headed browser, so a live browser pass could not be run here. Verified instead: fresh build; HTTP-200 resolution of the real hashed index/JS/CSS + SPA fallback under `/continuum/`; static proof that every runtime `fetch` targets same-origin `/api/*` and no external resource is loaded. The app is a hash-router SPA (`#/`, `#/projects`, `#/marketplace`, `#/routstr`, `#/dashboard`), so the server contract is fully exercised by the integration test; the live box already rendered the dashboard with zero console/network errors after the manual asset-route fix.

**Changes:** `ops/lib/continuum-adopt.sh` (+`deploy_webroot`, +`rollback_webroot`, +CLI cases); `roles/continuum/defaults/main.yml` (+webroot + register vars); `roles/continuum/templates/continuum-agent.service.j2` (MDWE=no + rationale); `roles/continuum/templates/continuum.nginx.conf.j2` + `ops/nginx/continuum.conf.template` (public webroot, **single parent alias — nested assets block removed**); `roles/continuum/tasks/main.yml` (flag register, webroot deploy, V8 smoke, webroot rollback in rescue); `ops/test/continuum-adopt.test.sh` (**117 → 188** assertions; nginx section inverted to a no-nested-assets regression lock); `ops/README.md` (v0.2.43 subsection + corrected real-path upgrade command). Frontend amendment: `index.html` (external font links removed), `src/styles/theme.css` (local system font stack), new `test/no-external-cdn.test.js` + `test/nginx-continuum-routing.test.js`. Versions bumped root + agent `package.json` + both lockfiles `0.2.42-alpha → 0.2.43-alpha`.

**Tests / build / audit (all green):** `continuum-adopt.test.sh` **188/188**; `vitest run` **775/775** (762 prior + 13 new frontend/routing); installer-preflight/shared-parent/signal + nginx-install regressions; `bash -n` clean on all `ops/*.sh` + `ops/lib/*.sh`; role YAML parses; agent `node --test`; root `npm run build` clean; `npm audit --omit=dev` 0 vulns (root + agent).

## v0.2.42-alpha — OPS-HARDENING: transactional adoption/cutover + partial-adoption recovery

Ops-only release (no app/agent code paths changed; onboarding preview stays **v0.1.20-preview**). Fixes the live v0.2.41-alpha adoption failure: the role migrated live state *into* `/home/continuum/app/agent` and only *then* ran `ansible.builtin.git` into `/home/continuum/app` — cloning into a directory already populated with runtime state. That aborted, leaving the box with the **original standalone layout intact** AND a **partial, non-git `/home/continuum/app`** holding a copy of the state. The role now re-architects adoption to be transactional and idempotently recoverable from exactly that state.

**Fix (`ops/lib/continuum-adopt.sh` + `roles/continuum/tasks/main.yml`):**
- `layout_detect` takes a 3rd `app_dir` arg and adds a **`partial-adoption`** mode — agent dir has state but `app/.git` is absent while the standalone is still present. A real git-backed Ansible install still wins; a non-git app dir carrying state is recovered, never built on top of.
- New `authoritative_state_dir` resolves the single live/funded source per mode (standalone for adopt/partial with the untouched original preferred over the partial copy; agent dir for existing-ansible).
- New `stage_reset` / `promote_release` / `rollback_release`: the git checkout + `npm ci` + `vite build` happen in a **clean staging dir** (`/home/continuum/app.staging`) while the **old unit keeps serving**; authoritative state is copied in **only after a successful build**; the old unit is stopped only immediately before an **atomic same-filesystem swap** into `/home/continuum/app`, quarantining (never deleting) any pre-existing app dir to `app.quarantine-<UTC>`.
- The cutover is wrapped in `block`/`rescue`: on any promotion or `/api/health` failure it stops the new unit, rolls an existing-Ansible tree back from quarantine (or re-enables the original standalone for adopt/partial), and prints backup + quarantine paths with an exact, **secret-free** recovery command.

**Tests / docs:** `ops/test/continuum-adopt.test.sh` extended to **117** hermetic assertions (3-arg detect incl. partial-adoption + absent-app-dir; `authoritative_state_dir`; `stage_reset` refuses dangerous targets; `promote_release` clean/quarantine/refuse/idempotent; `rollback_release` restore/refuse/no-quarantine; end-to-end partial-adoption recovery with byte-for-byte config equality + funded-key retention + quarantine preservation + untouched standalone; v0.2.42 anti-drift greps). New "Transactional cutover + partial-adoption recovery (v0.2.42-alpha)" subsection in `ops/README.md` with the exact recovery invocation for the current partial-adoption VPS. Root + agent version → v0.2.42-alpha (+ both lockfiles). Verified: adopt **117/117**, ops regressions 18/10/9/13, `bash -n` clean, agent `node --test`, root build + vitest, `npm audit --omit=dev` 0 vulns. Code + PR only — **not merged, tagged, or deployed.**

## v0.2.41-alpha — OPS-HARDENING: vault-free standalone adoption / redeploy

Ops-only release (no app/agent code paths changed; onboarding preview stays **v0.1.20-preview**). Closes the blocker identified after v0.2.40-alpha: adopting or redeploying an **existing** install preserves the live `config.yaml` byte-for-byte, yet the preserve path still rendered a `.config.candidate.yaml` from `config.yaml.j2` (which references `{{ admin_npub }}`/`{{ session_secret }}`) purely for the drift diagnostic — so a genuinely vault-free run (no `group_vars/vault.yml`, no vault password) failed with an undefined-variable error before adoption completed.

**Fix (`roles/continuum/tasks/main.yml`):**
- New `continuum_vault_vars_present` fact, computed with the `default('')` filter so an undefined `admin_npub`/`session_secret` yields `false` rather than raising.
- The candidate render, `config-drift` script, candidate removal, and "differ" warning are all guarded behind `continuum_vault_vars_present | bool` and are skipped entirely when the vault vars are absent; a non-secret debug notes the diagnostic was skipped. The live config is still preserved untouched, so the funded Routstr key stays decryptable.
- A fresh install or an explicit `continuum_allow_config_rotation=true` rotation still requires the vault vars; their absence in those modes now **fails closed** with a clear, non-secret `ansible.builtin.fail` before any state is mutated.

**Tests / docs:** `ops/test/continuum-adopt.test.sh` extended to **66** hermetic assertions (vault-free adopt end-to-end with byte-for-byte config preservation + funded-key migration + no-secret output; existing-ansible redeploy; fresh missing-vars fail-closed; explicit-rotation missing-vars fail-closed; vault-var presence truth table; anti-drift greps for the new guards). New "Vault-free adoption / redeploy (v0.2.41-alpha)" subsection in `ops/README.md` with the exact secret-free localhost invocation. Root + agent version → v0.2.41-alpha (+ both lockfiles). Verified: adopt **66/66**, ops regressions 18/10/9/13, `bash -n` clean, agent `node --test`, root build + vitest, `npm audit --omit=dev` 0 vulns. Code + PR only — **not merged, tagged, or deployed.**

## v0.2.40-alpha — OPS-HARDENING: safe standalone→Ansible adoption, no config clobber, fail-closed backups

Ops-only release (no app/agent code paths changed; onboarding preview stays
**v0.1.20-preview**). Fixes the dangerous deployment mismatch found while
preparing the live v0.2.39-alpha rollout: the continuum Ansible role cloned to
`/home/continuum/app` and **re-rendered `config.yaml` / `session_secret`
unconditionally on every run**, while the live standalone installer uses
`/opt/torii/continuum-agent` + unit `torii-continuum-agent.service`. Running the
old role over a live standalone box would have overwritten the session_secret
(orphaning the funded Routstr key, which is encrypted at rest under a key derived
from that secret) and/or double-bound port 8787.

**What changed.** The risky detect/backup/migrate/config-decision logic is
factored into a sourceable, unit-tested shell lib
`ops/lib/continuum-adopt.sh` (mirrors the `node-version.sh` "no side effects on
source" convention), and the role `roles/continuum/tasks/main.yml` is now a thin
guarded orchestrator that calls it:

- **Layout detection** — `fresh | adopt-standalone | existing-ansible`. An
  already-populated Ansible layout always wins, so adoption never clobbers a
  migrated tree.
- **Fail-closed backup before any mutation** — `config.yaml` + `memory/` +
  `ciphertexts/` + `pending/` from both layouts are copied to a timestamped
  root-only `0700` dir `/root/continuum-backup-<UTC>/`. If the backup can't be
  written, the play aborts and nothing is touched.
- **Standalone adoption** — stops + disables `torii-continuum-agent.service`
  (freeing 8787), then migrates the existing config + encrypted state **verbatim**
  into the Ansible layout. `session_secret` is copied byte-for-byte, never
  regenerated, so the funded key stays decryptable. Migration is idempotent
  (never overwrites an artefact already present at the destination).
- **No routine config clobber** — config.yaml is rendered from vault **only** on
  a genuinely fresh install, or when the operator explicitly opts in with
  `-e continuum_allow_config_rotation=true` (OFF by default). On a preserve, a
  one-way `session_secret` drift check reports only `same`/`differ` and prints
  **no secret value**; a `differ` result surfaces a safe "rotation pending"
  notice rather than silently rotating.
- **Untracked encrypted state can't be deleted by the checkout/build** — the git
  module's `force:true` resets only tracked files; `memory/`, `ciphertexts/`,
  `pending/`, `config.yaml` are gitignored, so a re-checkout leaves them intact.
- **Transactional cutover** — service + nginx + launcher registration + health
  probe run in a `block`; on failure a `rescue` prints the backup path and an
  exact recovery command (restore-from-backup, or re-enable the standalone unit).

New `roles/continuum/defaults/main.yml` holds the safe non-secret tunables
(`continuum_standalone_dir`, `continuum_standalone_service`,
`continuum_backup_root`, `continuum_allow_config_rotation: false`). Secret-touching
tasks carry `no_log: true`. All logic is pinned by `ops/test/continuum-adopt.test.sh`
(44 hermetic assertions: detection precedence, fail-closed backup, verbatim +
idempotent migration, config-action matrix, no-secret drift, permissions, and
anti-drift greps that the role wires the lib in the safe order). Docs: new
"Adopting a standalone install with Ansible" runbook in `ops/README.md`. Operator
handles **no secrets** at any point.

## v0.2.39-alpha — ONBOARDING-GATING + APP-MOUNT: real claimed-state Step-3 gating, dup-pay race closed, completion lands on the actual app dashboard

Onboarding preview bumped to **v0.1.20-preview** (`preview-assets/onboarding-v0.1.20/`).
Two production defects on the live v0.1.19/v0.2.38 stack, plus the app-mount
follow-through. **The user-funded Routstr key, all encrypted agent memory, and
every prior payment state are preserved — no invoice was created, paid, or
re-submitted, and no `memory/**` was touched.**

**Part A — claimed-state gating (root cause).** In v0.1.19 a verified, funded
key still rendered both setup-choice cards, the key-entry/reveal controls,
*Verify & connect*, and *Request an invoice*. Root cause was a CSS cascade
defect, not logic: author `display` rules (`.btn-primary{inline-flex}`,
`.wallet-choices/.routstr-paths{flex}`, `.choice-card{grid}`) outrank the UA
sheet's `[hidden]{display:none}`, so setting `el.hidden = true` on those elements
did nothing and `collapseStep3Setup` visually no-op'd. Fix is one canonical
override in `shared.css`: `[hidden] { display: none !important; }`. The
status-only resume path (page load onto an already-verified key) now funnels
through `renderSuccessAdvance` via a single `showClaimed` helper (replacing the
old `showConnected`) so *every* claimed entry point collapses identically. After
collapse the panel carries `data-claimed="1"` as the single source of truth, and
the verified green summary + exactly one standalone Continue button are all that
remain.

**Part A — duplicate-payment race closed.** `data-claimed` is checked as the
first line of the quote (`quoteBtn`), key-connect (`keyConnectBtn`), and
pay-confirm (`payBtn`) handlers, so a stale/racing UI in claimed state can never
initiate a second invoice or payment; the pay button also stays permanently
disabled once claimed. This makes duplicate invoice/payment initiation
structurally impossible in claimed state, not merely hidden.

**Part B — completion lands on the real app.** `CONTINUUM_HOME` changed from
`/continuum/` to `/continuum/#/dashboard` (and the Step-3 curtain-open anchor in
`index.html` likewise), so onboarding completion opens the multi-view Amber
Continuum SPA dashboard rather than the marketing page served at the mount root.
The open-redirect guard on the `window.__toriiContinuumHome` override is
preserved (same-origin only).

**Part B — session handoff (no forced re-login).** Onboarding writes
`localStorage['torii.session']` (JSON envelope); the SPA reads
`localStorage['continuum.session.v1']` (raw token). A freshly onboarded user
previously hit the SPA with no SPA-shaped session and was bounced to the
sales/login screen. `src/data/agent.js` gained `adoptOnboardingSession()` (called
once in `main.js` at boot before `initStore()`): it fails closed if the SPA
already has a live session, else reads/parses the onboarding envelope and adopts
its token **only if `tokenLooksLive` passes** (well-formed `iat.exp.pubkey.sig`
shape + unexpired). Also added `deriveSameOriginBase(pathname)` — under the
`/continuum/` mount the SPA's `agentUrl()` now falls back to the same-origin
`/continuum` base when an onboarding session is present, so API calls hit
same-origin `/api` with no third-party origin and no CDN.

**App mount — no separate torii-suite PR required.** The `/continuum/` alias with
subpath refresh (`try_files … /continuum/index.html`), the `/continuum/api/*`
proxy (prefix-stripped to the loopback agent), the SPA build with
`VITE_AGENT_URL=/continuum`, agent install, nginx fragment, and launcher
registration are ALL in this repo's `ops/ansible` role — the root Torii Suite
launcher is never overwritten. Safe idempotent deploy (operator step, NOT run
here, from `ops/ansible/`): `ansible-playbook -i inventory.yml site.yml --ask-vault-pass --tags continuum`.

**Part C — wording.** Residual "VPS/daemon/box" user-facing copy in
`src/views/routstr.js`, `src/views/landing.js`, and `src/auth.js` scrubbed to
"your Torii, your gateway".

Tests: root vitest **762/762** (new `src/data/agent.test.js` 11 cases for the
session handoff + same-origin base; preview v0.1.20 **153**, with new gating and
dashboard-landing describe blocks proving claimed state exposes only Continue
while unclaimed states keep all controls), agent `node --test` **104/104**,
`npm run build` clean, `npm audit --omit=dev` **0 vulnerabilities** (root +
agent), dist verified to carry the session-adoption + `/#/dashboard` + relative
base and no "VPS" copy. **Honest QA limitation:** no jsdom/live-agent in this
environment, so a live interactive funded-agent browser pass was not possible;
claimed-state gating is proven by the CSS `!important` cascade guarantee plus
source/behaviour guards rather than a live click-through. Code + PR only — **not
merged, tagged, or deployed.**

## v0.2.38-alpha — ONBOARDING-FINISH: verified-state cleanup, correct balance units, inline key reveal, deterministic final curtain

Onboarding preview bumped to **v0.1.19-preview** (`preview-assets/onboarding-v0.1.19/`).
A focused live UX/completion pass on the wizard from three screenshots. No
character/animation/CDN/provider-pinning behaviour changed, and no payment/NWC
semantics changed beyond how balances are *displayed* and how the full key is
safely *retrieved*. The funded Routstr key and all prior state are preserved.

**Balance units (root cause).** Routstr denominates wallet balances in
MILLISATS, but `extractBalanceSats` surfaced the raw `balance` verbatim, so a
10,000-sat funded key showed as "10000000 sats". The provider adapter now
divides msat fields to whole sats (explicit `*_sats` fields trusted as-is). A
marker-guarded `displayBalanceSats` migration divides legacy stored envelopes
(no `balance_units`) by 1000 on read; new envelopes carry `balance_units:'sat'`.
All balances render through `formatSats` (e.g. `10,000 sats`).

**Step 3 verified state.** Once the key is claimed/encrypted/verified,
`collapseStep3Setup` hides the two path cards, both input forms, the invoice
card, the progress/scanning bar and all three setup CTAs, leaving one green
verified summary and a SINGLE Continue button outside it. No countdown/
auto-advance (supersedes the v0.1.18 countdown). Advance stays idempotent.

**Step 5 recovery kit.** Removed the unbranded "Reveal full Routstr key
(one-time)" button and its `window.confirm` flow (which never revealed the key).
The ROUTSTR KEY row now has branded inline eye + copy controls; both fetch the
key over the existing admin-authenticated no-store export endpoint, hold it in
memory only, and never touch localStorage/sessionStorage/URL/logs. Re-masks on
toggle, step-leave, tab hide, session loss, and a conservative timeout. The
Download click is itself the explicit confirmation and embeds the full key in
the saved file while still excluding the NWC secret.

**Final curtain.** The old curtain only `console.log`'d a commented redirect and
spun forever. `initCurtain` navigates deterministically to the resolved
same-origin `/continuum/` home (a `window.__toriiContinuumHome` override is
accepted only same-origin — open-redirect guard), reveals a real "Open Continuum
now" fallback link on a bounded timer, honours reduced motion, and drops the
spinner shortly after the nav attempt so it can never hang.

Tests: agent `node --test` **104/104**, root vitest **269/269** (preview v0.1.19
**145**), `npm run build` clean, `npm audit --omit=dev` **0 vulnerabilities**
(root + agent). Code + PR only — not deployed.

## v0.2.37-alpha — ONBOARDING-PAY-RECOVERY: paid-but-unclaimed Routstr recovery + payment progress state machine + working recovery kit

Onboarding preview bumped to **v0.1.18-preview** (`preview-assets/onboarding-v0.1.18/`).
Fixes a live onboarding incident: an operator connected NWC and paid 10,000 sats
to fund a Routstr session, but the UI said "payment confirmed" without surfacing
the key, never auto-advanced, and the Recovery Kit "download" was a no-op that
just stepped the deck. No new invoice was created or paid to diagnose or fix it.

**Recovery-first.** Shipped a safe SSH runbook before any code: inspect
`memory/secrets/*.enc` by existence/metadata only (never decrypt), reuse the
operator's existing browser session token against the loopback admin API, and
claim the already-paid key with the **idempotent** `POST /api/onboarding/routstr/recover`
(empty body → the agent re-submits the stored bolt11; **never re-pays**). All
status/verify responses are redacted by design; the full key is revealed only
by an explicit one-time no-store export. Established that **payment-confirmed
does not imply the key is stored** — the claim is a separate post-settlement
step — and enumerated the recovery states (paid+claimed / paid+unclaimed / unpaid).

**Agent (v0.2.37-alpha).** New admin-gated endpoints: `GET /recovery/state`
(redacted resume snapshot, `claimable` true only when a pending invoice is
stored with no key yet), `GET /recovery-kit` (`Cache-Control: no-store`,
secret-free by default), and `POST /routstr/export-key` (one-time full-key
reveal; requires `confirm:true`, `no-store`, rate-limited, persists
`export_count`/`last_exported_at` audit fields, logs a warning but never the key).

**Preview (v0.1.18).** A pure `ONBOARD_PHASES`/`PHASE_META` state machine drives
an accessible (role=status, aria-live) progress + scanning bar and elapsed timer
across connect → quote → pay → claim → verify. **SUCCESS is reached only when
the agent reports `key_stored === true`** — `classifyPayResult`/
`classifyRecoverResult` map a bare paid/recoverable result to a retryable
`PAID_UNCLAIMED` phase, so the UI never claims success while the key is unissued.
The invoice Confirm button is permanently disabled after the first click
(duplicate-payment prevention). Success renders the redacted key then
auto-advances after a short countdown with an immediate Continue-now. On load,
Step 3 reads `recovery/state` and, when `claimable`, finishes the claim via an
empty-body `recover` without re-paying (refresh-resume). The Recovery Kit
download now builds a real text bundle via a Blob object URL; the default kit
excludes the NWC secret and full key, carrying redacted previews and restoration
instructions, and the full key is included only after an explicit confirmed
one-time reveal. Step 5 markup no longer prints static secret-adjacent values.

Preserved: character/animation behaviour, self-hosted Three.js (no CDN),
provider pinning, redaction discipline, rate limits, no autonomous spend, no
nsec on the server. Tests: agent `node --test` **102/102**, root vitest
**453/453** (preview v0.1.18 **124**), `npm run build` clean, `npm audit
--omit=dev` **0 vulnerabilities** (root + agent). Code + PR only — not deployed.

## v0.2.36-alpha — ONBOARDING-ASSET: new Chiefmonkey GLB + forbidden-safe animation state machine

Onboarding preview bumped to **v0.1.17-preview** (`preview-assets/onboarding-v0.1.17/`).
A substantial asset + animation upgrade: a fresh Chiefmonkey source GLB replaces
the old `chiefmonkey6.glb`, every walking/running/knock-down clip is removed
from the shipped model, and the runtime plays a dedicated, forbidden-safe clip
per onboarding step plus a curated pool of click reactions.

**New optimized asset (`assets/chiefmonkey-onboarding.glb`).** Produced by a new
reproducible local optimizer `tools/optimize-glb.mjs` (gltf-transform 4.4.1 +
draco3dgltf 1.5.7 + sharp 0.35.3, all build-time only — no third-party runtime
CDN). Pipeline: `dedup → weld → resample → textureCompress(webp,q82,≤1024²) →
prune → draco(edgebreaker)`, and it drops every forbidden locomotion/knock-down
clip using the runtime's own `isForbiddenClip` predicate (single source of
truth, imported from `onboarding-client.js`). Deterministic — the same source
bytes yield byte-identical output.
- Source: 9,298,852 bytes, SHA-256 `87b0048c…c37dd` — **kept out of git**
  (build artifact only; see `tools/SOURCE.md`).
- Optimized: **2,347,780 bytes, 74.75% smaller** (target was ≥60%), SHA-256
  `0253d5e1…e2fcb`. Ships with a `.manifest.json` recording sizes, %reduction,
  the deterministic SHA, and the retained/dropped clip inventory.
- **13 clips retained, 5 forbidden dropped** (`Clapping_Run`, `Knock_Down`,
  `Running`, `Stylish_Walk_inplace`, `Walking`). Mesh/skin (24 joints)/material/
  texture counts all preserved nonzero; clip names survive Draco compression.

**Forbidden-clip filter (REQ2).** `isForbiddenClip`/`filterForbidden` in
`onboarding-client.js` do case-insensitive semantic matching robust to spaces /
underscores / camelCase (walk, walking, run, running, jog, sprint,
knock(-/ )down, fall-down equivalents). Used by BOTH the optimizer (drop at
build) and the runtime (never select), so a forbidden clip can never be mapped
to a step, chosen as a click reaction, or triggered by a status phase.

**Dedicated per-step animation state machine (REQ3, `character.js`).** Each of
the five deck steps resolves one dedicated clip from `STEP_CLIPS`/`selectStepClip`
(1 Talk_with_Hands_Open, 2 Agree_Gesture, 3 mage_soell_cast_3, 4 Gentlemans_Bow,
5 Idle_10; a dormant step-6 Victory_Cheer "curtain" is defined for a future
completion beat). The clip plays deterministically on entering/restoring that
step and loops. Applied on model-ready via the v0.1.15 `resolveReadyStep` path so
restore-before-ready and ready-before-restore both land on the correct step.

**Click reactions via raycast (REQ4).** A window-level `pointerdown` +
NDC-from-canvas-rect `Raycaster.intersectObject(model)` plays one random one-shot
from a curated `CLICK_POOL` (`pickClickReaction`, no immediate repeat), then
crossfades back to the current step's dedicated clip on the mixer `finished`
event. Guards: ignores clicks on UI controls (never steals a panel/button
click), respects `prefers-reduced-motion`, and ignores click-spam while a
reaction is active. No walking/running/knock-down/severe-damage in the pool.

**Status-phase reconciliation (REQ5).** The Step-1/2/3 prompt/success/failure
reactions (`onboarding:anim`) are transient overrides that always return to the
*current* step clip afterwards; a looping prompting override yields to a genuine
step change but not to a mere resize. Async auth/wallet/Routstr outcomes and the
character load order can no longer race or permanently overwrite step state.

Tests (offline, deterministic): parse the optimized GLB's JSON chunk to prove
skeleton/skin/mesh/material counts nonzero and every referenced step/click/status
clip name survives; assert no forbidden pattern is ever selectable; verify the
committed asset matches the manifest SHA + size budget (≤3 MB, ≥60% reduction);
cover every step mapping, restore ordering, status→current-step return, click
hit/no-hit + UI-guard + no-immediate-repeat + spam guard + crossfade return,
reduced motion, and final load-error. Verified target file green and the full
root vitest suite green; `npm run build` clean. **Code + draft PR only — preview
snapshot only, NOT wired into the production Continuum app and NOT deployed.**

## v0.2.35-alpha — ONBOARDING-STEP2/3: existing-wallet NWC connect + two-path Routstr setup

Onboarding preview bumped to **v0.1.16-preview** (`preview-assets/onboarding-v0.1.16/`).
Reworks Step 2 (Wallet) and Step 3 (Routstr) around real, secret-safe agent
flows, replacing the earlier local-wallet / LNbits mockup.

- **Step 2 — existing-wallet NWC connect (wallet-agnostic).** Operator pastes an
  NWC URI (password field, reveal opt-in, cleared on every outcome). The agent
  validates the URI, connects via NIP-47, calls `get_info`, and reports a
  capability matrix. A wallet missing optional caps is not rejected, but
  Routstr funding-by-payment stays gated on `pay_invoice` (`can_fund_routstr`).
- **Step 3 — Routstr, two paths.** Existing key: paste an `sk-…` key, agent
  verifies balance/models/info before ready. Fund a new session: quote a
  Lightning invoice → explicit confirm → pay via connected NWC → claim minted
  key. Routstr Lightning contract is source-grounded against `Routstr/routstr-core`
  (`CREATE /lightning/invoice`, `STATUS /lightning/invoice/{id}/status`,
  `RECOVER /lightning/recover`); a poll timeout returns a precise RECOVERABLE
  state carrying the bolt11 (sats never lost, UI offers Claim-key retry).
- **Security.** Provider adapter pinned to one https origin (`redirect:'error'`,
  no SSRF pivot, bounded timeout + body cap + bounded polling, fail closed,
  constant-safe key redaction). Secrets (NWC URI, `sk-…`) never touch
  storage/URL/logs/errors; submitted only over the authenticated same-origin API,
  stored encrypted at rest (AES-256-GCM, key from `session_secret`); only
  redacted shapes returned. Mutation/test/pay/recover routes admin-gated
  (`requireAdmin`) + rate-limited (`onboarding_per_min`, default 12). Pay refuses
  unless `confirm===true` AND the wallet advertises `pay_invoice`. No nsec on the
  server, no autonomous spending.

Tests: agent `node --test` **96/96** (secretstore, nwc, routstr-provider incl.
create/status/recover + topup-bearer + poll-timeout→recoverable +
expired-terminal + disabled-path-blocked, onboarding quote/pay/recover); root
vitest **223/223** (client quote/pay/recover, confirm boundary, no-persistence,
redaction, disabled-provider degrade); `npm run build` clean;
`npm audit --omit=dev` 0 vulnerabilities (root + agent). Code + PR (#32) only —
not deployed.

## v0.2.34-alpha — ONBOARDING: deterministic character↔deck step sync (Chiefmonkey after soft reload)

Onboarding preview bumped to **v0.1.15-preview** (`preview-assets/onboarding-v0.1.15/`).
Fixes the intermittent "Chiefmonkey stays absent after an ordinary `Cmd+R` soft
refresh" bug while Step 2 session restore still succeeds (a hard reload always
worked). A live browser diagnostic ruled out the assets — every file served 200,
the GLB parsed with all clips incl. `Idle_03`, canvas present at opacity 0 —
leaving startup ordering as the only variable.

**Root cause — a script/load-ordering race, not bad assets.** `character.js`
(ES module) and `deck.js` (classic script) execute in non-deterministic order
relative to each other and to the async GLB load. `deck.js` announced the
desired step (incl. restored Step 2) via an `onboarding:step` event; when that
fired *before* the GLB finished, the old `character.js` dropped it (empty
`actions` map) and then hard-applied `applyStep(1)` in `onLoaded` — reverting the
restored step and, because the intended ready-state was lost, leaving the stage
dark.

**Fix (client-only; no server/schema/validation-endpoint/asset change).** New
pure, injectable step-sync state machine in `onboarding-client.js`
(`createCharacterSync`/`recordStep`/`resolveReadyStep`/`markCharacterFailed`).
`character.js` records every `onboarding:step` (remembered, not dropped, before
readiness); on load `resolveReadyStep(sync, window.__toriiRestoredStep)` applies
the deck's resolved step, else the restored session step read at ready time, else
Step 1. The hard-coded `applyStep(1)` is gone; a step arriving after readiness
applies immediately — both paths order-independent. Explicit readiness/terminal
state + events: `window.__toriiCharacterReady` + `onboarding:model-loaded` on
success; `window.__toriiCharacterFailed` + `onboarding:model-error` on terminal
give-up. Preserved byte-for-byte: retry policy, no-`crossorigin` preload hints,
fail-closed restore, NIP-07/NIP-46 flow, signer wording, session shape, the three
auth-phase clips; `deck.js`/`index.html`/`shared.css`/assets/`three-libs/`
unchanged from v0.1.14.

Tests: root vitest preview suite **51/51** for v0.1.15 (both orderings, ordinary
reload/cache-hit → Step 1 no revert, out-of-range restore fail-safe, terminal
failure branch), v0.1.14 still 41/41; agent `node --test` 39/39; `npm run build`
clean (`preview-assets/` excluded from `dist/`). Root `npm audit` findings are
dev-tooling only (vite/vitest/esbuild dev-server advisory, fix needs breaking
vite@8, out of scope). Code + PR (#31) only — not deployed.

## v0.2.33-alpha — ONBOARDING: restore Step 2 on reload + Chiefmonkey reappears

Onboarding preview bumped to **v0.1.14-preview** (`preview-assets/onboarding-v0.1.14/`).
Live acceptance hotfix: after a successful NIP-07 sign the deck advances to
Step 2, but a plain page refresh dropped the operator back to Step 1 and left
Chiefmonkey invisible. Two independent refresh-path root causes, fixed together
— client-only, no server/schema/validation-endpoint change.

- **Root cause 1 — Step 2 → Step 1 on refresh.** `onboarding-client.js` wrote
  `localStorage['torii.session']` on success but nothing ever read it back on
  load, and `deck.js` always hard-started at Step 1. Fix: `restoreSession()`
  reads + validates the stored session at module load and, when valid, sets
  `window.__toriiRestoredStep`; `deck.js` opens directly on that step, with an
  `onboarding:advance` dispatch covering the reverse load order. Validation is
  fail-closed and adds no server surface — `isSessionValid()` enforces every
  non-secret invariant the agent's `verifySessionToken` enforces (exact
  `iat.exp.pubkey.sig` shape, numeric timestamps, unexpired, pubkey match);
  the HMAC secret is never needed in the browser. Invalid/expired/tampered
  sessions are removed and the operator restarts cleanly at Step 1.
- **Root cause 2 — Chiefmonkey invisible after refresh.** v0.1.11's watchdog
  retried the GLB once on an 8s stall, but a reload could make the preloaded
  same-origin fetch error outright, and the old `onErr` merely hid the canvas
  and cancelled the watchdog so the retry never ran. Fix: both stall and error
  route through the pure `nextLoadAttempt()` policy — first failure (either kind)
  → one cache-busting retry, second → give up (no loop). Preload hints untouched
  (v0.1.11 same-origin no-`crossorigin` fix preserved).

Preserved: v0.1.13 bodyless-challenge fix, NIP-07 primary + browser-client NIP-46
secondary (no server bunker-connect), signer wording, session shape, the three
auth-phase clips, no new CDN. Tests: focused preview/auth vitest **41 passed**
(incl. restore + loader-retry + no-crossorigin guardrails); agent `node --test`
**39 passed**; `npm run build` OK; `npm audit --omit=dev` 0 vulnerabilities
(root + agent). Code + PR (#30) only — not deployed.

## v0.2.32-alpha — ONBOARDING-STEP1-FIX: "agent challenge failed (400)" on Sign with Plebeian Signer

Onboarding preview bumped to **v0.1.13-preview** (`preview-assets/onboarding-v0.1.13/`).
Production bug: on the live onboarding preview (v0.1.12-preview / agent
v0.2.31-alpha) the operator clicked "Sign with Plebeian Signer"; Chiefmonkey
animated but no signer prompt opened and the panel reported exactly
`agent challenge failed (400)`.

**Root cause (client-only).** `onboarding-client.js`'s `postJson` helper
always set `Content-Type: application/json`, including on the **bodyless**
`POST /api/auth/challenge` call. The agent runs Fastify v5, whose JSON
content-type parser rejects an empty body carrying that header with
`400 FST_ERR_CTP_EMPTY_JSON_BODY`. So the very first step failed before any
signer was invoked — the NIP-07 `window.nostr` prompt only fires *after* a
challenge is fetched, which is why Chiefmonkey animated ("prompting") but no
extension prompt appeared. The agent route, schema, and validation were
correct; the mismatch was entirely in the client's request framing.

**Fix.** `postJson` now sets the JSON content-type and serialises a body only
when a body is actually provided. The challenge call goes out bodyless with no
content-type (→ 200); the verify call is unchanged. No server endpoint added,
no validation weakened, no new bunker-connect endpoint. NIP-07 stays primary,
browser-client NIP-46 secondary; `localStorage['torii.session']`, the exact
"Sign with Plebeian Signer" wording, and the three auth-phase clips
(`HandGesture_00` / `Idle_03` / `Confused_02`) are all preserved.

Tests: new offline vitest case asserts the challenge POST carries no body and
no JSON content-type while the verify POST still does; new agent
`fastify-v5-api` case pins the empty-body-400 vs bodyless-200 contract the fix
relies on. Verified root vitest, root build, agent `node --test`, agent
`npm audit --omit=dev`. Code + PR only — not deployed.

## v0.2.31-alpha — ONBOARDING-STEP1: live NIP-07/NIP-46 auth for the onboarding preview

Onboarding preview bumped to **v0.1.12-preview** (`preview-assets/onboarding-v0.1.12/`).
Step 1 ("Prove you're the operator") now performs a real login against the
same-origin agent API instead of advancing the deck on a bare click.

New self-contained `onboarding-client.js` (ES module, no build step, no
third-party CDN). Primary path is **NIP-07** via `window.nostr` (button:
"Sign with Plebeian Signer"): `POST /api/auth/challenge` → build + sign the
exact kind-22242 auth event the agent expects (`content == challenge`,
`['challenge', …]` + `['relay', origin]` tags, mirroring
`agent/core/auth.mjs`) → `POST /api/auth/verify` → persist the session to
exactly `localStorage['torii.session']`. Fails closed on malformed
challenge/verify responses, expired challenges, pubkey/challenge mismatch,
or an absent token. Secondary path is **NIP-46** with the browser as the
client (architecture per github.com/dsbaars/bunker46), revealed by "Use a
different signer": the operator pastes a `bunker://` string, the browser
parses it and asks the remote signer to sign the same event over the
bunker's relay. There is **no server bunker-connect endpoint**; no key or
connection secret ever reaches the agent, and it never silently falls back
to NIP-07. Session value shape: `{ token, expires_at, pubkey, method,
created_at }` — session token + public identity metadata only, no secrets.

Chiefmonkey reacts via the existing animation channel: `HandGesture_00`
while prompting/signing, `Idle_03` on success, `Confused_02` on failure —
each with an ordered fallback to a clip that exists in the shipped GLB (the
GLB ships neither `HandGesture_00` nor `Confused_02`), so a missing clip
keeps the current animation rather than freezing.

Preserves the desktop-only gate and every prior perf fix (self-hosted
Three.js/Draco, WebP scenes, Draco wasm preload, `renderer.compile`,
same-origin preload cache behaviour). 28 offline vitest cases cover NIP-07
success/failure, storage shape/key, API response validation, animation
selection, NIP-46 browser-client behaviour + no-server-bunker-endpoint, and
no forbidden UI terminology ("Wallet" on the signer button, "VPS") or CDN
regressions. Verified: root vitest 28/28, root build, agent `node --test`,
ops regressions, `npm audit --omit=dev` (agent). **Code + draft PR only —
not deployed.**

## v0.2.30-alpha — AGENT-SEC-OPT-TORII-PERMS: least-privilege fix for the shared /opt/torii parent

Production regression fix, found after the v0.2.29 deploy to the SHC VPS. The
installer created the **shared** parent `/opt/torii` with an unconditional
`install -d -m 0750 -o continuum -g continuum /opt/torii`. `install -d` re-applies
mode+owner on every run, so this clamped the directory that torii's *other* apps
live under (torii-base launcher, quest tooling) to `0750 continuum:continuum` and
stripped its world-execute (`o+x`) bit. nginx (`www-data`) could then no longer
traverse `/opt/torii` to reach `/opt/torii/launcher/index.html`, so `/` fell
through to a default nginx **404** (Quest under `/var/www` was unaffected).

Fix (`ops/install-agent.sh`): create `/opt/torii` **only if absent**, `root:root`
`0755`, and **never re-own or re-mode an existing** shared parent. The agent's own
subdir `/opt/torii/continuum-agent` stays locked `0750 continuum:continuum` — nginx
never serves from it (the agent is loopback-proxied on `127.0.0.1:8787`), so no
confidentiality is lost. No behaviour change for the agent; the only delta is that
the shared parent keeps the permissions its other tenants need.

Tests: new hermetic + anti-drift `ops/test/installer-shared-parent.test.sh` (10
assertions) — proves the installer no longer chowns the shared parent to the
service user, guards its creation with an existence check (non-destructive
re-run), creates it `root:root 0755`, keeps `$INSTALL_DIR` locked `0750`
`$SERVICE_USER`, and functionally that an existing parent's mode (incl. an
operator-chosen `0751`) survives a re-run while a fresh parent comes up
world-traversable and the agent subdir stays `0750`. Full ops suite green:
`installer-preflight` 18/18, `installer-signal` 9/9, `nginx-install` 13/13,
`installer-shared-parent` 10/10; all `ops/*.sh` pass `bash -n`.

Operator out-of-band unblock before redeploy, if needed:
`sudo chown root:root /opt/torii && sudo chmod 0755 /opt/torii` (restores `o+x`,
leaves the agent subdir untouched). The previously-planned **onboarding** work
moves to **v0.2.31-alpha**. Code + draft PR only — not yet deployed.

## v0.2.29-alpha — AGENT-SEC-CASHU-LTS-RUNTIME: enforce the Node 22 money-path floor

Security-relevant follow-up to v0.2.28. Two independent reviews of PR #26 reached
the same conclusion: the cashu-ts v3-lts migration is correct, minimal, and
well-evidenced, with exactly one blocking change — the runtime contract must be
aligned with cashu-ts 3.7.1's `engines.node >=22.4.0` so the wallet is not
deployed onto an unsupported runtime by default. This slice makes Node 22 LTS a
**hard, enforced deployment prerequisite**. The dependency version is unchanged
(**3.7.1 stays pinned**); all v0.2.28 compatibility fixtures are preserved.

Changes:
- **Agent engine floor.** `agent/package.json` (and the agent lockfile root
  entry) `engines.node` `>=20.0.0 → >=22.4.0`. The **root** `package.json` is
  deliberately left engine-free — it is static vite/vitest frontend tooling with
  no agent runtime, so falsely requiring Node 22 there was avoided.
- **Installer preflight (fail-closed, robust semver).** `ops/install-agent.sh`
  now sources a new `ops/lib/node-version.sh` and gates on
  `node_version_ok "$node_ver"`, a **major.minor.patch** comparison (NOT
  major-only — `22.0.x`–`22.3.x` are correctly rejected even though `22 ≥ 22`).
  On a sub-floor or unparseable version it `die`s with the explicit supported
  floor and **stops before touching any user, service, or file** (the gate sits
  in preflight, ahead of user creation).
- **Regression coverage.** New `ops/test/installer-preflight.test.sh` (18
  assertions) is host-Node-independent — it exercises the pure helper with fixed
  strings: the four required boundaries (20.x reject, 22.3.x reject, 22.4.0
  accept, later-major accept) plus edges (patch/minor above floor, high patch on
  low minor rejected, old LTS rejected, `v`-prefix, prerelease suffix, bare major
  rejected, unparseable → rc 2), a side-effect-free source check, and anti-drift
  that the installer still sources the lib and gates before state changes.
- **Test-runner portability.** `agent` `npm test` `node --test test/` →
  `node --test`. Node 22's directory-argument discovery regressed the `test/`
  form (reported a single failing pseudo-subtest); no-arg auto-discovery reports
  the true **38/38** on both Node 20 and Node 22.
- **Docs.** `ops/README` Prerequisites now state Node **22 LTS is a hard
  prerequisite** (installer refuses older, stops before touching anything) and
  that an `EBADENGINE` warning is not an acceptable production state for a
  wallet; the "run Node 22 at next convenience" framing is gone. Handoff / this
  log / todo updated; the progress live-vs-shipped version wording corrected
  (v0.2.26 live, v0.2.27 newest shipped).
- **Cosmetic + evaluated.** Stale `wallet.mjs` comment `// mintUrl → CashuWallet`
  → `Wallet`. The `ensureLoaded()` in-flight dedup was evaluated and **left
  as-is** (documented non-blocking in-code): `loadMint()` is idempotent, boot
  warm-up primes each mint, and the only un-deduped case fires duplicate
  idempotent fetches — never a double-spend — so introducing memoized state in
  the money path right before a gated deploy was not justified.

Verified under a **real Node 22.11.0 runtime** (fetched as a non-global tarball;
the sandbox default is Node 20.20.1 — supported-boot is **not** claimed from Node
20): `npm ci --omit=dev` clean with **no EBADENGINE**; `npm audit` + `--omit=dev`
**0 vulnerabilities**; agent `node --test` **38/38**; ops `installer-preflight`
**18/18**, `installer-signal` **9/9**, `nginx-install` **13/13**; all `ops/*.sh`
pass `bash -n`; root `npm ci` + `vite build` green; `vitest` (no frontend specs)
exit 0; and a real `node index.mjs` boot → `/api/health` **200**, version
`0.2.29-alpha`, with **no deprecation/EBADENGINE/experimental warnings**.

**Deploy prerequisite:** the VPS must move to the Node 22 LTS line before
`ops/install-agent.sh` will run — it now refuses Node 20. **NOT yet deployed** —
v0.2.26-alpha remains the live server; v0.2.27-alpha the newest shipped code.
This slice is code + PR only.

## v0.2.28-alpha — AGENT-SEC-CASHU-LTS: maintained money-path dependency

Security-relevant money-path slice. Executes the follow-up flagged in v0.2.27:
migrate the deprecated `@cashu/cashu-ts@2.5.3` off the unmaintained line onto
the maintained **v3-lts "security-fixes-only" LTS**. Dist-tag evidence at
implementation time: `npm view @cashu/cashu-ts dist-tags` → `v3-lts: 3.7.1`
(latest is `4.7.0`; we deliberately do **not** jump to v4). Pinned per repo
convention as `"@cashu/cashu-ts": "^3.7.1"` (caret, matching the other agent
deps); lockfile regenerated with registry integrity (sha512) — the 2.5.3
`deprecated` notice is gone from the tree.

API migration (v2.5.3 → v3.7.1), inventoried against the official bundled
`lib/types/index.d.ts` + compiled `lib/cashu-ts.es.js`, adapting code only where
required:
- **Class rename (breaking):** `CashuMint` → `Mint`, `CashuWallet` → `Wallet`.
  `agent/core/wallet.mjs` import + `new Wallet(new Mint(url))` updated. `Wallet`
  still accepts a `Mint` instance (also a bare URL string).
- **`getMintInfo()` (breaking):** was `Promise<MintInfo>` (async network fetch)
  in 2.5.3; in 3.7.1 it is a **synchronous cached getter** that throws if the
  wallet has not been loaded. The boot warm-up (`await wallet.getMintInfo()`)
  is replaced by `await wallet.loadMint()`, which performs the network fetch of
  mint info + keysets + keys.
- **Lazy-load semantics:** v3 `receive()`/`send()` require `loadMint()` first
  (v2 auto-loaded). Added an idempotent `ensureLoaded()` guard before each
  money-path op — verified in source that `loadMint()` skips both network
  fetches once cached (`keyChain.init`: `if (keysets>0 && !forceRefresh) return`),
  so this restores v2's lazy load-on-demand at **zero** extra traffic once warm.
- **Unchanged (no code change):** token codec `getEncodedToken`/`getDecodedToken`
  (both default to token-v4/`cashuB` in 2.5.3 **and** 3.7.1); the `Token`
  `{ mint, proofs, unit?, memo? }` and `Proof` `{ id, amount, secret, C, ... }`
  shapes; `SendResponse` `{ keep, send }`; the `receive() → Proof[]` return.

Serialized-state compatibility (the load-bearing safety proof): a token encoded
by the **real 2.5.3 library** decodes under 3.7.1 preserving mint/unit/memo and
every proof `id`/`amount`/`secret`/`C`, and 3.7.1 **re-encodes it to the
byte-identical wire string**. On-disk `memory/wallet/*.json` (`{ mint, proofs,
updated_at }` plain JSON) survives a JSON round-trip unchanged. No re-mint, no
conversion, no network mutation, no deletion of existing state.

Tests added (offline, deterministic, no live mint / no network / no secrets
logged) — `agent/test/cashu-migration.test.js`, 8 cases: v2-era `cashuB` token
decodes under v3-lts; every critical proof field preserved; mint/unit/memo
survive; **byte-identical re-encode** of the frozen 2.5.3 fixture; encode→decode
amount preservation; proof/pending memory JSON shape unchanged; malformed and
truncated tokens fail closed **without echoing secret material**. Existing
`agent/test/wallet.test.js` guard/codec suite still green under v3.

Verification: `npm audit --omit=dev` and full `npm audit` → **0 vulnerabilities**
(0 critical / 0 high / 0 moderate / 0 low), unchanged from v0.2.27; agent
`node --test` **38/38** (was 30 + 8 new); `scripts/smoke-rate-limit.mjs` all
pass; a real `node index.mjs` boot under Node 20.20.1 comes up clean with
**no new deprecation/warning** (`/api/health` 200, Fastify 5.10.0 intact); root
`vitest` (no frontend suites) + `vite build` green; ops `nginx-install` 13/13
and `installer-signal` 9/9; all `ops/*.sh` pass `bash -n`. Production dep tree
**shrank 71 → 68** transitive packages (the cashu package itself is larger on
disk); `@fastify/*` + `fastify@5.10.0` untouched.

Runtime gate carried into handoff and **resolved in v0.2.29-alpha**: cashu-ts
3.7.1 declares `engines.node >=22.4.0` across the whole v3-lts line. For a money
path this is treated as a **hard deployment prerequisite, not an advisory** — an
`EBADENGINE` warning during `npm ci` is not an acceptable production state for a
wallet. v0.2.29 raises the agent `engines.node` floor and the installer preflight
to Node 22 LTS (see the v0.2.29 entry above). The used API surface happens to run
on Node 20.20.1, but "works today" is not "supported"; the version choice
(3.7.1) stands, only the runtime is now gated.

**NOT yet deployed** — v0.2.26-alpha remains the **live/deployed** server version
and v0.2.27-alpha the newest **shipped** code until an operator re-runs
`ops/install-agent.sh` (which now requires a Node 22 LTS host). This slice is
code + PR only.

## v0.2.27-alpha — AGENT-SEC: production dependency remediation

Security-only slice. During the live v0.2.26-alpha deploy, `npm ci --omit=dev`
in `agent/` surfaced **5 HIGH** production advisories in the Fastify dependency
tree (and the informational `@cashu/cashu-ts@2.5.3` deprecation notice).

Root cause: the whole cluster traces to `fast-uri` and Fastify itself —
- `fast-uri` path traversal via percent-encoded dot segments (GHSA-q3j6-qgpj-74h6, CWE-22, CVSS 7.5)
- `fast-uri` host confusion via percent-encoded authority delimiters (GHSA-v39h-62p7-jpjc, CWE-436, CVSS 7.5)
- `@fastify/ajv-compiler`, `fast-json-stringify`, `@fastify/fast-json-stringify-compiler` all HIGH transitively via the vulnerable `fast-uri`
- `fastify` HIGH on its own account: Content-Type tab-char body-validation bypass (GHSA-jx2c-rxcm-jvmq, CWE-436, CVSS 7.5), **no v4 backport** — fixed only in `fastify@>=5.7.2`.

Because the Fastify advisory has no v4 fix, an override on `fast-uri` alone
could not reach zero HIGH; the safe complete remediation was the Fastify v5
line. Changes:
- `agent/package.json`: `fastify ^4.28.1 → ^5.10.0`, `@fastify/cors ^9.0.1 → ^11.0.0`, `@fastify/rate-limit ^9.1.0 → ^11.0.0`; lockfile regenerated (`fast-uri` now 3.1.3 / nested 4.1.0, both patched).
- `agent/index.mjs`: removed the explicit `disableRequestLogging: false`. Passing this top-level option **at all** — even the default `false` — trips Fastify v5's `FSTDEP023` deprecation warning: the constructor guard is `if (options.disableRequestLogging !== undefined)`, not a truthiness check (verified against installed `fastify@5.10.0` `lib/warnings.js` + `fastify.js`, and reproduced live under `node --trace-deprecation`). The warning text states the top-level option "will be removed in `fastify@6`". The value only restated the default, so dropping it is a pure no-op that silences the boot warning — request logging still emits `incoming request` / `request completed`. No other app code change — the v4→v5 migration was API-transparent for this daemon (trustProxy allow-list, CORS options, rate-limit `global:false` + per-route `config.rateLimit` + `errorResponseBuilder(req, ctx.ttl)` all unchanged in the v11 plugins).
- `@cashu/cashu-ts` **held at 2.5.3**: it carries **no published npm/GHSA advisory** (absent from `npm audit`), so it does not block this HIGH-clearing hotfix. It is **not** merely a spec/maintenance deprecation, though: the registry notice steers users to `@cashu/cashu-ts@v3-lts`, described upstream as the "security-fixes-only LTS" line — implying maintained fixes that 2.5.3 will not receive. A v3-lts (3.7.1) or v4 (4.7.0) migration touches proof/token handling in the wallet money path, so it is deferred to its own slice rather than folded into a security hotfix — but it is tracked as a **security-relevant** money-path follow-up to prioritise, not cosmetic cleanup.

Tests added (offline, no live mint / no network / no secrets logged):
- `agent/test/wallet.test.js` — wallet guard + failure paths (sub-sat send, insufficient balance, malformed token, non-whitelisted mint) and a `getEncodedToken`/`getDecodedToken` `{ mint, proofs }` round-trip regression against the new lockfile.
- `agent/test/fastify-v5-api.test.js` — CORS preflight (204 + echoed origin + credentials) and the rate-limit route-config contract (429 at N+1 + `Retry-After` + numeric `context.ttl`) under fastify 5 / plugins 11.

Verification: `npm audit --omit=dev` → **0 vulnerabilities** (from 5 HIGH);
agent `node --test` 30/30; `scripts/smoke-rate-limit.mjs` all pass; root
`vitest` (no frontend suites) + `vite build` green; ops regression
`nginx-install` 13/13 and `installer-signal` 9/9; all `ops/*.sh` pass
`bash -n`.

**Not deployed by this slice.** v0.2.26-alpha remains the currently deployed
server version; picking up v0.2.27 on the VPS is a separate operator step
(re-run `ops/install-agent.sh`, which runs `npm ci --omit=dev` against the new
lockfile).

## v0.2.26-alpha — SUITE-VPS-READY-2: agent deploy tooling + first-touch admin claim

Second slice of the suite VPS-install prep. Ships the tooling to run the
agent as a hardened standalone service and removes the last manual step in
bootstrapping an operator, so a fresh box is claimable by its owner on first
sign-in. **The agent is NOT deployed by this PR** — this lands the tooling;
actually running `install-agent.sh` on a server is a separate, operator-run
step.

New ops assets:
- `ops/systemd/torii-continuum-agent.service` — runs the agent as a locked,
  non-login `continuum` system user from `/opt/torii/continuum-agent` under
  `NODE_ENV=production`. Hardened: `NoNewPrivileges`, `ProtectSystem=strict`
  (whole FS read-only to the service except `memory/` + the single
  `config.yaml` file), `PrivateTmp`/`PrivateDevices`, kernel/proc/clock
  protections, `MemoryDenyWriteExecute`, `@system-service` syscall filter,
  empty capability set, `RestrictAddressFamilies=AF_INET AF_INET6 AF_UNIX`.
  Safe restart with a `StartLimitBurst` cap so a bad config fails the unit
  instead of crash-looping.
- `ops/nginx/torii-api.conf` — server-scoped same-origin `location /api/`
  reverse proxy to `127.0.0.1:8787`, with edge `limit_req` (30 r/s, burst 60)
  as a second rate-limit layer above the in-process Fastify limiter. The
  `limit_req_zone` (http context) is documented + shipped separately to
  `/etc/nginx/conf.d/`. Correct client-IP passthrough (`X-Real-IP`) for the
  agent's bucket key.
- `ops/install-agent.sh` — idempotent, strict-mode installer: root check +
  dependency preflight, locked system user, `rsync --delete` of code that
  never clobbers `memory/`/`pending/`/`ciphertexts/`/`config.yaml`,
  `npm ci --omit=dev`, one-time `config.yaml` generation with a fresh
  `openssl rand -hex 32` `session_secret` (0600, never echoed), config
  validation before restart, systemd + nginx wiring (`nginx -t` before any
  reload, refuses to redeclare an existing zone), and a bounded
  `/api/health` liveness proof.
- `ops/README.md` — refreshed with an authoritative standalone-install
  runbook (prereqs, install/upgrade, config, nginx contexts, first-touch
  claim, service management, security model, rollback/uninstall,
  troubleshooting).

First-touch admin bootstrap (`agent/core/auth.mjs`, `agent/core/config.mjs`,
`agent/index.mjs`):
- If `admin_npub` is empty, the agent boots **unclaimed**. The first caller
  to pass a valid NIP-07 challenge/verify atomically claims admin: their
  npub is persisted to `config.yaml` (canonical `npub1…`, 0600) and every
  later non-matching caller is rejected. Configured-admin behaviour is
  unchanged.
- Race-safe (in-flight promise guard → exactly one of two concurrent first
  verifies wins, no double-persist) and **fails closed**: if the config
  write throws, no session token is issued and the box stays claimable.
- Persistence is injected (`deps.persistAdmin`) so `createAuth` stays a pure
  unit under test; `persistAdminNpub()` lives in `config.mjs`, does an
  in-place `0600` rewrite that preserves comments/other keys, re-parses the
  result as a YAML sanity check, and refuses a malformed npub (injection
  guard).
- Logging stays prefix-only — never full pubkeys/challenges/IPs, never the
  session secret. `/api/health` now reports `admin_claimed`.

Tests: 13 agent unit tests via `node --test` — first-touch success + single
persist, restart honours persisted admin (no re-persist), second/different
caller rejected, configured-admin matching/stranger/never-persist, bad
signature no claim, wrong-kind no claim, concurrent race one-winner,
persistence-failure fail-closed, no-persister fail-closed, plus four
`persistAdminNpub` temp-tree tests (replace empty/set/insert/refuse
malformed). Installer passes `bash -n`; `nginx -t`/`systemd-analyze` are
environment-gated (tools absent in CI) and validated by the installer at
deploy time.

## v0.2.25-alpha - onboarding preview v0.1.11-preview (fix reload stall)

Operator reported browser refresh left Chiefmonkey invisible.
Root cause: `<link rel=preload as=fetch crossorigin>` for same-origin
assets uses CORS credentials mode but GLTFLoader/DRACOLoader fetch
without CORS. On reload the cached preload could not be matched
to the actual request and stalled.

Fixes:
- Dropped `crossorigin` from same-origin preload hints (glb, wasm).
  Added `type` attributes for accurate matching.
- Removed modulepreload for GLTFLoader/DRACOLoader (bare `three`
  specifier probes before the importmap resolves, printing a
  harmless but noisy error).
- Added 8s load watchdog with cache-bust retry so a stalled load
  never leaves the user with an empty stage.

Local: first 1.29s, reload 1 270ms, reload 2 113ms, reload 3 60ms.

VERSION 0.1.11-preview. sha256 5b956052c915f45bdd8486bc721f92cb3e1dacac7663c51e5419ddfcedfee54b.

## v0.2.24-alpha - onboarding preview v0.1.10-preview (Draco wasm + shader precompile)

Operator reported Chiefmonkey still lagged ~10s after v0.1.9. Two more
culprits fixed:
1. Draco was configured `type: 'js'` - the slow pure-JS decoder.
   Switched to `wasm` and added `draco.preload()` so the wasm module
   is instantiated before the GLB arrives.
2. First render triggered synchronous shader compilation. Added
   `renderer.compile(scene, camera)` before the opacity fade so the
   pipelines are warm.
Fade shortened 900ms -> 400ms.

Local render 1.85s -> 1.31s. Bigger gain expected on slow networks
because wasm decode is 3-10x faster than JS decode.

VERSION 0.1.10-preview. sha256 db0f7cab6d3d73d74c256e9599853a126d25802229c343f1ae48e818ff2b6654.

## v0.2.23-alpha - onboarding preview v0.1.9-preview (fast load)

Operator reported the scene painted in 3 chunks and Chiefmonkey took
30s to appear. Two root causes fixed:

1. Scene PNGs 3MB x 5 = 14.5MB, progressive-decoded. Converted to WebP
   q82 -> 1.3MB total (91% smaller).
2. Character load was fully serial: three.module.js (1.3MB) -> GLTFLoader
   -> DRACOLoader -> draco_decoder.wasm -> chiefmonkey6.glb. Added
   `<link rel=preload>` (as=fetch) for glb + wasm and `modulepreload`
   for three.module + loaders + character.js so everything fetches in
   parallel with HTML parse.
3. Fontshare stylesheet moved to media="print" onload=media="all" swap
   so it doesn't block first paint.

Tarball dropped from 15MB to 2.7MB. Local render measures ~1.9s
(canvas opacity >0.5, i.e. character visible).

VERSION 0.1.9-preview. sha256 744ef4003e76f2df5cd763601eebec80601659d21249e16754b7b5c103df3305.

## v0.2.22-alpha - onboarding preview v0.1.8-preview (recenter character)

Operator felt Chiefmonkey was too far left after v0.1.7. Nudged
CHAR_X_DESKTOP from -0.9 to -0.5 so he lands in the left third with
breathing room to both sides.

VERSION 0.1.8-preview. sha256 bb36aa7928b176b859519ef6623305e714626df0cba4984e411a2367ec6e69d2.

## v0.2.21-alpha - onboarding preview v0.1.7-preview (canvas full viewport)

Operator flagged that Chiefmonkey's hand vanished off the right side of
the character during the step-1 stretch pose. Root cause: `#character`
canvas was `width: 50vw`, so any pose extending past 720px on a 1440px
viewport got clipped at the canvas boundary - looking like a hand
disappearing "behind the panel".

Fix:
- `#character` canvas widened to 100vw
- `CHAR_X_DESKTOP = -0.9` in character.js keeps him in the left third
- `.panel { z-index: 5 }` so a swinging arm is correctly occluded by UI,
  not by an invisible canvas edge
- `resize()` re-anchors the base x on orientation flips

VERSION 0.1.7-preview. sha256 bdf01ae2021648f2350f378fb03ca9cf12648fa784e7b5feb86c480e8dac7a9e.

## v0.2.20-alpha - onboarding preview v0.1.6-preview (main page opaque fix)

v0.1.5 patched only `/inspect/inspector.js`. Operator confirmed the main
`/onboarding-preview/` page still showed the broken character - that page
uses `character.js`, which had the same missing opaque-material patch.

Same 4-line fix now applied there:
- `material.transparent = false`
- `material.depthWrite = true`
- `material.alphaTest = 0`
- `mesh.frustumCulled = false`

VERSION 0.1.6-preview. sha256 09457399e0ea040390ebc9c73a877a50f0b856674ff10f933bdcb501b5a1f93a.

## v0.2.19-alpha - onboarding preview v0.1.5-preview (opaque materials fix)

Root cause found for the 19/19 flagged clips. Chiefmonkey6.glb ships with
`alphaMode:BLEND` on the skinned meshes. Torii Quest patches this on load
(`src/napNpc.js` v0.2.111): sets `transparent=false`, `depthWrite=true`,
`alphaTest=0` and `frustumCulled=false`. Without those overrides, the
transparent pipeline draws faces out of order and the mesh appears to
disintegrate - which is exactly what the operator saw on every clip.

The v0.1.4 inspector didn't have this patch. v0.1.5 adopts the exact same
block from `napNpc.js`. Character now renders opaque and intact across all
clips.

Onboarding preview `VERSION` bumped to `0.1.5-preview`. Tarball at
`preview-assets/releases/torii-continuum-onboarding-preview-v0.1.5.tar.gz`
(sha256 `b3e3a084ef6630bab5199acfec0bb8d688b789eb9309a9388ef30cba84e6ce12`).

QA: Playwright at 1440x900, Hit_Reaction_to_Waist clip - character renders
whole, no arm shredding, no floating cuffs, tail visible, hands connect to
wrists.

Next: operator re-audits the 19 clips against the corrected renderer to see
which (if any) clips still have real animation issues vs. the material bug.

## v0.2.18-alpha - onboarding preview v0.1.4-preview (clip inspector)

New `/inspect/` diagnostic page for auditing all 19 GLB animation clips one by
one. First step of fixing the glitching + limb-through-body issues observed on
Chiefmonkey during onboarding. Rather than guess, we look.

Inspector delta:

- New page at `/onboarding-preview/inspect/` with an ordered list of every clip
  discovered in `chiefmonkey6.glb` (uses `gltf.animations` directly, no
  hard-coded names to drift)
- Neutral scene: grid floor at y=0, 3-light setup (ambient + key + fill), pink
  cone marker on +Z axis so orientation is unambiguous
- Camera: distance / height / orbit yaw sliders, plus mouse-drag orbit and
  wheel zoom (sliders update on drag, drag updates on sliders)
- Playback speed 0.1x to 2.0x (`AnimationAction.setEffectiveTimeScale`)
- Per-clip verdict: Keep / Flag, icon shown next to clip name, persisted in
  `localStorage['continuum.clipVerdicts.v1']`
- Copy report button dumps markdown to clipboard: KEEP / FLAG / Not audited
- Desktop-only (reuses the v0.1.3 mobile gate)
- Reuses parent `three-libs/` via `..` importmap paths - no dependency
  duplication

Onboarding preview `VERSION` bumped to `0.1.4-preview`. Repo tarball at
`preview-assets/releases/torii-continuum-onboarding-preview-v0.1.4.tar.gz`
(sha256 `9d221744a21986d510f17a7df01354170b8fbcd167b47ac186ca4ba077116b30`,
~15 MB).

QA:

- Playwright at 1440x900: page loads, all 19 clips enumerated correctly
  (Crouch_Walk..., FunnyDancing_02, Hit_Reaction_to_Waist, Idle_03,
  Jump_Over_Obstacle_1/2, Knock_Down, Run_and_Shoot, Running_Reload_inplace,
  Running, Shot_and_Blown_Back, Standard_Forward_Charge_inplace,
  Stylish_Walk_inplace, Walk_Backward_inplace, Walk_Left_with_Gun_inplace,
  Walk_Turn_Left/Right, Walking, idle_to_push_up).
- Character renders full-body at default distance/height, +Z marker visible,
  Keep click updates flag icon to ok green, Flag click updates to red.
- Copy report generates a well-formed KEEP/FLAG/Not-audited markdown block.

Next: user audits the 19 clips, then we apply Three.js-side workarounds
(bone masking, clip range cropping, weight cleanup) for the flagged ones.

## v0.2.17-alpha - onboarding preview v0.1.3-preview (desktop-only gate)

Continuum onboarding is a desktop-only flow (Torii VPS setup + a desktop-only game
launch). Rather than fight iOS WebGL quirks for a use case that does not exist,
small screens and coarse-pointer devices are now blocked at the door with a
friendly notice pointing them at a laptop.

Onboarding preview delta:

- Added desktop-only gate: `matchMedia('(max-width: 899px)')` or
  `matchMedia('(pointer: coarse)')` sets `data-desktop-only="blocked"` on
  `<html>` before any scripts load. Three.js, GLTFLoader, DRACOLoader, and the
  Chiefmonkey GLB are never fetched on mobile - respects data allowance,
  battery, and iOS WebGL cost.
- Splash copy: "Continuum onboarding is desktop-only. Setting up your Torii and
  stepping into the world both need a keyboard and a bigger screen. Open this
  link on a laptop or desktop to begin."
- Reverted the v0.1.2 in-browser diagnostic overlay experiment; character.js
  is back to the clean v0.1.1 baseline.
- Self-hosted Three.js retained from v0.1.1 (privacy standing rule).
- Onboarding preview `VERSION` bumped to `0.1.3-preview` (0.1.2 was diagnostic
  only, never deployed).
- Repo tarball at `preview-assets/releases/torii-continuum-onboarding-preview-v0.1.3.tar.gz`
  (sha256 `29fe758120308cdc7d32ca6487e1a97152e4f90667a518e6ba9e5e9e73306872`).

VPS deploy from tarball -> new dated release dir under
`/var/www/torii/onboarding-preview-releases/` -> atomic symlink flip on
`/var/www/torii/onboarding-preview`. Registry `version` bumped to
`0.1.3-preview`. No nginx reload needed (fragment points at the symlink).

QA:

- Playwright at 390x844 mobile viewport: gate splash renders, ZERO requests
  to `three-libs/*`, `character.js`, `deck.js`, or the GLB. Confirmed via
  request interceptor.
- Playwright at 1440x900 desktop viewport: full onboarding still renders,
  panel-current at step 1, painterly backdrop + frosted panel + amber CTA
  all intact.

## v0.2.14-alpha — SUITE-VPS-READY-1 (Continuum PR slice): rate-limit auth surface + bounded challenges Map + structured [auth] logs

First code slice of the suite v0.6.0-alpha VPS-install prep. Hardens the two public endpoints that a scanner will hit first — `/api/auth/challenge` and `/api/auth/verify` — without touching the admin surface. Also swaps the previously-unbounded in-memory challenges Map for a hard-capped, LRU-by-expiry structure so a challenge flood can no longer OOM the agent.

- `agent/package.json` — added `@fastify/rate-limit: ^9.1.0` (v9 major matches the pinned `fastify@^4.28.1`). No other deps touched. Version 0.2.13-alpha → 0.2.14-alpha. Root `package.json` bumped in lockstep.
- `agent/core/auth.mjs` — rewritten around a bounded `Map` with a resolved `MAX_CHALLENGES` (default 1000, source `cfg.rate_limit.max_challenges`). New signature is `createAuth(cfg, deps)` where `deps.log` is Fastify's pino instance; falls back to a console shim if omitted so tests can drive it without a full app. Overshoot eviction sweeps the oldest N entries by `expiresAt` and emits a single `auth.challenge.evicted` warning line. Expired-challenge and admin-not-matched paths now emit `auth.verify.fail` with a stable `reason` enum (`expired|notfound|badsig|notadmin|malformed_event|wrong_kind`). Success path emits `auth.verify.success`. All log objects carry `ip_prefix` (12 chars), `pubkey_prefix`/`challenge_prefix` (8 chars) only — never the full value. Adds `_challenges`, `_maxChallenges`, `_adminHex` on the returned object as read-only test hooks.
- `agent/index.mjs` — registers `@fastify/rate-limit` with `global: false` (routes opt in) and a `keyGenerator` that pins the bucket to `req.ip`. Two route-scoped configs: `/api/auth/challenge` at `auth_challenge_per_min` (default 10) and `/api/auth/verify` at `auth_verify_per_min` (default 20). Both use a custom `errorResponseBuilder` that (a) emits `auth.ratelimited` with route + ip_prefix + max + remaining_ms and (b) returns `{ ok:false, reason:"rate_limited", retry_after_sec }` alongside the standard `Retry-After` header. `cfg.rate_limit.enabled: false` skips the plugin registration and the per-route configs become inert (dev only). The old ad-hoc `[auth]` log-string warnings on the routes are gone — the structured events live inside `auth.mjs` now, single source of truth.
- `agent/core/config.mjs` — optional-defaults block now populates `cfg.rate_limit` when absent (`enabled: true`, `auth_challenge_per_min: 10`, `auth_verify_per_min: 20`, `max_challenges: 1000`). Existing v0.5.0-alpha installs pick up the defaults without editing `config.yaml`.
- `agent/config.example.yaml` — new `rate_limit:` block with commented defaults, log-taxonomy reference, and the dev-only disable path.
- `agent/README.md` §10 — stamp bumped to v0.2.14-alpha, `POST /api/auth/challenge|verify` rows now note the rate limit, response shape + `Retry-After` shown, structured log taxonomy documented, and the tune/disable snippet included.
- `agent/scripts/smoke-rate-limit.mjs` — new. Boots a Fastify instance in-process against `auth.mjs` and drives 5 test scenarios: (T1) `/challenge` ×10 all 200, #11 = 429 with `Retry-After`, `auth.ratelimited` logs emitted; (T2) `/verify` ×20 no 429, #21 = 429; (T3) 10 issues against a `max_challenges: 5` cap leaves the Map at 5 and emits `auth.challenge.evicted` logs; (T4) `rate_limit.enabled: false` accepts 15/15; (T5) `auth.challenge.issued` and `auth.verify.fail` structured lines present with no full pubkey/challenge in the log body. All 5 pass.
- Follow-up (separate suite PR, tracked in `torii-suite-v0.6-plan.md` items G–P): systemd unit, nginx `/mp` fragment, arena-ws install stage, MP smoke, `nginx configtest` guardrail, Ubuntu 26 INFO note.

Security posture: pubkeys, challenges, and IPs are never logged in full; only prefixes reach the journal. The rate-limit plugin's default in-memory store is local-only (no Redis, no cross-node leakage). Under v0.6.0-alpha's single-VPS install this is the right shape; if we ever go multi-agent we'd add a Redis store or a shared-nothing sharding strategy.

## v0.2.13-alpha — CONT-HEALTH-1: dashboard provider reachability card

First real feature slice after the v0.2.7 → v0.2.12 docs sweep. Wires the previously-inert "provider ready" area of the dashboard to the live `/api/health/models` endpoint.

- `src/views/dashboard.js` — new `ProviderCard()` renders under the KPI strip. Polls `/api/health/models` every 20s while `#/dashboard` is mounted; a self-removing `hashchange` listener + `isConnected` guards on every tick guarantee no timer leaks after navigation. Client-side round-trip latency (`performance.now()` bracket) is shown alongside the strategy and agent version so slow responses are visible.
- Three states per provider: `Enabled` (Routstr — no server-side reachability probe yet, so we show enablement honestly rather than fake a green light), `Reachable`/`Unreachable` (Ollama — endpoint probes actual reachability), `Disabled` (not enabled in config). Uses the existing `.pill.ok`/`.pill.danger`/`.pill` classes from `theme.css`.
- Two graceful-degradation states: `VITE_AGENT_URL` empty (demo build) shows an explainer instead of hammering a URL that doesn't exist; logged-out user sees a sign-in prompt because the endpoint is admin-gated.
- `src/data/agent.js` — added `healthModels()` client (single-line wrapper over the shared `req()` helper; inherits offline / 401 / network-fail envelopes).
- `src/styles/pages.css` — six new rules for the card layout, all scoped to `.provider-card*` and `.provider-row` so nothing else can regress. Uses the same token palette (`--border`, `--muted-foreground`, `--font-mono`, `--foreground`) already in use across the app.

Bonus fixes on the way through (all three killed stale `0.2.6-alpha` markers):
- `agent/index.mjs` — both `/api/health` and `/api/health/models` were reporting a hardcoded `0.2.6-alpha` version string that had been stale since v0.2.6. Replaced with a boot-time read of `agent/package.json`. Now every release surfaces the correct version through the health endpoints without another manual bump.
- `src/views/landing.js` + `vite.config.js` — the landing-page eyebrow said `Torii Continuum · v0.2.6-alpha`. Now baked in at build time via a Vite `define` (`__APP_VERSION__` read from `package.json`), so the eyebrow always matches the shipped release.
- `ops/README.md` — the example `/api/health` response payload also carried the stale hardcoded version. Reworded to describe the field generically (`<agent-version>`) so no future release is ever wrong here.

Doc-plus-tiny-feature. `npm run build` clean. No third-party dependencies added. Bundle grew from 57.63 kB to 60.01 kB (+2.4 kB ≈ the new ProviderCard + CSS).

## v0.2.12-alpha — finish Space-scoped file naming migration

Rename the last two docs to match the Space convention.

- `strategy.md` → `torii-continuum-strategy.md`.
- `continuum-todo.md` → `torii-continuum-todo.md`.
- New: `torii-continuum-progress.md` (this file).
- Updated in-file cross-references in strategy, todo, handoff, and any code that mentioned the old paths.

The v0.2.9 rename covered `HANDOVER.md → torii-continuum-handoff.md`. This slice finishes the migration so all four Space-scoped source-of-truth files are named consistently.

Doc-only change. `npm run build` clean, unchanged bundle.

## v0.2.11-alpha — refresh `torii-continuum-handoff.md`

Handoff drifted through v0.2.7 → v0.2.10 without a substantive edit. Refreshed:

- Version header v0.2.9 → v0.2.11 + new "Active focus" paragraph.
- "Recent commits" block rewritten to cover the v0.2.1 → v0.2.10 arc.
- "Space context" section rewritten to reference the four Space-scoped source-of-truth files instead of Quest artifacts (`NOSTR_ARENA_MASTER_TODO.md`, `Strategy-&-Next-Steps.md`) that had leaked in — a standing-rule-#1 (never cross-name) violation hiding in the onboarding doc.
- "Next likely tasks" rewritten to reflect the post-agent / post-base-path / post-Ollama-fallback backlog rather than the v0.1.0-era items.
- Fixed a stale `v0.2.9-alpha` marker at `agent/README.md §10`.

Doc-only. Build clean, 57.63 kB main chunk unchanged.

## v0.2.10-alpha — scrub local-machine class mentions from docs

Docs contained references to specific local machine classes. Standing rule #4 forbids publishing device names, hostnames, or local machine identifiers to GitHub. Removed.

## v0.2.9-alpha — rename `HANDOVER.md` → `torii-continuum-handoff.md`

Matched the Space convention for source-of-truth files (`torii-continuum-{strategy,todo,progress,handoff}.md`).

## v0.2.8-alpha — cross-name audit

Cleaned up stale Torii Quest references that had leaked into Continuum docs during the pre-split period. Standing rule #1: each Torii app lives in a fully separate repo; files carry ONLY that repo's project name.

## v0.2.7-alpha — mirror standing operating rules into handoff

Codified the four standing rules (separate repos, bump every change, PR to main, no personal identifiers) plus the privacy-before-efficiency-before-80/20 priority hierarchy directly into the handoff so a resuming session sees them without having to reload memory.

## v0.2.6-alpha — CONT-INSTALLER-1 + CONT-AGENT-1b

- Base-path awareness in `vite.config.js` (`base: "./"`) so Continuum works both standalone at the site root and mounted at `/continuum` by torii-base.
- Ollama fallback ladder in `agent/core/model-router.mjs` — strategies `routstr-first` (default), `ollama-first`, `ollama-only`, `routstr-only`. `provider` field on every return.

## v0.2.5-alpha — panic key: make kind 30097 explicitly optional

The panic-key event kind is optional and the client must not require it.

## v0.2.4-alpha — CONT-CHARACTER-1

Sealed character + memory infrastructure.

## v0.2.3-alpha — ornate Myōjin torii SVG

Custom SVG logo replacing the placeholder.

## v0.2.2-alpha — new H1 "The Gateway Project."

Landing page copy update.

## v0.2.1-alpha — dark default + security hardening

Made dark the canonical theme (never ship a light-default build). Session cookie `__Host-` prefix requirement documented.

## v0.2.0-alpha — CONT-AGENT-1 invariants + landing

First agent scaffold: `agent/` Fastify daemon, NIP-07 challenge/verify, HMAC-signed session tokens, Cashu wallet on VPS (`@cashu/cashu-ts` v2), Routstr chat client, first `chat` skill. Frontend integrations: landing page at `#/`, sidebar Login button, chat dock routes through `/api/chat` when signed in.

See `torii-continuum-v0.2.0-cont-agent-1-report.md` for the full slice narration.

## v0.1.0 (pre-split)

- Split planning: Continuum owns its own strategy and todo files (separate from Quest).
- Amber/gold torii favicon on warm bronze tile.
- Bronze/amber oversight aesthetic (Continuum design system).
- Continuum app builder MVP.

---

## v0.2.15-alpha - Onboarding preview v0.1.0 landed

Five-panel graphic-novel onboarding sequence added under
`preview-assets/onboarding-v0.1.0/`. Painterly backdrops, live
Three.js Chiefmonkey render with per-step camera framing and
animation cross-fade, frosted-glass bottom-sheet on mobile.

Self-hosted Draco decoder at `three-libs/draco/` (756 KB) so the
character render has zero third-party runtime CDN dependency.

Tarball + sha256 attached under `preview-assets/releases/` for scp
deploy to your gateway host under `/var/www/torii/continuum/onboarding-preview/`.

Design review only - not built into the production app. Real
integration lands in v0.9.0-alpha.

---

## v0.2.108-alpha — HERMES-OWNER-1 wired to Continuum router

**HERMES-OWNER-1 — wire `hermes-owner` primary to the Continuum agent's OpenAI-compatible /v1 surface, keep `qwen3:4b` as the local fallback.** Code + tests + docs shipped; VPS install is the operator's step (Continuum has no unattended-deploy secrets, by design).

**Problem.** The healthy Fastify Routstr/Ollama router in the Continuum agent is not either Hermes voice — it is the shared inference spine both voices need to sit behind. A vanilla Nous Research Hermes install expects an OpenAI-compatible endpoint via `model.provider: custom`; the agent consumed `/v1` from Routstr and Ollama but never exposed one, so an owner brain could not reuse the console's paid path. The installer we already had (v0.2.104-alpha) provisioned users + Ollama + the Hermes CLI but had to fall back to local-only inference or point Hermes directly at Routstr, bypassing the router's Routstr-first→Ollama-fallback contract.

**Fix.** New `agent/core/openai-adapter.mjs` registers `GET /v1/models` + `POST /v1/chat/completions` (non-streaming and SSE-streaming) on the agent. The adapter delegates to the existing `model-router.chat()` unchanged, so the paid path and its structured error codes (`insufficient_funds` → HTTP 402; other structured failures → 502) carry through untouched. It is fail-closed: `openai_adapter.local_token` must be set to a non-empty string in `agent/config.yaml` or the surface returns 503. Auth is a length-safe bearer compare on a local token (separate from the console's NIP-07 admin session — the console's `/api/*` admin routes remain untouched). The adapter never applies the "you are Continuum" persona; Hermes brings its own `owner` profile. Continuum-specific provenance (`provider`, `sats_spent`, `duration_ms`, `fell_back_from`) is exposed under an `x_continuum` namespaced field so OpenAI clients that ignore it stay compatible and clients that use it can surface fallback + spend to the operator.

`ops/install-hermes-owner.sh` rewired: primary is now `http://127.0.0.1:8787/v1` with `default: chat` and `api_key_env: CONTINUUM_ROUTER_TOKEN`. The bearer lives in the profile `.env` (0600), never in the repo. Fallback `qwen3:4b` is written into both the profile config AND (idempotently) the MAIN `~/.hermes/config.yaml` — because as of current Nous Hermes, profile-scoped `fallback_providers` is silently ignored by the CLI worker; the main-config path is the one Hermes actually reads. Operator edits to the main config are preserved (the block is only appended when no `fallback_providers:` line exists). `ops/hermes-owner/config.yaml.example` and `ops/hermes-owner/rebuild-manifest.md` updated to match.

**Boundary decisions** (recorded in `docs/hermes-two-voice.md`, new ADR):
- Unix users are the primary trust boundary; Docker is optional hardening only.
- Loopback + bearer only for `/v1/*`; no public exposure of the surface.
- No credential custody — the bearer is a capability, not a user secret; never logged.
- Model catalog is deliberately small (`chat`, `chat-local`); unknown ids → 404.

**Tests.** +19 new (`agent/test/openai-adapter.test.js`): fail-closed 503, missing/wrong bearer 401 (never touches router), `/v1/models` catalog shape, non-stream delegation, SSE stream framing (content chunk → stop → `[DONE]`), `insufficient_funds`→402, generic failure→502, router-throw→502 with `router_exception` code, malformed 400 (never touches router), unknown model 404 (never touches router), length-safe token compare. Full agent suite: 483/483 (was 464/464). Frontend `vitest`: 1813/1813 (unchanged, no frontend surface). `npm run build` clean.

**Update-All checklist.**
- Code: `agent/core/openai-adapter.mjs` (new), `agent/index.mjs` (register), `agent/core/config.mjs` (new `openai_adapter.local_token` default), `agent/config.example.yaml` (documented block), `ops/install-hermes-owner.sh` (rewired primary + main-config fallback), `ops/hermes-owner/config.yaml.example`, `ops/hermes-owner/rebuild-manifest.md`. [done]
- Docs: `docs/hermes-two-voice.md` new ADR. Strategy + todo + progress + handoff touched only where actually affected. [done — progress + todo + strategy this commit; handoff skipped, no operator-facing deploy path change]
- Version markers: `package.json`, `agent/package.json`, both lockfiles (0.2.107→0.2.108). Frontend version stamp reads `__APP_VERSION__` from package.json — no separate marker to bump. [done]
- Tests: `agent/test/openai-adapter.test.js` new; full agent + frontend suites re-run green. [done]
- GitHub: PR to main, tag the merge, then the operator runs the rewired installer against their VPS with `CONTINUUM_ROUTER_TOKEN` from `openai_adapter.local_token`. [pending on the merge/tag/operator step]

**Operator install (after merge + tag).** Set `openai_adapter.local_token` in the live agent config to a 32-byte hex secret; restart the agent; run:
```
sudo env CONTINUUM_ROUTER_TOKEN="<that same secret>" ./ops/install-hermes-owner.sh
```
Verify: `curl -H "Authorization: Bearer $CONTINUUM_ROUTER_TOKEN" http://127.0.0.1:8787/v1/models` returns `chat, chat-local`; a Hermes chat as `hermes-owner` answers via the router; stopping the agent forces the main-config fallback and the brain still answers on `qwen3:4b`.

## v0.2.109-alpha — HERMES-NPC-1 isolated public greeter voice

**Goal.** Complete the second half of the two-voice architecture: a public greeter (`hermes-npc`) that is structurally unable to reach owner secrets and cannot spend the owner's Cashu float. This is the "public in-world NPC greeter for Kami mode / Torii Quest" role from `docs/hermes-two-voice.md`, which was reserved but unbuilt after HERMES-OWNER-1.

**Isolation shape.** A separate unprivileged `hermes-npc` user (HOME `0700`, `umask 077`, no sudo) + its own `npc` profile. The greeter's inference is **local Ollama only** (`127.0.0.1:11434/v1`): `provider: custom`, `default: qwen3:4b`, no `api_key_env`, no `fallback_providers`, and no reference to the router's `127.0.0.1:8787/v1` surface — so there is no paid path and nothing to fall through to. Because local Ollama needs no API key, the npc voice has **zero secrets on disk** (no `.env`, no bearer). A greeter `SOUL.md` sets the identity and hard limits: no tools, local-only, never read/infer secrets or owner data, loopback-only, honest about limits. The shared Ollama backend is the single deliberately-shared surface (stateless inference only).

**Delivered.**
- `ops/install-hermes-npc.sh` (new) — idempotent; `--dry-run` / `--render-config` / `--render-soul` / `--help`; reuses the shared Ollama backend; provisions `hermes-npc` + Hermes `npc` profile; writes profile `config.yaml` + `SOUL.md`; records a secret-free rebuild manifest.
- `ops/hermes-npc/config.yaml.example`, `ops/hermes-npc/SOUL.md.example`, `ops/hermes-npc/rebuild-manifest.md` (new) — committed, secret-free templates + acceptance docs.
- `ops/test/install-hermes-npc.test.sh` (new) — +18 hermetic assertions.
- ADR `docs/hermes-two-voice.md` gained the `hermes-npc` section; strategy/todo/progress/`ops/README.md` updated.

**Tests.** +18 (`ops/test/install-hermes-npc.test.sh`): local-Ollama-only config, no router/`api_key_env`/`fallback_providers`/`CONTINUUM_ROUTER` leak, model+base-url overrides, greeter SOUL identity + all four hard limits, `--help`, `--dry-run` (no `/home/hermes-npc` side effect), whole-surface isolation. `bash -n` + `shellcheck -S error` clean; owner installer test still 16/16 (no regression). No agent/frontend code changed, so agent + frontend suites are unchanged.

**Update-All checklist.**
- Ops: installer + templates + manifest + test. [done]
- ADR `docs/hermes-two-voice.md`. [done]
- Continuity docs: strategy + todo + progress (`ops/README.md` NPC section). [done; handoff skipped — no operator-facing deploy path change]
- Version markers: `package.json` + `agent/package.json` + both lockfiles 0.2.108→0.2.109 (version-alignment gate requires root==agent==tag). [done]
- GitHub: PR to main → tag `v0.2.109-alpha`. [this slice]

**Operator install (after merge + tag).**
```
sudo ./ops/install-hermes-npc.sh
sudo -u hermes-npc hermes -p npc           # answers via local Ollama
sudo -u hermes-npc cat /home/hermes-owner/.hermes/...   # must fail (isolation)
```
The Nostr/sats gateway that would let players actually reach the greeter is NAP-BRIDGE-1 (later slice); until then `hermes-npc` is loopback-only like the owner brain.

## v0.2.110-alpha — NAP-BRIDGE-1 isolated Nostr DM gateway (NIP-46 bunker)

**Goal.** Give the `hermes-npc` greeter a safe transport so players can actually reach it over Nostr, without ever putting an nsec on the VPS. This is the first autonomous-signing component in Continuum and is deliberately separate from the agent (which never signs, holds no nsec).

**Custody (decided).** The greeter nsec lives in a **NIP-46 bunker**. The gateway holds only its own NIP-46 *client* secret (a burnable delegation) + the bunker pubkey + relays, and requests every decrypt/encrypt/sign from the bunker. Setup is one human action — approve a `nostrconnect://` URI once (`sign_event:4`, `nip04_encrypt/decrypt`, `get_public_key`) — after which the gateway reconnects autonomously on every restart. Bunker down ⇒ greeter silent. Fail-closed allowlist: empty ⇒ nobody, checked before any decrypt/compute.

**Delivered.**
- `agent/core/npc-bridge.mjs` — pure helpers (`normalizeAllowlist`, `isSenderAllowed`, `buildGreeterPrompt`, `buildReplyTemplate`) + `createNpcBridge({cfg, greeterHex, log, pool, signer, chat})` factory with injected deps (subscribe → verify → allowlist → decrypt → infer → encrypt → sign → publish).
- `agent/npc-gateway.mjs` — env-driven entrypoint, separate process, never reads agent config.
- `agent/scripts/npc-connect.mjs` — mints the client key + `nostrconnect://` URI.
- `ops/install-nap-bridge.sh` — idempotent; `--dry-run`/`--render-env`/`--render-unit`/`--generate`; 0600 `.env` (client secret only); one-time approval URI.
- `ops/systemd/torii-nap-bridge.service` — hermes-npc, read-only fs, read-only home (SOUL.md only), outbound AF_INET/6/UNIX, no nsec.
- `ops/nap-bridge/{.env.example,rebuild-manifest.md}`; ADR `docs/nap-bridge-1.md` (decided).

**Tests.** +16 agent (`npc-bridge.test.js` 12 + `npc-connect.test.js` 4; suite 483→**499**, stubbed signer/pool/chat — no live relay/bunker) + 27 hermetic installer assertions (`install-nap-bridge.test.sh`; the `--generate` mint guards to skip when node + agent `node_modules` are absent and is covered by the agent test). `shellcheck -S error` clean.

**Update-All checklist.**
- Ops: installer + unit + templates + manifest + test. [done]
- ADR `docs/nap-bridge-1.md`. [done]
- `docs/hermes-two-voice.md` now points at the shipped gateway. [done]
- Continuity docs: strategy + todo + progress (`ops/README.md` nap-bridge section). [done; handoff skipped — no operator deploy-path change]
- Version markers: `package.json` + `agent/package.json` + both lockfiles 0.2.109→0.2.110 (alignment gate root==agent==tag). [this slice]
- GitHub: PR to main → tag `v0.2.110-alpha`. [this slice]

**Operator install (after merge + tag).**
```
sudo NPC_BUNKER_PUBKEY=<bunker npub> NPC_RELAYS="wss://…" NPC_ALLOWLIST="npub1…" \
     ./ops/install-nap-bridge.sh          # prints the nostrconnect:// URI
# approve the URI ONCE in the bunker, then:
journalctl -u torii-nap-bridge -f         # "greeter pubkey … (via NIP-46 bunker)"
```
Fast follow-up: NIP-17 kind-1059 + NIP-44 DM upgrade.

## v0.2.111-alpha — NAP-BRIDGE-2 NIP-17 kind-1059 + NIP-44 upgrade

**Goal.** Replace the NAP-BRIDGE-1 NIP-04 kind-4 MVP with NIP-17 gift-wrapped DMs
+ NIP-44, the privacy-preserving wire format (NIP-04 leaks metadata and is
deprecated). This was the ADR's stated fast follow-up.

**Wire format.** rumor (kind 14) → seal (kind 13, NIP-44, bunker-signed) → gift
wrap (kind 1059, NIP-44, ephemeral key). The greeter nsec still never leaves the
bunker: the bunker does the inner NIP-44 and signs the seal; the **outer wrap
uses a fresh ephemeral key generated locally**, which is what hides the greeter
from relay observers (wrap pubkey is random).

**Sender auth.** A gift wrap's pubkey is intentionally random, so the allowlist
is checked *after* unwrap: the seal signature proves `seal.pubkey`, which must
equal `rumor.pubkey` — that pubkey is the sender. A spammer can force a decrypt
(the cost of sender anonymity) but can never elicit a reply to a non-allowlisted
identity.

**Perms re-scoped.** The connect URI now grants `sign_event:13`,
`nip44_encrypt`, `nip44_decrypt`, `get_public_key` (drops `nip04_*`/
`sign_event:4`), so an operator who already approved the NAP-BRIDGE-1 URI must
re-approve once to pick up the NIP-44 grants.

**Delivered.**
- `agent/core/npc-bridge.mjs` rewritten — new pure helpers (`buildRumor`,
  `buildSealTemplate`, `buildWrapTemplate`, `giftWrapSeal`, `safeParse`) + the
  NIP-17 `handleEvent` loop (unwrap → seal auth → allowlist → infer → rumor/seal/wrap).
- `agent/scripts/npc-connect.mjs` perms updated.
- ADR `docs/nap-bridge-1.md` + `docs/hermes-two-voice.md` +
  `ops/nap-bridge/{.env.example,rebuild-manifest.md}` + installer comments updated.

**Tests.** `agent/test/npc-bridge.test.js` rewritten to 17 cases (real signed
seals + stubbed bunker decrypt; drop paths: non-wrap, forged wrap, garbage seal,
unverified seal, seal/rumor mismatch, non-allowlisted, infer-fail, throwing
signer). `agent/test/npc-connect.test.js` perms assertion updated.

**Update-All checklist.**
- Code + tests. [done]
- ADR `nap-bridge-1.md` + `hermes-two-voice.md`. [done]
- Continuity docs: strategy + todo + progress (`ops/README.md` unchanged — no
  command surface change). [done; handoff skipped]
- Version markers: `package.json` + `agent/package.json` + both lockfiles
  0.2.110→0.2.111. [this slice]
- GitHub: PR to main → tag `v0.2.111-alpha`. [this slice]

**Operator step (after merge + tag).** Re-run
`./ops/install-nap-bridge.sh --generate` and re-approve the `nostrconnect://`
URI in the bunker to grant the NIP-44 perms, then verify a wrap from an
allowlisted npub yields a reply and a non-allowlisted one is ignored.
---
## v0.2.112-alpha — NAP-BRIDGE-3 drop the NIP-46 bunker (local per-install ephemeral nsec)

**Goal.** Remove the NIP-46 bunker from the nap-bridge signer path. NAP-BRIDGE-1/2
held the greeter nsec off-VPS in a bunker with a one-time `nostrconnect://`
approval — correct for a signer the operator already runs, but too much ceremony
for the average operator installing Torii on a VPS. The gateway now signs with a
**local per-install ephemeral nsec**, minted at install.

**Custody (re-decided).** The greeter nsec lives on the VPS as a single `0600`
`.env` entry, minted by `ops/install-nap-bridge.sh` (or reused from `NPC_NSEC`).
It is a **throwaway identity** — no funds, no delegation, unlinkable to the
owner; worst case on leak is impersonation-as-greeter. Persistent-but-disposable
(no self-rotation); owner override is a one-line `NPC_NSEC` edit or `rm` the
`.env`. No bunker, no URI, no approval step.

**Delivered.**
- `agent/core/npc-signer.mjs` (new) — `createLocalSigner(nsecHex)` matching the
  bridge's `{getPublicKey, nip44Encrypt, nip44Decrypt, signEvent}` contract,
  NIP-44 via local conversation keys.
- `agent/scripts/npc-nsec.mjs` (new) — mint/reuse helper; replaces
  `npc-connect.mjs` (deleted).
- `agent/npc-gateway.mjs` — `BunkerSigner` → `LocalSigner`; `NPC_NSEC` replaces
  `NPC_CLIENT_SECRET` + `NPC_BUNKER_PUBKEY`.
- `agent/core/npc-bridge.mjs` — bunker doc comments → local signer.
- `ops/install-nap-bridge.sh` — drops bunker vars; `--generate` now mints
  nsec/npub; auto-mints on first install.
- `ops/systemd/torii-nap-bridge.service`, `ops/nap-bridge/{.env.example,
  rebuild-manifest.md}`, `ops/README.md` updated.
- ADR `docs/nap-bridge-1.md` (custody re-decided) + `docs/hermes-two-voice.md`.

**Tests.** Agent suite 504→**510**: +5 `npc-signer.test.js`, +5 `npc-nsec.test.js`,
−4 deleted `npc-connect.test.js`; `npc-bridge.test.js` header updated (11 cases
unchanged, stubbed signer). Installer test rewritten to **28 assertions**
(`ops/test/install-nap-bridge.test.sh`: `NPC_NSEC=__NSEC__` placeholder, no
bunker remnant, `--generate` emits npub+nsec_hex+nsec_bech32 with no
`nostrconnect://`). `bash -n` + `shellcheck -S error` clean.

**Update-All checklist.**
- Code + tests. [done]
- ADR `nap-bridge-1.md` + `hermes-two-voice.md`. [done]
- Continuity docs: strategy (sovereignty carve-out) + todo + progress +
  `ops/README.md` + `ops/nap-bridge/{.env.example,rebuild-manifest.md}`. [done;
  handoff skipped — no operator-facing deploy-path change]
- Version markers: `package.json` + `agent/package.json` + both lockfiles
  0.2.111→0.2.112. [this slice]
- GitHub: PR to main → tag `v0.2.112-alpha`. [this slice]

**Operator step (after merge + tag).** Run
`sudo NPC_RELAYS="…" NPC_ALLOWLIST="npub1…" ./ops/install-nap-bridge.sh` on the
VPS — no bunker approval needed — then verify a DM from an allowlisted npub gets
a signed reply and a non-allowlisted one is ignored.
