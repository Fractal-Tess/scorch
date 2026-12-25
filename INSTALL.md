# Installing Scorch

Scorch ships two executables: `scorchd`, the HTTP service, and `scorch`, the client and MCP adapter. Every method below installs both. Release builds support `x86_64-linux` and `aarch64-linux`.

The service listens on `http://127.0.0.1:33000` by default. Point the client elsewhere with `SCORCH_API_URL` or `--api-url`. All server settings are listed in the [configuration guide](https://scorch.fractal-tess.xyz/configuration).

## Docker

The release image is a multi-platform `scratch` image containing only `scorchd`, the `scorch` client, their required shared libraries, TLS roots, and an empty temporary directory. It runs as an unprivileged user and starts `scorchd` automatically:

```sh
docker run --rm -p 33000:33000 ghcr.io/fractal-tess/scorch:latest
```

Use the bundled client from another container on the same network, or point a host-installed client at `http://127.0.0.1:33000`. Configuration uses the same `SCORCH_*` environment variables as `scorchd`.

## Installer

Install the latest release into `~/.local/bin` with curl or wget:

```sh
curl -fsSL https://github.com/Fractal-Tess/scorch/releases/latest/download/install.sh | sh
```

```sh
wget -qO- https://github.com/Fractal-Tess/scorch/releases/latest/download/install.sh | sh
```

The installer detects the Linux architecture and verifies the release checksum. Pin a version or choose another directory with:

```sh
curl -fsSL https://raw.githubusercontent.com/Fractal-Tess/scorch/v0.8.1/install.sh \
  | sh -s -- --version 0.8.1 --install-dir ~/.local/bin
```

## Release archive

Download the archive from [GitHub Releases](https://github.com/Fractal-Tess/scorch/releases) for the current Linux architecture and verify its published checksum:

```sh
VERSION=0.8.1
TARGET="$(uname -m)-unknown-linux-gnu"
ARCHIVE="scorch-v${VERSION}-${TARGET}.tar.xz"
BASE="https://github.com/Fractal-Tess/scorch/releases/download/v${VERSION}"

curl -fLO "${BASE}/${ARCHIVE}"
curl -fLO "${BASE}/${ARCHIVE}.sha256"
sha256sum --check "${ARCHIVE}.sha256"
tar -xJf "${ARCHIVE}"
sudo install -Dm755 \
  "scorch-v${VERSION}-${TARGET}/bin/scorch" \
  "scorch-v${VERSION}-${TARGET}/bin/scorchd" \
  /usr/local/bin/
```

## Nix

Nix downloads the same fixed-hash CI binaries rather than compiling the Rust workspace:

```sh
nix run github:Fractal-Tess/scorch/v0.8.1#scorch -- --help
nix run github:Fractal-Tess/scorch/v0.8.1#scorchd -- --help
```

Use `github:Fractal-Tess/scorch/v0.8.1` as a flake input. The flake exports packages, an overlay, NixOS and Home Manager modules, checks, and the Agent Skill. The NixOS service is enabled at boot by default; set `services.scorchd.autoStart = false` to keep a manually startable unit without an automatic boot edge. Both package defaults track the flake's tested `0.8.1` release binaries, while explicit `package` values may override them. See the [Nix guide](https://scorch.fractal-tess.xyz/nix) for a complete declarative configuration.

## Search engines

The server allows 19 live-validated, credential-free engines by default: bing, brave-web, crates-io, crossref, docker-hub, duckduckgo, github, google-cse, hacker-news, hugging-face, mwmbl, npm, nvd, openalex, open-library, pubmed, wikidata, wikipedia, yahoo. A request that does not choose engines uses only DuckDuckGo. Pick others per request:

```sh
scorch search "rust HTTP clients" --category github
scorch search "rust HTTP clients" --engine brave-web
scorch search "времето в София" --country bg --language bg --engine google-cse
scorch search "времето в София" --country bg --language bg --engine bing,duckduckgo
```

`brave-web` scrapes Brave's public HTML and is best-effort; `brave` is the separate official API adapter and needs a key. The official Google JSON API adapter also needs credentials, and [Google's Custom Search JSON API](https://developers.google.com/custom-search/v1/overview) is closed to new customers and scheduled for retirement on January 1, 2027. `google-cse` uses Blackle's public Programmable Search Engine and may change independently of Scorch. See [search-engines.md](search-engines.md) for every engine.

## Connect an agent over MCP

Start `scorchd` first. Each agent spawns `scorch mcp` as a local stdio child process, discovers its six tools, and forwards calls to the daemon. The `scorch` executable must be on the agent's `PATH`.

[Claude Code](https://code.claude.com/docs/en/mcp):

```sh
claude mcp add --scope user scorch -- scorch mcp
```

[Codex](https://developers.openai.com/codex/mcp/):

```sh
codex mcp add scorch -- scorch mcp
```

[Gemini CLI](https://geminicli.com/docs/tools/mcp-server/):

```sh
gemini mcp add --scope user scorch scorch mcp
```

[OpenCode](https://opencode.ai/docs/mcp-servers/), merged into `~/.config/opencode/opencode.json`:

```json
{
  "mcp": {
    "scorch": {
      "type": "local",
      "command": ["scorch", "mcp"],
      "enabled": true
    }
  }
}
```

Other clients that use the common `mcpServers` format:

```json
{
  "mcpServers": {
    "scorch": {
      "command": "scorch",
      "args": ["mcp"]
    }
  }
}
```

The tools are `scorch_search`, `scorch_scrape`, `scorch_map`, `scorch_crawl_start`, `scorch_crawl_status`, and `scorch_crawl_cancel`. Some clients prefix tool names with the server name, so OpenCode shows `scorch_scorch_search`. Protocol output stays on stdout. Check connections with `claude mcp list`, `codex mcp list`, `opencode mcp list`, or `gemini mcp list`.

## Agent Skill

The skill lives at [`.agents/skills/scorch/SKILL.md`](.agents/skills/scorch/SKILL.md). Install it with the open Agent Skills CLI:

```sh
npx skills add Fractal-Tess/scorch --skill scorch
```

Or build its Nix package:

```sh
nix build github:Fractal-Tess/scorch/v0.8.1#skill
```

## Python and JavaScript clients

Typed HTTP clients with no runtime dependencies live under [`clients/`](clients/). They install from a repository checkout and are not yet published to PyPI or npm.

```sh
python -m pip install ./clients/python
npm install ./clients/javascript
```

```python
from scorch_client import ScorchClient

results = ScorchClient().search("Rust", categories=["github"])
```

```js
import { ScorchClient } from "@fractal-tess/scorch";

const results = await new ScorchClient().search("Rust", {
  categories: ["github"],
});
```

Both cover health, readiness, search, scrape, map, crawl lifecycle, structured errors, authenticated gateway headers, timeouts, cancellation where supported, and bounded response reads. See the [client guide](https://scorch.fractal-tess.xyz/clients).

## Security

Direct fetches and Obscura traffic share SSRF, DNS, redirect, unsafe-port, response-size, concurrency, and deadline controls. Crawl state is bounded, ephemeral, and lost when `scorchd` restarts. Scorch has no built-in authentication: put authentication and TLS at a gateway in front of it, and do not expose it to an untrusted network without them.
