<p align="center">
  <img src="assets/logo.png" alt="Scorch" width="160" height="160" />
</p>

<p align="center">
  <a href="https://github.com/Fractal-Tess/scorch/releases/latest"><img src="https://img.shields.io/github/v/release/Fractal-Tess/scorch?sort=semver&color=a970ff" alt="Latest release" /></a>
  <a href="https://github.com/Fractal-Tess/scorch/actions/workflows/release.yml"><img src="https://img.shields.io/github/actions/workflow/status/Fractal-Tess/scorch/release.yml?label=build" alt="Release build status" /></a>
  <a href="https://scorch.fractal-tess.xyz"><img src="https://img.shields.io/badge/docs-scorch.fractal--tess.xyz-2b2b2b" alt="Documentation" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-2b2b2b.svg" alt="MIT license" /></a>
</p>

<h1 align="center">Scorch</h1>

<p align="center">
  <img src="assets/screenshots/hero.webp" alt="The Scorch documentation site, with a terminal in front running scorch search and printing the JSON results" width="100%" />
</p>

<p align="center">
  Self-hosted web search, scraping, mapping and crawling in Rust, for people and AI agents.
</p>

Agents and scripts that read the web usually need a search API, a headless browser farm, and a queue with a database behind it. Scorch puts all of that in one process. `scorchd` serves an HTTP API with metasearch over 19 public engines and a JavaScript renderer ([Obscura](https://github.com/h4ckf0r0day/obscura)) embedded in the binary. `scorch` is a small client that also runs as an MCP stdio adapter. There is no database, broker, or external browser to deploy.

- **Search** DuckDuckGo, Bing, GitHub, crates.io, Wikipedia, PubMed and others in one request, with results merged and their sources noted.
- **Scrape** any page through a stealth browser into Markdown, HTML, plain text or links, with a short in-memory cache for repeat requests.
- **Map and crawl** a site within page and depth limits, as jobs you can poll or cancel.

## Quick start

Install the release binaries ([other methods](INSTALL.md): Docker, Nix, release archives), start the service, and query it:

```sh
curl -fsSL https://github.com/Fractal-Tess/scorch/releases/latest/download/install.sh | sh
scorchd &

scorch search "rust async runtime" --limit 5
scorch scrape https://example.com --format markdown,links
scorch map https://example.com --limit 100
scorch crawl https://example.com --limit 20 --max-depth 2 --wait
```

Every command prints JSON. To give an agent the same tools, register the MCP adapter, for example in Claude Code:

```sh
claude mcp add --scope user scorch -- scorch mcp
```

[INSTALL.md](INSTALL.md) has setup for Codex, Gemini CLI, OpenCode and other MCP clients, the Agent Skill, and the Python and JavaScript clients.

## A closer look

<table>
  <tr>
    <td><img src="assets/screenshots/scrape.webp" alt="scorch scrape rendering the JavaScript-only Quotes to Scrape page and returning its quotes as Markdown" /></td>
    <td><img src="assets/screenshots/map.webp" alt="scorch map listing twelve category URLs discovered on Books to Scrape" /></td>
  </tr>
  <tr>
    <td colspan="2"><img src="assets/screenshots/mcp.webp" alt="The MCP server page of the documentation, showing an AI client connected through scorch mcp to scorchd" /></td>
  </tr>
</table>

## Footprint

Against a full Firecrawl `2.11.0` Docker Compose deployment, on the same host and the same four-page browser-rendered scrape:

| Measured result | Firecrawl | Scorch `0.7.0` |
| --- | ---: | ---: |
| Long-running deployment units | 6 containers | **1 process** |
| Sequential scrape latency, median | 0.892 s | **0.638 s** |
| Throughput at concurrency 4 | 3.61 req/s | **5.56 req/s** |
| Warm-idle memory | 3,128 MiB | **38 MiB** |

It is a small microbenchmark, not a feature-parity or extraction-quality comparison. Method, host and the full results are in [BENCHMARK.md](BENCHMARK.md).

## Documentation

- [INSTALL.md](INSTALL.md): Docker, installer, Nix, search engines, MCP clients, security
- [CONTRIBUTING.md](CONTRIBUTING.md): development shell, checks, docs site, README images
- [scorch.fractal-tess.xyz](https://scorch.fractal-tess.xyz): [getting started](https://scorch.fractal-tess.xyz/getting-started), [CLI](https://scorch.fractal-tess.xyz/cli), [HTTP API](https://scorch.fractal-tess.xyz/api), [architecture](https://scorch.fractal-tess.xyz/architecture), [configuration](https://scorch.fractal-tess.xyz/configuration)
- [search-engines.md](search-engines.md): engine compatibility inventory
- [CHANGELOG.md](CHANGELOG.md)

## License

Scorch is MIT licensed © 2026 Fractal-Tess. Dependency licenses and attributions are recorded in [THIRD_PARTY_LICENSES.html](THIRD_PARTY_LICENSES.html).
