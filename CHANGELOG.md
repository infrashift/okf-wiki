# Changelog

All notable changes to this project are documented here.

## v2026.12.1 — 2026-12-08

### Added
- **`okfw site` diagrams zoom, and download as SVG.** Under each drawn Mermaid diagram, **Zoom** (or a click on the diagram) opens a full-screen viewer: scroll or pinch to zoom, drag to pan, with **+**, **−** and **Reset** buttons and the `+`, `-` and `0` keys; `Esc` closes it. The diagram is vector, so it stays sharp at every zoom. **Download SVG** saves a standalone, well-formed `.svg` in Mermaid's light theme, which reads in any image viewer. Zoom stays out of the page itself, where a wheel or a pinch must scroll the page. The viewer uses `@panzoom/panzoom` (4.6.2, pinned in the template's `bun.lock`), which loads only when a viewer opens; the script every diagram page loads grows from about 2 KB to about 4 KB.

## v2026.12.0 — 2026-12-08

### Added
- **`okfw site` draws Mermaid diagrams.** A `mermaid` code block in a concept or an `index.md` listing now shows as a diagram, and **Diagram source** below it opens the definition, with Expressive Code's highlighting and copy button. The browser draws the diagram with the `mermaid` package (12.4.1), which the site bundles, so it works offline. Only a page with a diagram loads it; the loader on every other page is under 2 KB. The diagram follows the site's light or dark theme and is drawn again when the theme changes. A diagram with an error shows Mermaid's message and its source. Mermaid runs with `securityLevel: 'strict'`, because concept bodies can come from agents. Without JavaScript, the page shows the source as before. okfw does not render diagrams at build time: every such tool drives a headless Chromium, and `okfw site` needs only bun (ADR-0027).

## v2026.11.6 — 2026-11-25

### Fixed
- **The concept schema failed under CUE v0.18.** CUE v0.18.0 made the `explicitopen` experiment stable: from language v0.18, an embedded definition stays closed to its own fields. Every definition in the schema embedded `#Ext`, which held only the `x-` key pattern, so `cue vet` rejected every field the schema declared (`#Concept.title: field not allowed`, and so on). okfw itself was not affected, because it validates with the CUE v0.7 library. The `x-` pattern is now a hidden regular value, `_ext`, which has the same meaning in v0.7 and v0.18. Unknown keys are still refused and `x-` keys still pass, at the top level and in nested mappings. A test refuses an embedded definition in the schema, and CI pins the `cue` CLI to v0.18.0 instead of `@latest`.

