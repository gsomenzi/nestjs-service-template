#!/usr/bin/env bash
set -euo pipefail

VERSION=$(node -p "require('./package.json').version")
TAG="v${VERSION}"

if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  if git remote get-url origin >/dev/null 2>&1; then
    if git ls-remote --tags origin "refs/tags/${TAG}" 2>/dev/null | grep -q "refs/tags/${TAG}"; then
      echo "❌ A versão ${TAG} já existe no remote."
      echo "   Faça bump da versão no package.json antes de enviar para main."
      exit 1
    fi
  fi
fi

echo "✅ Versão ${TAG} ainda não foi publicada."
