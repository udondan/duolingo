# Security

## Reporting a vulnerability

Please report vulnerabilities privately through
[GitHub security advisories](https://github.com/udondan/duolingo/security/advisories/new),
not in a public issue.

## Scope

duolingo is an unofficial SDK, CLI and MCP server for the non-public Duolingo
API.

Credentials:

- The CLI and the MCP server read `DUOLINGO_USERNAME` and `DUOLINGO_JWT` from
  the environment. The `duolingo` binary, `duolingo mcp` included, also reads
  `~/.config/duolingo/config` (`KEY=VALUE` lines) and applies its entries only
  where the environment does not set them. It refuses to read the file when
  other users can access it, so give it mode `0600`. The SDK takes the
  credentials as arguments.
- The JWT is the session token of your Duolingo account. Whoever has it can
  use your account until the session ends. Keep it out of shell history,
  version control and shared configuration.
- The client sends the JWT as bearer token to `https://www.duolingo.com` and
  to no other host. It never writes credentials to disk.
- The requests carry the User-Agent of a desktop browser.
- In the Docker MCP Toolkit, the credentials are secrets of Docker Desktop that
  the gateway passes to the container as environment variables.

What it reads and changes:

- Most tools and commands only read: profile, streak, XP, courses, topics,
  words, friends, leaderboard, shop, health and currencies.
- `duolingo_switch_course` (and the matching CLI command) changes the active
  course of the account. It is the only tool not marked read-only, and its
  description asks the client to call it only when the user asks for it.
- Tools that take a `username` read the public profile of any Duolingo user,
  not only your own. Friends and leaderboard results contain names and stats
  of other users.

Untrusted text: names, bios and other text in the results come from Duolingo
and its users. The CLI prints them, and the MCP server returns them as tool
results without marking them as untrusted. An MCP client should treat them as
data, not as instructions.

The MCP server talks to its client over stdio only and opens no port. The
Docker image runs as the non-root user `node`.

## Verifying releases

The npm package is published with npm provenance:

```sh
npm audit signatures
```

The Docker image `udondan/duolingo` is signed with cosign, keyless through
GitHub OIDC, by the publish workflow of this repository: on the release tag, or
on main when a failed release run is finished by hand:

```sh
cosign verify udondan/duolingo:latest \
  --certificate-identity-regexp '^https://github\.com/udondan/duolingo/\.github/workflows/publish\.yml@refs/(tags/v[0-9.]+|heads/main)$' \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com
```
