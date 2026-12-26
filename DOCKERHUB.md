# duolingo

A command line interface (`duolingo`) and an
[MCP](https://modelcontextprotocol.io) server for LLM agents (e.g. Claude) that
read your Duolingo profile, streak, XP, courses, known words, friends,
leaderboard, shop, hearts and more through the unofficial Duolingo REST API.

> Unofficial community project. Not affiliated with, endorsed or authorized by
> Duolingo.

Source, full documentation and issues:
[github.com/udondan/duolingo](https://github.com/udondan/duolingo). The package,
which also contains a TypeScript client library, is on
[npm](https://www.npmjs.com/package/@udondan/duolingo) as `@udondan/duolingo`,
and the server is listed in the
[MCP Registry](https://registry.modelcontextprotocol.io/) as
`io.github.udondan/duolingo`.

## Credentials

The CLI and the server need your Duolingo username and a JWT token, in
`DUOLINGO_USERNAME` and `DUOLINGO_JWT`. To get the token, log in to
[duolingo.com](https://www.duolingo.com), open the developer console of the
browser (F12, Console tab) and run:

```js
document.cookie.match(new RegExp('(^| )jwt_token=([^;]+)'))[0].slice(11);
```

The output is your token. Tokens expire: when you get authentication errors, get
a new one the same way.

## Quick start

Without a command, the image starts the MCP server on stdin and stdout. With a
command, it runs the CLI. `-e NAME` without a value takes the variable from your
shell:

```sh
export DUOLINGO_USERNAME=your_username
read -rs DUOLINGO_JWT && export DUOLINGO_JWT # paste the token, kept out of shell history

docker run --rm -e DUOLINGO_USERNAME -e DUOLINGO_JWT udondan/duolingo streak
```

As an alias, the image behaves like an installed `duolingo`:

```sh
alias duolingo='docker run --rm -e DUOLINGO_USERNAME -e DUOLINGO_JWT udondan/duolingo'

duolingo --format markdown progress es
duolingo known-words fr --username someone
duolingo leaderboard --unit month
```

Output is JSON by default; `--format markdown` (or `-f markdown`) gives the same
readable text the MCP tools return. The config file `~/.config/duolingo/config`
of an installed `duolingo` is not visible inside the container, so pass the
credentials as environment variables.

## MCP server

For Claude Code:

```sh
claude mcp add duolingo -e DUOLINGO_USERNAME="$DUOLINGO_USERNAME" -e DUOLINGO_JWT="$DUOLINGO_JWT" \
  -- docker run --rm -i -e DUOLINGO_USERNAME -e DUOLINGO_JWT udondan/duolingo
```

For Claude Desktop, add the server to `claude_desktop_config.json`. `-i` keeps
stdin open, which the server uses to talk to the client:

```json
{
  "mcpServers": {
    "duolingo": {
      "command": "docker",
      "args": [
        "run",
        "--rm",
        "-i",
        "-e",
        "DUOLINGO_USERNAME",
        "-e",
        "DUOLINGO_JWT",
        "udondan/duolingo"
      ],
      "env": {
        "DUOLINGO_USERNAME": "your_username",
        "DUOLINGO_JWT": "your_jwt_token"
      }
    }
  }
}
```

For the
[Docker MCP Toolkit](https://docs.docker.com/ai/mcp-catalog-and-toolkit/toolkit/),
the repository has a server definition,
[`docker-mcp.yml`](https://github.com/udondan/duolingo/blob/main/docker-mcp.yml),
which keeps the credentials as secrets in Docker Desktop. The steps to add it
are in the [README](https://github.com/udondan/duolingo#docker-mcp-toolkit).

### Variables

| Variable            |                                       |
| ------------------- | ------------------------------------- |
| `DUOLINGO_USERNAME` | Your Duolingo username                |
| `DUOLINGO_JWT`      | Your JWT token, see Credentials above |

## Tools and commands

All tools are read-only except `duolingo_switch_course`, which changes the
active course of your account (in the Duolingo apps too). Each CLI command has a
tool:

| Command          | Tool                             |                                                        |
| ---------------- | -------------------------------- | ------------------------------------------------------ |
| `user`           | `duolingo_get_user_info`         | Profile: name, bio, location, followers, languages     |
| `settings`       | `duolingo_get_settings`          | Account settings                                       |
| `streak`         | `duolingo_get_streak_info`       | Current streak, daily goal and longest streak          |
| `xp`             | `duolingo_get_daily_xp_progress` | XP earned and lessons completed today                  |
| `languages`      | `duolingo_get_languages`         | Languages being learned, with abbreviations            |
| `courses`        | `duolingo_get_courses`           | All courses, including Math, Chess and Music           |
| `switch-course`  | `duolingo_switch_course`         | Make another language course the active one            |
| `friends`        | `duolingo_get_friends`           | Users the authenticated user follows                   |
| `calendar`       | `duolingo_get_calendar`          | Recent activity of the current course                  |
| `leaderboard`    | `duolingo_get_leaderboard`       | Friends ranked by XP, for the week or month            |
| `shop`           | `duolingo_get_shop_items`        | Shop items and prices                                  |
| `health`         | `duolingo_get_health`            | Hearts and refill status                               |
| `currencies`     | `duolingo_get_currencies`        | Gem and lingot balances                                |
| `streak-goal`    | `duolingo_get_streak_goal`       | Current streak goal and checkpoints                    |
| `language`       | `duolingo_get_language_details`  | Level, points and streak of a language (e.g. `French`) |
| `progress`       | `duolingo_get_language_progress` | Detailed progress in a language (e.g. `fr`)            |
| `topics`         | `duolingo_get_topics`            | Topic names: known, unknown, golden or reviewable      |
| `known-words`    | `duolingo_get_known_words`       | Words learned                                          |
| `learned-skills` | `duolingo_get_learned_skills`    | Learned skills in learning order                       |
| `voices`         | `duolingo_get_language_voices`   | Text-to-speech voices                                  |
| `audio-url`      | `duolingo_get_audio_url`         | Pronunciation audio URL of a word                      |

`duolingo --help` and `duolingo <command> --help` list the options. Errors go to
stderr and the CLI exits with code 1.

## Tags and signatures

Images are built for `linux/amd64` and `linux/arm64`. Each release is tagged
`1.2.3`, `1.2`, `1` and `latest`. They come with provenance and an SBOM, and are
signed with [cosign](https://docs.sigstore.dev/) without a key, by the publish
workflow on the release tag, or on main when a failed release run is finished by
hand:

```sh
cosign verify udondan/duolingo:latest \
  --certificate-identity-regexp '^https://github\.com/udondan/duolingo/\.github/workflows/publish\.yml@refs/(tags/v[0-9.]+|heads/main)$' \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com
```

## License

[MIT](https://github.com/udondan/duolingo/blob/main/LICENSE). This is an
unofficial, independent project. Duolingo is a trademark of Duolingo, Inc. The
API used is not public and may change at any time. Use at your own risk and in
accordance with the Duolingo Terms and Conditions.
