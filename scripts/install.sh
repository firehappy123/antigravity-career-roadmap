#!/usr/bin/env bash
set -euo pipefail

SRC_DIR="$(cd "$(dirname "$0")/.." && pwd)"
DEST_DIR="${HOME}/.gemini/config/plugins/career-roadmap"

echo "Installing Antigravity Career Roadmap plugin to: ${DEST_DIR}"
mkdir -p "${DEST_DIR}"

for item in plugin.json mcp_config.json package.json assets rules skills server dist; do
  if [ -e "${SRC_DIR}/${item}" ]; then
    rm -rf "${DEST_DIR}/${item}"
    cp -R "${SRC_DIR}/${item}" "${DEST_DIR}/${item}"
  fi
done

cd "${DEST_DIR}"
echo "Installing runtime dependencies (npm install --omit=dev)..."
npm install --omit=dev --no-audit --no-fund

echo ""
echo "Done! Restart Antigravity once to see '学习进度' in the sidebar and '+' menu."
