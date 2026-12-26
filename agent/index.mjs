/**
 * Torii Continuum Agent — main entry.
 *
 * Boots:
 *   1. Load + validate config.yaml (fail fast on invariant violation).
 *   2. Init Cashu wallet(s).
 *   3. Init Routstr client.
 *   4. Init the chat skill.
 *   5. Start Fastify HTTP server on 127.0.0.1:<port>.
 *
 * Run:
 *   node agent/index.mjs
 *
 * Prod: as a systemd unit under the `continuum` user. See agent/README.md.
 */

import Fastify from 'fastify';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import cookie from '@fastify/cookie';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { writeFile, mkdir, unlink, readdir, readFile, stat, rename } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { loadConfig, persistAdminNpub } from './core/config.mjs';
import { createAuth } from './core/auth.mjs';
import { createWallet } from './core/wallet.mjs';
import { createRoutstr } from './core/routstr.mjs';
import { createChatModelSettings, validModelId } from './core/chat-model-settings.mjs';
import { createGitHubConnection, registerGitHubRoutes } from './core/github-connection.mjs';
import { createFips, registerFipsRoutes } from './core/fips.mjs';
import { createOllama } from './core/ollama.mjs';
import { askQvac, localQuestion } from './lib/qvac-local.mjs';
import { createModelRouter } from './core/model-router.mjs';
import { createChatSkill } from './skills/chat.mjs';
import { createAgentJobs } from './lib/agent-jobs.mjs';
import { parseHistory } from './lib/chat-history.mjs';
import { parseAttachments, attachmentNames } from './lib/chat-attachments.mjs';
import { createChatTelemetry, createPreviewFilter, openChatStream } from './lib/chat-stream.mjs';
import { createMemoryCache, validateCiphertext, ciphertextFilename, fingerprintCiphertext } from './lib/crypto.mjs';
import { scrub } from './lib/scrub.mjs';
import { createMemoryLoader } from './lib/memory.mjs';
import { createReflector } from './lib/reflect.mjs';
import { KINDS, dirForKind, legacyDirForKind } from './lib/events.mjs';
import { createMemStore, classForKind, GLOBAL_PROJECT } from './lib/memstore.mjs';
import { createSessionStore } from './lib/sessions.mjs';
import { createConsent } from './lib/consent.mjs';
import { createPortability } from './lib/portability.mjs';
import { buildWorkingValues } from './lib/workingvalues.mjs';
import { createSecretStore } from './lib/secretstore.mjs';
import { createTeamAi, MODELS as AI_MODELS } from './lib/team-ai.mjs';
import { createProjectStore } from './lib/projectstore.mjs';
import { extractStoreActions } from './lib/store-actions.mjs';
import { createNwcClient, createLiveNwcTransport } from './core/nwc.mjs';
import { createRoutstrProvider } from './core/routstr-provider.mjs';
import { createOnboarding } from './core/onboarding.mjs';
import { createProjectSources } from './core/project-sources.mjs';
import { createReleaseChecker } from './core/release-check.mjs';
import { createUpdater } from './core/updater.mjs';
import { createGenesis, ownerHexFromNpub } from './core/genesis.mjs';
import { composeNoticeboard } from './core/noticeboard.mjs';
import { createAudit } from './lib/audit.mjs';
import { createTeamDevices } from './lib/team-devices.mjs';
import { createRosterStore, project as projectRoster, effectiveRole, can as rosterCan, MAX_HUMANS } from './lib/roster.mjs';
import { createTeamsState } from './lib/teams-state.mjs';
import { createTeamInvites, INVITE_ID_RE, verifyInviteGrant } from './lib/team-invites.mjs';
import { createTeamGroupInfo } from './lib/team-groupinfo.mjs';
import { createTeamProfiles, DEFAULT_PROFILE_RELAYS, DEFAULT_SEARCH_RELAYS } from './lib/team-profiles.mjs';
import { getConstitution } from './lib/constitution.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const AGENT_ROOT = __dirname;

// Read version once at boot from agent/package.json so /api/health and
// /api/health/models never drift from the shipped package. Fail loud if
// the file is missing so a broken container can't silently report a bogus
// version. Cheap (single sync-ish read at boot, no runtime cost).
let VERSION = 'unknown';
try {
  const pkgRaw = await readFile(join(AGENT_ROOT, 'package.json'), 'utf8');
  VERSION = JSON.parse(pkgRaw).version || 'unknown';
} catch (e) {
  console.error(`[boot] could not read agent/package.json for VERSION: ${e.message}`);
}

/**
 * buildApp(cfg) — construct + register the full Fastify app WITHOUT listening or
 * binding a port. Import this from tests to drive the REAL route registrations
 * via app.inject(); production runs it from the entrypoint guard at the bottom.
 * The function body is kept at column 0 to stay diff-minimal and avoid
 * corrupting whitespace-sensitive string/template literals (A22).
 */
