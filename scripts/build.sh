#!/bin/bash
# Builds the npm package from piece/, the piece's folder exactly as Activepieces' own repository holds it, inside
# the checkout scripts/fetch.sh made: install, build, lint, the piece's tests, then the CLI's bundle, a dist
# with no dependencies, written to out/ as the package npm.json describes, at the piece's version. Activepieces'
# CDN holds a piece's logo only once its PR merges, so the bundle names npm.json's logoUrl in its place. Runs
# where bun is: oven/bun in CI and in check.sh.
#
#   bash scripts/build.sh

set -euo pipefail
cd "$(dirname "$0")/.."
root="$PWD"

[ -d upstream ] || { echo "build.sh: no upstream/; run scripts/fetch.sh first" >&2; exit 1; }
pkg="$(bun -e 'console.log(require("./piece/package.json").name)')"
dir="packages/pieces/community/${pkg#@activepieces/piece-}"

rm -rf "upstream/${dir}" out
cp -r piece "upstream/${dir}"
cd upstream
PKG="$pkg" DIR="$dir" bun -e '
    const fs = require("fs");
    const base = JSON.parse(fs.readFileSync("tsconfig.base.json", "utf8"));
    base.compilerOptions.paths[process.env.PKG] = [`${process.env.DIR}/src/index.ts`];
    fs.writeFileSync("tsconfig.base.json", JSON.stringify(base, null, 2) + "\n");'

CI=true bun install --ignore-scripts
./node_modules/.bin/turbo run build lint --filter="$pkg" --filter=@activepieces/cli
(cd "$dir" && "${root}/upstream/node_modules/.bin/vitest" run)
(cd "$dir" && NODE_PATH="${root}/upstream/packages/cli/node_modules" bun run bundle)

cd "$root"
cp -r "upstream/${dir}/dist" out
cp README.md LICENSE out/
bun -e '
    const fs = require("fs");
    const { logoUrl, ...meta } = require("./npm.json");
    const built = JSON.parse(fs.readFileSync("out/package.json", "utf8"));
    const bundle = fs.readFileSync("out/src/index.js", "utf8");
    const cdn = /https:\/\/cdn\.activepieces\.com\/pieces\/[a-z0-9-]+\.png/g;
    if (!cdn.test(bundle)) throw new Error("the bundle names no logo on the Activepieces CDN to replace");
    fs.writeFileSync("out/src/index.js", bundle.replace(cdn, logoUrl));
    const pkg = { ...meta, version: built.version, type: built.type, main: built.main, dependencies: {},
        files: [...built.files, "README.md", "LICENSE"] };
    fs.writeFileSync("out/package.json", JSON.stringify(pkg, null, 2) + "\n");'
bun -e 'const p = require("./out/package.json"); console.log(`build.sh: out/ holds ${p.name} ${p.version}`)'
