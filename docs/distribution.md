# Release and distribution

GitHub Actions runs the same checks as `pnpm eval`. Pull requests verify the TypeScript build, documentation links, course and media records, game rules, and the packaged MCP server. Verified builds on main deploy to [GitHub Pages](https://octopusgarage.github.io/scenebento/).

The PWA and AI packages are generated from the same course sources in `content/`. The published output is generated in `dist/`. Update the version in `package.json` and both plugin manifests to publish changed AI artifacts. CI stages five ZIP files, the full Markdown library, and `SHA256SUMS` from the verified build. Once Pages serves the matching checksums and the hosted MCP passes its version and tool checks, CI uploads the assets to a draft GitHub Release, verifies the downloads, and publishes the version tag. Repeated runs verify an existing release and reject different assets for the same version before deployment.

Download versioned assets from [GitHub Releases](https://github.com/OctopusGarage/scenebento/releases) or from the [AI setup page](https://octopusgarage.github.io/scenebento/ai/). Run `sha256sum -c SHA256SUMS` beside all six downloaded files.

## Hosted MCP releases

Set the `mcp-production` Actions environment secret `CLOUDFLARE_API_TOKEN` to a Cloudflare token scoped to Workers deployment for this account to enable CI deployment. For a manual deployment, build the site first, then deploy with `pnpm dlx wrangler@4.169.0 deploy --config mcp/wrangler.jsonc` using a Cloudflare account with access to the Worker.

## Sharing and offline recovery

The [share page](https://octopusgarage.github.io/scenebento/share.html) offers app, AI setup, and current-page links, with a standalone PNG QR code and a branded invitation card for each. Share links contain public routes and filter parameters. Bookmarks and practice progress stay on the device. The [recovery page](https://octopusgarage.github.io/scenebento/reopen.html) clears the app's offline cache and service worker without clearing that local progress.
