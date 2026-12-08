# OKF Wiki (`okfw`)

A Go CLI for managing a local-first, file-based knowledge base that conforms to
the [Open Knowledge Format (OKF)](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)
v0.3. (The spec moved: the `knowledge-catalog/okf/SPEC.md` copy is frozen at
v0.2, and `GoogleCloudPlatform/open-knowledge-format` is deprecated.)
Concepts are markdown files with YAML frontmatter, stored in a per-project OKF
**bundle**: a `.okfw/` directory at the project root, created by `okfw init`
and discovered by every command walking upward from the cwd (like `.git`).
There is no config file — storage is standardized. (Formerly the Zettelkasten
CLI `zk`.)


## Project Layout

```
cli/cmd/okfw/                — Cobra CLI: rootCmd() in main.go, plus filecmds.go
                               (delete/move), okfcmds.go (OKF writers, install), mcp.go
cli/internal/bundle/         — Bundle write path (concept creation, frontmatter,
                               move/delete, index.md listings, link-graph load)
cli/internal/search/         — Concept search: scan + rank, no index
cli/internal/site/           — `okfw site`: bun preflight, the embedded Astro +
                               Starlight template, content generation, preview
                               server up/down
cli/internal/agentskill/     — Agent-skill installer (SKILL.md placement, managed
                               CLAUDE.md/GEMINI.md/AGENTS.md block)
cli/internal/okfwskills/     — okfw's SKILL.md / CLAUDE.md-block templates
cli/internal/templates/      — Embedded note templates
cli/internal/gitctx/         — Git root lookup
internal/config/             — .okfw discovery, CUE schema, concept parsing,
                               the walk rules (walk.go)
internal/graph/              — In-memory graph + rendering (ASCII tree, Mermaid)
pkg/bundle/                  — Public read API: fs.FS walk with limits, Parse,
                               Validate, Search (the ranking okfw search uses)
lua/okfw/                    — Neovim plugin (snacks-based pickers)
plugin/okfw.lua              — Neovim plugin auto-load
```

## Build & Test

```bash
make build           # Builds bin/okfw (CGO_ENABLED=0 — keep okfw pure Go)
make build-linux-amd64 # Cross-compiles bin/okfw-linux-amd64 (x86_64; works because okfw is pure Go)
make build-linux-arm64 # Cross-compiles bin/okfw-linux-arm64 (aarch64)
make build-darwin-arm64 # Cross-compiles bin/okfw-darwin-arm64 (macOS, Apple silicon)
make build-windows-amd64 # Cross-compiles bin/okfw-windows-amd64.exe (experimental)
make man             # Man pages from the command tree (okfw man) into bin/man/man1
make docs-flags      # Regenerate the docs site's CLI Flags page from the command tree
make docs-style      # lexiscope ASD-STE100 check of the docs site and the wiki (needs lexiscope; not in CI)
make build VERSION=v2026.10.0 # Overrides the stamped version (default: git describe --tags)
make dist            # dist/: okfw-<version>-{linux-amd64,linux-arm64,darwin-arm64}.tar.gz and -windows-amd64.zip (bin/okfw[.exe] + share/man/man1), SPDX SBOMs, SHA256SUMS{,.sbom} (needs syft, zip)
make signing-key     # ECDSA P-256 cosign key pair at ~/.config/cosign/okfw.{key,pub}, outside the repo
make sign            # make dist, then a cosign .sigstore.json bundle per file; offline, never logged to Rekor
make test            # Runs Go tests + CUE schema validation
make test-race       # Go tests under the race detector
make install         # bin/okfw + man pages under PREFIX (default $GOPATH)
make zmake-check     # make -n vs zmake -n of every task must agree (needs zmake)
make docs-dev-up     # Docs dev server in the background (astro dev --background)
make docs-dev-down   # Stop it and free the port (astro dev stop)
make docs-build      # Build the docs site; Pagefind search works only on a build
make integration-test # NeoVim plugin suite (sources plugin/okfw.lua for the :Okfw* commands)
make e2e             # The NeoVim suite against the okfw binary, inside a container
go test ./... -count=1       # Run all tests
```

