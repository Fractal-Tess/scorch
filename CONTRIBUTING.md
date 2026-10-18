# Contributing to Scorch

## Development shell

The included `.envrc` loads the flake development shell:

```sh
direnv allow
cargo run -p scorch-server --
```

Without direnv, use `nix develop`.

## Checks

Run the core checks before sending a change:

```sh
cargo fmt --all --check
cargo check --workspace --all-targets --locked
cargo clippy --workspace --all-targets --all-features --locked -- -D warnings
cargo test --workspace --all-targets --locked
cargo deny check advisories licenses sources
```

## Documentation site

The docs at [scorch.fractal-tess.xyz](https://scorch.fractal-tess.xyz) are an Astro site in `docs/`, built with Bun:

```sh
cd docs
bun install --frozen-lockfile
bun run build
```

## Application clients

```sh
cd clients/python
python -m pip install --editable . -r requirements-dev.txt
ruff format --check . && ruff check .
basedpyright src
python -m unittest discover -s tests -v

cd ../javascript
npm ci
npm run check
npm test
```

## README images

The README cover and gallery are composed from HTML layouts in `assets/screenshots/source/`, one file per image, sharing `style.css`. The terminal windows contain real `scorch` output pasted into the HTML. The docs windows load raw captures from `assets/screenshots/source/shots/`, which is not committed. The layouts load Geist and Source Serif from `docs/node_modules`, so run `bun install` in `docs/` first.

To remake them:

1. Run the docs site (`bun run astro dev` in `docs/`) and capture `/` and `/mcp` at 1440 × 900 with a device scale of 2, with the Astro dev toolbar removed, as `shots/docs-home.png` and `shots/docs-mcp.png`.
2. If the output has changed, rerun the commands shown in the terminal windows against a local `scorchd` and replace the JSON in the HTML.
3. Render each layout and convert it to WebP. `mcp.html` is 1600 × 900; the others are 1600 × 1000.

```sh
cd assets/screenshots/source
google-chrome-stable --headless=new --hide-scrollbars --allow-file-access-from-files \
  --force-device-scale-factor=2 --window-size=1600,1000 --screenshot=/tmp/hero.png hero.html
cwebp -q 82 /tmp/hero.png -o ../hero.webp
```
