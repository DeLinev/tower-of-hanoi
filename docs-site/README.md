# Tower of Hanoi documentation

This [Docusaurus](https://docusaurus.io/) site has its own dependencies. From the repository root, use Node.js 24 and npm.

```sh
npm --prefix docs-site ci
npm --prefix docs-site start
```

Edit the Markdown pages under [docs](docs) and register new pages in [sidebars.ts](sidebars.ts). The homepage and the [project README](../README.md) share the screenshot in `static/img/game.png`.

## Verify changes

```sh
npm --prefix docs-site run typecheck
npm --prefix docs-site run build
npm --prefix docs-site run serve
```

The build writes static files to `docs-site/build/` and checks internal links. Set the `url` and `baseUrl` in [docusaurus.config.ts](docusaurus.config.ts) to match the host before publishing. The defaults target local preview.
