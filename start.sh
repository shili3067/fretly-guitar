#!/usr/bin/env bash
# Fretly Docker 启动（可选）。推荐直接 ./local.sh，只需要 Node。
# 国内网络：FRETLY_CN=1 ./start.sh（npm 走国内源）
#           再加 FRETLY_REGISTRY=<镜像站前缀>/ 可替换基础镜像来源
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p data

ip=""
command -v ipconfig >/dev/null && ip=$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || true)
[ -z "$ip" ] && ip=$(hostname -I 2>/dev/null | awk '{print $1}' || true)
scripts/make-cert.sh "$ip"

if [ "${FRETLY_CN:-0}" = "1" ]; then
  export FRETLY_NPM="https://registry.npmmirror.com"
fi
rm -f .env
docker compose up -d --build

echo
echo "Fretly 已启动（Docker）"
echo "  电脑:  http://localhost:8000"
[ -n "$ip" ] && echo "  手机:  https://$ip:8443   （第一次先在手机打开 http://$ip:8000/ca 安装证书）"
echo "  存档:  $(pwd)/data/state.json"
echo "  停止:  docker compose down"
