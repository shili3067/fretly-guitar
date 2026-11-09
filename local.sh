#!/usr/bin/env bash
# 不用 Docker、不用 Python，直接在本机启动 Fretly（只需要 Node.js）。
#   ./local.sh          构建前端（有改动才构建）并启动
#   ./local.sh stop     停止
#   ./local.sh logs     看日志
# 国内网络装依赖慢：FRETLY_CN=1 ./local.sh（npm 走 npmmirror）
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p data
pidfile=data/server.pid

stop() {
  if [ -f "$pidfile" ]; then kill "$(cat "$pidfile")" 2>/dev/null || true; rm -f "$pidfile"; echo "已停止"; fi
}
case "${1:-start}" in
  stop) stop; exit 0 ;;
  logs) tail -n 50 -f data/server.log; exit 0 ;;
esac
stop >/dev/null

command -v node >/dev/null || { echo "需要 Node.js 20.19+（brew install node）"; exit 1; }
[ "${FRETLY_CN:-0}" = "1" ] && export npm_config_registry="https://registry.npmmirror.com" COREPACK_NPM_REGISTRY="https://registry.npmmirror.com"

pnpm_cmd="pnpm"
command -v pnpm >/dev/null || pnpm_cmd="npx --yes pnpm@10.29.2"
if [ ! -d node_modules ]; then echo "安装前端依赖…"; $pnpm_cmd install --frozen-lockfile; fi
if [ ! -f dist/index.html ] || [ -n "$(find src index.html public assets -newer dist/index.html -print -quit)" ]; then
  echo "构建前端…"
  $pnpm_cmd build >/dev/null
fi

ip=""
command -v ipconfig >/dev/null && ip=$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || true)
[ -z "$ip" ] && ip=$(hostname -I 2>/dev/null | awk '{print $1}' || true)
scripts/make-cert.sh "$ip"

nohup node server/index.mjs > data/server.log 2>&1 &
echo $! > "$pidfile"
for _ in $(seq 1 20); do curl -s http://127.0.0.1:8000/api/health >/dev/null 2>&1 && break; sleep 0.3; done
if ! curl -s http://127.0.0.1:8000/api/health >/dev/null 2>&1; then echo "服务没起来，日志："; tail -n 30 data/server.log; exit 1; fi

echo
echo "Fretly 已启动"
echo "  电脑:  http://localhost:8000"
[ -n "$ip" ] && echo "  手机:  https://$ip:8443   （第一次先在手机打开 http://$ip:8000/ca 安装证书）"
echo "  存档:  $PWD/data/state.json"
echo "  停止:  ./local.sh stop"
