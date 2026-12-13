#!/usr/bin/env bash
# Mac/Linux: ./run.sh installs (first time) and starts the whole app.
cd "$(dirname "$0")"
command -v node >/dev/null || { echo "Install Node.js from https://nodejs.org first"; exit 1; }
[ -d node_modules ] && [ -d server/node_modules ] && [ -d client/node_modules ] || npm run install:all
npm run dev
