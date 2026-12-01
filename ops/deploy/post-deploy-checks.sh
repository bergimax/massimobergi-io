#!/usr/bin/env bash
# Post-deploy checks with curl only (task 020; R-005 section D). No key, no secret needed.
#
#   bash ops/deploy/post-deploy-checks.sh --production https://massimobergi.io site/dist
#   bash ops/deploy/post-deploy-checks.sh --preview https://preview.massimobergi.io
#
# One line per check ("ok: ..."), exit 1 on the first failure ("FAIL: ..."), exit 2 on bad usage.
# It prints names and status codes only: never bodies, credentials or tokens.
set -euo pipefail
LC_ALL=C
export LC_ALL

usage() {
  echo "usage: post-deploy-checks.sh --production <https-origin> <dist-dir> | --preview <https-origin>" >&2
  exit 2
}

[ "$#" -ge 2 ] || usage
mode=$1
origin=${2%/}
[[ $origin =~ ^https://[A-Za-z0-9.-]+$ ]] || usage
host=${origin#https://}
case "$mode" in
  --production) [ "$#" -eq 3 ] || usage; dist=${3%/}; [ -d "$dist" ] || usage ;;
  --preview) [ "$#" -eq 2 ] || usage ;;
  *) usage ;;
esac

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

CURL=(curl -sS --max-time 20 --retry 3 --retry-delay 2 --retry-connrefused)

ok() { echo "ok: $1"; }
# noxrt <label>: production responses must carry no X-Robots-Tag (checked on every fetched URL).
noxrt() { [ -z "$(header x-robots-tag)" ] || fail "$1 carries an X-Robots-Tag on production"; }
fail() { echo "FAIL: $1" >&2; exit 1; }

# get <url> [curl args...]: body in $tmp/body, headers in $tmp/head, status code in $code.
get() {
  local url=$1
  shift
  code=$("${CURL[@]}" -o "$tmp/body" -D "$tmp/head" -w '%{http_code}' "$@" "$url") || code=000
}

# header <name>: value of a response header from the last get (empty if absent).
header() {
  grep -i "^$1:" "$tmp/head" | tail -n 1 | sed -e "s/^[^:]*:[[:space:]]*//" -e 's/\r$//' || true
}

# redirect_to <url> <expected-location>: one hop, 301/302/307/308, exact absolute target.
redirect_to() {
  local out rcode rurl
  out=$("${CURL[@]}" -o /dev/null -w '%{http_code} %{redirect_url}' "$1") || out="000 "
  rcode=${out%% *}
  rurl=${out#* }
  case "$rcode" in 301 | 302 | 307 | 308) ;; *) fail "$1 answered $rcode, expected a redirect" ;; esac
  [ "$rurl" = "$2" ] || fail "$1 redirects to an unexpected target"
  ok "redirect $1 -> $2 ($rcode)"
}

if [ "$mode" = "--preview" ]; then
  get "$origin/"
  [ "$code" = 401 ] || fail "preview / answered $code, expected 401"
  header x-robots-tag | grep -qi 'noindex' || fail "preview / lacks X-Robots-Tag noindex"
  [ "$(header x-robots-tag | tr -d ' ' | tr '[:upper:]' '[:lower:]')" = "noindex,nofollow" ] || fail "preview X-Robots-Tag is not 'noindex, nofollow'"
  header www-authenticate | grep -qi '^basic' || fail "preview / lacks WWW-Authenticate: Basic"
  ok "preview / answers 401 with noindex, nofollow and Basic"

  get "$origin/robots.txt"
  [ "$code" = 200 ] || fail "preview /robots.txt answered $code, expected 200"
  # Strict byte match on purpose: the exact newline form is verified live in 020c C8.
  printf 'User-agent: *\nDisallow: /\n' | cmp -s - "$tmp/body" || fail "preview /robots.txt is not exactly the disallow-all body"
  ok "preview /robots.txt is exactly 'User-agent: *' / 'Disallow: /'"

  get "$origin/sitemap.xml"
  [ "$code" = 401 ] || fail "preview /sitemap.xml answered $code, expected 401"
  ok "preview /sitemap.xml answers 401"
  echo "preview checks passed (certificate verified: no -k)"
  exit 0
fi

# ---- production ----
[ -f "$dist/sitemap.xml" ] || fail "$dist/sitemap.xml missing"