export async function buildApp(cfg, deps = {}) {
// A22 follow-up: `deps` is the injection seam for tests to drive the REAL route
// registrations with fixed-clock / in-memory doubles (auth, releaseChecker,
// updater) instead of copying inline routes. Each entry defaults to the
// production construction, so the entrypoint behaviour is unchanged when deps
// is omitted.
// trustProxy is a LOOPBACK-ONLY allow-list, never `true`. nginx terminates TLS
// and proxies from 127.0.0.1 (or ::1), so only a connection whose socket peer
// is loopback may set req.ip from X-Forwarded-For. If the agent is ever exposed
// beyond loopback, a direct remote peer is NOT in this list, so its forged
// X-Forwarded-For is ignored and req.ip stays the real socket address — the
// rate-limit bucket key cannot be spoofed from off-box. An unconditional
// `trustProxy: true` would trust XFF from ANY peer and collapse that guarantee.
const app = Fastify({
  trustProxy: ['127.0.0.1', '::1'],
  logger: {
    level: cfg.logging?.level || 'info',
    transport:
      cfg.logging?.destination === 'stdout' || !cfg.logging?.destination
        ? undefined
        : { target: 'pino/file', options: { destination: cfg.logging.destination } },
  },
  bodyLimit: 512 * 1024, // 512 KB — enough for a Cashu token + a chat message, nothing more
});

await app.register(cors, {
  origin: cfg.server.cors_origins,
  credentials: true,
  // A22: reflect the full set of methods the routes actually register. The
  // preflight list previously omitted DELETE (and PUT), so a cross-origin
  // DELETE /api/pending/:file preflight was answered with no DELETE allow and
  // the browser refused the actual request.
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
});

// Cookie parsing (HERMES-DASHBOARD-1) — read-only. Populates req.cookies so
// GET /api/auth/session can validate the __Host-torii_session cookie that nginx
// `auth_request` forwards when gating the same-origin Hermes dashboard. Parse
// only; we never sign or mint anything cookie-side.
await app.register(cookie);

// Rate limiting (v0.2.14-alpha, SUITE-VPS-READY-1).
//
// Global registration with `global: false` means the plugin is available
// but NOT applied to every route by default — routes opt in via their
// `config.rateLimit` block (see /api/auth/challenge and /api/auth/verify
// below). Keeps admin routes and the model providers unrestricted while
// still bounding the public auth surface.
//
// Disable entirely via `rate_limit.enabled: false` in config.yaml (skips the
// plugin registration; per-route configs become inert).
const rateLimitEnabled = cfg.rate_limit?.enabled !== false;
if (rateLimitEnabled) {
  await app.register(rateLimit, {
    global: false,
    // keyGenerator uses req.ip, which reflects X-Forwarded-For only when the
    // socket peer is loopback (see the trustProxy allow-list on the Fastify
    // constructor). Behind the loopback nginx that means the bucket key is the
    // real client IP; a direct off-box peer's forged XFF is ignored, so the
    // per-IP buckets separate clients and cannot be collapsed by spoofing.
    keyGenerator: (req) => req.ip,
  });
} else {
  app.log.warn({ evt: 'auth.ratelimit.disabled', note: 'cfg.rate_limit.enabled=false' });
}

// App-level error handler (v0.2.49-alpha, NWC-ERR-1) — defense in depth so NO
// uncaught throw from a route handler ever surfaces as a bare "Internal Server
// Error" string or leaks a stack/secret to the client. The onboarding routes
// return structured { code, body } via reply.code().send() (NOT thrown), so
// those responses never reach here; likewise auth 401/403 and the rate-limit
// 429 (which @fastify/rate-limit builds via its own errorResponseBuilder). Only
// genuinely-thrown errors land here:
//   • client errors (Fastify validation / empty-body 400s, etc. — statusCode
//     < 500) are passed through unchanged so their shape is preserved;
//   • anything 5xx / unexpected is logged in full server-side and answered with
//     a sanitized JSON 500 that carries no message, stack, or secret material.
app.setErrorHandler((err, req, reply) => {
  const status = err.statusCode || 500;
  if (status < 500) {
    reply.send(err);
    return;
  }
  app.log.error({
    url: req.url,
    code: err.statusCode || 500,
    name: err.name || 'Error',
    msg: scrub(err && err.message),
  }, 'unhandled route error');
  reply.code(500).send({ ok: false, error: 'internal error' });
});

// First-touch admin bootstrap (v0.2.26-alpha): the persister is injected so
// auth stays filesystem-agnostic + unit-testable. It writes the claimed npub
// back into the same config.yaml the daemon booted from.
const auth = deps.auth ?? createAuth(cfg, {
  log: app.log,
  persistAdmin: (npub) => persistAdminNpub(cfg._config_path, npub),
});
const wallet = await createWallet(cfg, app.log);
const chatModelSettings = deps.chatModelSettings ?? await createChatModelSettings(cfg);
const routstr = deps.routstr ?? createRoutstr(cfg, wallet, app.log, { getChatModel: chatModelSettings.override });
app.addHook('onClose', async () => { routstr.stopDiscovery(); routstr.stopPaymentRecovery(); });

// Read-only project-source adapters (v0.2.47-alpha, CONT-KANBAN-SYNC). Imports
// local Markdown to-do files + public GitHub issues into per-project Kanban
// boards under strict allowlists. Disabled unless cfg.project_sources.enabled.
const projectSources = createProjectSources(cfg, { log: app.log });

// Version/update stack (v0.2.69-alpha, VERSION-UPDATE-1). The release checker
// answers "is a newer same-channel release available?" for the public
// /api/version endpoint (cached, rate-limited, fail-soft — never blocks login).
// The updater spools an admin-vetted update request into the agent's ONLY
// writable path (memory/); a separate root-side ops applier re-validates it and
// rewrites the deploy pin. The agent itself never execs or touches root files.
const releaseChecker = deps.releaseChecker ?? createReleaseChecker({
  currentVersion: VERSION,
  owner: cfg.update?.repo_owner,
  repo: cfg.update?.repo_name,
});
const updateAllowlist = Array.isArray(cfg.update?.allowlist) ? cfg.update.allowlist : [];
const updater = deps.updater ?? createUpdater({
  requestPath: join(AGENT_ROOT, 'memory', 'update-request.json'),
  allowlist: updateAllowlist,
});

// Ollama fallback (CONT-AGENT-1b) — optional local-model provider.
// Disabled by default; enable via config.ollama.enabled: true when Ollama
// is running on the VPS. Router honours config.model_router.strategy.
const ollama = createOllama(cfg, app.log);
const router = createModelRouter({ routstr, ollama, cfg, log: app.log });

// Character + memory stack (CONT-CHARACTER-1)
// A17: the plaintext RAM cache is leased for the session lifetime (session_ttl_sec)
// and auto-drops when the lease lapses — plaintext does not outlive the session.
const memoryCache = createMemoryCache(app.log, { ttlSec: cfg.session_ttl_sec });
const memory = createMemoryLoader({ cache: memoryCache, agentRoot: AGENT_ROOT, log: app.log });
const reflector = createReflector({ agentRoot: AGENT_ROOT, cache: memoryCache, log: app.log });
await memory.loadCharacter();

const chatSkill = deps.chatSkill ?? createChatSkill(router, app.log, { memory, reflector });

// Genesis stack (GENESIS-1) — sovereign bot birth certificate bound to the
// verified Nostr owner, under the humanitarian starter constitution. The audit
// ledger is the hash-chained append-only log the agent already reserves at
// memory/audit.jsonl; genesis creation appends one line to it. No LoRA/RAG here
// — those are labelled subsequent stages in the manifest provenance + the UI.
const audit = createAudit(join(AGENT_ROOT, 'memory', 'audit.jsonl'), { log: app.log });
const genesis = createGenesis({ agentRoot: AGENT_ROOT, audit, log: app.log });

// MEMORY-1 stack — scoped sealed storage + owner-consent state machine +
// manual encrypted portability. All under the single writable root memory/.
const MEMORY_ROOT = join(AGENT_ROOT, 'memory');
const memstore = createMemStore({ memoryRoot: MEMORY_ROOT, log: app.log });
const sessionStore = createSessionStore({ memoryRoot: MEMORY_ROOT, log: app.log });
// TEAMS-2a — owner-signed project rosters (memory/team/<slug>.json).
const rosterStore = deps.rosterStore ?? createRosterStore({ dir: join(MEMORY_ROOT, 'team'), audit });
// Teams membership signals + server-side profiles (adr-teams-membership-signals).
// Own directory: memory/team/*.json are rosters keyed by slug.
const teamsState = deps.teamsState ?? createTeamsState({ dir: join(MEMORY_ROOT, 'teams') });
// Invite links (torii-teams ADR 0009): memory/teams/invites.json, hashes only.
const teamInvites = deps.teamInvites ?? createTeamInvites({ dir: join(MEMORY_ROOT, 'teams') });
// Join cards (torii-teams ADR 0011): memory/teams/groupinfo/<slug>.json, no secrets.
const teamGroupInfo = deps.teamGroupInfo ?? createTeamGroupInfo({ dir: join(MEMORY_ROOT, 'teams', 'groupinfo') });
// Your computers + the node's mesh file for root (torii-teams ADR 0016):
// memory/teams/{devices,mesh}.json. A test that brings its own roster store
// and no device store gets none, so it never writes the real memory dir.
const teamDevices = deps.teamDevices !== undefined ? deps.teamDevices
  : deps.rosterStore ? null
  : createTeamDevices({ dir: join(MEMORY_ROOT, 'teams'), rosterStore, ownerHex: () => ownerHexFromNpub(auth.adminNpub()) });
const meshChanged = () => teamDevices?.writeMesh().catch((e) => app.log.warn({ evt: 'team.mesh.write_failed', err: e.message }));
meshChanged();
const wssList = (v) => (Array.isArray(v) ? v.filter((u) => typeof u === 'string' && /^wss:\/\/[^\s]+$/.test(u)).slice(0, 8) : null);
const teamProfiles = deps.teamProfiles ?? createTeamProfiles({
  profileRelays: wssList(cfg.teams?.profile_relays)
    ?? [...new Set([cfg.noticeboard?.relay, ...DEFAULT_PROFILE_RELAYS].filter((u) => typeof u === 'string' && u.startsWith('wss://')))],
  searchRelays: wssList(cfg.teams?.search_relays) ?? DEFAULT_SEARCH_RELAYS,
  log: app.log,
});
app.addHook('onClose', async () => { teamProfiles.close?.(); });
const consent = createConsent({ memoryRoot: MEMORY_ROOT, memstore, audit, log: app.log });
const portability = createPortability({ memoryRoot: MEMORY_ROOT, memstore, audit, log: app.log });

// One-time boot migration: the pre-MEMORY-1 EROFS bug routed 30095 procedural
// ciphertexts to the read-only skills/ tree. Re-home any that exist there into
// the canonical memory/procedural/ dir without duplicating or dropping data.
async function migrateLegacyProcedural() {
  const legacyRel = legacyDirForKind(KINDS.PROCEDURAL_SKILL);
  if (!legacyRel) return;
  const legacyDir = join(AGENT_ROOT, legacyRel);
  let files;
  try { files = await readdir(legacyDir); } catch { return; }
  const encs = files.filter((f) => f.endsWith('.enc'));
  if (encs.length === 0) return;
  const destDir = join(AGENT_ROOT, dirForKind(KINDS.PROCEDURAL_SKILL));
  await mkdir(destDir, { recursive: true });
  let moved = 0;
  for (const f of encs) {
    const dest = join(destDir, f);
    try {
      await stat(dest); // already migrated — skip, never overwrite
    } catch {
      try {
        const body = await readFile(join(legacyDir, f), 'utf8');
        await writeFile(dest, body, 'utf8');
        moved++;
      } catch (e) { app.log.warn(`[migrate] procedural ${f}: ${e.message}`); }
    }
  }
  if (moved) app.log.info(`[migrate] re-homed ${moved} legacy procedural ciphertext(s) skills/ → memory/procedural/`);
}
await migrateLegacyProcedural().catch((e) => app.log.warn(`[migrate] procedural migration failed: ${e.message}`));

// One-time boot migration (privacy patch): v0.2.82-alpha persisted pending
// proposals with a plaintext `payload` on disk. Ciphertext-only is now enforced
// from proposal creation onward, so purge any retired plaintext proposals left
// on any host — detected by schema/`payload`/`evidence`, unlinked without
// reading content, audited metadata-only. Production was never deployed; this
// runs defensively regardless.
await consent.migratePlaintextProposals()
  .catch((e) => app.log.warn(`[migrate] plaintext-proposal purge failed: ${e.message}`));

// Resolve the caller's bot id from their genesis manifest. Memory is isolated
// by owner AND bot; a bot id is the genesis manifest's bot_id. Owners without a
// genesis manifest cannot write durable memory (default-deny: owner-bound bot
// is a precondition, mirroring the constitution's owner-bound clause).
async function resolveBotId(ownerNpub) {
  const g = await genesis.read(ownerNpub).catch(() => null);
  if (g && g.exists && g.manifest?.bot_id) return g.manifest.bot_id;
  return null;
}

// A23: resolve the covenant the caller's bot actually lives under — its birth pin
// (constitution.version) plus its owner-acknowledged upgrade, if any. Falls back
// to null (current covenant) when there is no manifest or the read fails, so a
// legacy/fresh bot continues to render the current working-values header.
async function resolveConstitutionVersions(ownerNpub) {
  const g = await genesis.read(ownerNpub).catch(() => null);
  const con = g?.manifest?.constitution;
  if (!con) return null;
  return { pinnedVersion: con.version, acknowledgedVersion: con.acknowledged_version };
}

// Onboarding stack (v0.2.35-alpha) — encrypted-at-rest secret store for the
// operator secrets the agent must USE (NWC URI, Routstr sk- key), plus the
// pinned Routstr provider adapter. The live NIP-47 transport is built per-call
// so the onboarding logic stays testable with an injected client.
//   A21: the secrets dir is pinned to AGENT_ROOT so launching from a different
//   working directory can never silently relocate the encrypted secret blobs.
const secretStore = createSecretStore(cfg, { dir: join(AGENT_ROOT, 'memory', 'secrets'), log: app.log });
// Project AI member (docs/adr-team-ai-member.md): memory/team-ai/. A test that
// brings its own roster store gets none unless it passes one.
const teamAi = deps.teamAi !== undefined ? deps.teamAi
  : deps.rosterStore ? null
  : createTeamAi({
    cfg, secretStore, rosterStore, teamsState, router, chatModel: chatModelSettings.current,
    dir: join(MEMORY_ROOT, 'team-ai'), log: app.log,
    profiles: (pks) => teamProfiles.getProfiles(pks),
  });
app.addHook('onClose', async () => { await teamAi?.stop(); });
const routstrProvider = createRoutstrProvider(cfg, { log: app.log });
const projectStore = deps.projectStore ?? createProjectStore({ secretStore, log: app.log });
void projectStore.load().catch((e) => app.log.warn(`[projectstore] boot load failed: ${e.message}`));
// Multi-step jobs (docs/adr-agent-loop.md). Owner only; one at a time.
const agentJobs = deps.agentJobs ?? createAgentJobs({ router, projectStore, secretStore, audit, memory, log: app.log });
app.addHook('onClose', async () => { agentJobs.close(); });

// Disk-backed marker store for NWC-issued top-up invoices (v0.2.83-alpha). An
// audit record only — the payment hash is validated hex before it is echoed into
// a filename so a lookup param can never traverse the path.
const NWC_INVOICE_DIR = join(AGENT_ROOT, 'memory', 'wallet', 'nwc-invoices');
const HEX_HASH_RE = /^[0-9a-f]{16,128}$/i;
const nwcInvoiceStore = {
  async save(hash, data) {
    if (!HEX_HASH_RE.test(String(hash || ''))) return;
    await mkdir(NWC_INVOICE_DIR, { recursive: true, mode: 0o700 });
    await writeFile(join(NWC_INVOICE_DIR, `${hash}.json`), JSON.stringify(data, null, 2), { mode: 0o600 });
  },
};

const onboarding = createOnboarding({
  secretStore,
  routstrProvider,
  nwcInvoices: nwcInvoiceStore,
  log: app.log,
  connectNwc: async (parsed) => {
    const transport = await createLiveNwcTransport(parsed, { log: app.log });
    return createNwcClient(parsed, {
      transport,
      log: app.log,
      timeoutMs: cfg.nwc?.request_timeout_ms || 15000,
    });
  },
});

// ─────────────────────────────────────────────────────────────
// Panic-key nudge state — one-time hint, per admin_npub
// ─────────────────────────────────────────────────────────────
//
// The 30097 emergency-wipe authority is OPTIONAL. On the first /api/memory/unlock
// where the ciphertext store contains no 30097, we return `panic_key_nudge: true`
// so the Console can show a skippable card. Dismissal is remembered on disk.
// Panic-key optionality is independent of this nudge — set config.panic_key.enabled
// or config.panic_key.nudge_on_first_unlock to silence it entirely.

const NUDGE_STATE_PATH = join(AGENT_ROOT, 'memory', 'panic-key-nudge.json');

async function readNudgeState() {
  try {
    const raw = await readFile(NUDGE_STATE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch { return {}; }
}

async function writeNudgeState(state) {
  await mkdir(dirname(NUDGE_STATE_PATH), { recursive: true });
  await writeFile(NUDGE_STATE_PATH, JSON.stringify(state, null, 2), 'utf8');
}

async function ciphertextsHavePanicKey() {
  const relDir = dirForKind(KINDS.EMERGENCY_WIPE);
  const absDir = join(AGENT_ROOT, relDir);
  try {
    const files = await readdir(absDir);
    return files.some((f) => f.endsWith('.enc'));
  } catch { return false; }
}

async function maybePanicKeyNudge(npub) {
  if (cfg.panic_key?.nudge_on_first_unlock === false) return false;
  if (cfg.panic_key?.enabled === true) return false; // already opted in
  const state = await readNudgeState();
  if (state[npub]?.dismissed) return false;
  if (await ciphertextsHavePanicKey()) return false;
  return true;
}

async function dismissPanicKeyNudge(npub) {
  const state = await readNudgeState();
  state[npub] = { dismissed: true, at: new Date().toISOString() };
  await writeNudgeState(state);
}

// ─────────────────────────────────────────────────────────────
// Auth middleware — attach to routes that require it
// ─────────────────────────────────────────────────────────────
async function requireAdmin(req, reply) {
  const authHeader = req.headers.authorization || '';
  const m = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!m) return reply.code(401).send({ error: 'missing bearer token' });
  const check = auth.verifySessionToken(m[1]);
  if (!check.ok) return reply.code(401).send({ error: `session invalid: ${check.reason}` });
  req.session = { npub: check.npub, exp: check.exp };
}

registerGitHubRoutes(app, { requireAdmin, connection: deps.githubConnection ?? createGitHubConnection({
  secretStore,
  projectExists: slug => projectStore.get().projects.some(p => p?.content?.slug === slug),
}) });

// ─────────────────────────────────────────────────────────────
// Public routes
// ─────────────────────────────────────────────────────────────

app.get('/api/health', async () => ({
  ok: true,
  service: 'torii-continuum-agent',
  version: VERSION,
  time: new Date().toISOString(),
  memory_unlocked: memoryCache.isUnlocked(),
  // First-touch state: false means the box is still unclaimed and the next
  // verified NIP-07 caller becomes admin. No pubkey is exposed either way.
  admin_claimed: auth.isClaimed(),
  provider_discovery: {
    ready: routstr.discoveryStatus().ready,
    refreshing: routstr.discoveryStatus().refreshing,
  },
}));

// Public /api/version is polled by every open login page, so cap it per-IP.
const versionMax =
  Number.isFinite(cfg.rate_limit?.version_per_min) && cfg.rate_limit.version_per_min > 0
    ? cfg.rate_limit.version_per_min
    : 30;

// GET /api/version — PUBLIC, non-secret version summary (VERSION-UPDATE-1).
// Lets the logged-out login screen show current + latest-available release.
// The checker caches/rate-limits/fails-soft, so a GitHub outage never blocks
// login: it returns { source:'unreachable' } with the current version intact.
// Only version strings are exposed — no tokens, no repo internals.
app.get('/api/version', { config: rateLimitConfig(versionMax, '/api/version') }, async () => {
  return releaseChecker.get();
});

// GET /api/constitution — PUBLIC canonical humanitarian starter constitution
// (GENESIS-1). Exposes only the immutable covenant body + its version and
// stable digest — no user data, no secrets. Public by design: visible
// provenance is a founding principle, and a manifest's pinned digest is only
// meaningful if anyone can fetch the canonical artifact to compare against.
app.get('/api/constitution', async () => {
  const c = getConstitution();
  return {
    ok: true,
    version: c.version,
    digest: c.digest,
    constitution: c.body,
    // Layer B/C provenance + normative hierarchy (not part of the hashed body;
    // Layer A stays minimal). The UI renders these as plain text, never as
    // navigable external links, so there is no added XSS / unsafe-nav surface.
    layers: c.layers,
    // Full version registry so a client can verify a historical pin locally.
    versions: c.versions,
  };
});

// GET /api/health/models — provider reachability probe.
// Returns Routstr + Ollama status so the Console can show which providers
// are live and which are enabled. Admin-gated to avoid leaking endpoints.
app.get('/api/health/models', { preHandler: requireAdmin }, async () => {
  const strategy = cfg.model_router?.strategy || 'routstr_first';
  const ollamaEnabled = cfg.ollama?.enabled === true;
  const ollamaProbe = ollamaEnabled ? await ollama.probe() : { ok: false, reason: 'disabled in config' };
  return {
    version: VERSION,
    strategy,
    routstr: {
      enabled: true,
      endpoint: cfg.routstr?.endpoint || null,
      model: chatModelSettings.current(),
      discovery: routstr.discoveryStatus(),
    },
    ollama: {
      enabled: ollamaEnabled,
      endpoint: cfg.ollama?.endpoint || null,
      chat_model: cfg.ollama?.models?.chat || cfg.ollama?.model || null,
      reflect_model: cfg.ollama?.models?.reflect || cfg.ollama?.model || null,
      reachable: ollamaProbe.ok,
      reason: ollamaProbe.reason || null,
      models_available: ollamaProbe.models || null,
    },
    time: new Date().toISOString(),
  };
});

// Reading/saving a model is free. Only a subsequent owner chat spends funds.
app.get('/api/routstr/models', { preHandler: requireAdmin }, async () => ({
  ok: true, selected_model: chatModelSettings.current(),
  models: await routstr.availableModels(),
  max_sats_per_request: cfg.routstr.limits?.max_sats_per_request || 50,
}));
app.post('/api/routstr/model', { preHandler: requireAdmin,
  config: { rateLimit: { max: 20, timeWindow: '1 minute' } } }, async (req, reply) => {
  if (!req.body || Object.keys(req.body).length !== 1 || !validModelId(req.body.model))
    return reply.code(400).send({ ok: false, error: 'Choose a valid model.' });
  const available = await routstr.availableModels();
  if (!available.some(m => m.id === req.body.model))
    return reply.code(409).send({ ok: false, error: 'That model is unavailable. Refresh the model list.' });
  return chatModelSettings.save(req.body.model);
});

// ─────────────────────────────────────────────────────────────
// Rate-limit configs for the two auth routes.
//
// Only applied when cfg.rate_limit.enabled !== false. Defaults are 10/min
// on /challenge and 20/min on /verify per IP. Both send a 429 with a
// `Retry-After` header and a structured body. errorResponseBuilder emits
// the auth.ratelimited log line so operators see probes without needing
// to parse pino's built-in 429 line.
// ─────────────────────────────────────────────────────────────
const authChallengeMax =
  Number.isFinite(cfg.rate_limit?.auth_challenge_per_min) && cfg.rate_limit.auth_challenge_per_min > 0
    ? cfg.rate_limit.auth_challenge_per_min
    : 10;
const authVerifyMax =
  Number.isFinite(cfg.rate_limit?.auth_verify_per_min) && cfg.rate_limit.auth_verify_per_min > 0
    ? cfg.rate_limit.auth_verify_per_min
    : 20;
// Onboarding mutation/test/pay endpoints are admin-gated AND rate-limited so a
// stolen session can't hammer the wallet/provider or the pay path.
const onboardingMax =
  Number.isFinite(cfg.rate_limit?.onboarding_per_min) && cfg.rate_limit.onboarding_per_min > 0
    ? cfg.rate_limit.onboarding_per_min
    : 12;
const sourcesRefreshMax =
  Number.isFinite(cfg.rate_limit?.project_sources_refresh_per_min) && cfg.rate_limit.project_sources_refresh_per_min > 0
    ? cfg.rate_limit.project_sources_refresh_per_min
    : 12;
const walletHealthMax =
  Number.isFinite(cfg.rate_limit?.wallet_health_per_min) && cfg.rate_limit.wallet_health_per_min > 0
    ? cfg.rate_limit.wallet_health_per_min
    : 6;
// Admin-gated update queue/cancel. Low ceiling — an update is a rare, human act.
const updateMax =
  Number.isFinite(cfg.rate_limit?.update_per_min) && cfg.rate_limit.update_per_min > 0
    ? cfg.rate_limit.update_per_min
    : 6;
// Admin-gated genesis create. Genesis is a one-time act; keep the ceiling low so
// a stolen session cannot hammer the create path (idempotency already bounds the
// disk effect to a single manifest, but the ceiling bounds the request volume).
const genesisMax =
  Number.isFinite(cfg.rate_limit?.genesis_per_min) && cfg.rate_limit.genesis_per_min > 0
    ? cfg.rate_limit.genesis_per_min
    : 6;
// Admin-gated noticeboard draft. The noticeboard is a single replaceable event;
// drafting it is rare, so keep the ceiling low.
const noticeboardMax =
  Number.isFinite(cfg.rate_limit?.noticeboard_draft_per_min) && cfg.rate_limit.noticeboard_draft_per_min > 0
    ? cfg.rate_limit.noticeboard_draft_per_min
    : 6;

// Continuum project slugs are lowercase kebab (see src/data/store.js slugify).
const PROJECT_SLUG_RE = /^[a-z0-9][a-z0-9-]{0,47}$/;

function rateLimitConfig(max, route) {
  if (!rateLimitEnabled) return undefined;
  return {
    rateLimit: {
      max,
      timeWindow: '1 minute',
      errorResponseBuilder: (req, context) => {
        app.log.warn({
          evt: 'auth.ratelimited',
          route,
          ip_prefix: (req.ip || '').slice(0, 12),
          max,
          remaining_ms: context.ttl,
        });
        const retryAfter = Math.ceil((context.ttl || 60000) / 1000);
        return {
          statusCode: 429,
          error: 'Too Many Requests',
          ok: false,
          reason: 'rate_limited',
          retry_after_sec: retryAfter,
        };
      },
    },
  };
}

// docs/adr-fips-default.md §1, §4: FIPS card + operator-signed peer list.
registerFipsRoutes(app, { requireAdmin, rateLimit: rateLimitConfig, fips: deps.fips ?? createFips({
  requestPath: join(MEMORY_ROOT, 'fips', 'peer-request.json'),
  questBase: process.env.CONTINUUM_QUEST_BASE || 'http://127.0.0.1:8788',
  adminHex: () => ownerHexFromNpub(auth.adminNpub()),
}) });

app.post('/api/auth/challenge', { config: rateLimitConfig(authChallengeMax, '/api/auth/challenge') }, async (req, reply) => {
  const clientIp = req.ip;
  const { challenge, expires_in } = auth.issueChallenge(clientIp);
  return { challenge, expires_in, kind: 22242 };
});

app.post('/api/auth/verify', { config: rateLimitConfig(authVerifyMax, '/api/auth/verify') }, async (req, reply) => {
  const event = req.body?.event;
  if (!event) return reply.code(400).send({ ok: false, code: 'malformed_event', error: 'body.event required' });
  const result = await auth.verifyChallenge(event, req.ip);
  if (!result.ok) {
    // auth.mjs already emitted the structured auth.verify.fail line.
    // Carry its code as well as its prose: refresh does, and the browser needs
    // it to distinguish a refusal worth retrying from one that never will be.
    return reply.code(401).send({ ok: false, code: result.code || null, error: result.reason });
  }
  // auth.mjs already emitted auth.verify.success.
  // HERMES-DASHBOARD-1: mirror the bearer as an HttpOnly, Secure, SameSite=Lax,
  // __Host- scoped cookie so OTHER same-origin SPAs (the Hermes dashboard) can
  // be gated by nginx auth_request. Expires in step with the token; the cookie
  // is a second copy of the same credential (the token is already client-held
  // in localStorage), so HttpOnly adds no XSS win but keeps this copy out of JS
  // reach and forces a server clear on logout.
  reply.setCookie('__Host-torii_session', result.token, {
    path: '/',
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    expires: new Date(result.expires_at * 1000), // token clock, not wall clock
  });
  return { token: result.token, expires_at: result.expires_at };
});

// POST /api/auth/refresh — slide a still-valid session forward (CONT-AUTH-1).
//
// Deliberately NOT behind requireAdmin: the bearer token is the whole claim
// being examined, and requireAdmin would collapse every refusal into one
// generic 401. The browser state machine routes on the code — only
// max_lifetime_reached means "go back to your signer" — so the codes are
// reported distinctly. Rate-limited on the auth budget, since an attacker
// holding a token should not get an unbounded renewal oracle.
app.post('/api/auth/refresh', { config: rateLimitConfig(authVerifyMax, '/api/auth/refresh') }, async (req, reply) => {
  const header = req.headers?.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  const result = auth.refreshSession(token);
  if (!result.ok) {
    return reply.code(401).send({ ok: false, code: result.code, reason: result.reason });
  }
  // HERMES-DASHBOARD-1: refresh also re-issues the mirror cookie with the new
  // token so the dashboard gate stays alive across session slides.
  reply.setCookie('__Host-torii_session', result.token, {
    path: '/',
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    expires: new Date(result.expires_at * 1000),
  });
  return { ok: true, token: result.token, expires_at: result.expires_at };
});

// POST /api/auth/logout — clear the __Host-torii_session cookie (HERMES-DASHBOARD-1).
// Stateless auth means sign-out is a client-side token drop; the HttpOnly cookie
// is the one server-held sliver that also needs clearing, and only the server
// can clear an HttpOnly cookie. No auth required — idempotent, clears only the
// cookie, changes no state. The frontend fires this best-effort on sign-out.
app.post('/api/auth/logout', async (req, reply) => {
  reply.clearCookie('__Host-torii_session', { path: '/' });
  return { ok: true };
});

// GET /api/auth/session — read-only session check for same-origin SPA gating
// (HERMES-DASHBOARD-1). nginx `auth_request` forwards the __Host-torii_session
// cookie here to decide whether to proxy /hermes/. Accepts the cookie OR the
// Authorization bearer so both the browser path and the JS path work. Pure
// check: 200/401, never mints or mutates anything, so there is no CSRF surface.
// Deliberately NOT rate-limited — it backs every /hermes/ subrequest.
app.get('/api/auth/session', async (req, reply) => {
  const header = req.headers?.authorization || '';
  let token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) {
    const c = req.cookies?.['__Host-torii_session'];
    if (typeof c === 'string' && c.length) token = c;
  }
  if (!token) return reply.code(401).send({ error: 'no session' });
  const check = auth.verifySessionToken(token);
  if (!check.ok) return reply.code(401).send({ error: `session invalid: ${check.reason}` });
  return reply.send({ ok: true, npub: check.npub });
});

// ─────────────────────────────────────────────────────────────
// Admin routes
// ─────────────────────────────────────────────────────────────

// POST /api/update — queue an admin-vetted self-update (VERSION-UPDATE-1).
// Admin-gated + rate-limited. The server independently re-validates the tag
// (strict grammar, strictly-newer, must be the vetted latest or allowlisted)
// and spools a request into the agent-writable memory/ dir. It NEVER execs and
// NEVER touches root-owned files — a separate root ops applier converges the
// deploy. `confirm:true` is required so a stray POST can't queue a deploy.
app.post(
  '/api/update',
  { preHandler: requireAdmin, config: rateLimitConfig(updateMax, '/api/update') },
  async (req, reply) => {
    const tag = typeof req.body?.tag === 'string' ? req.body.tag.trim() : '';
    if (req.body?.confirm !== true) {
      return reply.code(400).send({ ok: false, code: 'not_confirmed', reason: 'confirm:true required' });
    }
    const result = await updater.request({
      tag,
      currentVersion: VERSION,
      latestKnown: releaseChecker.latestKnown(),
      requestedBy: req.session?.npub || null,
    });
    if (!result.ok) {
      const status = result.code === 'pending' ? 409 : 400;
      app.log.warn({ evt: 'update.request.reject', code: result.code, tag });
      return reply.code(status).send(result);
    }
    app.log.info({ evt: 'update.request.queued', tag: result.tag, by: req.session?.npub || null });
    return result;
  },
);

// GET /api/update/status — admin view of the queued request (if any).
app.get('/api/update/status', { preHandler: requireAdmin }, async () => {
  const s = await updater.status();
  return { ok: true, ...s, current: VERSION, latest: releaseChecker.latestKnown() };
});

// POST /api/update/cancel — admin cancels a queued request.
app.post(
  '/api/update/cancel',
  { preHandler: requireAdmin, config: rateLimitConfig(updateMax, '/api/update/cancel') },
  async () => {
    const r = await updater.cancel();
    app.log.info({ evt: 'update.request.cancel', cancelled: r.cancelled });
    return r;
  },
);

app.get('/api/wallet/balance', { preHandler: requireAdmin }, async (_req, reply) => {
  reply.header('Cache-Control', 'no-store');
  const b = await wallet.balance();
  return {
    total_sats: b.total,
    per_mint: b.per_mint,
    warn_below: cfg.cashu?.low_balance_warn_sats || 500,
    floor: cfg.cashu?.hard_floor_sats || 100,
    payment_recovery: await routstr.paymentStatus?.() ?? { available: false, blocked: true },
  };
});

app.post('/api/wallet/receive', { preHandler: requireAdmin }, async (req, reply) => {
  const token = req.body?.token;
  if (!token || typeof token !== 'string') {
    return reply.code(400).send({ error: 'body.token (cashuA...) required' });
  }
  const result = await wallet.receive(token);
  if (!result.ok) return reply.code(400).send({ error: result.reason });
  return { ok: true, added_sats: result.added_sats, mint: result.mint };
});

// ─────────────────────────────────────────────────────────────
// Lightning-QR top-up (v0.2.83-alpha) — admin-gated, same middleware +
// rate-limit posture as the other /api/wallet/* and onboarding routes.
//
//   POST /api/wallet/mint-quote        — issue a Cashu mint-quote BOLT11
//   GET  /api/wallet/mint-quote/:quote — poll it; mints proofs on PAID
//   POST /api/wallet/nwc-invoice       — issue a BOLT11 on the NWC wallet
//   GET  /api/wallet/nwc-invoice/:hash — poll NWC settlement (never mints)
// ─────────────────────────────────────────────────────────────
app.post(
  '/api/wallet/mint-quote',
  { preHandler: requireAdmin, config: rateLimitConfig(onboardingMax, '/api/wallet/mint-quote') },
  async (req, reply) => {
    const r = await wallet.createMintQuote({
      amountSats: req.body?.amount_sats,
      mintUrl: req.body?.mint,
      sessionId: req.session?.npub || 'default',
    });
    if (!r.ok) return reply.code(400).send({ error: r.reason });
    return { ok: true, quote: r.quote, request: r.request, expiry: r.expiry, mint: r.mint, amount_sats: r.amount_sats };
  },
);

app.get('/api/wallet/mint-quote/:quote', { preHandler: requireAdmin }, async (req, reply) => {
  const r = await wallet.checkMintQuote({ quote: req.params.quote, sessionId: req.session?.npub || 'default' });
  if (!r.ok) return reply.code(400).send({ error: r.reason });
  return r;
});

// ─────────────────────────────────────────────────────────────
// Pending top-up recovery (v0.2.89-alpha, Item 3) — admin-gated.
//
//   GET  /api/wallet/quotes/pending        — list the caller's unminted quotes
//   POST /api/wallet/quotes/:quote/resume  — complete one (idempotent, owned)
//
// A quote whose invoice reached the mint but never minted (the 2026-07-20 field
// bug) is reclaimed here. Ownership is enforced in the wallet by marker.session.
// ─────────────────────────────────────────────────────────────
app.get('/api/wallet/quotes/pending', { preHandler: requireAdmin }, async (req, reply) => {
  const r = await wallet.listPendingQuotes({ sessionId: req.session?.npub || 'default' });
  if (!r.ok) return reply.code(400).send({ error: r.reason });
  return { ok: true, quotes: r.quotes };
});

app.post(
  '/api/wallet/quotes/:quote/resume',
  { preHandler: requireAdmin, config: rateLimitConfig(onboardingMax, '/api/wallet/quotes/resume') },
  async (req, reply) => {
    const r = await wallet.resumeQuote({ quote: req.params.quote, sessionId: req.session?.npub || 'default' });
    if (!r.ok) return reply.code(r.forbidden ? 403 : 400).send({ error: r.reason });
    return r;
  },
);

app.post(
  '/api/wallet/nwc-invoice',
  { preHandler: requireAdmin, config: rateLimitConfig(onboardingMax, '/api/wallet/nwc-invoice') },
  async (req, reply) => sendOnboarding(
    reply,
    await onboarding.nwcMakeInvoice({
      amountSats: req.body?.amount_sats,
      memo: req.body?.memo,
      maxSats: cfg.cashu?.max_mint_sats,
    }),
  ),
);

app.get('/api/wallet/nwc-invoice/:hash', { preHandler: requireAdmin }, async (req, reply) =>
  sendOnboarding(reply, await onboarding.nwcLookupInvoice({ paymentHash: req.params.hash })),
);

// GET /api/wallet/health — CONT-HEALTH-2. Non-mutating wallet + mint health.
// Admin-gated: it reveals mint identity + balance validation. Never spends,
// never mutates proofs, never returns proofs/secrets/tokens. Surfaces honest
// disabled/ok/degraded/unreachable states with sanitized reasons so the
// dashboard Provider card can show real wallet reachability.
//
// The dashboard auto-polls this every 20s, and each probe issues a NUT-07
// /checkstate to every mint. To keep an open dashboard (or several tabs) from
// driving steady mint load, the route is rate-limited AND the result is cached
// server-side for a short window — concurrent/rapid polls are served from cache
// instead of re-probing the mints.
const WALLET_HEALTH_CACHE_MS = 15000;
let walletHealthCache = { at: 0, body: null };
app.get(
  '/api/wallet/health',
  { preHandler: requireAdmin, config: rateLimitConfig(walletHealthMax, '/api/wallet/health') },
  async () => {
    const nowMs = Date.now();
    if (walletHealthCache.body && nowMs - walletHealthCache.at < WALLET_HEALTH_CACHE_MS) {
      return { ...walletHealthCache.body, cached: true };
    }
    const h = await wallet.health();
    const body = { version: VERSION, ...h };
    walletHealthCache = { at: nowMs, body };
    return body;
  },
);

// Encrypted-store health, distinct from the public /api/health (A25): a clean
// HTTP health or login does NOT prove the NWC/Routstr records still decrypt
// after a session_secret rotation — this does. Admin-only, names never contents.
app.get('/api/health/secrets', { preHandler: requireAdmin }, async () => {
  const report = await secretStore.health();
  return { ok: report.ok, count: report.count, undecryptable: report.undecryptable };
});

// Isolated owner-only local chat. Not part of the paid router or action pipeline.
app.post('/api/local-chat', { preHandler: requireAdmin, bodyLimit: 16384 }, async (req, reply) => {
  const q = localQuestion(req.body?.question);
  if (!q) return reply.code(400).send({ error: 'Use a short text question (up to 2 KB).' });
  reply.header('Cache-Control', 'no-store');
  const channel = req.body?.stream === true ? openChatStream(reply) : null;
  const ctl = new AbortController(), cancel = () => ctl.abort();
  reply.raw.once('close', cancel);
  try {
    const answer = await (deps.askQvac ?? askQvac)(q, { signal: ctl.signal, onDelta: delta => channel?.emit({ type: 'delta', delta }) });
    const data = { reply: answer, provider: 'qvac', model: 'Llama 3.2 1B', sats_spent: 0 };
    if (!channel) return data;
    channel.emit({ type: 'done', ...data });
  } catch (err) {
    const data = { error: err.message, code: 'local_unavailable' };
    if (!channel) return reply.code(503).send(data);
    channel.emit({ type: 'error', ...data });
  } finally {
    reply.raw.off('close', cancel); channel?.end();
  }
  return reply;
});

// 1 MB for this route only, matching nginx's client_max_body_size, so the
// assistant bar's "+" can carry a shrunk image (docs/adr-one-assistant-bar.md).
app.post('/api/chat', { preHandler: requireAdmin, bodyLimit: 1024 * 1024 }, async (req, reply) => {
  const message = req.body?.message ?? '';
  const context = req.body?.context || null;
  if (typeof message !== 'string') {
    return reply.code(400).send({ error: 'body.message required' });
  }
  const parsed = parseAttachments(req.body?.attachments);
  if (!parsed.ok) return reply.code(400).send({ error: parsed.error, code: 'bad_attachment' });
  const names = attachmentNames(parsed);
  const past = parseHistory(req.body?.history);
  if (!past.ok) return reply.code(400).send({ error: past.error, code: 'bad_history' });
  const trimmed = message.trim();
  if (trimmed.length === 0 && names.length === 0) return reply.code(400).send({ error: 'empty message' });
  if (trimmed.length > 4000) return reply.code(400).send({ error: 'message too long (max 4000)' });

  const streaming = req.body?.stream === true;
  const channel = streaming ? openChatStream(reply) : null;
  let filter;
  const telemetry = createChatTelemetry(event => {
    if (event.type === 'reset') filter?.reset();
    channel?.emit(event);
  });
  filter = createPreviewFilter(delta => {
    telemetry.firstText();
    channel?.emit({ type: 'delta', delta });
  });
  try {
  // A23: pass the caller's effective constitution version so the working-values
  // header reflects what actually binds this bot, not merely the latest release.
  const constitution = await telemetry.measure('prepare', () => resolveConstitutionVersions(req.session.npub));
  const result = await chatSkill.handle({
    message: trimmed, context, constitution, telemetry,
    attachments: names.length ? { ...parsed, names } : null,
    history: past.messages,
    onDelta: streaming ? delta => filter.push(delta) : undefined,
  });
  if (!result.ok) {
    // Structured + already-sanitised upstream failure. `code` is a stable token
    // (see agent/lib/provider-errors.mjs) so the SPA can branch without parsing
    // prose, and `error` never carries a raw upstream body or HTML error page.
    // 402 marks the payment-path failure the operator can fix by topping up.
    const status = result.code === 'insufficient_funds' ? 402 : 502;
    const failure = {
      error: result.reason,
      code: result.code || null,
      provider: result.provider || null,
      timings: telemetry.snapshot(),
    };
    app.log.info({ evt: 'chat.timing', ok: false, ...failure.timings });
    if (channel) {
      channel.emit({ type: 'error', ...failure });
      channel.end();
      return reply;
    }
    return reply.code(status).send(failure);
  }

  // OWNER-UI-3: apply any store-write actions the model requested so the
  // operator can create/update milestones + todos straight from chat and the
  // project panels update live from the single shared document. Failed writes
  // are reported (not silently dropped) but never fail the reply itself.
  const { reply: replyText, actions } = extractStoreActions(result.reply);
  const store_writes = [];
  for (const action of actions) {
    // Disconnected preview clients must not trigger late store writes.
    if (channel && !channel.connected()) break;
    const applied = await projectStore.applyAction(action);
    store_writes.push({ action: action.action, project: action.project, ok: applied.ok, reason: applied.reason || null });
  }

  const response = {
    reply: replyText,
    model: result.model,
    provider: result.provider,
    duration_ms: result.duration_ms,
    sats_spent: result.sats_spent,
    fell_back_from: result.fell_back_from || null,
    routstr_fallback: result.routstr_fallback || null,
    store_writes: store_writes.length ? store_writes : null,
    timings: telemetry.snapshot(),
  };
  app.log.info({ evt: 'chat.timing', ok: true, ...response.timings });
  if (channel) {
    channel.emit({ type: 'done', ...response });
    channel.end();
    return reply;
  }
  return response;
  } catch (error) {
    if (!channel) throw error;
    app.log.info({ evt: 'chat.timing', ok: false, ...telemetry.snapshot() });
    channel.emit({ type: 'error', code: 'internal_error', error: 'Chat could not be completed.', timings: telemetry.snapshot() });
    channel.end();
    return reply;
  }
});

// ── Jobs (docs/adr-agent-loop.md) ────────────────────────────
// A job outlives nginx's 120 s limit, so it runs in the background and the
// browser polls it. Starting one is the owner's consent to spend up to max_sats.
app.post('/api/jobs', { preHandler: requireAdmin, config: rateLimitConfig(6, 'jobs_start') }, async (req, reply) => {
  const { goal, project, max_sats } = req.body || {};
  const r = await agentJobs.start({ goal, project, max_sats });
  if (!r.ok) return reply.code(r.code === 'busy' ? 409 : 400).send({ error: r.reason, code: r.code });
  return reply.code(202).send({ job: r.job });
});
app.get('/api/jobs', { preHandler: requireAdmin }, async () => ({ jobs: await agentJobs.list() }));
app.get('/api/jobs/:id', { preHandler: requireAdmin }, async (req, reply) => {
  const job = await agentJobs.get(req.params.id);
  return job ? { job } : reply.code(404).send({ error: 'job not found' });
});
app.post('/api/jobs/:id/stop', { preHandler: requireAdmin }, async (req, reply) =>
  (agentJobs.stop(req.params.id) ? { ok: true } : reply.code(409).send({ error: 'that job is not running' })));
app.delete('/api/jobs/:id', { preHandler: requireAdmin }, async (req, reply) =>
  (await agentJobs.remove(req.params.id) ? { ok: true } : reply.code(409).send({ error: 'job not found or still running' })));

// ─────────────────────────────────────────────────────────────
// Project-source routes (v0.2.47-alpha, CONT-KANBAN-SYNC) — admin-gated.
//
// GET  /api/projects/:slug/sources         — what's configured + last snapshot
// POST /api/projects/:slug/sources/refresh — re-import (rate-limited)
//
// Read-only: these NEVER write back to Markdown or GitHub. The response carries
// normalized, read-only records the SPA merges into the project's Kanban board
// without touching local/manual cards.
// ─────────────────────────────────────────────────────────────
app.get('/api/projects/:slug/sources', { preHandler: requireAdmin }, async (req, reply) => {
  const slug = req.params.slug;
  if (!PROJECT_SLUG_RE.test(String(slug || ''))) {
    return reply.code(400).send({ error: 'bad project slug' });
  }
  return projectSources.list(slug);
});

app.post(
  '/api/projects/:slug/sources/refresh',
  { preHandler: requireAdmin, config: rateLimitConfig(sourcesRefreshMax, '/api/projects/:slug/sources/refresh') },
  async (req, reply) => {
    const slug = req.params.slug;
    if (!PROJECT_SLUG_RE.test(String(slug || ''))) {
      return reply.code(400).send({ error: 'bad project slug' });
    }
    return projectSources.refresh(slug);
  },
);

// ─────────────────────────────────────────────────────────────
// Team roster routes (TEAMS-2a) + member sessions (TEAMS-2a-2).
//
// POST /api/team/auth/verify     — roster member signs a challenge → member token
// POST /api/team/auth/refresh    — renew a member token, no signer (ADR 0008)
// POST /api/team/auth/handoff    — admin: the owner's scoped token for the Teams frame
// GET  /api/team/me              — projects the caller is on, role + caps
// GET  /api/projects/:slug/roster — owner or any member with 'read';
//                                   projections only for 'manage' (owner)
// PUT  /api/projects/:slug/roster — owner only: newer owner-signed event
//
// The browser signs the kind-30098 event with the owner's NIP-07/NIP-46
// signer; the agent only verifies it (no private key on the host). The owner
// is taken from the VERIFIED session, never the body.
// ─────────────────────────────────────────────────────────────
const rosterMax =
  Number.isFinite(cfg.rate_limit?.roster_per_min) && cfg.rate_limit.roster_per_min > 0
    ? cfg.rate_limit.roster_per_min
    : 12;

// Resolve a bearer into a team caller: the owner session counts as owner of
// every project; a member token is only a proven pubkey — its role is looked
// up on the CURRENT roster per request, so removal is immediate.
function teamCaller(req) {
  const m = (req.headers.authorization || '').match(/^Bearer\s+(.+)$/i);
  if (!m) return { ok: false, error: 'missing bearer token' };
  const admin = auth.verifySessionToken(m[1]);
  if (admin.ok) {
    req.session = { npub: admin.npub, exp: admin.exp };
    return { ok: true, owner: true, pubkey: ownerHexFromNpub(admin.npub) };
  }
  const member = auth.verifyMemberToken(m[1]);
  if (member.ok) return { ok: true, owner: false, pubkey: member.pubkey };
  return { ok: false, error: `session invalid: ${member.reason}` };
}

function requireRole(cap) {
  return async function requireRoleHandler(req, reply) {
    const c = teamCaller(req);
    if (!c.ok) return reply.code(401).send({ error: c.error });
    const slug = req.params?.slug;
    if (!PROJECT_SLUG_RE.test(String(slug || ''))) {
      return reply.code(400).send({ error: 'bad project slug' });
    }
    const stored = await rosterStore.get(slug);
    if (c.owner) {
      req.team = { pubkey: c.pubkey, role: 'owner', owner: true, stored };
      return;
    }
    // Same 403 for "not on this roster" and "role too low": no membership oracle.
    if (!stored || !rosterCan(stored.roster, c.pubkey, cap)) {
      return reply.code(403).send({ error: 'not permitted on this project' });
    }
    req.team = { pubkey: c.pubkey, role: effectiveRole(stored.roster, c.pubkey), owner: false, stored };
  };
}

app.post('/api/team/auth/verify', { config: rateLimitConfig(authVerifyMax, '/api/team/auth/verify') }, async (req, reply) => {
  const event = req.body?.event;
  if (!event) return reply.code(400).send({ ok: false, code: 'malformed_event', error: 'body.event required' });
  const result = await auth.verifyMemberLogin(event, {
    clientIp: req.ip,
    isMember: async (pk) => (await rosterStore.memberships(pk)).length > 0,
  });
  if (!result.ok) {
    const status = result.code === 'not_member' ? 403 : 401;
    return reply.code(status).send({ ok: false, code: result.code || null, error: result.reason });
  }
  // No cookie: a member token must never satisfy nginx auth_request.
  return { token: result.token, expires_at: result.expires_at };
});

// POST /api/team/auth/refresh — slide a member session forward without the
// signer (torii-teams ADR 0008). Bearer only, like /api/auth/refresh: the token
// is the whole claim, refusals keep their codes (only max_lifetime_reached
// means "sign again"), and it spends the auth rate budget. Re-checks the
// CURRENT rosters, so someone removed from every project cannot renew.
app.post('/api/team/auth/refresh', { config: rateLimitConfig(authVerifyMax, '/api/team/auth/refresh') }, async (req, reply) => {
  const header = req.headers?.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (token.startsWith('j1.')) return refreshPending(token, reply);
  const result = await auth.refreshMemberSession(token, {
    isMember: async (pk) => (await rosterStore.memberships(pk)).length > 0,
  });
  reply.header('cache-control', 'no-store');
  if (!result.ok) {
    const status = result.code === 'not_member' ? 403 : 401;
    return reply.code(status).send({ ok: false, code: result.code, error: result.reason });
  }
  return { token: result.token, expires_at: result.expires_at };
});

// POST /api/team/auth/handoff — admin only. The owner's scoped team token for
// the Teams frame embedded in Continuum's Team view, so the owner signs no
// second challenge (ADR 0008). The admin session never leaves this origin;
// the frame gets the same member-scoped token /api/team/auth/verify gives.
app.post('/api/team/auth/handoff', { preHandler: requireAdmin, config: rateLimitConfig(authVerifyMax, '/api/team/auth/handoff') }, async (req, reply) => {
  const m = (req.headers.authorization || '').match(/^Bearer\s+(.+)$/i);
  const result = auth.handoffOwnerToken(m ? m[1] : '');
  reply.header('cache-control', 'no-store');
  if (!result.ok) return reply.code(401).send({ ok: false, error: result.reason });
  return { token: result.token, expires_at: result.expires_at, pubkey: result.pubkey };
});

app.get('/api/team/me', async (req, reply) => {
  const c = teamCaller(req);
  if (!c.ok) return reply.code(401).send({ error: c.error });
  const projects = await rosterStore.memberships(c.pubkey);
  const sig = await teamsState.forCaller(c.pubkey, projects.map((p) => p.slug));
  return {
    pubkey: c.pubkey, owner: c.owner, ready: sig.ready,
    projects: projects.map((p) => ({ ...p, ...sig.projects[p.slug] })),
    teams_app_url: cfg.teams?.app_url ?? null,
  };
});

app.get('/api/projects/:slug/roster', { preHandler: requireRole('read') }, async (req) => {
  const stored = req.team.stored;
  const out = { roster: stored?.roster ?? null, event: stored?.event ?? null, role: req.team.role };
  if (req.team.owner) out.projection = projectRoster(stored?.roster ?? null);
  out.teams = await teamsState.forRoster(req.params.slug, (stored?.roster?.members ?? []).map((m) => m.pubkey));
  // The project AI, when it is listed here: Teams shows its badge and model.
  const aiPk = teamAi?.pubkey;
  if (aiPk && stored?.roster?.members?.some((m) => m.pubkey === aiPk && m.role === 'agent')) {
    const i = await teamAi.info(req.params.slug);
    out.ai = { pubkey: aiPk, name: i.name, model: i.model, label: i.label };
  }
  return out;
});

// Project AI member (docs/adr-team-ai-member.md). Owner only.
// GET /api/projects/:slug/ai  — { enabled, ready, pubkey, npub, name, model, label, local_available }
// PUT /api/projects/:slug/ai  — { model: 'local'|'routstr' }
app.get('/api/projects/:slug/ai', { preHandler: requireAdmin }, async (req, reply) => {
  if (!PROJECT_SLUG_RE.test(String(req.params.slug || ''))) return reply.code(400).send({ error: 'bad project slug' });
  if (!teamAi) return { enabled: false };
  return teamAi.info(req.params.slug);
});
app.put('/api/projects/:slug/ai', { preHandler: requireAdmin, config: rateLimitConfig(rosterMax, '/api/projects/:slug/ai') }, async (req, reply) => {
  if (!PROJECT_SLUG_RE.test(String(req.params.slug || ''))) return reply.code(400).send({ error: 'bad project slug' });
  if (!teamAi) return reply.code(409).send({ error: 'the project AI is off on this node', code: 'off' });
  const model = req.body?.model;
  if (!AI_MODELS.includes(model)) return reply.code(400).send({ error: 'model must be local or routstr', code: 'bad_model' });
  await teamAi.settings.set(req.params.slug, { model });
  return teamAi.info(req.params.slug);
});

app.put(
  '/api/projects/:slug/roster',
  { preHandler: requireAdmin, config: rateLimitConfig(rosterMax, '/api/projects/:slug/roster') },
  async (req, reply) => {
    const slug = req.params.slug;
    if (!PROJECT_SLUG_RE.test(String(slug || ''))) {
      return reply.code(400).send({ error: 'bad project slug' });
    }
    const ownerHex = ownerHexFromNpub(req.session.npub);
    const result = await rosterStore.put(slug, req.body?.event, ownerHex);
    if (!result.ok) {
      app.log.warn({ evt: 'team.roster.reject', code: result.code });
      return reply.code(result.code === 'stale' ? 409 : 400).send({ error: result.reason, code: result.code });
    }
    await meshChanged();
    return { ok: true, roster: result.roster, projection: projectRoster(result.roster) };
  },
);

// ─────────────────────────────────────────────────────────────
// Teams membership signals + profiles (docs/adr-teams-membership-signals.md).
//
// POST /api/team/ready                    — caller marks ITSELF ready (key packages on the node coordinator)
// POST /api/projects/:slug/teams/chat     — owner: claim | set | release the project's chat record
// POST /api/projects/:slug/teams/members  — owner: { added, removed } after chat changes
// GET  /api/team/profiles?p=hex,…         — any team caller: names + signed kind-0 events (≤ 50)
// GET  /api/team/avatar/:hex              — any team caller: proxied avatar bytes
// GET  /api/team/people?q=                — owner session: search by name, NIP-05 or npub
// ─────────────────────────────────────────────────────────────
const teamsSignalMax =
  Number.isFinite(cfg.rate_limit?.teams_signals_per_min) && cfg.rate_limit.teams_signals_per_min > 0
    ? cfg.rate_limit.teams_signals_per_min
    : 60;
const peopleMax =
  Number.isFinite(cfg.rate_limit?.people_search_per_min) && cfg.rate_limit.people_search_per_min > 0
    ? cfg.rate_limit.people_search_per_min
    : 30;
const HEX64_RE = /^[0-9a-f]{64}$/;

async function requireTeamCaller(req, reply) {
  const c = teamCaller(req);
  if (!c.ok) return reply.code(401).send({ error: c.error });
  req.teamCaller = c;
}

app.post('/api/team/ready', { preHandler: requireTeamOrPendingCaller, config: rateLimitConfig(teamsSignalMax, '/api/team/ready') }, async (req, reply) => {
  const c = req.teamCaller;
  if (c.pending) {
    // Someone waiting on an open invite may publish key packages first, so the
    // owner's Teams can add them the moment they are approved (ADR 0009).
    const st = await teamInvites.requestState(c.inviteId, c.pubkey);
    if (st.state !== 'pending') return reply.code(403).send({ error: 'not on any project' });
    const r = await teamsState.setReady(c.pubkey);
    return r.ok ? { ok: true } : reply.code(400).send({ error: r.code });
  }
  if (!c.owner && (await rosterStore.memberships(c.pubkey)).length === 0) {
    return reply.code(403).send({ error: 'not on any project' });
  }
  const r = await teamsState.setReady(c.pubkey);
  if (!r.ok) return reply.code(400).send({ error: r.code });
  return { ok: true };
});

// Torii Teams file server gate (torii-teams ADR 0007). The node's file server
// asks this over loopback before an upload or delete: the owner, or anyone on
// at least one roster, may store files. Cached there for 60 s.
// GET /api/team/devices — any team caller: their own computers + this node's git address
// PUT /api/team/devices — any team caller: { event } their signed full list (torii-teams ADR 0016)
const fipsEtc = process.env.CONTINUUM_FIPS_ETC || '/etc/torii/fips';
const nodeFipsNpub = deps.nodeFipsNpub ?? (async () => {
  try { return (await readFile(join(fipsEtc, 'fips.pub'), 'utf8')).match(/npub1[023456789acdefghjklmnpqrstuvwxyz]{58}/)?.[0] || null; }
  catch { return null; }
});
const teamsGitAddress = /^[a-z0-9.-]{1,64}:[0-9]{1,5}$/.test(process.env.TEAMS_GIT_ADDRESS || '') ? process.env.TEAMS_GIT_ADDRESS : 'torii-teams.fips:7334';
app.get('/api/team/devices', { preHandler: requireTeamCaller, config: rateLimitConfig(teamsSignalMax, '/api/team/devices') }, async (req, reply) => {
  if (!teamDevices) return reply.code(404).send({ error: 'not available' });
  reply.header('cache-control', 'no-store');
  const [mine, npub] = await Promise.all([teamDevices.get(req.teamCaller.pubkey), nodeFipsNpub()]);
  return { ...mine, node: { npub, git: teamsGitAddress } };
});
app.put('/api/team/devices', { preHandler: requireTeamCaller, config: rateLimitConfig(rosterMax, '/api/team/devices:put') }, async (req, reply) => {
  if (!teamDevices) return reply.code(404).send({ error: 'not available' });
  reply.header('cache-control', 'no-store');
  const r = await teamDevices.put(req.teamCaller.pubkey, req.body?.event);
  if (!r.ok) {
    app.log.warn({ evt: 'team.devices.reject', code: r.code });
    const status = r.code === 'not_listed' ? 403 : r.code === 'stale' ? 409 : 400;
    return reply.code(status).send({ error: r.reason, code: r.code });
  }
  await audit.append('team.devices.set', { devices: r.devices.length });
  return { ok: true, devices: r.devices };
});

app.get('/api/team/files-ok', { preHandler: requireTeamCaller, config: rateLimitConfig(teamsSignalMax * 10, '/api/team/files-ok') }, async (req, reply) => {
  const c = req.teamCaller;
  if (!c.owner && (await rosterStore.memberships(c.pubkey)).length === 0) {
    return reply.code(403).send({ error: 'not on any project' });
  }
  reply.header('cache-control', 'no-store');
  return { ok: true, pubkey: c.pubkey, owner: c.owner };
});

app.post('/api/projects/:slug/teams/chat', {
  preHandler: requireRole('manage'), config: rateLimitConfig(teamsSignalMax, '/api/projects/:slug/teams/chat'),
}, async (req, reply) => {
  const op = req.body?.op;
  if (!['claim', 'set', 'release'].includes(op)) return reply.code(400).send({ error: 'op must be claim, set or release' });
  if (!req.team.stored) return reply.code(404).send({ error: 'project has no roster' });
  const r = await teamsState.chatOp(req.params.slug, op, req.body?.group_id);
  if (!r.ok) return reply.code(r.code === 'exists' || r.code === 'claimed' ? 409 : 400).send({ error: r.code, chat: r.chat ?? null });
  return r;
});

// Join cards (torii-teams ADR 0011). Any member uploads the chat's GroupInfo
// after an epoch change; someone on the signed list, or admitted by a grant,
// fetches it with the owner-signed proof that lets them in. Nobody else
// gets either.
//   PUT /api/projects/:slug/teams/groupinfo {group_id, epoch, group_info, transcript_hash}
//   GET /api/projects/:slug/teams/groupinfo -> {group_id, epoch, group_info, history, proof}
app.put('/api/projects/:slug/teams/groupinfo', {
  preHandler: requireRole('read'), config: rateLimitConfig(teamsSignalMax, '/api/projects/:slug/teams/groupinfo'),
  bodyLimit: 128 * 1024,
}, async (req, reply) => {
  const chat = (await teamsState.forRoster(req.params.slug, [])).chat;
  if (!chat?.group_id || chat.group_id !== req.body?.group_id) return reply.code(409).send({ error: 'not this project\'s chat', code: 'wrong_group' });
  const r = await teamGroupInfo.put(req.params.slug, req.body || {});
  if (!r.ok) return reply.code(400).send({ error: r.code, code: r.code });
  return r;
});

app.get('/api/projects/:slug/teams/groupinfo', {
  preHandler: requireRole('read'), config: rateLimitConfig(teamsSignalMax, '/api/projects/:slug/teams/groupinfo'),
}, async (req, reply) => {
  reply.header('cache-control', 'no-store');
  const chat = (await teamsState.forRoster(req.params.slug, [])).chat;
  const card = await teamGroupInfo.get(req.params.slug);
  if (!chat?.group_id || !card || card.group_id !== chat.group_id) return reply.code(404).send({ error: 'no join card yet', code: 'none' });
  const stored = req.team.stored;
  const pk = req.team.pubkey;
  let proof = null;
  if (stored?.event?.tags?.some((t) => t[0] === 'p' && t[1] === pk)) proof = stored.event;
  else proof = (stored?.admitted ?? []).find((a) => a.pubkey === pk && a.grant)?.grant ?? null;
  return { group_id: card.group_id, epoch: card.epoch, group_info: card.group_info, history: card.history, proof };
});

app.post('/api/projects/:slug/teams/members', {
  preHandler: requireRole('manage'), config: rateLimitConfig(teamsSignalMax, '/api/projects/:slug/teams/members'),
}, async (req, reply) => {
  const members = new Set((req.team.stored?.roster?.members ?? []).map((m) => m.pubkey));
  const r = await teamsState.markMembers(req.params.slug, {
    added: req.body?.added ?? [], removed: req.body?.removed ?? [],
  }, (pk) => members.has(pk));
  if (!r.ok) return reply.code(400).send({ error: r.code });
  return { ok: true };
});

app.get('/api/team/profiles', { preHandler: requireTeamCaller, config: rateLimitConfig(teamsSignalMax, '/api/team/profiles') }, async (req, reply) => {
  const list = String(req.query?.p || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  if (!list.length || list.length > 50 || !list.every((p) => HEX64_RE.test(p))) {
    return reply.code(400).send({ error: 'p must be 1-50 comma-separated hex pubkeys' });
  }
  const aiPk = teamAi?.pubkey;
  const ev = aiPk && list.includes(aiPk) ? teamAi.profileEvent() : null;
  const got = await teamProfiles.getProfiles(ev ? list.filter((p) => p !== aiPk) : list);
  if (ev) got[aiPk] = { pubkey: aiPk, name: 'Continuum AI', display_name: 'Continuum AI', nip05: '', avatar: false, event: ev };
  return { profiles: got };
});

app.get('/api/team/avatar/:hex', { preHandler: requireTeamCaller, config: rateLimitConfig(teamsSignalMax * 4, '/api/team/avatar') }, async (req, reply) => {
  const hex = String(req.params.hex || '').toLowerCase();
  if (!HEX64_RE.test(hex)) return reply.code(400).send({ error: 'bad pubkey' });
  const a = await teamProfiles.avatar(hex);
  if (!a) return reply.code(404).send({ error: 'no avatar' });
  return reply
    .header('content-type', a.type)
    .header('x-content-type-options', 'nosniff')
    .header('content-security-policy', "default-src 'none'; sandbox")
    .header('cache-control', 'private, max-age=3600')
    .send(a.body);
});

// ─────────────────────────────────────────────────────────────
// Invite links (torii-teams docs/torii/adr-0009-invite-links.md).
//
// POST   /api/projects/:slug/invites               — owner: create, returns the link once
// GET    /api/projects/:slug/invites               — owner: live invites + waiting requests
// DELETE /api/projects/:slug/invites/:id           — owner: revoke
// POST   /api/projects/:slug/invites/:id/decide    — owner: approve (after a roster that lists them) | decline
// GET    /api/team/invites/pending                 — owner: waiting-request counts per project
// POST   /api/team/invite/peek                     — anyone with the link: who invited you, to what
// POST   /api/team/invite/claim                    — anyone with the link + a signed challenge
// GET    /api/team/invite/status                   — j1 pending token: pending | approved | refused
//
// Every failure a link holder can cause answers the same 404 body, so the
// routes reveal nothing about which projects, people or invites exist. The
// roster stays the only authority: an open invite at most creates a request.
// ─────────────────────────────────────────────────────────────
const INVITE_GONE = { ok: false, code: 'invite_unavailable', error: 'This invite no longer works. Ask for a new one.' };
const inviteGone = (reply) => reply.code(404).header('cache-control', 'no-store').send(INVITE_GONE);
const inviteHumans = (stored) => (stored?.roster?.members ?? []).filter((m) => m.role !== 'agent');
async function onProjectRoster(slug, pubkey) {
  const stored = await rosterStore.get(slug);
  return inviteHumans(stored).some((m) => m.pubkey === pubkey);
}
async function seatsLeft(slug) {
  const stored = await rosterStore.get(slug);
  return Math.max(0, MAX_HUMANS - Math.max(1, inviteHumans(stored).length));
}
async function projectHasSeat(slug) {
  return (await seatsLeft(slug)) > 0;
}
const projectExists = (slug) =>
  projectStore.get().projects.some((p) => p?.content?.slug === slug);
const projectName = (slug) =>
  projectStore.get().projects.find((p) => p?.content?.slug === slug)?.content?.name || slug;

function pendingCaller(req) {
  const m = (req.headers.authorization || '').match(/^Bearer\s+(j1\..+)$/i);
  if (!m) return null;
  const p = auth.verifyPendingToken(m[1]);
  return p.ok ? { ok: true, owner: false, pending: true, pubkey: p.pubkey, inviteId: p.inviteId } : null;
}

async function requireTeamOrPendingCaller(req, reply) {
  const p = pendingCaller(req);
  if (p) { req.teamCaller = p; return; }
  return requireTeamCaller(req, reply);
}

async function refreshPending(token, reply) {
  reply.header('cache-control', 'no-store');
  const p = auth.verifyPendingToken(token);
  if (!p.ok) return reply.code(401).send({ ok: false, code: p.reason === 'expired' ? 'expired' : 'invalid_session', error: p.reason });
  // Approved = on a roster now. Checked first, so an approval still counts
  // after the invite itself has expired and been pruned.
  if ((await rosterStore.memberships(p.pubkey)).length > 0) {
    const s = auth.issueMemberSession(p.pubkey);
    return { token: s.token, expires_at: s.expires_at };
  }
  const st = await teamInvites.requestState(p.inviteId, p.pubkey);
  if (st.state === 'pending') return reply.code(409).send({ ok: false, code: 'pending', error: 'waiting for the owner' });
  return reply.code(403).send({ ok: false, code: 'refused', error: 'the invite was declined or withdrawn' });
}

app.post('/api/projects/:slug/invites', { preHandler: requireAdmin, config: rateLimitConfig(rosterMax, '/api/projects/:slug/invites') }, async (req, reply) => {
  const slug = req.params.slug;
  if (!PROJECT_SLUG_RE.test(String(slug || ''))) return reply.code(400).send({ error: 'bad project slug' });
  const origin = typeof cfg.teams?.app_url === 'string' ? cfg.teams.app_url.replace(/\/+$/, '') : '';
  // https only, except loopback for local development.
  if (!/^https:\/\/[^/\s]+$/.test(origin) && !/^http:\/\/(127\.0\.0\.1|localhost)(:\d{1,5})?$/.test(origin)) return reply.code(409).send({ error: 'Teams is not installed on this node', code: 'no_teams_app' });
  if (!projectExists(slug) && !(await rosterStore.get(slug))) return reply.code(404).send({ error: 'no such project' });
  const b = req.body || {};
  if (b.kind === 'named' && !(await onProjectRoster(slug, String(b.pubkey || '')))) {
    return reply.code(409).send({ error: 'add them to the roster first', code: 'not_on_roster' });
  }
  const seats = b.kind === 'open' ? await seatsLeft(slug) : 1;
  if (b.kind === 'open' && seats < 1) return reply.code(409).send({ error: 'the project is full', code: 'full' });
  let o = { slug, kind: b.kind, pubkey: b.pubkey, role: b.role, ttl_sec: b.ttl_sec, uses: b.kind === 'open' ? (b.uses === undefined ? seats : Number.isInteger(b.uses) && b.uses > seats ? seats : b.uses) : undefined };
  if (b.kind === 'open' && b.auto === true) {
    // "Let them straight in" (ADR 0010): the owner's signed grant sets every term.
    const g = verifyInviteGrant(b.grant, { ownerHex: ownerHexFromNpub(req.session.npub), slug, now: Math.floor(Date.now() / 1000) });
    if (!g.ok) return reply.code(400).send({ error: 'the signed grant does not match this link', code: 'bad_grant' });
    const ge = b.grant;
    // Kept so someone it admits can prove it to the chat (ADR 0011).
    const grant = { id: ge.id, pubkey: ge.pubkey, created_at: ge.created_at, kind: ge.kind, tags: ge.tags, content: ge.content, sig: ge.sig };
    o = { slug, kind: 'open', role: g.role, ttl_sec: g.ttl_sec, uses: g.uses, auto: true, grant_id: g.grant_id, id: g.id, grant };
  }
  const r = await teamInvites.create(o);
  if (!r.ok) return reply.code(r.code === 'too_many' ? 409 : 400).send({ error: r.code, code: r.code });
  await audit.append('team.invite.create', { slug, kind: b.kind, auto: Boolean(o.auto), expires_at: r.expires_at });
  reply.header('cache-control', 'no-store');
  return { id: r.id, url: `${origin}/chat/join/${r.id}#${r.secret}`, expires_at: r.expires_at };
});

app.get('/api/projects/:slug/invites', { preHandler: requireAdmin }, async (req, reply) => {
  const slug = req.params.slug;
  if (!PROJECT_SLUG_RE.test(String(slug || ''))) return reply.code(400).send({ error: 'bad project slug' });
  return { invites: await teamInvites.list(slug) };
});

app.delete('/api/projects/:slug/invites/:id', { preHandler: requireAdmin }, async (req, reply) => {
  const { slug, id } = req.params;
  if (!PROJECT_SLUG_RE.test(String(slug || '')) || !INVITE_ID_RE.test(String(id || ''))) return reply.code(400).send({ error: 'bad request' });
  const r = await teamInvites.revoke(slug, id);
  if (!r.ok) return reply.code(404).send({ error: 'no such invite' });
  await audit.append('team.invite.revoke', { slug });
  return { ok: true };
});

app.post('/api/projects/:slug/invites/:id/decide', { preHandler: requireAdmin, config: rateLimitConfig(rosterMax, '/api/projects/:slug/invites/decide') }, async (req, reply) => {
  const { slug, id } = req.params;
  const pubkey = String(req.body?.pubkey || '');
  const approve = req.body?.approve === true;
  if (!PROJECT_SLUG_RE.test(String(slug || '')) || !INVITE_ID_RE.test(String(id || '')) || !HEX64_RE.test(pubkey)) {
    return reply.code(400).send({ error: 'bad request' });
  }
  // Approval follows the owner-signed roster, never replaces it.
  if (approve && !(await onProjectRoster(slug, pubkey))) {
    return reply.code(409).send({ error: 'sign a roster that lists them first', code: 'not_on_roster' });
  }
  const r = await teamInvites.decide(slug, id, pubkey, approve);
  if (!r.ok) return reply.code(404).send({ error: r.code });
  await audit.append(approve ? 'team.invite.approve' : 'team.invite.decline', { slug });
  return { ok: true };
});

app.get('/api/team/invites/pending', { preHandler: requireAdmin }, async () => ({ pending: await teamInvites.pendingCounts() }));

app.post('/api/team/invite/peek', { config: rateLimitConfig(authVerifyMax, '/api/team/invite/peek') }, async (req, reply) => {
  const inv = await teamInvites.find(req.body?.id, req.body?.secret);
  if (!inv) return inviteGone(reply);
  const ownerHex = ownerHexFromNpub(auth.adminNpub());
  let ownerName = '';
  if (ownerHex) {
    try {
      const p = (await teamProfiles.getProfiles([ownerHex]))?.[ownerHex];
      ownerName = p?.display_name || p?.name || '';
    } catch { /* name is optional */ }
  }
  reply.header('cache-control', 'no-store');
  // Display names only: no slug, group id, pubkeys or avatar before sign-in.
  return { kind: inv.kind, straight_in: inv.kind === 'named' || Boolean(inv.auto), project_name: projectName(inv.slug), owner_name: ownerName };
});

app.post('/api/team/invite/claim', { config: rateLimitConfig(authVerifyMax, '/api/team/invite/claim') }, async (req, reply) => {
  reply.header('cache-control', 'no-store');
  const b = req.body || {};
  const v = await auth.verifyInviteLogin(b.event, { clientIp: req.ip });
  if (!v.ok) return reply.code(401).send({ ok: false, code: v.code || null, error: v.reason });
  const inv = await teamInvites.find(b.id, b.secret);
  if (!inv) return inviteGone(reply);
  const member = v.isOwner || (await onProjectRoster(inv.slug, v.pubkey));
  if (inv.kind === 'named') {
    if (v.pubkey !== inv.pubkey || !member) return inviteGone(reply);
    if (!(await teamInvites.spend(b.id, b.secret)).ok) return inviteGone(reply);
    const s = auth.issueMemberSession(v.pubkey);
    return { token: s.token, expires_at: s.expires_at, slug: inv.slug };
  }
  if (member) {
    // Already on the project: just sign them in; the link stays usable.
    const s = auth.issueMemberSession(v.pubkey);
    return { token: s.token, expires_at: s.expires_at, slug: inv.slug };
  }
  if (!(await projectHasSeat(inv.slug))) return inviteGone(reply);
  if (inv.auto) {
    // Straight in (ADR 0010): one use of the owner's grant admits one person.
    if (!(await teamInvites.useAuto(b.id, b.secret)).ok) return inviteGone(reply);
    const a = await rosterStore.admit(inv.slug, { pubkey: v.pubkey, role: inv.role, invite: inv.id, grant: inv.grant, ownerHex: ownerHexFromNpub(auth.adminNpub()) });
    if (!a.ok) return inviteGone(reply);
    await meshChanged();
    await audit.append('team.invite.admit', { slug: inv.slug });
    const s = auth.issueMemberSession(v.pubkey);
    return { token: s.token, expires_at: s.expires_at, slug: inv.slug };
  }
  const r = await teamInvites.request(b.id, b.secret, v.pubkey);
  if (!r.ok) return inviteGone(reply);
  await audit.append('team.invite.request', { slug: inv.slug });
  const j = auth.issuePendingToken(v.pubkey, b.id, r.expires_at);
  return { pending: true, token: j.token, expires_at: j.expiresAt };
});

app.get('/api/team/invite/status', { config: rateLimitConfig(teamsSignalMax, '/api/team/invite/status') }, async (req, reply) => {
  reply.header('cache-control', 'no-store');
  const p = pendingCaller(req);
  if (!p) return reply.code(401).send({ error: 'pending token required' });
  if ((await rosterStore.memberships(p.pubkey)).length > 0) return { state: 'approved' };
  const st = await teamInvites.requestState(p.inviteId, p.pubkey);
  return { state: st.state === 'pending' ? 'pending' : 'refused' };
});

app.get('/api/team/people', { preHandler: requireAdmin, config: rateLimitConfig(peopleMax, '/api/team/people') }, async (req, reply) => {
  const q = String(req.query?.q || '').trim();
  if (q.length < 2 || q.length > 128) return reply.code(400).send({ error: 'q must be 2-128 characters' });
  return { results: await teamProfiles.search(q, ownerHexFromNpub(req.session.npub)) };
});

// ─────────────────────────────────────────────────────────────
// Genesis routes (GENESIS-1) — admin-gated.
//
// GET  /api/genesis  — read the authenticated owner's manifest (if any) plus a
//                      live tamper-evidence check of its pinned constitution
//                      digest against the running constitution.
// POST /api/genesis  — one-time create. The owner pubkey is taken from the
//                      VERIFIED session (req.session.npub), NEVER from the body,
//                      so a caller cannot mint a manifest for another key.
//                      Idempotent: a retry returns the existing manifest.
//
// Reads/writes are namespaced by the owner's pubkey inside core/genesis.mjs, so
// cross-owner access is structurally impossible (default-deny).
// ─────────────────────────────────────────────────────────────
app.get('/api/genesis', { preHandler: requireAdmin }, async (req, reply) => {
  const r = await genesis.read(req.session.npub);
  if (!r.ok) return reply.code(400).send({ ok: false, error: r.reason || 'bad request' });
  return r;
});

// POST /api/genesis/constitution/acknowledge — an already-activated bot's owner
// explicitly adopts a newer covenant. The version the bot was BORN under is
// never rewritten; adoption is recorded alongside it. Default-deny: without this
// call the bot stays on the covenant it was born under (the safety floor is the
// single exception, and it binds without asking — see lib/constitution.mjs).
app.post(
  '/api/genesis/constitution/acknowledge',
  { preHandler: requireAdmin, config: rateLimitConfig(genesisMax, '/api/genesis') },
  async (req, reply) => {
    const body = req.body || {};
    const result = await genesis.acknowledgeConstitution({
      ownerNpub: req.session.npub,
      toVersion: body.version,
      toDigest: body.digest,
    });
    if (!result.ok) {
      app.log.warn({ evt: 'genesis.constitution.acknowledge.reject', code: result.code });
      return reply.code(400).send(result);
    }
    return result;
  },
);

app.post(
  '/api/genesis',
  { preHandler: requireAdmin, config: rateLimitConfig(genesisMax, '/api/genesis') },
  async (req, reply) => {
    const body = req.body || {};
    const result = await genesis.create({
      // Authority comes from the verified session, not the request body.
      ownerNpub: req.session.npub,
      displayName: body.display_name,
      archetype: body.archetype,
      creativeIntent: body.creative_intent,
      agentVersion: VERSION,
    });
    if (!result.ok) {
      const status = result.code === 'validation' ? 400 : 400;
      app.log.warn({ evt: 'genesis.create.reject', code: result.code });
      return reply.code(status).send(result);
    }
    return reply.code(result.created ? 201 : 200).send(result);
  },
);

// ─────────────────────────────────────────────────────────────
// Character + memory routes (all admin-gated)
// ─────────────────────────────────────────────────────────────

// GET /api/character — the current character view (plaintext CHARACTER.md +
// its hash + whether the signed 30092 root matches).
app.get('/api/character', { preHandler: requireAdmin }, async () => {
  const status = memory.status();
  const fragments = memory.promptFragments();
  return {
    character_loaded: status.character_loaded,
    character_hash: status.character_hash,
    character_root_verified: status.character_root_verified,
    character_root_reason: status.character_root_reason,
    character_text: fragments.character,
    counts: fragments.counts,
  };
});

// GET /api/memory — non-sensitive status snapshot. Adds `unlocked_for_owner`:
// the AUTHORITATIVE per-owner activation signal (MEMORY-ACTIVATION-1). The RAM
// cache is unlocked for exactly one owner at a time; this is true only when it
// is unlocked for THIS session's owner, so a session can never mistake another
// owner's unlocked cache (or a stale one) for its own activated memory.
app.get('/api/memory', { preHandler: requireAdmin }, async (req) => {
  const status = memory.status();
  return {
    ...status,
    unlocked_for_owner: memoryCache.unlockedForNpub() === req.session.npub,
  };
});

// POST /api/memory/unlock — browser posts the decrypted plaintext bundle.
// Every entry has kind, d_tag, content (JSON), created_at, event_id (optional).
app.post('/api/memory/unlock', { preHandler: requireAdmin }, async (req, reply) => {
  const entries = req.body?.entries;
  if (!Array.isArray(entries)) {
    return reply.code(400).send({ error: 'body.entries[] required' });
  }
  const normalised = entries.map((e) => ({
    eventId: e.event_id || e.eventId || null,
    kind: e.kind,
    dTag: e.d_tag || e.dTag,
    scope: e.scope || null,
    content: e.content,
    createdAt: e.created_at || e.createdAt || Math.floor(Date.now() / 1000),
    source: 'unlock',
  }));
  const result = memoryCache.unlock(req.session.npub, normalised);
  const rootCheck = memory.verifyCharacterRoot();
  const panicNudge = await maybePanicKeyNudge(req.session.npub);
  return {
    ok: true,
    ...result,
    character_root_verified: rootCheck.ok,
    reason: rootCheck.reason || null,
    panic_key_nudge: panicNudge,
  };
});

// ── MEMORY-ACTIVATION-1: guided, owner-signed first-run activation ──────────
// The plain /api/memory/unlock above trusts the session token alone. Activation
// hardens the first-run unlock into a SAFE, auditable act: the owner proves
// fresh consent with a NIP-07 signature over a single-use server challenge
// (replay protection), the signature is bound to the signed-in owner (owner
// binding), and the act is recorded with metadata only (never plaintext). It
// then reuses the SAME memoryCache.unlock() path — no parallel memory protocol.

// POST /api/memory/activate/challenge — issue a one-time challenge for the
// owner's signer to sign. Reuses the auth challenge pool (single-use + TTL).
app.post('/api/memory/activate/challenge', { preHandler: requireAdmin }, async (req) => {
  const { challenge, expires_in } = auth.issueChallenge(req.ip);
  return { ok: true, challenge, expires_in };
});

// POST /api/memory/activate — verify the owner's signed challenge, then unlock.
//   { event, entries }
//   • event   — NIP-07 signed kind-22242 challenge event (fresh owner consent)
//   • entries — the browser-decrypted ciphertext bundle to load into RAM
// The signature is verified + owner-bound + replay-protected before any unlock,
// and the activation is audited (owner prefix + entry count only).
app.post('/api/memory/activate', { preHandler: requireAdmin }, async (req, reply) => {
  const { event, entries } = req.body || {};
  if (!Array.isArray(entries)) {
    return reply.code(400).send({ error: 'body.entries[] required', code: 'entries' });
  }
  const ownerHex = ownerHexFromNpub(req.session.npub);
  if (!ownerHex) {
    return reply.code(400).send({ error: 'could not decode owner npub', code: 'owner' });
  }
  const sig = auth.verifyActionSignature(event, { expectPubkeyHex: ownerHex, clientIp: req.ip });
  if (!sig.ok) {
    return reply.code(401).send({ error: sig.reason, code: 'signature' });
  }
  const normalised = entries.map((e) => ({
    eventId: e.event_id || e.eventId || null,
    kind: e.kind,
    dTag: e.d_tag || e.dTag,
    scope: e.scope || null,
    content: e.content,
    createdAt: e.created_at || e.createdAt || Math.floor(Date.now() / 1000),
    source: 'unlock',
  }));
  const result = memoryCache.unlock(req.session.npub, normalised);
  const rootCheck = memory.verifyCharacterRoot();
  const panicNudge = await maybePanicKeyNudge(req.session.npub);
  await audit.append('memory.activate', {
    owner_pubkey_prefix: ownerHex.slice(0, 12),
    entry_count: result.count,
    unlocked_at: result.unlockedAt,
  }).catch((e) => app.log.error(`[memory] audit activate failed: ${e.message}`));
  return {
    ok: true,
    ...result,
    unlocked_for_owner: memoryCache.unlockedForNpub() === req.session.npub,
    character_root_verified: rootCheck.ok,
    reason: rootCheck.reason || null,
    panic_key_nudge: panicNudge,
  };
});

// POST /api/memory/panic-nudge/dismiss — one-time "got it" acknowledgement
// from the Console. Writes memory/panic-key-nudge.json so we never show it
// again for this npub. Panic key remains optional either way.
app.post('/api/memory/panic-nudge/dismiss', { preHandler: requireAdmin }, async (req) => {
  await dismissPanicKeyNudge(req.session.npub);
  return { ok: true };
});

// POST /api/memory/lock — explicit relock. Panic sends `reason: "panic"`.
app.post('/api/memory/lock', { preHandler: requireAdmin }, async (req) => {
  const reason = typeof req.body?.reason === 'string' ? req.body.reason : 'operator-lock';
  memoryCache.clear(reason);
  return { ok: true };
});

// POST /api/memory/store — write a ciphertext blob to disk. Body:
//   { ciphertext, kind, d_tag, event_id? }
// Agent stores raw ciphertext keyed on event id (or a random draft tag).
//
// MEMORY-1 policy enforcement: this direct-store path is now (a) OWNER-BOUND —
// the caller must have a genesis manifest whose policy lists memory_write as a
// consent-gated action (default-deny otherwise), and (b) AUDITED — every write
// appends a `memory.store` line (fingerprint only, never plaintext). AI-
// generated durable memory must NOT use this path: it goes through the
// proposal → approve flow below (/api/memory/proposals…), which binds the
// approval to the exact reviewed payload. This path is the operator's own
// explicit, browser-signed write (identity root / panic / intents / a manually
// signed fact), which is itself the consent act, but is still logged.
app.post('/api/memory/store', { preHandler: requireAdmin }, async (req, reply) => {
  const { ciphertext, kind, d_tag, event_id } = req.body || {};
  const v = validateCiphertext(ciphertext);
  if (!v.ok) return reply.code(400).send({ error: `bad ciphertext: ${v.reason}` });
  if (!KINDS || !Object.values(KINDS).includes(kind)) {
    return reply.code(400).send({ error: `unknown kind ${kind}` });
  }
  if (typeof d_tag !== 'string' || d_tag.length === 0 || d_tag.length > 64) {
    return reply.code(400).send({ error: 'd_tag required (1..64 chars)' });
  }
  // Owner-bound gate: no genesis manifest → no durable memory (default-deny).
  const g = await genesis.read(req.session.npub).catch(() => null);
  if (!g || !g.exists) {
    return reply.code(403).send({ error: 'memory_write denied: no genesis manifest (bot not owner-bound)' });
  }

  // A09 write-path collapse: facts (30094) and skills (30095) live in the scoped
  // store (the single durable source of truth), not the flat kind dirs. Identity
  // root / destructive intents / panic key stay flat below.
  if (kind === KINDS.SEMANTIC_FACT || kind === KINDS.PROCEDURAL_SKILL) {
    const botId = await resolveBotId(req.session.npub);
    if (!botId) return reply.code(403).send({ error: 'memory_write denied: no genesis bot_id' });
    const stored = await memstore.put({
      ownerNpub: req.session.npub, botId, projectSlug: GLOBAL_PROJECT,
      cls: classForKind(kind), kind, dTag: d_tag,
      eventId: event_id || null, ciphertext, source: 'store',
    });
    if (!stored.ok) return reply.code(400).send({ error: stored.reason, code: stored.code });
    app.log.info(`[memory] stored ${kind}:${d_tag} → scoped ${stored.path}`);
    await audit.append('memory.store', {
      owner_pubkey_prefix: (g.manifest?.owner?.pubkey_hex || '').slice(0, 12),
      bot_id: botId, kind, d_tag, path: stored.path, ciphertext_fp: stored.sha256,
    }).catch((e) => app.log.error(`[memory] audit store failed: ${e.message}`));
    return { ok: true, path: stored.path, fingerprint: stored.sha256 };
  }

  let filename;
  try {
    filename = ciphertextFilename(event_id || null);
  } catch (e) {
    return reply.code(400).send({ error: e.message });
  }
  const relDir = dirForKind(kind);
  const absDir = join(AGENT_ROOT, relDir);
  await mkdir(absDir, { recursive: true });
  const absPath = join(absDir, filename);
  // Atomic write (temp + rename) so a crash cannot leave a torn ciphertext.
  const tmp = join(absDir, `.${filename}.${randomBytes(8).toString('hex')}.tmp`);
  await writeFile(tmp, ciphertext, { mode: 0o600 });
  await rename(tmp, absPath);
  const fp = fingerprintCiphertext(ciphertext);
  app.log.info(`[memory] stored ${kind}:${d_tag} → ${relDir}/${filename} (fp=${fp})`);
  await audit.append('memory.store', {
    owner_pubkey_prefix: (g.manifest?.owner?.pubkey_hex || '').slice(0, 12),
    bot_id: g.manifest?.bot_id || null, kind, d_tag,
    path: `${relDir}/${filename}`, ciphertext_fp: fp,
  }).catch((e) => app.log.error(`[memory] audit store failed: ${e.message}`));
  return { ok: true, path: `${relDir}/${filename}`, fingerprint: fp };
});

// ── MEMORY-1: consent proposal flow (owner-visible pending approval) ────────
// A proposal is an AI-suggested (or explicit "remember this") memory that is
// NEVER auto-persisted AND never carries plaintext. The browser seals the
// proposed text with NIP-44 v2 to the owner's own key and posts only the
// ciphertext + a canonical-plaintext hash + minimal metadata; the agent stores
// ciphertext-at-rest from creation. The owner reviews by decrypting client-side,
// then approves with the reviewed hash + single-use nonce (no re-sent payload);
// approval promotes the already-sealed blob and is idempotent and audited.

// POST /api/memory/proposals — create a pending (sealed) proposal.
//   { project?, kind, d_tag, ciphertext, payload_sha256, source? }
// Any plaintext `payload` in the body is refused by consent.propose().
app.post('/api/memory/proposals', { preHandler: requireAdmin }, async (req, reply) => {
  const botId = await resolveBotId(req.session.npub);
  if (!botId) return reply.code(403).send({ error: 'no genesis manifest (bot not owner-bound)' });
  const b = req.body || {};
  const v = validateCiphertext(b.ciphertext);
  if (!v.ok) return reply.code(400).send({ error: `bad ciphertext: ${v.reason}`, code: 'ciphertext' });
  const r = await consent.propose({
    ownerNpub: req.session.npub, botId, projectSlug: b.project,
    kind: b.kind, cls: b.cls, dTag: b.d_tag,
    ciphertext: b.ciphertext, payloadSha256: b.payload_sha256, source: b.source,
  });
  if (!r.ok) return reply.code(400).send({ error: r.reason, code: r.code });
  return r;
});

// GET /api/memory/proposals — list pending proposals for this owner+bot.
app.get('/api/memory/proposals', { preHandler: requireAdmin }, async (req, reply) => {
  const botId = await resolveBotId(req.session.npub);
  if (!botId) return reply.code(403).send({ error: 'no genesis manifest' });
  return consent.listPending({ ownerNpub: req.session.npub, botId });
});

// GET /api/memory/proposals/:id — one proposal (ciphertext for client decrypt).
app.get('/api/memory/proposals/:id', { preHandler: requireAdmin }, async (req, reply) => {
  const botId = await resolveBotId(req.session.npub);
  if (!botId) return reply.code(403).send({ error: 'no genesis manifest' });
  const r = await consent.get({ ownerNpub: req.session.npub, botId, id: req.params.id });
  if (!r.ok) return reply.code(404).send({ error: r.reason });
  return r;
});

// POST /api/memory/proposals/:id/approve — ratify the EXACT reviewed payload.
//   { payload_sha256, approval_nonce, event_id? }
// The ciphertext is ALREADY sealed on the pending proposal (stored at creation);
// approval does NOT re-send it. The owner echoes only the reviewed hash + nonce.
app.post('/api/memory/proposals/:id/approve', { preHandler: requireAdmin }, async (req, reply) => {
  const botId = await resolveBotId(req.session.npub);
  if (!botId) return reply.code(403).send({ error: 'no genesis manifest' });
  const r = await consent.approve({
    ownerNpub: req.session.npub, botId, id: req.params.id,
    expectPayloadSha256: req.body?.payload_sha256, approvalNonce: req.body?.approval_nonce,
    eventId: req.body?.event_id || null,
    constitutionVersion: getConstitution().version,
  });
  if (!r.ok) return reply.code(r.code === 'not_found' ? 404 : 400).send({ error: r.reason, code: r.code });
  return r;
});

// POST /api/memory/proposals/:id/reject — explicit rejection (audited).
app.post('/api/memory/proposals/:id/reject', { preHandler: requireAdmin }, async (req, reply) => {
  const botId = await resolveBotId(req.session.npub);
  if (!botId) return reply.code(403).send({ error: 'no genesis manifest' });
  const r = await consent.reject({
    ownerNpub: req.session.npub, botId, id: req.params.id, approvalNonce: req.body?.approval_nonce,
  });
  if (!r.ok) return reply.code(r.code === 'not_found' ? 404 : 400).send({ error: r.reason, code: r.code });
  return r;
});

// ── OWNER-UI-1: sealed sessions (list/create/read/delete) ──────────────────
// The browser NIP-44-seals each session to the owner's npub; the agent stores
// only ciphertext (never plaintext at rest) and never holds a key. See
// agent/lib/sessions.mjs for the trust model + safety invariants.

// GET /api/sessions — list one owner's sessions (non-secret metadata only).
app.get('/api/sessions', { preHandler: requireAdmin }, async (req, reply) => {
  const r = await sessionStore.list(req.session.npub);
  if (!r.ok) return reply.code(400).send({ error: r.reason });
  return r;
});

// POST /api/sessions — create or replace a sealed session blob. { id, ciphertext }
app.post('/api/sessions', { preHandler: requireAdmin }, async (req, reply) => {
  const r = await sessionStore.upsert(req.session.npub, { id: req.body?.id, ciphertext: req.body?.ciphertext,
    expected_sha256: req.body?.expected_sha256 });
  if (!r.ok) return reply.code(r.code === 'conflict' ? 409 : 400).send({ error: r.reason, code: r.code });
  return r;
});

// GET /api/sessions/:id — read one session's ciphertext (browser decrypts).
app.get('/api/sessions/:id', { preHandler: requireAdmin }, async (req, reply) => {
  const r = await sessionStore.read(req.session.npub, req.params.id);
  if (!r.ok) return reply.code(404).send({ error: r.reason });
  return r;
});

// DELETE /api/sessions/:id — delete a session blob + index entry.
app.delete('/api/sessions/:id', { preHandler: requireAdmin }, async (req, reply) => {
  const r = await sessionStore.remove(req.session.npub, req.params.id);
  if (!r.ok) return reply.code(404).send({ error: r.reason });
  await audit.append('session.delete', {
    owner_pubkey_prefix: (ownerHexFromNpub(req.session.npub) || '').slice(0, 12),
    id: req.params.id,
  }).catch((e) => app.log.error(`[sessions] audit delete failed: ${e.message}`));
  return r;
});

// ── OWNER-UI-2: project store (server-backed, encrypted at rest) ──────────
// The single shared document the UI reads/writes (and OWNER-UI-3's agent write
// bridge will mutate). Admin-gated: only the operator's session reaches it;
// the public NPC is a separate, sealed-out process. See lib/projectstore.mjs.
app.get('/api/store', { preHandler: requireAdmin }, async () => {
  return { ok: true, state: projectStore.get() };
});

app.put('/api/store', { preHandler: requireAdmin }, async (req, reply) => {
  const next = req.body?.state;
  if (!next || typeof next !== 'object' || Array.isArray(next)) {
    return reply.code(400).send({ error: 'body must be { state: {...} }' });
  }
  const state = await projectStore.replace(next);
  return { ok: true, state };
});

// ── MEMORY-1: scoped storage inspection + deletion ──────────────────────────
// GET /api/memory/scoped?project=&class= — list item metadata (no ciphertext).
app.get('/api/memory/scoped', { preHandler: requireAdmin }, async (req, reply) => {
  const botId = await resolveBotId(req.session.npub);
  if (!botId) return reply.code(403).send({ error: 'no genesis manifest' });
  const r = await memstore.list({ ownerNpub: req.session.npub, botId, projectSlug: req.query?.project, cls: req.query?.class || null });
  if (!r.ok) return reply.code(400).send({ error: r.reason });
  return r;
});

// GET /api/memory/usage — per-owner usage + quotas + per-scope breakdown.
app.get('/api/memory/usage', { preHandler: requireAdmin }, async (req, reply) => {
  const r = await memstore.usage(req.session.npub);
  if (!r.ok) return reply.code(400).send({ error: r.reason });
  return r;
});

// POST /api/memory/scoped/verify — recompute item hashes (corruption check).
app.post('/api/memory/scoped/verify', { preHandler: requireAdmin }, async (req, reply) => {
  const botId = await resolveBotId(req.session.npub);
  if (!botId) return reply.code(403).send({ error: 'no genesis manifest' });
  return memstore.verifyScope({ ownerNpub: req.session.npub, botId, projectSlug: req.body?.project });
});

// POST /api/memory/scoped/delete — enact deletion: unlink + tombstone + audit.
//   { project?, id, reason? }  This is the real on-disk enactment the prior
//   30096 draft-only flow lacked. Honest limitation: exported/off-box copies
//   are outside our reach (documented in the tombstone + spec).
app.post('/api/memory/scoped/delete', { preHandler: requireAdmin }, async (req, reply) => {
  const botId = await resolveBotId(req.session.npub);
  if (!botId) return reply.code(403).send({ error: 'no genesis manifest' });
  if (req.body?.confirm !== true) return reply.code(400).send({ error: 'confirm:true required to enact deletion' });
  const r = await memstore.remove({ ownerNpub: req.session.npub, botId, projectSlug: req.body?.project, id: req.body?.id, reason: req.body?.reason });
  if (!r.ok) return reply.code(404).send({ error: r.reason });
  await audit.append('memory.delete', {
    owner_pubkey_prefix: (ownerHexFromNpub(req.session.npub) || '').slice(0, 12),
    bot_id: botId, id: req.body?.id, tombstone_sha256: r.tombstone?.sha256, project: req.body?.project || '_global',
  }).catch((e) => app.log.error(`[memory] audit delete failed: ${e.message}`));
  return r;
});

// ── MEMORY-1: working-values provenance (what constrains the live prompt) ────
app.get('/api/memory/working-values', { preHandler: requireAdmin }, async (req, reply) => {
  const constitution = await resolveConstitutionVersions(req.session.npub);
  const { provenance } = buildWorkingValues(constitution);
  return { ok: true, ...provenance };
});

// ── MEMORY-1: manual encrypted portability (download/upload, owner-signed) ───
// POST /api/memory/export — assemble an UNSIGNED bundle for the browser to
// sign + download. Requires explicit confirmation.
app.post('/api/memory/export', { preHandler: requireAdmin }, async (req, reply) => {
  const botId = await resolveBotId(req.session.npub);
  if (!botId) return reply.code(403).send({ error: 'no genesis manifest' });
  if (req.body?.confirm !== true) return reply.code(400).send({ error: 'confirm:true required to export memory' });
  const r = await portability.buildBundle({ ownerNpub: req.session.npub, botId });
  if (!r.ok) return reply.code(400).send({ error: r.reason });
  return r;
});

// POST /api/memory/import — verify a signed bundle and QUARANTINE its items.
//   { bundle }  Rejected by default if foreign/tampered/malformed.
app.post('/api/memory/import', { preHandler: requireAdmin }, async (req, reply) => {
  const r = await portability.importToQuarantine({ ownerNpub: req.session.npub, bundle: req.body?.bundle });
  if (!r.ok) return reply.code(400).send({ error: r.reason });
  return r;
});

// GET /api/memory/quarantine?bot= — list quarantined (imported, untrusted) items.
app.get('/api/memory/quarantine', { preHandler: requireAdmin }, async (req, reply) => {
  const botId = await resolveBotId(req.session.npub);
  if (!botId) return reply.code(403).send({ error: 'no genesis manifest' });
  return portability.listQuarantine({ ownerNpub: req.session.npub, botId });
});

// POST /api/memory/quarantine/:sha/approve — promote a reviewed quarantine item.
app.post('/api/memory/quarantine/:sha/approve', { preHandler: requireAdmin }, async (req, reply) => {
  const botId = await resolveBotId(req.session.npub);
  if (!botId) return reply.code(403).send({ error: 'no genesis manifest' });
  const r = await portability.approveQuarantine({
    ownerNpub: req.session.npub, botId, sha256: req.params.sha,
    expectSha256: req.body?.sha256, projectSlug: req.body?.project, dTag: req.body?.d_tag,
  });
  if (!r.ok) return reply.code(400).send({ error: r.reason, code: r.code });
  return r;
});

// POST /api/memory/quarantine/:sha/reject — discard a quarantine item.
app.post('/api/memory/quarantine/:sha/reject', { preHandler: requireAdmin }, async (req, reply) => {
  const botId = await resolveBotId(req.session.npub);
  if (!botId) return reply.code(403).send({ error: 'no genesis manifest' });
  const r = await portability.rejectQuarantine({ ownerNpub: req.session.npub, botId, sha256: req.params.sha });
  if (!r.ok) return reply.code(400).send({ error: r.reason });
  return r;
});

// GET /api/memory/ciphertexts — list all encrypted files so browser can
// pull them down, decrypt, and POST back to /api/memory/unlock.
//
// A09 consolidation: this is now the single owner-level inventory. It returns
// BOTH (a) the scoped store (memstore — facts/skills/conversation/episodic/
// project, the durable source of truth) and (b) the flat identity/intents/panic
// kind dirs (owner-level, kept flat by design) plus the legacy semantic/
// procedural flat dirs for read-back compatibility. Each entry carries the
// shape decryptEntries expects: { kind, d_tag?, ciphertext, … }. Never plaintext.
app.get('/api/memory/ciphertexts', { preHandler: requireAdmin }, async (req) => {
  const out = [];

  // Scoped durable store — the missing half of the A09 gap: approved scoped
  // memory must appear here or it is invisible to activation/unlock.
  const scoped = await memstore.listAllForOwner(req.session.npub).catch(() => null);
  if (scoped && scoped.ok) {
    for (const e of scoped.entries) {
      out.push({
        kind: e.kind, d_tag: e.d_tag, ciphertext: e.ciphertext,
        class: e.class, scope: e.scope, sha256: e.sha256, integrity_ok: e.integrity_ok,
        source: 'scoped',
      });
    }
  }

  // Flat identity/intents/panic (owner-level). Facts (30094) + skills (30095)
  // now live only in the scoped store, so their flat dirs are no longer read.
  for (const kind of [KINDS.CHARACTER_ROOT, KINDS.DESTRUCTIVE_INTENT, KINDS.EMERGENCY_WIPE]) {
    const relDir = dirForKind(kind);
    const absDir = join(AGENT_ROOT, relDir);
    let files;
    try {
      files = await readdir(absDir);
    } catch { continue; }
    for (const f of files) {
      if (!f.endsWith('.enc')) continue;
      const body = await readFile(join(absDir, f), 'utf8').catch(() => null);
      if (!body) continue;
      out.push({ kind, path: `${relDir}/${f}`, ciphertext: body, source: 'flat' });
    }
  }
  return { count: out.length, entries: out };
});

// POST /api/reflect — trigger an offline reflection pass. Never signs.
app.post('/api/reflect', { preHandler: requireAdmin }, async (req) => {
  const limit = Math.min(Math.max(Number(req.body?.limit) || 10, 1), 50);
  const dryRun = req.body?.dry_run === true;
  const result = await reflector.reflect({ limit, dryRun });
  return result;
});

// GET /api/pending — list draft events awaiting operator signature.
app.get('/api/pending', { preHandler: requireAdmin }, async () => {
  const dir = join(AGENT_ROOT, 'pending');
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const files = await readdir(dir);
  const drafts = [];
  for (const f of files) {
    if (!f.endsWith('.draft.json')) continue;
    try {
      const buf = await readFile(join(dir, f), 'utf8');
      const obj = JSON.parse(buf);
      drafts.push({ file: f, kind: obj.kind, tags: obj.tags, proposed_at: obj._proposed_at });
    } catch { /* skip */ }
  }
  drafts.sort((a, b) => (b.proposed_at || 0) - (a.proposed_at || 0));
  return { count: drafts.length, drafts };
});

// GET /api/pending/:file — return one draft's full payload for signing.
app.get('/api/pending/:file', { preHandler: requireAdmin }, async (req, reply) => {
  const name = req.params.file;
  if (!/^[a-zA-Z0-9._-]+\.draft\.json$/.test(name)) {
    return reply.code(400).send({ error: 'bad filename' });
  }
  try {
    const buf = await readFile(join(AGENT_ROOT, 'pending', name), 'utf8');
    return JSON.parse(buf);
  } catch (e) {
    return reply.code(404).send({ error: `not found: ${e.message}` });
  }
});

// DELETE /api/pending/:file — discard a draft (after signing or reject).
app.delete('/api/pending/:file', { preHandler: requireAdmin }, async (req, reply) => {
  const name = req.params.file;
  if (!/^[a-zA-Z0-9._-]+\.draft\.json$/.test(name)) {
    return reply.code(400).send({ error: 'bad filename' });
  }
  try {
    await unlink(join(AGENT_ROOT, 'pending', name));
    return { ok: true };
  } catch (e) {
    return reply.code(404).send({ error: e.message });
  }
});

// POST /api/noticeboard/draft — compose + validate a noticeboard and write the
// UNSIGNED kind-30078 event to pending/ for the operator to sign (NIP-07) and
// publish. The node never signs or publishes — it only drafts; the browser holds
// the key and the relay is part of the draft response, not a node write path.
const noticeboardRelay =
  (typeof cfg.noticeboard?.relay === 'string' && cfg.noticeboard.relay.trim()) ||
  (typeof process.env.NOTICEBOARD_RELAY === 'string' && process.env.NOTICEBOARD_RELAY.trim()) ||
  'wss://relay.chiefmonkey.art';

app.post(
  '/api/noticeboard/draft',
  { preHandler: requireAdmin, config: rateLimitConfig(noticeboardMax, '/api/noticeboard/draft') },
  async (req, reply) => {
    const composed = composeNoticeboard(req.body?.notices, { createdAt: Math.floor(Date.now() / 1000) });
    if (!composed.ok) return reply.code(400).send({ error: composed.reason });

    const dir = join(AGENT_ROOT, 'pending');
    await mkdir(dir, { recursive: true, mode: 0o700 });
    const file = 'noticeboard.draft.json';
    // The shelf stores the relay alongside the event so a draft re-opened days
    // later still knows where it must land. `_relay`/`_proposed_at` are shelf
    // metadata, stripped before signing (the signer signs only kind/content/
    // created_at/tags).
    const draft = { ...composed.event, _relay: noticeboardRelay, _proposed_at: Date.now() };
    await writeFile(join(dir, file), JSON.stringify(draft), { encoding: 'utf8', mode: 0o600 });
    return { file, event: composed.event, relay: noticeboardRelay };
  },
);

// ─────────────────────────────────────────────────────────────
// Onboarding routes (v0.2.35-alpha) — wallet (Step 2) + Routstr (Step 3)
//
// All admin-gated. Mutation/test/pay endpoints are additionally rate-limited.
// Handlers live in core/onboarding.mjs and return { code, body }; these routes
// are thin adapters. No secret is ever echoed back — only redacted shapes.
// ─────────────────────────────────────────────────────────────
function sendOnboarding(reply, r) {
  return reply.code(r.code).send(r.body);
}

// Step 2 — wallet (NWC)
app.post(
  '/api/onboarding/wallet/connect',
  { preHandler: requireAdmin, config: rateLimitConfig(onboardingMax, '/api/onboarding/wallet/connect') },
  async (req, reply) => sendOnboarding(reply, await onboarding.walletConnect({ nwcUri: req.body?.nwc_uri })),
);
app.get('/api/onboarding/wallet/status', { preHandler: requireAdmin }, async (req, reply) =>
  sendOnboarding(reply, await onboarding.walletStatus()),
);
app.post(
  '/api/onboarding/wallet/test',
  { preHandler: requireAdmin, config: rateLimitConfig(onboardingMax, '/api/onboarding/wallet/test') },
  async (req, reply) => sendOnboarding(reply, await onboarding.walletTest()),
);
app.post(
  '/api/onboarding/wallet/disconnect',
  { preHandler: requireAdmin, config: rateLimitConfig(onboardingMax, '/api/onboarding/wallet/disconnect') },
  async (req, reply) => sendOnboarding(reply, await onboarding.walletDisconnect()),
);

// Step 3 — Routstr
app.post(
  '/api/onboarding/routstr/key',
  { preHandler: requireAdmin, config: rateLimitConfig(onboardingMax, '/api/onboarding/routstr/key') },
  async (req, reply) => sendOnboarding(reply, await onboarding.routstrKey({ key: req.body?.key })),
);
app.get('/api/onboarding/routstr/status', { preHandler: requireAdmin }, async (req, reply) =>
  sendOnboarding(reply, await onboarding.routstrStatus()),
);
app.get('/api/onboarding/routstr/models', { preHandler: requireAdmin }, async (req, reply) =>
  sendOnboarding(reply, await onboarding.routstrModels()),
);
app.post(
  '/api/onboarding/routstr/quote',
  { preHandler: requireAdmin, config: rateLimitConfig(onboardingMax, '/api/onboarding/routstr/quote') },
  async (req, reply) => sendOnboarding(reply, await onboarding.routstrQuote({ amountSats: req.body?.amount_sats })),
);
app.post(
  '/api/onboarding/routstr/pay',
  { preHandler: requireAdmin, config: rateLimitConfig(onboardingMax, '/api/onboarding/routstr/pay') },
  async (req, reply) =>
    sendOnboarding(
      reply,
      await onboarding.routstrPay({
        invoice: req.body?.invoice,
        quoteId: req.body?.quote_id,
        confirm: req.body?.confirm,
      }),
    ),
);
app.post(
  '/api/onboarding/routstr/recover',
  { preHandler: requireAdmin, config: rateLimitConfig(onboardingMax, '/api/onboarding/routstr/recover') },
  async (req, reply) => sendOnboarding(reply, await onboarding.routstrRecover({ bolt11: req.body?.bolt11 })),
);
app.post(
  '/api/onboarding/routstr/disconnect',
  { preHandler: requireAdmin, config: rateLimitConfig(onboardingMax, '/api/onboarding/routstr/disconnect') },
  async (req, reply) => sendOnboarding(reply, await onboarding.routstrDisconnect()),
);

// ── Recovery / resume (v0.2.37-alpha) ────────────────────────────────────
//
// A refresh/restart during a paid-but-unclaimed Routstr session must NEVER
// require re-payment. recovery/state is the redacted resume snapshot the
// Console reads on load; when `claimable` is true it calls the existing,
// idempotent routstr/recover (empty body → the agent supplies the stored
// bolt11) to finish the claim. recovery-kit and routstr/export-key are served
// with Cache-Control: no-store so no secret-adjacent bytes are ever cached.

app.get('/api/onboarding/recovery/state', { preHandler: requireAdmin }, async (req, reply) =>
  sendOnboarding(reply, await onboarding.recoveryState()),
);

app.get('/api/onboarding/recovery-kit', { preHandler: requireAdmin }, async (req, reply) => {
  reply.header('Cache-Control', 'no-store');
  reply.header('Pragma', 'no-cache');
  return sendOnboarding(
    reply,
    await onboarding.recoveryKit({ adminNpub: req.session?.npub || null, agentVersion: VERSION }),
  );
});

// One-time full-key reveal. Admin-gated, rate-limited, confirm-gated, no-store.
app.post(
  '/api/onboarding/routstr/export-key',
  { preHandler: requireAdmin, config: rateLimitConfig(onboardingMax, '/api/onboarding/routstr/export-key') },
  async (req, reply) => {
    reply.header('Cache-Control', 'no-store');
    reply.header('Pragma', 'no-cache');
    return sendOnboarding(reply, await onboarding.routstrExportKey({ confirm: req.body?.confirm }));
  },
);

  return {
    app, cfg, auth, wallet, routstr, router, ollama, projectSources,
    releaseChecker, updater, memoryCache, memory, reflector, chatSkill, audit,
    genesis, memstore, sessionStore, consent, portability, secretStore,
    routstrProvider, projectStore, onboarding, teamAi,
  };
}

// ─────────────────────────────────────────────────────────────
// Entrypoint (run only when invoked directly, never on import — A22)
// ─────────────────────────────────────────────────────────────

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  const mainCfg = loadConfig();
  const {
    app, auth, wallet, memoryCache, memory, memstore, routstr, teamAi,
  } = await buildApp(mainCfg);

  const port = mainCfg.server.port;
  const host = mainCfg.server.host;

// A21: run the retention sweep once at boot so retention-bounded classes are
// actually reaped in production (conversation 7d / episodic 365d — semantic/
// procedural/project are permanent). Non-fatal by design: a sweep failure must
// never block startup.
try {
  const sweep = await memstore.sweepRetention();
  if (sweep.ok && sweep.reaped.length) {
    app.log.info(`retention swept ${sweep.reaped.length} memory item(s)`);
  }
} catch (e) {
  app.log.warn(`[memstore] boot retention sweep failed: ${e.message}`);
}

try {
  await app.listen({ port, host });
  // Catalogue discovery is read-only: no wallet allocation or inference.
  // Start after binding so readiness/login never waits for remote catalogues.
  if (mainCfg.model_router?.strategy !== 'ollama_only') void routstr.startDiscovery();
  routstr.startPaymentRecovery(); // Refund-only recovery, never inference or funding.
  // The project AI member joins chats after the agent is up; it never blocks start.
  void teamAi?.start().catch((e) => app.log.warn({ evt: 'team_ai.start_failed', err: String(e?.message || e).slice(0, 200) }));
  app.log.info(`torii-continuum-agent listening on http://${host}:${port}`);
  app.log.info(
    auth.isClaimed()
      ? `admin npub: ${(auth.adminNpub() || '').slice(0, 12)}...`
      : 'admin: UNCLAIMED — first verified NIP-07 caller will claim (first-touch)',
  );
  app.log.info(`cashu mints: ${wallet.mints.join(', ') || '(none)'}`);
  app.log.info(`routstr endpoint: ${mainCfg.routstr.endpoint}`);
  app.log.info(`ollama: enabled=${mainCfg.ollama?.enabled === true} endpoint=${mainCfg.ollama?.endpoint || '(default)'}`);
  app.log.info(`model router strategy: ${mainCfg.model_router?.strategy || 'routstr_first'}`);
  app.log.info(`character loaded: ${memory.status().character_loaded}, memory unlocked: ${memoryCache.isUnlocked()}`);
} catch (err) {
  app.log.error({ err }, 'listen failed');
  process.exit(1);
}

// Graceful shutdown
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, async () => {
    app.log.info(`received ${signal}, shutting down`);
    memoryCache.clear(`signal ${signal}`);
    await app.close();
    process.exit(0);
  });
}
}
