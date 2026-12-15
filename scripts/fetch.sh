#!/bin/bash
# Checks out Activepieces at ACTIVEPIECES_REF into upstream/, which scripts/build.sh builds the piece in:
# every workspace but the other community pieces, less the few the server needs, blobs fetched as read.
# Its .git goes once the checkout is made, since what builds there is Activepieces' code.
#
#   bash scripts/fetch.sh

set -euo pipefail
cd "$(dirname "$0")/.."

ref="$(tr -d '[:space:]' < ACTIVEPIECES_REF)"
rm -rf upstream
git init -q upstream
git -C upstream remote add origin https://github.com/activepieces/activepieces.git
git -C upstream sparse-checkout set --no-cone '/*' '!/packages/pieces/community/*' \
    /packages/pieces/community/facebook-leads/ /packages/pieces/community/intercom/ \
    /packages/pieces/community/microsoft-teams-bot/ /packages/pieces/community/slack/ \
    /packages/pieces/community/square/
git -C upstream fetch -q --depth 1 --filter=blob:none origin "$ref"
git -C upstream -c advice.detachedHead=false checkout -q FETCH_HEAD
rm -rf upstream/.git