# Pages: every <loc> of the built sitemap answers 200 with no redirect and is byte-identical to the built page.
pages=()
while IFS= read -r loc; do
  [[ $loc == "$origin/"* ]] || fail "sitemap URL outside $origin"
  pages+=("${loc#"$origin"}")
done < <(grep -o '<loc>[^<]*</loc>' "$dist/sitemap.xml" | sed -e 's/<loc>//' -e 's#</loc>##')
# Sixteen pages: eight pairs, Italian and English (D-046, D-047). The count of the built index.html files must agree.
[ "${#pages[@]}" -eq 16 ] || fail "sitemap lists ${#pages[@]} URLs, expected 16"
built=$(find "$dist" -name index.html | wc -l)
[ "$built" -eq 16 ] || fail "$dist holds $built index.html files, expected 16"

for p in "${pages[@]}"; do
  [[ $p == */ ]] || fail "sitemap path $p does not end with a slash"
  file="$dist${p}index.html"
  [ -f "$file" ] || fail "built page for $p missing"
  get "$origin$p"
  [ "$code" = 200 ] || fail "$p answered $code, expected 200 with no redirect"
  noxrt "$p"
  cmp -s "$tmp/body" "$file" || fail "$p differs from the built page"
  ok "page $p is 200 and byte-identical to the build"
done

# sitemap.xml and robots.txt: right type or body, identical to the build.
get "$origin/sitemap.xml"
[ "$code" = 200 ] || fail "/sitemap.xml answered $code"
noxrt /sitemap.xml
header content-type | grep -qi 'xml' || fail "/sitemap.xml content type is not XML"
cmp -s "$tmp/body" "$dist/sitemap.xml" || fail "/sitemap.xml differs from the build"
ok "/sitemap.xml is XML and identical to the build"

get "$origin/robots.txt"
[ "$code" = 200 ] || fail "/robots.txt answered $code"
noxrt /robots.txt
header content-type | tr '[:upper:]' '[:lower:]' | grep -q '^text/plain' || fail "/robots.txt content type does not start with text/plain"
cmp -s "$tmp/body" "$dist/robots.txt" || fail "/robots.txt differs from the build"
ok "/robots.txt is identical to the build"

# llms.txt: hard gate on the exact content type.
get "$origin/llms.txt"
[ "$code" = 200 ] || fail "/llms.txt answered $code"
noxrt /llms.txt
[ "$(header content-type | tr '[:upper:]' '[:lower:]')" = "text/plain; charset=utf-8" ] || fail "/llms.txt content type is not 'text/plain; charset=utf-8'"
cmp -s "$tmp/body" "$dist/llms.txt" || fail "/llms.txt differs from the build"
ok "/llms.txt is text/plain; charset=utf-8 and identical to the build"

# Every other built file (icons, og-image.png, ...) answers 200 and is identical.
n=0
while IFS= read -r f; do
  rel=${f#"$dist"/}
  case "$rel" in index.html | */index.html | sitemap.xml | robots.txt | llms.txt) continue ;; esac
  get "$origin/$rel"
  [ "$code" = 200 ] || fail "/$rel answered $code"
  noxrt "/$rel"
  cmp -s "$tmp/body" "$f" || fail "/$rel differs from the build"
  n=$((n + 1))
done < <(find "$dist" -type f | sort)
ok "$n other built files answer 200 and are identical"

# One-hop redirects: no trailing slash and explicit index.html forms.
for p in "${pages[@]}"; do
  if [ "$p" != "/" ]; then
    redirect_to "$origin${p%/}" "$origin$p"
  fi
  redirect_to "$origin${p}index.html" "$origin$p"
done
redirect_to "https://www.$host/" "$origin/"
redirect_to "http://$host/" "$origin/"

# Headers on the home page.
get "$origin/" -H 'Accept-Encoding: identity'
noxrt /
[ -n "$(header strict-transport-security)" ] || fail "/ lacks Strict-Transport-Security"
[ "$(header x-content-type-options | tr '[:upper:]' '[:lower:]')" = "nosniff" ] || fail "/ lacks X-Content-Type-Options: nosniff"
[ -n "$(header referrer-policy)" ] || fail "/ lacks Referrer-Policy"
ok "no X-Robots-Tag; HSTS, nosniff and Referrer-Policy present"

get "$origin/" -H 'Accept-Encoding: gzip'
[ "$(header content-encoding | tr '[:upper:]' '[:lower:]')" = "gzip" ] || fail "/ is not compressed with gzip when requested"
ok "gzip compression on /"

echo "production checks passed"
