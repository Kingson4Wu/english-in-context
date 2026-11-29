# Contributing

Use Node.js 22 or later, the pnpm version pinned in `package.json`, and the `zip` and `unzip` commands.

```sh
pnpm install --frozen-lockfile
pnpm eval
```

Edit lessons in `content/`. Keep lesson IDs stable so bookmarks, game cards, and media links continue to resolve. Update media records in `content/media/game-cards.json` and `content/media/videos.json`. Link to publisher media and verify the answer using the specific passage. For externally hosted media, keep timestamps and provenance where available.

Change AI coaching behavior in `skills/scenebento/SKILL.md`. Change MCP retrieval in `mcp/`. The build derives the site and public AI catalog from the same lesson sources. Release archives are generated from `distribution/` and the Skill. Run the evaluation before publishing the generated site. See [distribution maintenance](docs/distribution.md).
