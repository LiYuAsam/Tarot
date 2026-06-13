#!/usr/bin/env bash

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
EXTENSION_DIR="${PROJECT_ROOT}/build/extension"
NODE_VERSION="${NODE_VERSION:-24.14.1}"

load_nvm() {
  if command -v nvm >/dev/null 2>&1; then
    return 0
  fi

  if [[ -n "${NVM_DIR:-}" && -s "${NVM_DIR}/nvm.sh" ]]; then
    # shellcheck disable=SC1090
    . "${NVM_DIR}/nvm.sh"
    return 0
  fi

  if [[ -s "${HOME}/.nvm/nvm.sh" ]]; then
    # shellcheck disable=SC1090
    . "${HOME}/.nvm/nvm.sh"
    return 0
  fi

  return 1
}

if ! load_nvm; then
  echo "nvm 未找到，请先安装或在当前 shell 中加载 nvm。"
  exit 1
fi

nvm use "${NODE_VERSION}"

npm --prefix "${PROJECT_ROOT}" run build:web
npm --prefix "${EXTENSION_DIR}" run build
npm --prefix "${EXTENSION_DIR}" run package

echo "插件打包完成，输出目录：${EXTENSION_DIR}"
