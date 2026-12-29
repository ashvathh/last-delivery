#!/bin/bash
cd "$(dirname "$0")" || exit 1
if ! command -v node >/dev/null; then echo "Node.js is not installed. Get it from https://nodejs.org, then try again."; read -r -p "Press Enter to close"; exit 1; fi
node server.js
