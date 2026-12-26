# Changelog

## [3.1.2](https://github.com/udondan/duolingo/compare/v3.1.1...v3.1.2) (2026-12-26)


### Dependencies

* **deps:** update dependency axios to v1.23.0 ([#220](https://github.com/udondan/duolingo/issues/220)) ([9e7c62a](https://github.com/udondan/duolingo/commit/9e7c62a961a48e65e15350e724dff3b225caa89f))

## [3.1.1](https://github.com/udondan/duolingo/compare/v3.1.0...v3.1.1) (2026-12-21)


### Dependencies

* **deps:** update dependency @modelcontextprotocol/sdk to v1.32.3 ([#208](https://github.com/udondan/duolingo/issues/208)) ([1a82725](https://github.com/udondan/duolingo/commit/1a82725a222349e2217c4dc90ca3b0d1007bcce1))
* **deps:** update node.js to 5f34ae8 ([#207](https://github.com/udondan/duolingo/issues/207)) ([4c0ad0c](https://github.com/udondan/duolingo/commit/4c0ad0c82fbf6eb420d69197e6b9e43fbffcb2a4))

## [3.1.0](https://github.com/udondan/duolingo/compare/v3.0.2...v3.1.0) (2026-12-16)


### Features

* mark third-party text in MCP results as untrusted ([#194](https://github.com/udondan/duolingo/issues/194)) ([f7361d9](https://github.com/udondan/duolingo/commit/f7361d98427930ee78b5040ee21106dc1a42d507)), closes [#141](https://github.com/udondan/duolingo/issues/141)
* retry transient API errors ([#192](https://github.com/udondan/duolingo/issues/192)) ([c344ab3](https://github.com/udondan/duolingo/commit/c344ab3357e71cd6b0984e89b123033849ede13e))


### Bug Fixes

* only apply known keys from the config file ([#191](https://github.com/udondan/duolingo/issues/191)) ([9873a44](https://github.com/udondan/duolingo/commit/9873a447ac2c8fcf8a7acbd1f1cada48ffe7ef03)), closes [#143](https://github.com/udondan/duolingo/issues/143)

## [3.0.2](https://github.com/udondan/duolingo/compare/v3.0.1...v3.0.2) (2026-12-14)


### Dependencies

* **deps:** update node.js to 86e5f87 ([#180](https://github.com/udondan/duolingo/issues/180)) ([4a67a39](https://github.com/udondan/duolingo/commit/4a67a3992c04e553d7f6725befd7dc563a49f357))

## [3.0.1](https://github.com/udondan/duolingo/compare/v3.0.0...v3.0.1) (2026-12-08)


### Dependencies

* **deps:** update dependency axios to v1.22.0 ([#159](https://github.com/udondan/duolingo/issues/159)) ([297b28b](https://github.com/udondan/duolingo/commit/297b28b01371270d0656e038f0e8d21b914a2411))

## [3.0.0](https://github.com/udondan/duolingo/compare/v2.3.0...v3.0.0) (2026-11-28)


### ⚠ BREAKING CHANGES

* The MCP tools duolingo_get_known_topics, duolingo_get_unknown_topics, duolingo_get_golden_topics and duolingo_get_reviewable_topics are replaced by duolingo_get_topics with `filter`, and the CLI commands known-topics, unknown-topics, golden-topics and reviewable-topics by `topics <abbr> --filter`. The tools duolingo_get_language_from_abbr and duolingo_get_abbreviation_of and the CLI commands language-name and abbreviation are removed: duolingo_get_languages (`languages`) lists name and abbreviation of each language instead, as objects `{ name, abbreviation }` in JSON. Its `abbreviations` parameter (`--abbreviations`) is removed.

### Features

* combine the topic tools and the language name lookups ([#132](https://github.com/udondan/duolingo/issues/132)) ([8d230a7](https://github.com/udondan/duolingo/commit/8d230a7469ea730bedc338296c4868ebee366c37))

## [2.3.0](https://github.com/udondan/duolingo/compare/v2.2.0...v2.3.0) (2026-11-27)


### Features

* describe what each MCP tool returns and when to use it ([#126](https://github.com/udondan/duolingo/issues/126)) ([a00d6ff](https://github.com/udondan/duolingo/commit/a00d6ff7a1d3dec9df62469023a347fcbfe5cf35))

## [2.2.0](https://github.com/udondan/duolingo/compare/v2.1.1...v2.2.0) (2026-11-27)


### Features

* switch the active course ([#123](https://github.com/udondan/duolingo/issues/123)) ([22bc594](https://github.com/udondan/duolingo/commit/22bc5941f18922afd83dc070f7129431a63edc86))

## [2.1.1](https://github.com/udondan/duolingo/compare/v2.1.0...v2.1.1) (2026-11-27)


### Bug Fixes

* read words, topics, skills and progress of path courses ([#109](https://github.com/udondan/duolingo/issues/109)) ([0e4b23c](https://github.com/udondan/duolingo/commit/0e4b23c18e2972ed86a3e85f8baf7295d48a4e40))

## [2.1.0](https://github.com/udondan/duolingo/compare/v2.0.2...v2.1.0) (2026-11-27)


### Features

* publish the MCP server to the MCP Registry ([#117](https://github.com/udondan/duolingo/issues/117)) ([cfac0ef](https://github.com/udondan/duolingo/commit/cfac0efbb197e02847792d0c91bdf9842f009747))

## [2.0.2](https://github.com/udondan/duolingo/compare/v2.0.1...v2.0.2) (2026-11-16)


### Dependencies

* **deps:** update dependency axios to v1.21.1 ([#92](https://github.com/udondan/duolingo/issues/92)) ([90a7e6f](https://github.com/udondan/duolingo/commit/90a7e6f018ae260209e70cffa7894888f80fe28f))
* **deps:** update dependency commander to v15.1.0 ([#90](https://github.com/udondan/duolingo/issues/90)) ([f397b90](https://github.com/udondan/duolingo/commit/f397b90ae509a6820da0f1017aed63e692ed5dab))

## [2.0.1](https://github.com/udondan/duolingo/compare/v2.0.0...v2.0.1) (2026-11-09)


### Bug Fixes

* **deps:** override minimatch to patched version ([#67](https://github.com/udondan/duolingo/issues/67)) ([61cb396](https://github.com/udondan/duolingo/commit/61cb3964ae7d3160ba0f15f7039c5188ba6ee55e))


### Dependencies

* **deps:** lock file maintenance ([#71](https://github.com/udondan/duolingo/issues/71)) ([12e6475](https://github.com/udondan/duolingo/commit/12e6475283bda0047ca6d24179a13afd042807a9))
* **deps:** update dependency axios to v1.21.0 ([#60](https://github.com/udondan/duolingo/issues/60)) ([1185546](https://github.com/udondan/duolingo/commit/118554643d9ee95d93ebca89b51654450addec24))

## [2.0.0](https://github.com/udondan/duolingo/compare/v1.0.2...v2.0.0) (2026-10-29)


### ⚠ BREAKING CHANGES

* the `duolingo-mcp` binary is replaced by `duolingo mcp`, and the `@udondan/duolingo/server` export is removed.

### Features

* add duolingo CLI with mcp subcommand ([#55](https://github.com/udondan/duolingo/issues/55)) ([41b3d82](https://github.com/udondan/duolingo/commit/41b3d8282a6ff0ffe1e3446ff2ad01e69013c376))
* publish the Docker image udondan/duolingo to Docker Hub ([#56](https://github.com/udondan/duolingo/issues/56)) ([650d361](https://github.com/udondan/duolingo/commit/650d3610f854994901c0418058e716653d727aaa))


### Dependencies

* **deps:** lock file maintenance ([#49](https://github.com/udondan/duolingo/issues/49)) ([f6b9da4](https://github.com/udondan/duolingo/commit/f6b9da4a4e452e224c1f3b431c28e17ff5c63185))
* **deps:** update dependency @modelcontextprotocol/sdk to v1.32.2 ([#50](https://github.com/udondan/duolingo/issues/50)) ([be87b89](https://github.com/udondan/duolingo/commit/be87b8938fcfc9edefd35401730206541bd5958e))
* **deps:** update dependency zod to v4.6.7 ([#45](https://github.com/udondan/duolingo/issues/45)) ([4fab786](https://github.com/udondan/duolingo/commit/4fab786c7e87b205daf02a5eb913637d0436685e))

## [1.0.2](https://github.com/udondan/duolingo/compare/v1.0.1...v1.0.2) (2026-10-14)


### Bug Fixes

* package.json & package-lock.json to reduce vulnerabilities ([f8d816e](https://github.com/udondan/duolingo/commit/f8d816e11a01b33d22f327db9be45c91a762a45e))


### Dependencies

* **deps:** [Snyk] Security upgrade zod from 4.6.5 to 4.6.6 ([#40](https://github.com/udondan/duolingo/issues/40)) ([f8d816e](https://github.com/udondan/duolingo/commit/f8d816e11a01b33d22f327db9be45c91a762a45e))
* **deps:** update dependency @modelcontextprotocol/sdk to v1.32.1 ([#36](https://github.com/udondan/duolingo/issues/36)) ([96ee745](https://github.com/udondan/duolingo/commit/96ee745c7f4543d0cc48e3097a9e159a4528dacd))

## [1.0.1](https://github.com/udondan/duolingo/compare/v1.0.0...v1.0.1) (2026-09-30)


### Bug Fixes

* **deps:** pin dependencies ([#5](https://github.com/udondan/duolingo/issues/5)) ([a9a0387](https://github.com/udondan/duolingo/commit/a9a038701f236dcf450ad570ae642732f71410cf))
* handle users whose current course is not a language course ([#4](https://github.com/udondan/duolingo/issues/4)) ([90b4890](https://github.com/udondan/duolingo/commit/90b489067cc455d263ce1782be45c7d2430967b4))
* remove getLeaderboard, Duolingo removed its endpoint ([#27](https://github.com/udondan/duolingo/issues/27)) ([64a584c](https://github.com/udondan/duolingo/commit/64a584ce8a13b88e6395fc8834dd3b0c4912a58b))


### Dependencies

* **deps:** update dependency @modelcontextprotocol/sdk to v1.30.1 ([#13](https://github.com/udondan/duolingo/issues/13)) ([156e398](https://github.com/udondan/duolingo/commit/156e39836793b96ee425f01569a691030b3d2d96))
* **deps:** update dependency @modelcontextprotocol/sdk to v1.31.0 ([#24](https://github.com/udondan/duolingo/issues/24)) ([0956659](https://github.com/udondan/duolingo/commit/0956659c6664fe54be722bc151ff4d0afefa95cb))
* **deps:** update dependency axios to v1.20.0 ([#14](https://github.com/udondan/duolingo/issues/14)) ([8ce505d](https://github.com/udondan/duolingo/commit/8ce505d59714e8efafc04bb91fcd532d18e757ab))
* **deps:** update dependency zod to v4 ([#20](https://github.com/udondan/duolingo/issues/20)) ([e88ea4f](https://github.com/udondan/duolingo/commit/e88ea4f2df5adca4a0fa88ccf9b7c99a40cc9810))
