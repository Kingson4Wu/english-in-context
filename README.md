# SceneBento

Learn English through real scenes. Explore bilingual lessons, practice with videos and short games, or take the same material into your AI assistant.

[Open the app](https://octopusgarage.github.io/scenebento/) · [Use in your AI](https://octopusgarage.github.io/scenebento/ai/) · [Share the app](https://octopusgarage.github.io/scenebento/share.html) · [Install the app](https://octopusgarage.github.io/scenebento/install.html) · [AI package releases](https://github.com/OctopusGarage/scenebento/releases) · [Course directory](content/README.md) · [Documentation](docs/README.md)

## Learn

- **Browse and search.** Find expressions across eight topics, from sports and TV dialogue to cooking and workplace communication.
- **Listen and play.** Practice with published clips, recall games, matching, and mixed rounds.
- **Practice with AI.** Generate fresh exercises and role-plays grounded in the same course library.
- **Install the app.** Use your browser's install or Add to Home Screen option. Lessons and local exercises work offline after caching. External media requires a connection.

## Develop

Use Node.js 22 or later, the pnpm version pinned in package.json, and zip and unzip.

    pnpm install --frozen-lockfile
    pnpm eval

The build writes the app and AI packages to dist/. Pull requests run the same checks. GitHub Actions deploys verified main builds to [GitHub Pages](https://octopusgarage.github.io/scenebento/).

## Repository map

| Directory | Purpose |
| --- | --- |
| [src/](src/) · [public/](public/) | PWA, offline worker, and static assets |
| [content/](content/) | Bilingual lessons, quiz records, and media |
| [scripts/](scripts/) · [tests/](tests/) | Build and verification |
| [skills/](skills/) · [mcp/](mcp/) | AI coaching workflow and read-only tools |
| [distribution/](distribution/) | AI setup page, plugin manifests, and packaging |
| [docs/](docs/) | Setup and maintenance guides |

See [Contributing](CONTRIBUTING.md) and [Release and distribution](docs/distribution.md).