### Changed
- **`okfw site` headings are one step smaller again.** On a wide screen, h1 is 29px (Starlight's default is 42px) and h2 is 24px (default 35px). Every level moves together, so each stays one step above the next.

## v2026.11.5 — 2026-11-25

### Added
- **Windows on x86_64 (experimental).** Each release now has `okfw-<version>-windows-amd64.zip`, which holds `bin\okfw.exe`, the man pages, LICENSE and README. It has an SPDX SBOM and is signed like the other archives. `SHA256SUMS` covers it. `make build-windows-amd64` builds it, and `make dist` needs `zip`. CI cross-compiles and vets okfw for Windows, but it does not run the tests there. The Installation page gives the PowerShell steps to install it, and Verifying Releases gives the steps to check it. Before this release, okfw did not compile for Windows: `okfw site` stopped its preview server with `syscall.Kill` and `/proc`. That code is now behind a build tag. On Windows it finds the server's command line through PowerShell (CIM), and a process it cannot identify is never stopped.

### Fixed
- **`okfw site` showed each concept's title twice.** Starlight shows the title above the metadata, and the body repeated it as its own `# heading`. okfw's templates start every concept with that heading. The site now drops a body's first heading when it is the same as the title. A different first heading is kept.
- **`okfw site` headings were too large**, so long titles wrapped. Each heading level is now one step smaller at each screen width. On a wide screen, h1 goes from 42px to 35px and h2 from 35px to 29px.

## v2026.11.4 — 2026-11-23

### Fixed
- **Neovim: `gf` on a bare frontmatter path opened the wrong file.** `follow_link` read a path-valued field such as `resource: notes/a.md` from the wiki root, the OKF v0.2 rule, while the CLI has followed v0.3 since v2026.11.0: a bare path resolves from the concept's directory, as a body link does. In a v0.3 bundle, `gf` could open a different file than `okfw backlinks` and `okfw move` use, or open a file the CLI does not count as a link. `gf` now follows the CLI's rule, root fallback included: a bundle that declares `okf_version` 0.2 or none still tries the wiki root for a bare path that names no file beside the concept.

### Deprecated
- **`--project` is deprecated in favor of `--path`.** `okfw create --project` (`-p`), `okfw search --project` and `okfw set-project` still work. They now print a warning and are left out of `--help`, the man pages and the agent skill. The MCP server no longer advertises `project` (search and create) or the `set_project` action; it still honours them for older clients. That makes the per-turn context 170 bytes smaller (read-write 6,587 → 6,417 bytes; read-only 3,790 → 3,720). `project` dates from okfw's single global `~/okfw` wiki, where it told repositories apart. Each repository now has its own wiki, and a directory does the same job in a form every OKF tool reads, where `x-okfw-project` means nothing outside okfw. To refile a concept, run `okfw move <ref> <dir>/`, which repairs the links to it. Concepts that already carry `x-okfw-project` keep it, and search hits still show it. The Neovim plugin takes `--path` / `opts.path`, and its project features warn once per session.

### Added
- **A generated CLI Flags page** on the docs site lists every command's flags with their values and defaults. It is built from the command tree, the same source as `--help` and the man pages (`make docs-flags`), and a test fails when it is stale. The hand-written tables it replaces had drifted: `okfw export` and `okfw man` had no entry, the `okfw site` and `okfw graph-query cluster` flags were listed on the wrong command, and 30 rows only restated `--help`.

### Changed
- **Clearer flag help.** Many flags' help text now gives the accepted values and the default. `add-source --last-modified` no longer says "ISO 8601 datetime" (it also takes a date), `validate --okf` names what it checks, and `daily --date` says it defaults to today. A test holds every flag's help to one style.

### Documentation
- **The docs site and okf-wiki's own wiki follow ASD-STE100.** A lexiscope scan of the docs site went from 145 errors and 728 warnings to none, and `make docs-style` keeps the docs and the wiki at zero. The rewrite also corrected stale pages: CLI Commands gave the v0.2 rule for a bare frontmatter path, and Note Format named the wrong version for the v0.2 fallback.
- **okf-wiki keeps its own OKF wiki** in `.okfw/`: 25 ADRs that record why okfw is built the way it is, and issues for the open work.

## v2026.11.3 — 2026-11-23

### Fixed
- **`okfw mcp --read-only` made Claude Sonnet 5.5 drop correct answers.** It found the right concept, often ranked first, then submitted no answer at all, in 7 of 108 benchmark tasks (101 of 108 correct, against 106 on the read-write server). The write guidance that read-only mode drops was the only place its instructions showed what a concept path looks like (`/dir/file.md`). The read-only instructions now name the path form. In the okfw-benchmark rerun, read-only Sonnet answered 107 of 108 correctly, with no empty answer in 168 tasks; Haiku 5.5 stayed at 108 of 108. The read-only server's per-turn cost is now 42% below the read-write one's, against 45% before.

### Changed
- **The search guidance says trust ranks hits but never rules one out.** Every hit carries `trust`, and nearly every concept is `unverified`; okfw said only "weigh each hit by trust". The MCP instructions, the `okfw_search` description and the agent skill now add that an unverified hit that answers the question is the answer. The benchmark could not show that this sentence changes accuracy on its own, but it is what okfw means.

## v2026.11.2 — 2026-11-23

### Added
- **`okfw mcp --read-only`** serves only the search, read and graph tools, with instructions to match, for an agent that only looks things up. It cuts the context the server costs on every turn by about 45% (6.4 KB → 3.5 KB). A benchmark of agents answering questions over OKF bundles (Claude Sonnet 5.5 and Haiku 5.5) measured that fixed cost at 60–80% of okfw's input tokens. In the same benchmark, okfw was already 23–28% cheaper per correct answer than the OKF reference implementation's tools. `okfw_create` and `okfw_update` are refused on a read-only server.

### Fixed
- **`okfw graph` and `okfw export` reach every concept.** Without `--start`, they searched outward from the most connected concept and never left its group of linked concepts. A concept that links to nothing, and that nothing links to, never appeared at any `--limit`, and `okfw export` dropped it without a word, though the help promised "all concepts in a directory". Both now continue with the most connected concept not yet shown until `--limit` is reached; the default view is unchanged. Both also say how many concepts `--limit` left out.

### Changed
- **`okfw search --json` is half the size**, and now prints the same hit the MCP search tool returns. It is a compact array of `{id, title, path, kind, type, project, tags, snippet, trust, status, stale, superseded_by, replaces}`. Empty fields are left out; `status` appears only when it isn't `stable`, and `stale` only when it is `true`. **Breaking for scripts:** `file_path` (absolute) is replaced by `path` (relative to `.okfw/`; every command accepts it), and `score`, `description` and `stale_after` are gone. Agents that follow okfw's skill use this form, and paid about 2,900 tokens per search where the MCP tool costs about 1,400. The Neovim plugin resolves `path` itself, and its new `entry_file(hit)` does the same for scripts.

## v2026.11.1 — 2026-11-23

### Fixed
- **`okfw validate --okf` passed a bundle whose root `index.md` frontmatter does not parse.** The unknown-key warning added in v2026.11.0 swallowed the parse failure. It is a conformance violation again (OKF v0.3 §11.1).
- **An empty frontmatter block (`---` then `---`) failed conformance.** okfw read it as unclosed. It is a closed block with no `type`, so not a concept (§3.2), and validate only warns about it.
- **`okfw validate --okf` is twice as fast again** (1.57 s → 0.89 s on 10,000 concepts). v2026.11.0's duplicate-key check parsed every file's YAML a second time, and strict validation parsed it five times. Both now parse once.
- **Search and listing are about 15% faster** (10,000 concepts: 846 → 706 ms, 847 → 758 ms). The check that keeps reads inside the bundle resolved every path component on every file it opened. It now caches the answer per directory.

These were found by benchmarking okfw against the OKF v0.3 reference implementation. okfw now gives the expected verdict on all 36 of its conformance fixtures.

## v2026.11.0 — 2026-11-23

### Added — man pages, macOS, zmake
- **Man pages.** `okfw man` writes okfw(1) and one page per subcommand, such as okfw-search(1), generated from the commands themselves. They go to `~/.local/share/man/man1` by default. `make install` installs them beside the binary under `PREFIX`, and release archives ship them in `share/man/man1`.
- **macOS on Apple silicon.** Releases cover `linux-amd64`, `linux-arm64` and `darwin-arm64`, via `make build-darwin-arm64`. The macOS binary is signed with the project's cosign key but is not notarized by Apple.
- **A `ZMakefile` for [zmake](https://github.com/infrashift/zmake)** holds the Makefile's tasks in zmake's modern syntax. A test keeps the two task lists equal, and CI's `make zmake-check` dry-runs every task under both tools and compares the recipes.

### Changed — release archives
- **A release archive unpacks to `bin/okfw` and `share/man/man1/`**, not a top-level `okfw`, and is named `okfw-<version>-<platform>.tar.gz`. Install with `cp -R okfw-<version>-<platform>/bin okfw-<version>-<platform>/share ~/.local/`. `make install` now copies to `$(PREFIX)/bin`, with `PREFIX` defaulting to `$GOPATH`, instead of moving `bin/okfw`.

### Changed (breaking) — okfw's keys move to `x-okfw-*`
- **okfw's own frontmatter keys are renamed into OKF v0.3's extension namespace:** `id`, `kind`, `project`, `parent`, `created` and `timestamp` become `x-okfw-id`, `x-okfw-kind`, `x-okfw-project`, `x-okfw-parent`, `x-okfw-created` and `x-okfw-timestamp`. OKF v0.3 §4.1 promises that no future version will define a key starting with `x-`, and asks producers to name their keys `x-<producer>-<name>`. Before, okfw's bare keys could collide with a future spec, and `timestamp` already did: OKF v0.1 defined it as the generation time. **Run `okfw migrate`.** It renames the keys in place, values and quoting unchanged, in every concept okfw wrote, and leaves another tool's bare `id` alone. okfw still reads the old names, and `okfw validate` reports them until you migrate. Any okfw edit of a concept also renames its keys. The Neovim plugin reads both spellings.

### Changed (breaking) — OKF v0.3
okfw now targets [OKF v0.3](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md). The spec has moved: the `knowledge-catalog/okf/SPEC.md` copy is frozen at v0.2. **Run `okfw migrate`** on an existing bundle, then `okfw set-bundle-meta --description "…"`. The [migration guide](https://infrashift.github.io/okf-wiki/reference/migrating-to-okf-v0-3/) has the details, and a new page, [OKF v0.3 and OKF Wiki: where we differ](https://infrashift.github.io/okf-wiki/reference/okf-divergences/), explains where okfw is stricter than the spec, why, and what it costs.
- **A bare frontmatter path resolves from the concept's directory, not the bundle root** (v0.3 §6.2, a breaking change in the spec). Body links and path fields now follow one rule. In a bundle still declaring `okf_version` 0.2 or none, a bare path that names nothing locally is tried from the root, the compatibility fallback §12.1 allows. `okfw migrate` gives those paths a leading `/` and then declares 0.3. okfw's writers now spell in-bundle paths with a leading `/`.
- **The trust tier counts only current reviews** (§5.3). A `verified` event counts only if its `at` is at or after `generated.at`, and one without both `by` and `at` is ignored. A concept rewritten after its last human review now reads as unverified until someone checks it again.
- **`generated.at` no longer mirrors `timestamp`.** v0.3 makes it the last *meaningful* change to the content. Tag, lifecycle, source and verify edits, and the link repair `okfw move` does, now move only `timestamp`, so they no longer invalidate a review. `okfw set-generated` sets `generated.at` (new `--at`, default now). A body rewrite through the MCP `append`/`set_body` actions moves it too.
- **A bare date is a valid timestamp again** (§5), meaning the start of that day in UTC. `okfw validate` accepts it and `okfw migrate` no longer rewrites it. A `stale_after` that cannot be parsed now reads as stale, never as fresh.
- **The export scratch directory is `.ephemeral/`.** v0.3 leaves only dot-named paths outside a bundle, so other OKF tools read every copy in `ephemeral/` as a second concept. `okfw migrate` removes the old directory.
- **`okfw validate --all` requires a bundle `title` and `description`** in the root `index.md`. `okfw init` sets the title from the project directory.

### Added
- **`okfw site`: a browsable, searchable HTML site of the wiki.** `okfw site up` builds the site with Astro and Starlight and serves it in the background, and `okfw site down` stops it and frees the port. `okfw site build [--out DIR]` only builds it, and `okfw site status` reports what it found. Every concept is a page showing its type, tags, trust tier, lifecycle and staleness, a banner on a deprecated concept linking its replacement, and its provenance and backlinks. Every directory is a page. Pagefind gives full-text search with type and tag filters.
  - The site needs bun 1.2 or later, and okfw itself does not. Each site command checks bun before it writes anything. It reports a missing, non-executable, failing, hung or too-old bun with the fix (`--bun`, `OKFW_BUN`, https://bun.sh). `site down` frees the port even if bun has gone away.
  - The build lives in the user cache directory, never in the bundle.
- **Docs: `make docs-dev-up` / `make docs-dev-down`** start the docs dev server in the background and stop it, freeing the port. They replace `make docs-dev`. `make docs-build` builds the site; Starlight's search works only on a build. The docs site moved to Astro 7 and Starlight 0.41.

### Added — OKF v0.3
- **`superseded_by`** (§5.4) names a deprecated concept's replacement: `okfw set-lifecycle <ref> deprecated --superseded-by <new>`, or `superseded_by` on the MCP `set_lifecycle` action. It is a link, so `okfw move` keeps it pointing at the replacement and `okfw delete` reports it.
- **`okfw search --current`** and MCP `current` drop deprecated concepts and concepts with an unknown status. They replace a deprecated hit with its `superseded_by`.
- **Bundle metadata** (§8.1): `okfw init --title/--description/--license` and `okfw set-bundle-meta`. Regenerating `index.md` keeps the root frontmatter byte for byte. The MCP server tells every agent the bundle's title and description.
- **Extension keys `x-<producer>-<name>`** (§4.1) are accepted at every level of the closed schema. Use them for custom metadata. The old `x:` block still works.
- **`team:` and other actor schemes** (§7) are accepted as non-human. okfw still refuses a near miss of `human:`, such as `humna:`, which would silently demote a review.
- **`okfw validate --okf <dir>` works on any directory**, with or without a `.okfw`. It reports duplicate keys as violations. It warns about a `.md` file with no `type`, which is not a concept (§3.2), and about a path that resolves only through the v0.2 fallback.
- The four example bundles from the OKF repository are part of the test suite. okfw must find them conformant and fully linked.

### Fixed — OKF v0.3
- **A bare concept ID names the file at the bundle root.** `okfw backlinks target` refused, as ambiguous, a bundle with both `target.md` and `paths/target.md`. The legacy `<id>.md` filename match took every `target.md` in the bundle. It now applies only to a reference shaped like an okfw id. Found by the okfw-benchmark semantics fixtures.
- **A `.md` file with no `type` is not a concept** (§3.2). A `README.md` in a bundle no longer appears in search, the graph or the listings, and no longer fails `validate`.
- **Duplicate frontmatter keys are refused** (§4). yaml.v3 kept the last one silently.
- **A scalar `tags` is one tag, and a single `sources` mapping is a one-item list** (§11.2). Before, both read as empty.
- **Walks no longer follow a symbolic link out of the bundle** (§3.2). `pkg/bundle.DirFS` gives the same guarantee to a program reading a bundle from disk.

### Added
- **A public Go package reads bundles: `github.com/infrashift/okf-wiki/pkg/bundle`.** `Load` and `Walk` read a bundle from any `fs.FS`, such as one extracted in memory from an archive, with every read bounded: a file-size limit, a file-count limit, and no path outside the bundle. `Parse` reads one concept (id, title, type, description, tags, lifecycle status and body) as leniently as every okfw read does, `Validate` applies the strict check of `okfw validate`, and `Search` ranks as `okfw search` does. The CLI runs the same walk and ranking, so the two cannot disagree. A program that consumed bundles had to reimplement the format, because the parser was internal to the CLI.

### Changed
- **The Go module is `github.com/infrashift/okf-wiki`.** It was `okfw`, which `go get` cannot fetch. The version stamp's `-ldflags -X` path is now `github.com/infrashift/okf-wiki/internal/config.version`, and the concept model and link graph moved from `cli/internal/` to `internal/`. The CLI's commands, output and on-disk format are unchanged.

## v2026.10.2 — 2026-10-28

### Added
- **The MCP server sends the wiki's conventions on connect.** `initialize` now returns MCP `instructions`: search before deriving, browse listings top-down, one idea per concept with a description and a link, `status` is lifecycle, never edit `index.md`. They end with the wiki's top-level directories. Every MCP client gets them, including one that `okfw install` never set up.
- **`okfw_read` opens directory listings.** `{"ref":"/"}` returns the root `index.md`, and `{"ref":"issues/"}` that directory's listing, with `section`, `offset` and `limit` as for a concept. OKF section 8's progressive-disclosure layer was out of reach over MCP: every ref had to name a concept. A ref cannot leave the bundle through `..` or a symlink.
- **`okfw_create` writes a concept's metadata in the same write.** New fields: `kind: issue`, `type`, `status`, `stale_after`, `resource` and `generated_by`. An issue with its lifecycle and author took one create and four updates, and a failure part-way left a half-described concept on disk. Every value is now checked before anything is written. The CLI gains `okfw create --kind issue` and `--type`. `--kind issue` writes an issue without the template's body.
- **`okfw remove-tags` and the MCP `remove_tags` action.** Nothing could remove a tag except a hand edit, so closing an issue (`open` → `resolved`) meant editing YAML.
- **Search can be held to one directory.** `okfw search --path issues` and the MCP `dir` parameter walk only that subdirectory. The MCP search also takes `tags`, a list that must all match, as the CLI's repeatable `--tag` does.
- **CI builds the devcontainer on x86_64 as well as arm64.** The devcontainer workflow ran only on an arm64 runner. It now builds natively on both, with the same checks on each: the binaries run, and ssh commands, scp and sftp work.

## v2026.10.1 — 2026-10-23

### Added
- **The devcontainer and e2e image build on arm64 (aarch64) as well as x86_64.** Neovim, shfmt, tree-sitter and StyLua were downloaded as x86_64 binaries whatever the host. Each download now follows `uname -m` and maps it to the project's own asset name, and an unsupported architecture fails the build with a clear message. A CI job builds the image natively on an arm64 runner whenever something the image is built from changes, then runs its binaries and checks SSH, scp and sftp.
- **Releases can be verified end to end.** The release key's public half is committed as `release/cosign.pub`, and the documentation site has a [Verifying Releases](https://infrashift.github.io/okf-wiki/reference/verifying-releases/) page. It shows how to check the downloaded key against that copy and a published fingerprint, then the signatures, the checksums and the binary's recorded commit. A [Releasing](https://infrashift.github.io/okf-wiki/reference/releasing/) page records how a release is cut, signed and published. The installation docs lead with downloading a release.

### Fixed
- **The devcontainer runs commands given to `ssh`, so `scp` and `sftp` work.** Every connection was forced into the tmux session, so `ssh host <cmd>` attached to tmux instead of running the command, and `scp` and `sftp` failed. Only an interactive login attaches now, and a command runs with `~/.local/bin` (okfw) on `PATH`.
- **`okfw validate --all`/`--okf` judge a path the same however it is spelled.** With a trailing slash (`validate --okf .okfw/`), the bundle root went unrecognised, so `ephemeral/` was walked, and every export copy there was reported as a duplicate id. The root `index.md` was also refused the `okf_version` frontmatter only it may carry. Checking a subdirectory (`validate --okf .okfw/projects`) resolved links from that directory instead of the bundle root, so a valid bare frontmatter path such as `resource: archive/x.md` was reported broken; a relative path argument lost relative body-link resolution the same way. Links and the root `index.md` are now judged against the bundle the path belongs to.
- **Neovim: `:OkfwSearch! <query>` starts the live search from the query.** It opened an empty prompt.
- **Neovim: `:OkfwSearch` without snacks.nvim applies `--type`, `--kind`, `--status` and `--stale`.** `okfw.search()` passed only `--project` and `--tag`, so a filtered search returned every match. It now takes `type`, `kind`, `status` and `stale` options.
- **Neovim: `:OkfwTemplate --project X` with no template name keeps the project,** and without snacks.nvim it prompts for a template name instead of failing.
- **Neovim: `:OkfwDelete` and `:OkfwMove` take an id or OKF concept ID, as the CLI does.** They expanded the argument as a file path, so an id named a file that did not exist.
- **Neovim: `:OkfwSearch --type` no longer completes kind values.** `type` is free-form, and OKF registers no values to offer. `:OkfwGraph`'s description says it shows Mermaid, not a tree. The `okfw.telescope` stub, which pointed at a module that never existed, is gone.
- **The documentation matches the implementation again.** The CLI reference, quick start, note format, project structure, Neovim pages, `:help okfw`, the tutorial and the agent skills were checked against the binary, the plugin and the Makefile, and corrected where they had drifted. Corrections include:
  - Frontmatter paths: a bare path resolves from the bundle root.
  - `okfw graph`: `okfw graph .` fails from the project root.
  - `:OkfwNote`: it prompts for its title.
  - `:OkfwDailyList`: it shows the last 14 days.
  - `bin/okfw`: the build output path.
  - `okfw --version`: now documented.
  - MCP: the tool parameters and limits.

## v2026.10.0 — 2026-10-23

The first tagged release. Versions are CalVer from here on (`vYYYY.M.N`); the dated sections below predate tagging.

### Changed (breaking)
- **Every OKF timestamp is now an ISO 8601 datetime with an explicit offset**, following the spec's 2026-08-21 revision (§5). `stale_after`, `sources[].last_modified` and `usage_window` were bare `YYYY-MM-DD` dates; a bare date names a different instant in every timezone, so the same bundle could be stale in one office and fresh in another. `okfw validate` now rejects bare dates and offset-less datetimes in every timestamp field (`#ISOTime` used to accept anything after the seconds), whether quoted or not. Staleness is `now >= stale_after` compared as instants, and the one implementation (`config.IsStale`) replaces two that disagreed — `search --stale` never reported a spec-form value, and was a day off east of UTC. The writers (`set-stale-after`, `add-source`, and the MCP actions) accept a bare date and store midnight UTC. **Run `okfw migrate`** to upgrade bare dates already in a bundle; it reports, rather than guesses at, any timestamp it cannot repair.

### Added
- **`make build-linux-amd64` and `make build-linux-arm64` build okfw for Linux x86_64 and aarch64 from any host, and `make dist` packages both.** okfw is pure Go, so cross-compiling needs no toolchain beyond Go. `make dist` writes `dist/okfw-<version>-linux-<arch>.tar.gz` (binary, LICENSE, README) and a `SHA256SUMS`; `<version>` is the tag on HEAD, else the short commit.
- **`okfw --version`.** `make` stamps the version from the git tag into the binary, and the MCP server's `serverInfo` reports the same value instead of a hard-coded `0.2.0` that never changed and read like the OKF version. Releases are CalVer tags, `vYYYY.M.N`. A build past a tag reports `<tag>-<n>-g<commit>`, an untagged one the short commit, and a plain `go build` the pseudo-version Go recorded from git.
- **`make dist` ships an SBOM, and `make sign` signs the distribution.** Each tarball gets an SPDX SBOM of the binary it carries, made by syft from the module list Go records in the binary, with `SHA256SUMS.sbom` over the SBOMs. `make sign` signs every file in `dist/` with cosign, writing a `.sigstore.json` bundle beside each, copying the public key in as `cosign.pub`, and verifying the result. Signing is optional and offline: it uses a signing config naming no transparency log, so nothing reaches the public Rekor log, which cosign v3 writes to by default. `make signing-key` makes an ECDSA P-256 key pair at `~/.config/cosign/okfw.{key,pub}`, outside the repository so no build context picks it up. `COSIGN_KEY` takes your own key (its public half is derived when `COSIGN_PUB` is not given), and `make verify-signatures` re-checks `dist/`. Ed25519 is not offered: cosign imports such a key but cannot sign a blob with it.

### Changed
- **Build output goes to `bin/`.** `make build` writes `bin/okfw` rather than `./okfw` in the repository root, and `make clean` removes `bin/` and `dist/`. Delete a stale `./okfw` left by an earlier build.
- **Search results say how far to trust each hit.** Every result carries its OKF trust tier (`trust`: `unverified`, `machine-confirmed` or `human-reviewed`) and whether its `stale_after` has passed (`stale`). Before, a deprecated, stale or never-reviewed concept looked exactly like the reviewed, current answer until it was opened. The CLI text output adds a `Trust:` line, naming `draft`/`deprecated` and `stale since …` only when they apply. `--json` gains `trust` and `stale`. MCP `okfw_search` returns `trust` on every hit and `status`/`stale` only when they are the exception. The Neovim picker badges hits `(reviewed)`, `(draft)`, `(deprecated)` and `(stale)`.

### Fixed
- **Path-valued frontmatter fields are links.** OKF §5.1 says a source naming another concept "already exists in the bundle graph", but okfw read only body links. A `sources[].resource`, `resource`, `computation`, `executor.resource` or `attester.resource` naming a concept was missing from backlinks, the graph and `delete`'s inbound report. Worse, `okfw move` left it pointing at the old path, silently breaking the edge. They are now edges everywhere body links are. `move` rewrites them at both ends in place, keeping comments, quoting and any `#fragment`. `export` retargets them, and `validate --okf` warns on a broken one, naming the field. A path starting `./` or `../` resolves from the concept's directory, and any other path from the bundle root, bare ones included. §6.2 leaves the base unstated, and this is the only reading under which the spec's Appendix A example and every path in the upstream `acme_retail` bundle resolve (upstream issues #245 and #408). URLs, scope descriptors and non-markdown files are not edges.
- **`follow_link()` is documented.** It is what `gf` runs in a concept buffer, and it also follows a frontmatter path under the cursor, by the CLI's rule for one. It now has entries in `:help okfw` and the site's API reference.
- **A misspelt actor can no longer demote a human review.** The trust tier keys on the exact prefix `human:`, and `generated.by` and `verified[].by` accepted any non-empty string, so `Human:ryan`, `humna:ryan` or a bare `ryan` recorded a review that read back as machine-confirmed, without a word. `okfw validate` now holds both fields to the OKF §7 convention (`human:<id>`, `process:<id>` or `<producer>/<version>`) and names the field and value that fail, where the schema alone said "empty disjunction". `verify`, `set-generated` and their MCP actions refuse a malformed `--by`, with a hint when it is a capitalised `human:`. `sources[].author` stays free-form, because the spec's own examples use `team:` there. Every `by` in the upstream reference bundles already conforms.
- **A citation can no longer resolve to the wrong source, or to none.** `sources[].id` is the join key for `[^id]` footnotes, but nothing stopped two entries sharing one, so a citation was attributable to either. That was the silent misattribution keyed labels exist to prevent. `okfw validate` now rejects a shared id, compared case-insensitively because markdown matches footnote labels that way, and `add-source` refuses to create one. Validation also rejects a `[^label]` that matches neither a source nor a `[^label]:` definition: a claim that cites nothing, which markdown renders as literal text. Ordinary footnotes with their own definitions still pass, and footnote syntax inside code is ignored.
- **MCP `append` and `set_body` are held to the write guard.** They passed the frontmatter guard content whose body had already changed, so the guard compared the new body against itself and could never refuse it. The `update` tool now checks every action against the concept as read.
- **A concept with certain non-ASCII text no longer crashes `okfw search`.** The snippet located its match in a lowercased copy of the body and used that byte offset to slice the original, but lowering changes the byte length of some characters (`Ⱥ` grows, `İ` and the Kelvin sign shrink). Enough of a growing one pushed the offset past the end of the body and panicked the whole search — every MCP search too, which reported an internal error — and a shrinking one put the window short of the match. Snippets are also cut on character boundaries now, where a cut through `é` or `日` produced invalid UTF-8 that JSON turned into `�`, and the text output no longer wraps a snippet that already marks its cuts in a second `...`.
- **okfw can hold an OKF Attested Computation concept.** The closed schema rejected `runtime`, `parameters`, `computation`, `executor` and `attester`, so even the spec's own §10 example failed `okfw validate`, and `x:` cannot carry spec-defined keys. They are now declared and typed, and `type: Attested Computation` requires `runtime` as §10.2 says. okfw still runs and attests nothing.
- **`okfw log` logs the bundle, newest first.** It ran `git log` over the whole repository, so `README.md` and `docs/` appeared in the bundle's log under links like `/.okfw/x.md` that resolve to nothing, and it ordered dates by commit order, which rebases and cherry-picks break — §9 requires newest first. It is now scoped to the bundle (or to the directory given, which gets its own `log.md`), sorts dates, records moves as **Move** and deletions as **Removal** (with no link to the file that no longer exists, rather than **Deprecation**), escapes brackets in commit subjects, and keeps non-ASCII paths readable.
- **`okfw validate --okf` checks what OKF §11 asks and nothing else.** It now checks every `index.md` against §8 (frontmatter only at the bundle root, and only `okf_version`) and every `log.md` against §9 (`## YYYY-MM-DD` headings, newest first), which it never did. It no longer reports a concept with a wrongly-typed optional field as unparseable, no longer warns about a missing `okf_version` (a MAY), and reports a declared version other than 0.2 as checked best-effort. A directory named `ephemeral` below the bundle root is no longer skipped by every command — only the root's is okfw's. okfw's grouped listings end each group with plain text rather than a non-link bullet, so they pass the same check.
- **Concepts no longer vanish from search, the graph and the listings over one bad field or a missing `id`.** Reads decoded frontmatter strictly, so `tags: foo` or an unparseable `created` dropped the whole concept, and every read path skipped concepts without an okfw `id` — a bundle okfw did not write searched as empty and `okfw graph` reported "no valid concepts found". Reads are now lenient (validation and writes are as strict as before), and a concept without an `id` is identified by its OKF concept ID, its path minus `.md`, which every command that takes a concept reference accepts. Building the link graph also opens each file once instead of twice.
- **Links are read by the markdown grammar, not a regular expression.** `okfw move` rewrote link-shaped text inside fenced code and inline code — silently editing examples — while missing links with a title (`[t](x.md "T")`), angle-bracketed destinations, reference definitions (`[r]: x.md`), percent-encoded paths and `.MD`; those broke on every move and were invisible to backlinks, the graph and delete's inbound report. A bundle-absolute link from a concept to itself now follows it when it moves. A link that climbs out of the bundle (`../../x.md` from the root) resolves to nothing instead of being read from outside it.
- **The Neovim plugin works against the current CLI again.** Every `:w` on a concept ran the removed `okfw index` and warned "failed to index"; it now refreshes the `index.md` listings with the new `okfw index-md --no-adopt`, so a title edited by hand reaches them. `:OkfwIndex` runs `okfw index-md`. `<localleader>a` and `<localleader>v` called `add_tags` and `validate` after both had been deleted; they are back, on the CLI's `add-tags` and `validate`. The todo status picker is gone with the todo kind. `preview_by_id` ran a one-result search and looked for the id inside it; it now resolves the id (or an OKF concept ID) directly.
- **okfw no longer deletes or overwrites `index.md` files it did not write.** Every listing okfw generates now carries an `<!-- okfw:generated … -->` marker, and only marked listings are rewritten on each change or pruned when their directory empties. Previously a single `okfw create` replaced a hand-written root listing (rewriting its `okf_version`), and deleted any `index.md` — and the emptied directory — wherever no okfw concept lived. Listings written by an earlier okfw carry no marker: `okfw migrate` or `okfw index-md` adopts them. Listings are also no longer rewritten when already current, and entries now escape `[`/`]` in titles, percent-encode awkward filenames, and keep descriptions on one line.
- **Edits keep a CRLF concept CRLF.** Every frontmatter writer (`set-lifecycle`, `add-tags`, `verify`, …, and their MCP actions) rewrote the block as LF between a CRLF closing delimiter and a CRLF body, and MCP `append` and `set_body` wrote their text as LF too, so a concept saved on Windows came back with mixed line endings. Each writer now uses the line ending the file already has. `set_body` also finds the frontmatter with the strict splitter the other writers use, rather than the first `\n---` in the file.
- **A duplicated `id` is reported and no longer resolved to an arbitrary copy.** Copying a concept as a template keeps its `id`, and lookup stopped at the first file declaring it, so `okfw set-lifecycle <id>` (and every other command or MCP action taking an id) edited whichever copy the walk reached first. Lookup now refuses such an id and names every copy; a path still selects one. `okfw validate --all` reports each duplicated `id` with its files and fails. Lookup by id now always walks the whole bundle, but parses only files whose bytes contain the reference: on 3,000 concepts a full-id lookup takes a flat ~42ms, where it took 4–100ms depending on where the concept sat.
- **`graph-query dangling` reports links to deleted concepts.** A body link to a missing file was dropped before it became a graph edge, so `dangling` (CLI and MCP) only ever saw `parent` references — never the links `okfw delete` leaves behind, which is the dangling link okfw actually produces. Such a link is now an edge to the target's OKF concept ID: `dangling` lists it, with the source's path rather than its id in the text output, and `backlinks notes/gone` finds what still points at a deleted concept in any directory (a path reference used to fail with "file not found"). Links to files that exist but are not concepts are not reported. `--json` node records now list these targets in `Links`.
- **MCP `read` with `section` is capped, and finds real headings.** A section read returned the whole section however long it ran — the one read path the 200-line cap skipped. It now pages like a whole-file read: `offset` counts from the heading, and the marker says `continue with section:"…", offset:N`. Any `# ` line counted as a heading, so a shell comment in a fenced code block ended the section it sat in, and a YAML comment in the frontmatter could match; only body headings outside code blocks count now, closing `#`s included.
- **`cluster` says what its limit withheld.** The walk stopped at `limit`, so the MCP action reported the capped count as `total` and never set `truncated`, and `okfw graph-query cluster` gave no hint. Both now walk everything in reach and cap afterwards; the CLI's JSON gains `total` and `truncated`, and its text output ends `… N more in reach — raise --limit`.
- **Graph output is the same on every run.** Children and backlinks were indexed in Go's randomised map order, so a capped `okfw graph-query cluster` (and the MCP `cluster` action) returned a different subset of a well-linked concept's neighbours each time — 8 different answers in 8 runs on a 3,000-concept bundle — and `okfw graph` with no `--start` picked among equally connected concepts at random. Neighbours are now visited in id order, ties go to the lowest id, and the ASCII tree labels a mutual link `→` every time rather than whichever of its two entries an unstable sort kept.
- **CI runs the Neovim plugin suite**, at Neovim 0.9.5 (the plugin's floor) and 0.11.4. Only luacheck ran before, and it cannot see the plugin calling a command or flag the CLI has dropped — the break `okfw index` caused on save. The suite now runs under `nvim -l`: under `-c "luafile ..."`, an uncaught Lua error left headless nvim waiting for input, so a crash would have hung the job rather than failed it.

### Removed (breaking)
- **graphy is decommissioned.** The code knowledge-graph binary (`cli/cmd/graphy`, `cli/internal/graphy`), its `build-graphy`/`install-graphy`/`graphy-e2e` make targets, its Containerfile stages and the `graphy-e2e.sh` gate are gone, and the build is pure Go again — tree-sitter, bbolt, gonum and hcl left `go.mod`. The okfw surface that existed only to serve it went with it:
  - the `graphy:` frontmatter extension block and `kind: code` are no longer in the concept schema, so concepts written by `graphy export okfw` now fail `okfw validate`. Delete the exported directory (`.okfw/graphy/` by default) rather than migrating it; it was generated from source and carries nothing hand-written.
  - `okfw search --node-id`, and the MCP `okfw_search` `node_id` argument, result field and `kind: "code"` filter.
  - `agentskill`'s after-edit hook support, which only graphy used.

## 2026-07-25

### Changed (breaking)
- **okfw now targets OKF v0.2** (released 2026-07-24). The bundle-root `index.md` declares `okf_version: "0.2"`. Three optional metadata families are implemented, each with a CLI writer:
  - **Lifecycle** (spec §5.4–5.5): `status` (`draft`/`stable`/`deprecated`; absent means `stable`) and `stale_after`, an absolute date — a concept is stale once today is on or after it. `okfw set-lifecycle`, `okfw set-stale-after`, `okfw search --status`, `okfw search --stale`.
  - **Trust** (§5.2–5.3): `generated{by,at}` and `verified[]{by,at}`, with trust tiers derived from `verified` keyed strictly on the `human:` actor prefix. `okfw verify`, `okfw set-generated`. A bare `verified` mapping is read as a one-element list, as the spec requires.
  - **Provenance** (§5.1): `sources[]` (with `resource` required per entry) plus a sibling `usage_window`. `okfw add-source`. `sources[].id` is the join key for `[^id]` body footnotes.
  - Also new: `okfw set-resource` finally writes the `resource` field, which had been modelled and documented but unsettable.
  - Attested Computation (§10) is deliberately not implemented — the spec still defers its receipt formats, attester ABI, and sandboxing.
- **`okfw graph` now documents what it actually emits.** It has always printed Mermaid, while its help promised an ASCII tree. The help is corrected, and the previously-unreachable tree renderer is available as `okfw graph --ascii`.
- **The search index gained `status`/`stale_after` and lost the four todo fields.** Run `rm -rf .okfw/.index && okfw index .okfw` so the new fields become searchable.

### Removed (breaking)
- **Task tracking is gone.** OKF v0.2 spec'd `status` as the lifecycle field, and okfw was using it for todo progress (`open`/`in_progress`/`closed`). Rather than namespace around the collision, the feature was removed: okfw is a knowledge format, not a task tracker.
  - Removed frontmatter: `status` (in its todo sense), `due`, `completed`, `priority`, and `kind: todo`
  - Removed commands: `okfw todo`, `okfw todos`, `okfw todo-list`, `okfw set-status`
  - Removed flags: `okfw search --priority`, `--due-before`, `--due-after` (`--status` survives with its OKF lifecycle meaning)
  - Removed elsewhere: the `todo` template, the `.todos/` directory, MCP's `set_status` action and `kind: "todo"` creation, and the Neovim todo workflow (`:OkfwTodo`, `:OkfwTodoList`)
  - **Migrating:** run `okfw migrate` (`--dry-run` to preview). It drops the retired fields and rewrites `status: closed` to `status: deprecated`; `open`/`in_progress` lose `status` entirely, since absent means `stable`. Idempotent. The free-form `type` is left alone, since OKF does not register type values.
  - MCP gains `set_lifecycle` and `set_stale_after` actions in their place.

### Added
- **`okfw delete <ref>`** (alias `rm`) removes a concept's file, its search-index entry, its graph node, and its line in the `index.md` listings — the four things a plain `rm` leaves desynchronized. It confirms first unless `--force` is given, and refuses to prompt when stdin is not a terminal, so a script that forgot `--force` stops instead of deleting. Concepts still linking to the deleted one are reported but deliberately not rewritten: OKF requires consumers to tolerate a link whose target does not exist, and editing someone's prose to tidy one would destroy authored content.
- **`okfw move <ref> <dest>`** (aliases `rename`, `mv`) relocates a concept, keeping its `id` so `parent` hierarchies survive. The destination follows `mv`: a `.md` path names the file, anything else is a directory to move into. Links are repaired at **both** ends — inbound links in other concepts are retargeted (a bundle-absolute link stays absolute, a relative one stays relative), *and* the moved concept's own relative links are rewritten so they still resolve from the new directory. Missing that second half is what silently breaks a graph: `./sibling.md` quietly points somewhere else the moment a file changes directory.
- **`:OkfwDelete` and `:OkfwMove` in the Neovim plugin.** `:OkfwDelete` acts on the current buffer (or a path), confirms with a No default, and wipes the orphaned buffer afterwards; `:OkfwMove [src] <dest>` moves or renames and the buffer follows the concept to its new path. The confirmation happens in Lua rather than the CLI, because plenary.job hands the child a pipe and `okfw delete` refuses to prompt on anything that is not a terminal — the plugin asks, then passes `--force`.
- **`--json` on `okfw delete` and `okfw move`**, so tooling reads a result object instead of parsing prose. `delete --json` returns `{"id","path","inbound":[…]}`; `move --json` returns `{"from","to","from_rel","to_rel","rewrote":[…],"self_link"}`. `inbound`/`rewrote` are always arrays, never `null`.
- **`okfw validate --all`** applies the strict okfw schema to every concept in the bundle. `okfw validate --okf` remains the permissive OKF §11 conformance check — two questions, two answers, since okfw's schema is deliberately stricter than the spec.
- **An `x:` frontmatter block for custom fields.** The schema is closed, so it rejects a typo'd key like `descrption:` — but that also left no way to attach your own metadata. Anything under `x:` now passes through untouched.
- **`okfw migrate`** brings concepts written by an older okfw up to the current schema.

### Fixed
- **Frontmatter is no longer edited by rewriting lines.** All mutations round-trip through `yaml.Node`, preserving key order, comments, unrecognized keys, and each scalar's quoting style. This fixes a data-loss bug: the previous editor scanned with a `bufio.Scanner` whose 64KB line cap was never checked, so a longer frontmatter line silently truncated the block and the truncated version was written back. It also made nested fields editable at all, which the new families need.
- **Validation now runs on the write path.** `okfw create` refuses to write a concept its own schema rejects, and an edit that would make a *valid* concept invalid is refused before it reaches disk (an already-invalid concept stays editable, or the CLI could never repair one). `graphy export okfw` validates its generated frontmatter too. Previously CUE validation ran only when you asked for it, and the struct-level validator had no callers at all.
- **The search index is pruned.** Deleting a concept used to leave it in `okfw search` results indefinitely — `index.DeleteDocument` had no callers anywhere. `okfw graph-sync` now prunes stale entries.
- **`--path`/`--project` can no longer write into the bundle's internals.** `okfw create X --path .index` resolved inside the Bleve index directory, and because dot-directories are skipped by every walk, the concept was then invisible to search and `index.md`. Any path segment beginning with `.` is now rejected.
- **The compiled CUE schema is cached** instead of being recompiled on every validation.
- **Appended frontmatter fields are written in a stable order** rather than Go's randomized map order.
- **Link rewriting no longer corrupts links whose text equals their target.** `graph.RewriteLinks` replaced the first occurrence of the href within the whole match, so for `[/dir/a.md](/dir/a.md)` — exactly what the Neovim link-insert keymap produces — it rewrote the visible text and left the real target behind. It now splices at the capture group's own offsets. `okfw export` used this path too.
- **Emptying a directory no longer leaves a stale `index.md`** still advertising the concepts that used to be there. `WriteIndexFiles` now prunes listings for directories that hold no concepts, and removes the directory once it is empty (a directory with other files in it is left alone).

### Internal
- **graphy is now in both Containerfiles.** Neither built it before, so the devcontainer shipped without it and the e2e gate never exercised it. The devcontainer installs `graphy` on `PATH` alongside `okfw` and smoke-tests that it starts, which matters because graphy is the only dynamically linked binary in the image — it is built with CGo on Debian and run on Fedora, and a glibc mismatch would otherwise surface as a confusing error on first use. (`graphy install` is per-project and is deliberately not run at build time.)
- **The e2e image now gates the graphy/okfw seam** (`Containerfiles/config/graphy-e2e.sh`, also runnable as `make graphy-e2e`). It builds a graph of a small fixture, exports it into a real bundle, and has okfw validate the result — covering two things `go test` cannot: that graphy's tree-sitter CGo binary runs in the target distro, and that the two binaries agree on the concept schema at runtime, including graphy's hand-built `graphy:` frontmatter block. It also asserts a re-export is a byte-for-byte no-op. Verified to fail as intended when the two disagree.
- The Neovim integration suite now sources `plugin/okfw.lua` explicitly, so the `:Okfw*` user commands are covered for the first time — `nvim -u NONE` implies `--noplugin`, which had made every one of them invisible to the suite. Sourcing it directly keeps the run hermetic, where `-u NORC` would load whatever the developer has installed.
- `cli/internal/bundle` — the write path shared by both binaries — has its own tests for the first time (0% → 89%), and the ~23 pass-through wrappers in `cmd/okfw/main.go` that existed only so `package main` tests could reach it are gone. `cli/internal/gitctx` went from no tests to 100%. Coverage across the okfw internal packages: 55% → 84%.
- CI now runs `-race`, a real (non-`|| true`) staticcheck, `gofmt -l`, `go mod tidy -diff`, and `luacheck`. `cue vet` on the schema alone could never catch a concept that violates `#Concept`; a Go test now validates the fixture corpus against the compiled schema.
- Deleted `cli/internal/config/config.cue` (an empty file) and `templates-schema.cue` (never compiled, and stale).

## 2026-07-02

### Changed (breaking)
- **Wikis are now per-project.** The global `~/okfw` bundle and the config file are gone. A wiki is a `.okfw/` directory at the project root:
  - `okfw init` creates it (at the git repository root, else the cwd), writes `.okfw/.gitignore` for generated artifacts, and generates the OKF root `index.md`. Re-running `init` is a no-op.
  - Every command discovers the wiki by searching upward from the working directory (like git); commands run from any project subdirectory. Without a wiki they exit with "run `okfw init`" advice.
  - `okfw connect` verifies the wiki (path, concept count, index/graph presence); `okfw root` prints the discovered path.
  - Fixed layout inside `.okfw/`: concepts + `daily/` at the top level, `.index/` (search), `.graph.db` (graph), `.todos/` (todo lists), `ephemeral/` (exports). Concept markdown is meant to be committed with the project; generated artifacts are gitignored.
  - The config file (`~/.config/okfw/config.cue`, `$OKFW_CONFIG`) and all its keys (`root_path`, `index_path`, `graph_path`, `todos_path`, the never-used `editor`) are removed.
  - Neovim: new `:OkfwInit` command; the plugin resolves the wiki through `okfw root` per working directory.
  - **Migrating an existing `~/okfw` bundle:** `cd <project> && okfw init && mv ~/okfw/* .okfw/ && okfw graph-sync && okfw index .okfw`

### Removed (breaking)
- **`okfw migrate-okf` is gone.** It existed to convert pre-OKF vaults (UUID filenames, `[[id]]` wiki links, `category:` fields); with no legacy bundles left to migrate it was pure maintenance surface. The legacy wiki-link helpers in the graph package went with it.
- **`okfw hello` and `okfw goodbye` (dated-branch git workflow) are gone.** With per-project wikis they operated on the *project* repository — `goodbye` ran `git add -A` + commit + merge there, sweeping up unrelated code changes. Manage git however you like; okfw no longer prescribes a workflow.
- **Project auto-detection from git is gone.** `create`/`todo` no longer derive `project` from the repo name (and no longer file notes under a repo-named subfolder). `--project`/`-p` remains as explicit, optional metadata; without it, notes land at the wiki root. The opt-in `okfw log` (log.md from git history) and `init`'s repo-root placement are unaffected.
- **The `tethered`/`untethered` category feature is gone.** Categories were metadata-only and added workflow friction without affecting placement or search quality.
  - `okfw create --category` and `okfw search --category` flags removed — scripts using them now fail with "unknown flag"
  - `okfw tether` and `okfw untether` commands removed — use `okfw set-project <file> <project>` to assign a project
  - `category` is no longer written to frontmatter; `project` is always optional
  - Existing notes that still carry `category:` remain valid (the field is tolerated and ignored)
  - `folders` config section (`untethered`/`tethered`/`tmp`) removed — it was never read by any command
  - NeoVim: `:OkfwNote` no longer takes a category; `tether_note()`/`untether_note()`, the `untethered()`/`tethered()` pickers, and the `<localleader>t` tether keymap removed
  - Search index: the `category` field and filter are gone — run `okfw index <bundle-root>` to rebuild, and `okfw graph-sync` to refresh the graph database

### Added
- **MCP server: `okfw mcp`.** Serves the wiki over the Model Context Protocol (stdio) for AI agents, designed to minimize token usage versus raw CLI access: five consolidated tools (`search`, `create`, `read`, `update`, `graph`) instead of one per command, terse schemas (< 3 KB total), and compact JSON responses with wiki-relative paths. Bodies are fully writable (`create` takes `body`; `update` supports `append`/`set_body`), so filesystem-less MCP clients get complete access. Dependency-free JSON-RPC implementation. Register with `claude mcp add okfw -- okfw mcp`.
- **Agent skill: `skills/okfw.md`.** A drop-in Claude Code skill teaching agents the wiki's conventions — wiki-relative link syntax, atomic notes, descriptions, and the capture → refine → link workflow. Copy it into a project's `.claude/skills/`.
- **`okfw create --body`** writes markdown body content at creation time.
- **Agent/script-friendly help and output.** `okfw --help` now describes the product, the `.okfw/` discovery model, and the machine-readable surfaces; `okfw create --json` returns `{"id","path"}`, and plain create's `Created: <path>` line is documented as a stable contract.
- **OKF `index.md` listings are maintained automatically.** Creating or updating a note regenerates every directory's `index.md` (root with `okf_version`, others frontmatter-free, entries with descriptions) — including a fresh `index.md` for any subdirectory a `--path`/`--project` note just created. `okfw index-md` remains for explicit regeneration; index files are owned by okfw and overwritten.

### Fixed
- **`okfw daily --list` showed no notes** — it tried to parse a date out of `slug--shortid.md` filenames; it now reads the date from frontmatter (`created`, falling back to the id's embedded timestamp).
- **The search index was created relative to the current working directory**, scattering index directories wherever `okfw` was run and making search results depend on your cwd. The index now always lives inside the wiki (`.okfw/.index/`).
- **CRLF line endings broke body extraction** (link scanning/indexing) — frontmatter/body splitting now handles `\r\n`; the duplicated logic was consolidated into `config.ExtractBody`.
- **Corrupt graph-database index data was silently ignored** — backlink/tag index errors now propagate instead of being treated as an empty list.

### Changed
- **Note mutations keep the graph database fresh** — `set-project`, `add-tags`, and note creation now update the graph database (when it exists) alongside the search index.
- **Graph queries use the persistent backlink index** — `okfw graph --start` and `okfw export --start` run the BFS against the graph database's precomputed indexes instead of loading the whole bundle; the in-memory fallback also replaced its O(n²) reverse-link scan with an indexed lookup.

## 2026-06-26

### Changed
- **Product renamed from "Zettelkasten CLI" (`zk`) to "OKF Wiki" (`okfw`)** — the tool now targets the Open Knowledge Format (OKF), and a note/document is referred to as a "concept".
  - Binary/command renamed `zk` → `okfw` (e.g. `okfw create`, `okfw graph-sync`)
  - Default bundle directory renamed `~/zk_vault` → `~/okfw`
  - Dotfiles renamed: `.zk_index` → `.okfw_index`, `.zk_graph.db` → `.okfw_graph.db`, `.zk_todos` → `.okfw_todos`
  - Config directory renamed `~/.config/zk/` → `~/.config/okfw/`
  - NeoVim user commands renamed `:Zk<Name>` → `:Okfw<Name>` (e.g. `:OkfwDaily`, `:OkfwSearch`)
  - Lua module renamed `require("zk")` → `require("okfw")`; plugin dir `lua/zk/` → `lua/okfw/`, `plugin/zk.lua` → `plugin/okfw.lua`
  - Go source dir renamed `cli/cmd/zk/` → `cli/cmd/okfw/`
  - Claude Code skill files renamed `.claude/skills/zk-*.md` → `.claude/skills/okfw-*.md`
  - NeoVim help doc renamed `doc/zk.txt` → `doc/okfw.txt`
  - Container names renamed `zk-devcontainer` → `okfw-devcontainer`, `zk-dev` → `okfw-dev`

## 2026-04-10

### Added
- **Persistent graph database** (`cli/internal/graphdb/`)
  - bbolt (BoltDB) backend — single-file, read-optimized, pure Go
  - Denormalized `backlinks` and `tags` buckets for O(1) indexed lookups
  - Incremental sync: compares file modification times, only processes changed notes
  - Automatic purge of deleted notes and their associated edges
  - CUE schema validation for edge structure (`edge-schema.cue`)
  - Referential integrity checking (dangling edge detection)
  - Full test coverage (25 tests across store, queries, and schema validation)
- **`okfw graph-sync` command** — walk filesystem and synchronize the persistent graph database
  - `--validate` flag runs CUE edge validation and reports integrity issues
- **`okfw graph-query` command** with subcommands:
  - `backlinks <id>` — O(1) indexed backlink lookup
  - `cluster <id> --depth N --limit N` — BFS N-depth traversal over persistent store
  - `tag <tag>` — find all notes with a given tag
  - `dangling` — find edges pointing to non-existent notes
  - All subcommands support `--json` for machine-readable output (Neovim snacks integration)
- **`--sync` flag on `okfw graph`** — force a fresh graph-sync before querying
- **`graph_path` config field** (default: `.okfw_graph.db`) — configurable graph database location
- **Claude Code skills** (`.claude/skills/`) — four skill files for CLI usage, graph queries, git workflow, and development guide
- **`CLAUDE.md`** — project overview for Claude Code and Codex

### Changed
- **`okfw graph` uses persistent store** when `.okfw_graph.db` exists, falls back to filesystem scanning when it doesn't
- **`okfw backlinks` uses indexed lookup** when graph database exists — O(1) vs previous O(N) filesystem scan
- **Default `root_path` changed** from `~/zettelkasten` to `~/zk_vault` (later renamed to `~/okfw`; see top entry)
- **`go.etcd.io/bbolt`** promoted from indirect to direct dependency
- **Documentation updated** across all 9 docs pages for new default path, graph commands, and config fields

### Removed
- **MCP server** (`cli/cmd/zk-mcp/`, the directory name at the time) — removed in favor of Claude Code skills + CLI integration
- **`mcp-go` dependency** removed from `go.mod`
- **MCP documentation** — tutorial and integration pages removed, sidebar cleaned up

## 2026-03-02

### Changed
- **Moved Go CLI source into `cli/` subdirectory** — `cmd/`, `internal/`, and `testdata/` now live under `cli/` to cleanly separate the Go CLI from the NeoVim plugin files at the repo root. `go.mod` remains at root; import paths gain a `cli/` segment.

### Added
- **Graph export to portable markdown** (`okfw export`, `:OkfwExport`)
  - Runs the same BFS query as `okfw graph` (--limit, --depth, --start)
  - Copies notes into `<root>/ephemeral/` with `[[id|title]]` links converted to `[title](id.md)` relative links
  - Ephemeral directory has a `.gitignore` that ignores all exported files
  - `TransformLinks()` function in `internal/graph` with full test coverage
- **Shared graph helpers** (`buildGraphFromPath`, `queryGraph`) extracted from `graphCmd` for reuse by `exportCmd`
- **Ephemeral directory skip** added to all file walkers (index, graph, backlinks, resolveZettelPath)

### Changed
- **Replaced telescope.nvim with snacks.nvim** for picker UI
  - Removed `lua/okfw/telescope.lua`
  - Updated `lua/okfw/init.lua` with snacks.nvim picker integration
  - Updated plugin installation docs and all workflow guides
- **Refactored `graphCmd`** to use shared `buildGraphFromPath`/`queryGraph` helpers
- **Container config** updated for snacks.nvim dependency

### Fixed
- **Docs site 404s**: internal links used `/zettelkasten-cli/` base path instead of `/zettelkasten/` (matching the GitHub repo name)
- **Docs repo references**: clone URLs, plugin specs, and directory names corrected from `zettelkasten-cli` to `zettelkasten`
