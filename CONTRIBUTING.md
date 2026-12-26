# Contributing

## Setup

Node, Bun and the workflow linters are pinned in `mise.toml`. Bun is the
package manager, and Node runs the CLI, the MCP server, the tests and the
Docker image. Run commands with `mise run <task>`, so the pinned versions are
used. The tasks install the dependencies first where needed.

For the git hooks you also need [qlty](https://docs.qlty.sh/cli/quickstart),
[jq](https://jqlang.org/download/) and [mise](https://mise.jdx.dev).

```sh
mise install
mise run install   # bun install --frozen-lockfile
mise run hooks
```

`mise run hooks` installs the pre-commit hook. Run it again in the main
checkout after a hook was added. The hook checks what the fast CI jobs check:

- `bun run typecheck`, `bun run lint` and `bun run format:check`.
- The qlty checks (`qlty check --all`) and the qlty code smells that are new
  against `origin/main`.
- When the commit changes `.github/` or `mise.toml`, also actionlint (with
  shellcheck) and zizmor (offline) in the versions of `mise.toml`.

The hook does not run the tests. Never bypass the hooks with `--no-verify`.

| Command                    | What it does                                                     |
| -------------------------- | ---------------------------------------------------------------- |
| `mise run build`           | Compiles TypeScript to `dist/`.                                  |
| `mise run dev`             | Starts the MCP server from the sources, without a build.         |
| `mise run typecheck`       | Type-checks without writing files.                               |
| `mise run lint`            | Runs ESLint. `mise run lint:fix` fixes what it can.              |
| `mise run format`          | Formats with Prettier. `mise run format:check` only checks.      |
| `mise run test`            | Runs the tests, without the live API tests.                      |
| `mise run test:live`       | Runs the integration tests against the live API.                 |
| `mise run test:watch`      | Runs the tests on every change.                                  |
| `mise run test:coverage`   | Runs the tests with coverage.                                    |
| `mise run check`           | Runs typecheck, lint, format:check and test.                     |
| `mise run ci`              | Builds, then runs `check`.                                       |
| `mise run inspect`         | Lists the tools of the MCP server with the MCP Inspector.        |
| `mise run inspect:ui`      | Opens the MCP Inspector in the browser.                          |
| `mise run docker`          | Builds the image and adds it to a Docker MCP Toolkit profile.    |

`mise run docker` is `docker-build` and `docker-register [profile]` (default
profile `duolingo`). The local `udondan/duolingo:latest` takes the place of the
public image, so the Docker MCP Toolkit runs the local build.
`docker pull udondan/duolingo` switches back.

## The live API

The tests in `tests/integration/` call the live Duolingo API with your account.
They only run when `DUOLINGO_LIVE_TESTS=1` is set together with
`DUOLINGO_USERNAME` and `DUOLINGO_JWT`; otherwise they are skipped. So
`mise run test`, `mise run check` and `mise run ci` stay offline even when
mise loads credentials from `.env`. `mise run test:live` sets the opt-in and
runs only the integration tests. `tests/integration/public-user.test.ts` also
needs `DUOLINGO_TEST_USERNAME`, another user whose public profile it reads. The
integration tests only read, they never change the account. CI sets the opt-in
for its test run.

The API is not public and Duolingo may block bursts of requests with a CAPTCHA.
Never run the live tests in a loop.

## Tests

The tests run with vitest. Its globals (`describe`, `it`, `expect`, `vi`) need
no import. The files under `tests/` mirror `src/`. The unit tests never call
Duolingo: the tool and view tests replace `getClient()` with a mock, and the
client tests put a mocked HTTP client into `DuolingoClient`.

```sh
mise run test
mise exec -- bunx vitest run tests/tools/account.test.ts   # one file
mise exec -- bunx vitest run -t "getUserData"              # tests by name
```

Every line of `src/` except `src/cli.ts` must be covered by the unit tests
alone, since the integration tests are skipped without `DUOLINGO_LIVE_TESTS=1`.
`mise run test:coverage` fails below 100 %, and Codecov checks the same on
pull requests, for the changed lines and for the whole project.

Tests to update with a change:

- `tests/server/mcp.test.ts` starts the server with an in-memory transport and
  checks the list of tools. Add every new tool there.
- `tests/cli/program.test.ts` runs the CLI in-process with a mocked client.
  Add every new command there.
- `tests/package/exports.test.ts` imports only from `src/index.ts`. Add every
  new public export there.

## MCP tools

- Tool names follow `duolingo_<verb>_<noun>` in snake_case.
- Each tool has a Zod `inputSchema` and all four annotations
  (`readOnlyHint`, `destructiveHint`, `idempotentHint`, `openWorldHint`). Use
  `READ_ONLY` or `WRITE` from `src/tools/helpers.ts`.
- All tools are read-only except `duolingo_switch_course`. A new tool that
  changes the account needs the same explicit decision and the `WRITE`
  annotations.
- The data comes from a view in `src/views/`, which returns `data` for JSON and
  `markdown()` for text. The handler calls `reply(load, response_format)`,
  which renders the view and turns errors into text. Never throw out of a
  handler.
- Tools that return structured data take `response_format` (`markdown` by
  default, or `json`) with `ResponseFormatSchema`.
- Every tool has a matching command in `src/cli/program.ts`.

CI lints the tool descriptions with `bun run lint:tools` (Glama's TDQS checks)
after a build, and fails on warnings.

## Code style

- TypeScript in strict mode with `noUncheckedIndexedAccess` and
  `noImplicitOverride`, target ES2022, ES modules. Imports of local files use
  the `.js` extension.
- Prettier: single quotes, semicolons, trailing commas, 80 characters per line,
  2 spaces, LF line endings.
- ESLint with the type-checked rules of typescript-eslint. `any` and unsafe
  casts are errors in `src/`. Prefix unused variables and arguments with `_`.
- Use `import type` or inline `type` for imports of types only.
- Errors of the client derive from `DuolingoClientError` in
  `src/client/errors.ts`, and each sets `this.name`.

## CI

Every job of `test.yml` waits for its turn in a queue (job `Queue`), because the
integration tests of all runs share one live Duolingo account. Pull requests
from forks skip the queue and get no credentials, so they run the unit tests
only.

On pull requests, the tests and the Docker job only run if the pull request
changes files listed in the `changes` filter of `.github/workflows/test.yml`.
When the code or the build starts to depend on another file, add it there, or
the tests are skipped. CI also checks the package with `npm pack --dry-run`,
builds the Docker image, validates `server.json` when it changes, and runs
actionlint, zizmor and qlty, which fails on new code smells compared to main.

CodeQL (`.github/workflows/codeql.yml`) runs from the Test workflow, one analysis
per language, each only when its `codeql-<language>` filter matches. The
`required` job covers it: a skipped analysis passes, and an analysis fails on an
open alert of severity `error` or of security severity high or above. Fix such
an alert, or dismiss a false positive on GitHub with its reason (for example
"used in tests"): a dismissed alert no longer blocks.

Node stays on the same major version as the base image of the `Dockerfile`, and
Bun on the version of the Bun image there. Change them together.

## Documentation

When you change commands, tools, options or environment variables, update the
README in the same pull request, and every other document that describes
them: [SECURITY.md](SECURITY.md), `docker-mcp.yml`, `server.json` and the
Docker Hub page in [DOCKERHUB.md](DOCKERHUB.md) (quick start, variables, tools
and commands, tags; at most 25,000 bytes, absolute links only). The publish
workflow sets the Docker Hub page on every release.

## Commits

Commit messages and pull request titles follow
[Conventional Commits](https://www.conventionalcommits.org):

- `feat:` and `fix:` only for changes to the package that users get.
- `chore:` for tooling, CI, tests and development dependencies.
- `build(deps):` for updates of runtime dependencies (`dependencies` in
  `package.json`).
- `docs:` for documentation only.

Pull requests are merged by squash, with the pull request title as the commit
message, so the title must be a conventional commit.
`.github/workflows/pr-conventional-title.yml` checks the title.

## Releases

release-please builds `CHANGELOG.md` and the release from the conventional
commits on main, and keeps the versions in `server.json` in step with
`package.json`. Every Monday, `automerge-schedule.yml` updates the branch of
the open release pull request and turns on auto-merge for it.

A published release starts `publish.yml`. It publishes the npm package with
provenance, lists the server in the MCP Registry as
`io.github.udondan/duolingo`, and pushes the Docker image `udondan/duolingo`
for amd64 and arm64 (tags `x.y.z`, `x.y`, `x` and `latest`), signed with
cosign. It also sets the Docker Hub description from `DOCKERHUB.md`.

To finish a release whose publish run failed, start the workflow by hand with
the release tag: `gh workflow run publish.yml -f tag=v1.2.3`. It runs the
workflow of main, and every step skips what is published already. The
environment `docker-hub`, which holds the Docker Hub token, therefore admits
the tags `v*` and the branch `main`, and no other branch.