**The release platforms are exactly linux-amd64, linux-arm64, darwin-arm64 and
windows-amd64** (`PLATFORMS` in the Makefile); CI cross-compiles darwin-arm64
and windows-amd64 (and vets the latter) so a Linux-only break shows. The macOS
binary is cosign-signed but not Apple-notarized. Windows is **experimental**:
cross-compiled only, never tested on Windows in CI, shipped as a `.zip` with
`bin/okfw.exe` (its own `build-windows-amd64` task, for the suffix), and not
Authenticode-signed. Anything that signals or inspects a process goes behind a
build tag (`cli/internal/site/process_{unix,windows}.go`); `syscall.Kill` and
`/proc` do not exist there.
Man pages are generated from `rootCmd()` (`okfw man`, `cobra/doc`), never
hand-written, so they cannot drift; `TestEveryCommandHasAManPage` checks every
command gets one. The docs site's flag reference
(`reference/cli-flags.md`) is generated the same way (`genFlagReference`,
`make docs-flags`); `TestCLIFlagReferenceIsCurrent` fails when it is stale, so
improve a flag's help text in the Go source, never on the page.
`TestEveryFlagHasHelpText` holds help text to one style: present, capitalized,
no trailing period.
The docs site's prose and the wiki's concepts follow ASD-STE100 (Simplified
Technical English), and `make docs-style` checks them with lexiscope's
`ste-100` ruleset; `vocabulary.cue` holds the okfw/OKF terms it accepts. Add a term there only when it names a
concept of okfw, OKF, a tool or a standard; rewrite other prose.

