#!/usr/bin/env bash
# 生成局域网 HTTPS 证书：一张自签根证书（手机安装一次）+ 一张服务器证书。
# 用法：scripts/make-cert.sh [局域网IP]   证书在 data/certs/
set -euo pipefail
cd "$(dirname "$0")/.."
dir=data/certs
mkdir -p "$dir"
ip="${1:-}"
host="$(hostname -s 2>/dev/null || hostname)"

if [ ! -f "$dir/ca.crt" ]; then
  cat > "$dir/ca.cnf" <<CNF
[req]
distinguished_name = dn
prompt = no
x509_extensions = v3_ca
[dn]
CN = Fretly Local CA
[v3_ca]
basicConstraints = critical, CA:TRUE
keyUsage = critical, keyCertSign, cRLSign
subjectKeyIdentifier = hash
CNF
  openssl req -x509 -new -nodes -newkey rsa:2048 -keyout "$dir/ca.key" -out "$dir/ca.crt" -days 3650 -config "$dir/ca.cnf" >/dev/null 2>&1
  echo "已生成根证书 $dir/ca.crt"
fi

# 服务器证书带上当前 IP；IP 变了就重新签
want="localhost,127.0.0.1,${ip},${host}.local"
if [ -f "$dir/server.crt" ] && [ "$(cat "$dir/server.san" 2>/dev/null)" = "$want" ]; then exit 0; fi
san="DNS:localhost,IP:127.0.0.1,DNS:${host}.local"
[ -n "$ip" ] && san="$san,IP:$ip"
cat > "$dir/server.ext" <<EXT
basicConstraints = CA:FALSE
keyUsage = critical, digitalSignature, keyEncipherment
extendedKeyUsage = serverAuth
subjectAltName = $san
EXT
openssl req -new -nodes -newkey rsa:2048 -keyout "$dir/server.key" -out "$dir/server.csr" -subj "/CN=Fretly" >/dev/null 2>&1
# iOS 要求服务器证书有效期 ≤ 825 天
openssl x509 -req -in "$dir/server.csr" -CA "$dir/ca.crt" -CAkey "$dir/ca.key" -CAcreateserial \
  -out "$dir/server.crt" -days 825 -sha256 -extfile "$dir/server.ext" >/dev/null 2>&1
echo "$want" > "$dir/server.san"
echo "已签发服务器证书（$san）"
