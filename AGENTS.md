# Agent Guidelines — duolingo

Instructions for coding agents. `CLAUDE.md` is a symlink to this file.

Read [CONTRIBUTING.md](CONTRIBUTING.md) before you change anything: its rules
for setup, tests and commits apply to agents too. Run `mise run hooks` before
the first commit, and never bypass the hooks with `--no-verify`.

TypeScript SDK, CLI and MCP server for the unofficial Duolingo REST API. Uses
the MCP SDK with stdio transport, commander for the CLI, Zod for input
validation, and Axios for HTTP.

---

## Project Overview

- **Entry points:** `src/index.ts` (library), `src/cli.ts` (`duolingo`
  binary; `duolingo mcp` starts the MCP server from `src/mcp.ts`)
- **Layers:** `src/views/` fetch data and build a `View` (`data` for JSON,
  `markdown()` for text). MCP tools (`src/tools/`) and CLI commands
  (`src/cli/program.ts`) are thin wrappers around the same views.
- **Client:** `src/client/duolingo.ts` (`DuolingoClient`, `getClient()` builds
  one from the environment), `courses.ts` (course switching), `tts.ts` (audio
  URLs), `errors.ts`, `types.ts`.
- **Auth:** `DUOLINGO_USERNAME` + `DUOLINGO_JWT` environment variables (the
  `duolingo` binary, `duolingo mcp` included, also reads
  `~/.config/duolingo/config`, mode 0600)
- **Server name:** `duolingo_mcp`

Never run the live API tests (`mise run test:live`, or the tests with
`DUOLINGO_LIVE_TESTS=1`) unless the user asks for it: they call the live API
with the user's account (see "The live API" in CONTRIBUTING.md).

---

## Error Handling

Custom error hierarchy (all in `src/client/errors.ts`):

```text
DuolingoClientError (base)
  ├── DuolingoAuthError
  ├── DuolingoNotFoundError
  ├── DuolingoCaptchaError
  └── DuolingoLanguageNotFoundError
```

- `handleError(err: unknown)` in `src/tools/helpers.ts` type-narrows to each
  custom error and returns a user-facing `"Error: ..."` string
- The CLI prints errors as `[duolingo] Error: ...` on stderr and exits 1

---

## MCP Tool Structure

Each tool is registered via `server.registerTool(name, config, handler)`:

```ts
server.registerTool(
  'duolingo_get_foo',
  {
    title: 'Get Foo',
    description: 'Returns the foo for the given user.',
    inputSchema: {
      username: UsernameFieldSchema,
      response_format: ResponseFormatSchema,
    },
    annotations: READ_ONLY,
  },
  ({ username, response_format }) =>
    reply(() => fooView({ username }), response_format),
);
```

`fooView` lives in `src/views/` and returns `{ data, markdown }` (plus an
optional `message` for empty results; use `notFound(message)` when nothing
was found).

Simple scalar tools that return a plain string (e.g. `duolingo_get_audio_url`)
do not need `response_format`.

Shared schemas (`src/tools/helpers.ts`):

- `ResponseFormatSchema` — `z.enum(['markdown', 'json']).default('markdown')`
- `UsernameFieldSchema` — `z.string().optional()`

---

## Documentation

- When a change touches what the docs describe, update every document that
  describes it in the same change: README.md, SECURITY.md, DOCKERHUB.md,
  `docker-mcp.yml` and `server.json` (see CONTRIBUTING.md).
- DOCKERHUB.md is the page on Docker Hub, set by the publish workflow on
  every release. Keep its quick start, variables, tools and commands, and tags
  in step with the README. Docker Hub takes at most 25,000 bytes, and every
  link must be an absolute URL.