**The ZMakefile mirrors the Makefile** for [zmake](https://github.com/infrashift/zmake)
(modern syntax: `@name:` tasks, no `.PHONY`; zmake reads it before the
Makefile). Change both in the same commit. `TestZMakefileMatchesMakefile`
(`internal/buildfiles`) requires the same task set and a complete
`ZMAKE_CHECK_TASKS`, and CI's `make zmake-check` dry-runs every task under both
tools and diffs the recipes. Avoid make-only flags in recipes (zmake has no
`--no-print-directory`; use `-s`) and backslash-newlines inside `$$(...)`, which
the two print differently under `-n`.

**Versions are CalVer tags, `vYYYY.M.N`** (no leading zeros, so also valid
semver), stamped by `make` into `config.version` with `-ldflags -X` from
`git describe --tags`; `config.Version()` is the one reader (`okfw --version`,
MCP `serverInfo`) and falls back to Go's VCS build info when unstamped. Go
itself ignores a `v2026.*` tag for a module whose path has no `/v2026` suffix,
so the stamp is what carries the version; do not rely on `go version -m`.
Releases are cut locally, never in CI (no release workflow, by choice):
tag, `make sign COSIGN_KEY=…`, `gh release create … dist/*` — the procedure is
`docs/src/content/docs/reference/releasing.md`. Signing is offline through
`release/cosign-offline-signing-config.json`, and the release key's public half
is committed as `release/cosign.pub`, which `dist/cosign.pub` must match. Users
verify against that copy and the fingerprint table in
`reference/verifying-releases.md`, so a key rotation updates both.

The repo once also incubated `graphy`, a CGo code-knowledge-graph binary that
exported into okfw bundles. It was decommissioned; do not reintroduce its
frontmatter block (`graphy:`), `kind: code`, or `search --node-id`.

## Data Model

Concepts are markdown files with YAML frontmatter. A concept's OKF ID is its file
path within the bundle, minus `.md`. The stable internal id (`x-okfw-id`) is a
UUIDv7 (RFC 9562); legacy notes may use `YYYYMMDDHHmmss-UUIDv4`; both formats
are accepted.

**okfw's own keys are `x-okfw-*`** — `x-okfw-id`, `-kind`, `-project`,
`-parent`, `-created`, `-timestamp` (`config.Key*`; never spell them as string
literals). v0.3 §4.1 promises no OKF version will define an `x-` key and asks
producers to use `x-<producer>-<name>`, so this is the one namespace a future
spec cannot collide with; bare `timestamp` already collided with v0.1's
generation time (Appendix B). okfw wrote them bare until v2026.11. Reads accept
both (`legacyKeys`, inlined into `Concept`; the new key wins); writes and strict
validation use only the new names, and `checkLegacyKeys` turns the old ones
into a "run `okfw migrate`" error. `migrate` (`bundle.UpgradeOkfwKeys`) and
every `bundle.Edit` rename them in place (`config.UpgradeLegacyKeys`), so no
file holds both spellings — but only in a concept okfw wrote
(`LegacyKeysToUpgrade`: an okfw-shaped `id`, or both `created` and
`timestamp`): another producer's bare `id` is its own. The Neovim plugin reads
`x-okfw-id`, falling back to `id`.

Placement: an explicit `--path` wins, else an explicit `--project` name as a
top-level folder, else the wiki root. Concepts may live in any directory and
are still found by id (lookup scans the whole bundle). **`project` is
deprecated** (after v2026.11.3): `create`/`search --project` and `set-project` still
work but warn and are hidden from help, and MCP no longer advertises `project`
or `set_project` (it still honours them). They date from one global `~/okfw`
bundle, where `project` (then derived from the git repo) told repositories
apart; per-repo wikis made that a directory's job, which every OKF consumer
reads and `x-okfw-project` is not. Reads keep the key. Do not re-promote it.
Kinds (`kind`): `note` (default), `daily-note`, `issue`. OKF's required
free-form `type` field is also written on every concept, and `--type` filters
on it.
Links: vanilla markdown links to bundle-relative (`/dir/file.md`) or relative
(`./file.md`, `file.md`) paths, **and** the path-valued frontmatter fields of
OKF §6.2 (`resource`, `sources[].resource`, `computation`, `executor.resource`,
`attester.resource`, `superseded_by`) when they name a `.md` file in the bundle
(§6.4: both are graph edges). Every link consumer handles both: the graph,
delete's inbound report, move at both ends, export and `validate --okf`.
`Concept.PathRefs` reads the six fields and `bundle.pathRefNodes` rewrites
them; `TestPathRefFieldsMatchTheRewriter` keeps the two lists in step.

**Path resolution is v0.3 §6's one rule, for links and path fields alike**
(`graph.NormalizeRef`): a scheme is external, a leading `/` resolves from the
bundle root, anything else from the directory of the file holding it. okfw
v0.2 read a bare *frontmatter* path from the bundle root instead — §6.2 was
silent then, that reading resolved the v0.2 spec's own examples, and it was
proposed upstream (#245, #408). v0.3 ruled the other way and lists it as a
breaking change (§13.1), so do not reintroduce the root reading. It survives
only as §12.1's compatibility fallback (`graph.ResolveRef`, wired through
`bundle.RefExists`): in a bundle declaring `okf_version` 0.2 or none, a bare
value that names no file from its directory is tried from the root. Since the
two spellings now agree, move and export hand path fields to their body-link
closures as written. okfw's writers spell an in-bundle path field with a
leading `/`, which survives moving the referring concept. `okfw migrate`
prefixes the bare root-relative paths a v0.2 bundle holds, *before* it stamps
`okf_version: "0.3"` — the version decides how a bare path reads, so nothing
but migrate ever moves it (`WriteIndexFiles` keeps the root frontmatter byte
for byte).

**okfw targets OKF v0.3** (`okf_version: "0.3"`, stamped on the bundle-root
`index.md` only — the sole place the spec permits frontmatter in an index file).
That root frontmatter is bundle metadata (§8.1): `okf_version`, `title`,
`description` (one sentence on what the bundle covers and when to use it, which
an agent holding several bundles selects by), `license`, and `x-*` keys. A
producer that regenerates `index.md` MUST keep it, so `rootFrontmatter` copies
it verbatim. Writers: `okfw init --title/--description/--license` (title
defaults to the project directory) and `okfw set-bundle-meta`. okfw requires a
title and a description of the bundles it authors (`CheckBundleMeta`, strict
`validate --all` only); the MCP `initialize` instructions quote them.
Three optional metadata families are implemented, each with a writer, because a
field nothing can write is indistinguishable from one that does not exist —
`resource` sat modelled, schema'd, and documented for months with no way to set
it, and that is the mistake to avoid repeating:

- **Lifecycle** (§5.4–5.5): `status: draft|stable|deprecated` (absent ⇒
  `stable`; an unknown value is kept raw and is *not* current),
  `superseded_by` (a path field naming the replacement, meaningful only under
  `deprecated`) and `stale_after`, an absolute instant; stale means
  `now >= stale_after`, and a value that does not parse is stale, never fresh
  (`config.IsStale`, the one implementation). Writers: `set-lifecycle
  [--superseded-by]` (leaving `deprecated` drops `superseded_by`),
  `set-stale-after`. Filters: `search --stale`, and `search --current`, which
  drops deprecated and unknown-status hits and gives a deprecated hit's
  replacement in its place (§5.4's SHOULD).
- **Timestamps** (§5): an OKF timestamp — `stale_after`, `generated.at`,
  `verified[].at`, `sources[].last_modified`, `usage_window` — is an RFC 3339
  date-time with an offset or a full-date meaning UTC midnight
  (`#Timestamp`/`ParseTimestamp`); a date-time without an offset is invalid.
  okfw's own `created`/`timestamp` keep the date-time-only rule
  (`#DateTime`/`dateTimeRe`). Keep each CUE pattern in step with its regexp.
  okfw rejected bare dates under v0.2, because a date named a different instant
  in every timezone; v0.3 pins it to UTC midnight, which removed the objection,
  so do not bring the rejection back. Writers still store the date-time form.
  Validation decodes frontmatter through `yaml.Node` and keeps timestamp
  scalars as written: decoded into `map[string]interface{}`, yaml.v3 turns an
  unquoted `2026-12-31` into a `time.Time` that reaches CUE re-rendered.
- **Trust** (§5.2–5.3): `generated{by,at}` and `verified[]{by,at}` (both keys
  REQUIRED in an event; one missing either is ignored). A bare `verified`
  mapping MUST normalize to a one-element list — done in
  `VerifiedList.UnmarshalYAML`, pinned by a test. The tier counts only
  **current** events, `at >= generated.at` (`Concept.CurrentVerifications`): a
  review of text that was since rewritten is history. It keys **strictly** on
  the `human:` scheme, so `team:` and any unknown scheme are machine-confirmed.
  Actors follow §7: `<scheme>:<id>` with a lowercase scheme, or
  `<producer>/<version>` (`actorRe` in Go, `#Actor` in CUE — one test table
  runs both). Since any scheme is now valid, a misspelt `humna:` would pass the
  shape check and silently demote a review, so `ValidateActor` also refuses a
  scheme within edit distance 2 of `human` (Go-only; CUE has no edit distance,
  so `ParseAndValidate` runs it before the schema). Reads stay lenient.
  `sources[].author` follows §7 too, but only earns a warning.
  **`generated.at` is the last meaningful change to the content and does not
  mirror `timestamp`.** Only a body write through okfw (`TouchContentChange`:
  MCP `append`/`set_body`) and `set-generated` (which takes `--at`) move it;
  tag, lifecycle, source and verify edits and the link repair `move` does only
  bump `timestamp`. okfw v0.2 kept the two equal on every write, which under
  v0.3 would demote a human review whenever someone added a tag — do not
  re-couple them.
- **Provenance** (§5.1): `sources[]` (`resource` required in-entry) plus a sibling
  `usage_window`. Writer: `add-source`. `sources[].id` is the join key for
  `[^id]` body footnotes — keyed, not positional, so reordering cannot silently
  misattribute a claim. Validation rejects two entries sharing an id
  (case-insensitively, as markdown matches labels) and a `[^label]` that
  resolves to neither a source nor a definition (`graph.Footnotes` scans, so
  code is skipped). That is the one rule that reads the body, so the MCP
  `update` tool guards every action against the content as read: `append`
  handed the frontmatter guard an already-appended body, which it compared
  against itself.

Attested Computation (§10) is deliberately not *implemented* — the spec still
defers its receipt/verdict wire formats, attester ABI, and sandboxing (§12) — but
its keys (`runtime`, `parameters`, `computation`, `executor`, `attester`) are
declared in the schema so okfw can hold such a concept; a closed schema that
rejected them left no workaround, since an extension key cannot carry a
spec-defined one.
`type: Attested Computation` requires `runtime` (§10.2), enforced in
`ValidateBusinessRules` because a CUE comprehension on the abstract `type` breaks
the schema-compiles check.

**Two deliberate divergences from OKF, both load-bearing — do not "fix" them
toward the spec.** okfw requires six fields (`type`, `title`, `tags`, and its
own `x-okfw-id`, `x-okfw-created`, `x-okfw-timestamp`) where §4.1 requires only a non-empty `type`, and
`#Concept` is a *closed* CUE definition that rejects undeclared keys where §4.1
and §11.2 say consumers MUST NOT. None of the six was deprecated by v0.3
(`title` and `tags` went from "recommended" to "optional"). The trade buys a
hard guarantee about the bundles okfw authors. Two escape hatches keep a
closed schema liveable: every mapping accepts `x-*` keys (`_ext`), the
namespace v0.3 §4.1 promises never to claim and the one producers SHOULD use
(`x-<producer>-<name>`), and the v0.2-era open `x:` block still passes
anything through. The consequence is that `okfw validate` rejects conformant
*third-party* bundles, so there are two distinct checks:
`validate`/`validate --all` apply the strict schema (plus the bundle
metadata), `validate --okf` implements the permissive §11.1 conformance check
and nothing more — and needs no `.okfw`, so it can check any bundle directory.
The divergences are explained for users in
`docs/src/content/docs/reference/okf-divergences.md`; keep that page in step.

**The divergences bind writes and `validate`, never reads.** `ParseFrontmatter`
is lenient — a field with the wrong shape is left at its zero value rather than
failing the concept — and a concept with no `id` is keyed by its OKF concept ID
(`config.ConceptKey`: the bundle-relative path minus `.md`) in search, the link
graph and the listings. Strict decoding on reads made such a concept vanish from
every view, so the one tool that could report it could not find it. Strictness
lives in `ParseAndValidate`. `index-md`/`migrate` adopt an unmarked `index.md`
only in a directory holding a concept okfw wrote (one with an `id`).
Reads also apply v0.3's value rules (§11.2): null, `""` and `[]` mean absent,
one item stands for a one-item list (`StringList`, `SourceList`,
`VerifiedList`), and a scalar `tags` is one tag, never split at commas. A
`.md` file with no frontmatter or no `type` is not a concept (§3.2,
`config.IsConcept`): search, the graph and the listings skip it, `validate`
warns. Duplicate keys are refused (`config.DuplicateKeys`): yaml.v3 keeps the
last one silently when decoding into a struct or a node. Walks never follow a
symbolic link out of the bundle (`bundle.Within`, `pkg/bundle.DirFS`).

**okfw has no task tracking.** It once carried `status`/`due`/`completed`/
`priority` for a `todo` kind, where `status` collided with the field v0.2 spec'd
for lifecycle. The feature was removed rather than namespaced — okfw is a
knowledge format, not a task tracker. `okfw migrate` strips those fields from
older concepts (`status: closed` becomes `deprecated`; open/in_progress lose
`status` entirely, since absent means stable). The free-form `type` is left
alone, since the spec does not register type values. Do not reintroduce todo
fields, an `okfw:` block or an `okfw-` prefix (both read as "the OKF fields"
and confuse; `x-okfw-` is the spec's own form), or okfw-owned keys inside
`x:`. `x-okfw-*` is okfw's; every other `x-` key and `x:` belong to the user.

## Wiki Layout (fixed, inside `.okfw/`)

- Concept markdown at the top level (subdirs via `--path`); `daily/YYYY/MM/` for daily notes
- `.ephemeral/` (export scratch, `config.EphemeralDir`) is the only generated directory, gitignored via `.okfw/.gitignore` written by `okfw init`. It is dot-named because v0.3 §3.2 leaves only dot-named paths outside the bundle: as `ephemeral/` every exported copy was a second concept to any other consumer. Walks still skip a legacy root `ephemeral/` until `okfw migrate` removes it. There is no search index and no graph database: both were removed, and `okfw init` must not reintroduce them to the ignore list
- `okfw connect` / `okfw root` verify or print the discovered wiki; commands error with "run `okfw init`" advice when none is found
- No concept is ever written into a dot-directory, where it would be invisible to every walk (`SkipWalkDir` skips dot-directories): `--path` refuses any segment starting with `.`, and a `--project` name that cannot be a folder (a leading `.`, for one) places the concept at the wiki root while still recording `project`

## Key Conventions

- CUE validates concept frontmatter on the **write path**, not just on demand:
  `CreateConcept` refuses to write a schema-invalid concept, and the frontmatter
  mutators refuse an edit that would make a *valid* concept invalid — while still
  permitting edits to an already-invalid one, or the CLI could never repair a
  broken file. The compiled schema is a process-wide `sync.Once` value; recompiling per call made
  every concept pay CUE compilation. Its use is serialized by `schemaMu`: CUE
  v0.7 writes to its runtime during unification, so concurrent validations race.
- Frontmatter is edited by round-tripping `yaml.Node` (`cli/internal/bundle/yamlfm.go`),
  never by rewriting lines. This preserves key order, comments, unknown keys, and
  each scalar's quoting style, and it is what makes nested writes possible at all.
  The line-oriented editor it replaced could only see top-level keys and scanned
  with a `bufio.Scanner` whose unchecked 64KB line cap silently truncated
  frontmatter and wrote the truncated version back.
- A concept keeps the line ending it was written with, judged by its opening
  `---` line (`bundle.lineEnding`). Every writer that adds lines — `Edit`,
  `AppendBody`, `SetBody` — writes them in that ending; `ReplaceBody` is
  byte-faithful. yaml.v3 encodes LF, so a CRLF concept came back mixed.
- `okfw delete` and `okfw move` (`bundle.DeleteConcept` / `bundle.MoveConcept`)
  own what a plain `rm`/`mv` would desynchronize: the links and the `index.md`
  listings. `move` preserves the
  concept's `id` and repairs links at **both** ends — inbound links in other
  concepts *and* the moved concept's own relative links, which resolve against
  its directory and so break silently when it changes directory. `delete`
  reports inbound links but never rewrites them: OKF section 6.1 requires
  consumers to tolerate a link whose target does not exist.
- **okfw maintains only the `index.md` files it generated**, identified by
  `IndexMarker` in the body. `WriteIndexFiles` (every write) creates missing
  listings and rewrites marked ones, skipping any that are already current;
  `AdoptIndexFiles` (`index-md`, `migrate`) also takes over unmarked listings in
  directories holding okfw concepts. Only a marked listing is ever pruned (with
  its emptied directory). OKF lets index files exist without a tool, so an
  unmarked one is someone else's — treating every `index.md` as okfw's deleted
  hand-written listings of foreign concepts.
- **A directory listing past `indexEnumerateLimit` (50) groups by `type` instead
  of naming every concept.** OKF section 8 gives `index.md` one job — showing
  what is available *before* opening documents — and an exhaustive listing stops
  doing that job exactly when a directory grows big enough for the question to
  matter. A generated 900-concept directory produced a 112KB, ~28,000-token
  "preview" that cost 23x reading what it previewed; grouped, it was 8.7KB and
  carried the directory's shape as per-type counts. Each group names up to
  `indexPerTypeLimit` (10) concepts, counts what it withheld, and gives the
  `okfw search --type` that returns the rest.
  Small directories still enumerate: for a hand-written `knowledge/` of 18
  concepts, naming them all is the more useful listing.
- `bundle.ResolveConceptPath` walks the **whole** bundle for an id, never
  stopping at the first match, and refuses an id more than one file declares
  (a copied concept keeps its id; first-match edited whichever copy the walk
  reached). The walk stays cheap because a file is YAML-parsed only if its
  bytes contain the reference as typed or re-dashed in either id layout — not
  the first eight hex digits alone, which are a UUIDv7's timestamp and shared
  by every concept written the same day. `validate --all` reports duplicates.
- `bundle.DeleteConceptFile` is `DeleteConcept` without the `index.md` refresh,
  for callers deleting in bulk — `WriteIndexFiles` walks the whole bundle, so
  running it per deletion turns a sweep into quadratic work. Every such caller
  owes one refresh afterwards.
- **Search and the link graph are computed from the files, not cached.**
  `search.Search` walks the bundle, filters on frontmatter and ranks by a
  weighted field match; `bundle.LoadGraph` builds the link graph the same way.
  Measured on a 918-concept bundle: search ~50ms, a graph query ~300ms, against
  13MB + 4.7MB of derived state that the caches used to cost. The point was
  never the megabytes — it was that a cache is a second source of truth. Every
  rule that once existed to stop it drifting (prune on delete, sync after a bulk
  write, open-existing rather than create, reconcile rather than replay) was a
  rule about the cache, and all of them are gone with it. Scanning is linear in
  bundle size, so this is the first design choice to revisit past roughly tens
  of thousands of concepts.
- **`pkg/bundle` is the one public package, and the CLI runs its code.** The
  module is `github.com/infrashift/okf-wiki` so other modules can import it
  (HALO parses bundles it downloads with it). It owns the `fs.FS` walk and the
  search ranking; `cli/internal/search` calls `Walk` and `Search` (imported as
  `okfbundle`, to tell it from `cli/internal/bundle`) and adds the filters,
  paging and output. `TestSearchMatchesThePublicPackage` pins that the two
  return the same hits. The walk rules (`SkipBundleDir`, `IsConceptFile`,
  `IsReservedBase`) live in `internal/config/walk.go`, and `bundle.SkipWalkDir`
  applies them to OS paths, so every walk agrees on which files are concepts.
  `pkg/` cannot import `cli/internal/`, which is why `config` and `graph` sit
  in the module's `internal/`. Keep the public API small, and when a consumer
  needs more of what the CLI does, move that code into the shared packages;
  never copy it. `Limits` must be positive: its zero value is an error, not
  "unbounded", and the CLI passes its own unbounded value. Go cannot use the
  CalVer tags as module versions (`v2026` would need a `/v2026` path suffix),
  so consumers pin a commit.
- Graph output is a function of the files, so it must not vary between runs.
  `graph.Graph` keys nodes in a map; anything whose result depends on visit
  order goes through `sortedIDs`, never `range g.nodes`. A capped `cluster`
  returned a different subset of a hub's neighbours on every run.
- Ranking is deliberately kept. The dominant agent pattern is search then read
  under a small result cap, so the caller needs the *best* few hits rather than
  the first few in directory order. `scoreConcept` weights title over tags over
  description over body, damps repeated body matches, and adds a coverage bonus
  for matching every term — the property BM25 saturation buys, obtained by
  rewarding coverage instead of damping frequency.
- Search snippets are plain text. The bleve implementation this replaces used the
  default `html` highlighter, whose formatter ran `html.EscapeString` over the
  text *surrounding* each match, so a snippet of a markdown concept came back
  containing `&amp;` and `&lt;`. That was corruption, not markup. Keep snippets
  as raw body text.
- CUE schemas enforce all frontmatter validation
- okfw carries no database: no search index, no graph store. Do not add one
  without revisiting the "computed from the files" rule above
- Reserved bundle filenames carry no concept frontmatter: `index.md` (directory listing; okfw maintains the ones it marked on every note change; root copy carries `okf_version`) and `log.md` (update history, generated from git)
- The Neovim plugin uses snacks.nvim for pickers (not telescope), and needs `plenary.job` at **runtime**, not only for tests
- The plugin's public API is checked by contract, not by a list: Test 6 of
  `test/integration_test.lua` reads every `okfw.x(` / `require("okfw").x` in
  `doc/okfw.txt`, the site, the README, `plugin/okfw.lua` and `lua/`, and
  requires each to exist. Do not reintroduce per-function
  `type(okfw.x) == "function"` checks — they never noticed a documented
  function that was gone. The suite stops at Test 4 when plenary is missing,
  so each test body is a plain `do … end` block
- `okfw mcp` serves an MCP stdio server (cli/cmd/okfw/mcp.go): five consolidated
  tools, advertised as `okfw_search`/`okfw_create`/`okfw_read`/`okfw_update`/
  `okfw_graph` (`read` and `search` are not distinctive names in a client that
  flattens across servers) with the bare names still dispatching. Compact JSON,
  no protocol dependency. `update` actions must stay at parity with the CLI
  writers — a claim that went unchecked long enough to become false, so
  `TestUpdateToolMatchesTheCLIWriters` now pins it, and the actions share the
  CLI's frontmatter mutators rather than reimplementing them. `read` takes
  `section`/`offset`/`limit` and caps at 200 lines rather than dumping a whole
  concept; `search` takes `kind`, `type`, `status`, `stale` and `offset`, and every
  hit carries `trust` (with `status`/`stale` only when they are the exception)
  so an agent can weigh it without opening it. `read` also takes a directory
  (`/`, `dir/`, `dir/index.md`, or a bare `dir` no concept answers to) and
  returns its `index.md`, contained by `bundleDirOf` against `..`, symlinks and
  dot-directories; `search` takes `dir` (`search.Options.Dir`, which starts the
  walk there) and a `tags` list. `create` sets `kind: issue`, `type`, `status`,
  `stale_after`, `resource` and `generated_by` through `bundle.Spec`'s `Type`,
  `Kind` and `Frontmatter` hook, inside the one write, after validating every
  value. `initialize` returns `mcpInstructions` plus the top-level directories;
  `TestMCPInstructionsStayShort` holds it to a byte budget, since it rides in
  the agent's context all session.
  `--read-only` (`mcpServer.readOnly`) serves only search/read/graph, with
  `mcpReadOnlyInstructions`, and refuses create/update under either name.
  The okfw-benchmark token runs put the tool definitions + instructions at
  60-80% of okfw's input tokens, and the write tools are nearly half the
  definitions; `TestMCPReadOnly` holds the saving to at least 35%.
  Every tool result is capped and says so (`truncated`, `next_offset`, `… N
  more`); `TestEveryMCPToolIsCappedAndSaysSo` is driven from the tool list so a
  tool added later cannot escape it, and exists because every other MCP test
  pushes toward returning more
- `okfw site` builds a static HTML site of the wiki with Astro + Starlight,
  run by **bun, which nothing else in okfw may need**: every bun invocation
  lives in `cli/internal/site` (`TestOnlySiteRunsBun`), and every site
  subcommand runs `site.Preflight` *before writing anything* — locate bun
  (`--bun` > `OKFW_BUN` > PATH; an explicit path never falls back), run
  `bun --version` under a timeout, require `MinBunVersion`, and fail with what
  was found, what is needed and how to fix it. `site down` must free the port
  even with bun gone: it falls back to stopping the PID in Astro's lockfile
  (`.astro/preview.json`) only after attributing it to this workdir
  (`/proc/<pid>/cwd` on Linux). The template (`cli/internal/site/template`,
  embedded, pinned by its `bun.lock`) is materialized into a workdir in the
  user cache dir, never in the bundle — v0.3 §3.2 counts every non-dot path
  under the root, so a `node_modules` there would be read by every OKF tool.
  The site is served by `astro preview`, not `astro dev`, because Starlight
  disables Pagefind under dev. Pages are generated from the same walk, concept
  rule and link resolution as every other command; slugs are set explicitly in
  frontmatter; past `sidebarConceptLimit` the sidebar lists directories only,
  since Starlight renders the sidebar into every page (N concepts × N pages).
  CI installs bun and sets `OKFW_REQUIRE_BUN`, so the real-build test cannot
  skip silently there.
  Mermaid fences are drawn **in the browser**: a remark plugin
  (`template/src/plugins/remark-mermaid.mjs`) wraps each one, keeping the fence
  in a `<details>` as the viewable source, and `src/scripts/mermaid.ts`
  imports `mermaid` only on a page that holds a diagram; its full-screen zoom
  viewer imports `@panzoom/panzoom` only when it opens, and never zooms in the
  page itself, where wheel and pinch must scroll. Do not move it to
  build time: Mermaid lays out text by measuring it in a browser, so every
  build-time renderer drives headless Chromium, a second runtime beside bun.
  The Go generator stays out of it; it changes only link destinations.
- `okfw install` writes the agent skill through `cli/internal/agentskill`, which
  owns the platform mechanics (SKILL.md placement, the managed
  CLAUDE.md/GEMINI.md/AGENTS.md block, namespaced by tool so it coexists with
  user content); `okfwskills` holds only the two templates.
  `TestSkillDocumentsEveryCommand` / `TestSkillPromisesOnlyRealCommands` check
  the skill against `rootCmd()` in both directions. The skill is written
  **dual-surface** — every step gives the CLI form and the MCP tool on the same
  line, since a trailing flat list of tool names lets a procedure drift to
  CLI-only flags an MCP agent cannot pass
- The OKF-family CLI writers use `bundle.GuardMutation`, not
  `ValidateGenerated`. The latter is unconditional, so `okfw set-lifecycle` on a
  malformed concept refused and the CLI had no way to repair a broken file —
  contradicting the write-path invariant above
- `cli/internal/bundle` owns its tests. Do not reintroduce the pass-through
  wrappers that used to sit in `cmd/okfw/main.go` (`slugify`, `noteFilename`,
  …): they existed only so `package main` tests could reach the package, which
  attributed the coverage to the wrong place
- `cue vet` on the schema alone type-checks it against no data instance and
  cannot catch a concept that violates `#Concept`. It is a syntax gate only; the
  real check is `internal/config/fixtures_test.go`, which validates the
  `cli/testdata/` corpus against the compiled schema

<!-- BEGIN okfw -->
## Project knowledge base (okfw)

agent-a4b454bcc50a241c2 keeps a local-first OKF wiki in `.okfw/`: markdown concepts with
YAML frontmatter, linked to each other. The files are the whole database —
search and the link graph are computed from them on demand, so there is no
index to build and nothing to sync. Each directory's `index.md` is generated
and gives a cheap overview before you open anything (OKF section 8).

- **Search before you derive.** `okfw search "<query>"` / `okfw_search`. The
  wiki holds what the code does not say — why things are built the way they
  are, what was considered and rejected, dependency and security findings,
  operational context, open work. Check it before explaining a design,
  assessing risk, or running an analysis someone may already have recorded and
  adjudicated.
- **Browse top-down.** Each directory's `index.md` lists its concepts with
  their descriptions (`okfw_read {"ref":"<dir>/"}` over MCP). Open only what fits.
- **Search before you write**, too, so a new concept links to what already
  exists instead of duplicating it.
- **Link actively** — `[Title](/dir/file.md)` from the wiki root; any other
  path is relative to the linking file. Links are what makes the wiki more
  than a folder.
- **One idea per concept**, with a one-sentence `description`.
- **Use `okfw move` / `okfw delete`, never `mv` / `rm`.** `move` repairs every
  link to the concept and its own relative links, and both keep the `index.md`
  listings current; the shell commands break the links and leave the listings
  stale.
- **`status` is the OKF lifecycle field** (`draft`/`stable`/`deprecated`), not
  task state. Mark superseded knowledge rather than deleting it, naming the
  replacement with `--superseded-by`; `okfw search --current` follows it.
- **Custom metadata goes in `x-<producer>-<name>` keys** — the schema is
  closed and rejects any other unrecognized key.
- Don't edit `index.md` or `log.md`; okfw generates them.

Results are capped and say so: `truncated`, or `… N more`, means you did not
see everything — raise the limit or page with `--offset`/`"offset"`.

`okfw mcp` serves all of this as MCP stdio tools named `okfw_*`.
<!-- END okfw -->
