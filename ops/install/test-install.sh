#!/usr/bin/env bash
# Local test harness for install-server-services.sh (task 030, criterion 13).
# Runs the script against a temporary fake root with stub binaries (systemctl, docker, caddy, ufw, ss,
# curl, ...). It changes nothing on this machine, never touches system paths and needs no network.
#
#   bash ops/install/test-install.sh
#
# Exit 0 when every check passes, 1 otherwise.
# shellcheck disable=SC2016  # the stub bodies are single-quoted on purpose
set -uo pipefail
LC_ALL=C
export LC_ALL

HERE=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
REPO=$(cd "$HERE/../.." && pwd)
SCRIPT="$HERE/install-server-services.sh"
T=$(mktemp -d)
trap 'rm -rf "$T"' EXIT
PASS=0
FAIL=0
SECRET_VALUE="TESTONLY-never-print-this-value"

check() { # check <description> <command...>
  local d=$1
  shift
  if "$@" >/dev/null 2>&1; then PASS=$((PASS + 1)); echo "ok:   $d"; else FAIL=$((FAIL + 1)); echo "FAIL: $d"; fi
}
not() { ! "$@"; }

# ---- stubs ----------------------------------------------------------------------------------------------
mkbin() { # mkbin <dir> [command to leave out ...]
  local b=$1 skip=" ${*:2} "
  mkdir -p "$b"
  emit() { # emit <name> <body>: write a stub unless it is left out
    if [[ $skip == *" $1 "* ]]; then # left out: a stub that fails like a missing or broken command
      printf '#!/usr/bin/env bash\nexit 127\n' >"$b/$1"
      chmod +x "$b/$1"
      return 0
    fi
    printf '#!/usr/bin/env bash\nS="${STUB_STATE:?}"\n%s\n' "$2" >"$b/$1"
    chmod +x "$b/$1"
  }
  emit id 'if [ "${1:-}" = -u ]; then cat "$S/uid" 2>/dev/null || echo 0; else exit 1; fi'
  emit getent '[ "$1" = passwd ] && [ -e "$S/user-$2" ] && echo "$2:x:999:999::/nonexistent:/usr/sbin/nologin" || exit 2'
  emit useradd 'touch "$S/user-${@: -1}"; echo "useradd $*" >>"$S/calls.log"'
  emit chown 'echo "chown $*" >>"$S/calls.log"'
  emit systemctl 'echo "systemctl $*" >>"$S/systemctl.log"
args=("$@"); u="${args[*]: -1}"; case "$u" in *.*) ;; *) u="$u.service" ;; esac
case "$1" in
  is-active) [ -e "$S/active-$u" ] ;;
  is-enabled) [ -e "$S/enabled-$u" ] ;;
  enable) touch "$S/active-$u" "$S/enabled-$u" ;;
  disable) rm -f "$S/active-$u" "$S/enabled-$u" ;;
  *) true ;;
esac'
  emit docker 'if [ "$1" != compose ]; then exit 0; fi
shift
name=$(basename "$PWD")
case "${1:-}" in
  version) echo "Docker Compose version stub" ;;
  config) true ;;
  ps) [ -e "$S/up-$name" ] && echo abc123 || true ;;
  up) touch "$S/up-$name"; echo "docker compose up $name" >>"$S/calls.log"
      [ "$name" = umami ] && echo "LISTEN 0 4096 127.0.0.1:3000 0.0.0.0:*" >>"$S/listeners"
      [ "$name" = uptime-kuma ] && echo "LISTEN 0 4096 127.0.0.1:3001 0.0.0.0:*" >>"$S/listeners" ; true ;;
  down) rm -f "$S/up-$name"; echo "docker compose $*  ($name)" >>"$S/calls.log"
      sed -i "/:3000 /d;/:3001 /d" "$S/listeners" 2>/dev/null || true ;;
esac'
  emit caddy 'if [ "$1" = validate ]; then
  [ -e "$S/caddy_fail" ] && exit 1
  f=""; while [ $# -gt 0 ]; do [ "$1" = --config ] && f=$2; shift; done
  if [ -e "$S/caddy_fail_on_marker" ] && grep -q "BEGIN massimobergi-services" "$f"; then exit 1; fi
fi
exit 0'
  emit ufw 'echo "ufw $*" >>"$S/ufw.log"; cat "$S/ufw_status"'
  emit ss 'cat "$S/listeners" 2>/dev/null || true'
  emit nc '[ ! -e "$S/nc_fail" ]'
  emit dig 'exit 0'
  emit python3 'if [ "$1" = -m ] && [ "$2" = venv ]; then
  mkdir -p "$3/bin"
  printf "#!/usr/bin/env bash\necho python >>\"%s/calls.log\"\n" "$S" >"$3/bin/python"
  printf "#!/usr/bin/env bash\necho \"pip $*\" >>\"%s/calls.log\"\n" "$S" >"$3/bin/pip"
  chmod +x "$3/bin/python" "$3/bin/pip"
fi
exit 0'
  emit curl 'a="$*"
case "$a" in
  *"-w"*) case "$a" in *"-X POST"*) printf 422 ;; *) printf 200 ;; esac ;;
  *"-sSI"*) echo "Strict-Transport-Security: max-age=31536000" ;;
  *) echo "{\"status\":\"ok\"}" ;;
esac'
}

# ---- fake root ------------------------------------------------------------------------------------------
new_env() { # new_env <name>: fresh fake root and stub state
  E="$T/$1"
  ROOTD="$E/root"
  STATE="$E/state"
  mkdir -p "$ROOTD/etc/caddy" "$ROOTD/var" "$ROOTD/etc/systemd/system" "$STATE"
  printf 'ID=debian\nVERSION_ID="13"\n' >"$ROOTD/etc/os-release"
  cp "$REPO/ops/caddy/production.caddy" "$ROOTD/etc/caddy/Caddyfile"
  sed -i '/import contact_api/d' "$ROOTD/etc/caddy/Caddyfile" # the server file before the install
  printf 'Status: active\nDefault: deny (incoming), allow (outgoing), disabled (routed)\n\nTo  Action  From\n22/tcp  ALLOW  Anywhere\n80,443/tcp  ALLOW  Anywhere\n22/tcp (v6)  ALLOW  Anywhere (v6)\n' >"$STATE/ufw_status"
  : >"$STATE/listeners"
  echo 0 >"$STATE/uid"
  mkbin "$E/bin" "${@:2}"
  cp "$ROOTD/etc/caddy/Caddyfile" "$E/Caddyfile.orig"
}
run() { # run <mode args...>; output in $E/out.log, exit code in $RC
  RC=0
  env INSTALL_ROOT="$ROOTD" STUB_STATE="$STATE" PATH="$E/bin:/usr/bin:/bin" bash "$SCRIPT" "$@" >>"$E/out.log" 2>&1 </dev/null || RC=$?
}
run_input() { # run_input <input> <args...>
  local input=$1
  shift
  RC=0
  printf '%s\n' "$input" | env INSTALL_ROOT="$ROOTD" STUB_STATE="$STATE" PATH="$E/bin:/usr/bin:/bin" bash "$SCRIPT" "$@" >>"$E/out.log" 2>&1 || RC=$?
}
tree_hash() { (cd "$ROOTD" && { find . -type f -print0 | sort -z | xargs -0 -r sha256sum; find . -type f -printf '%m %p\n' | sort; }); }
fill_form_env() { # the maintainer's step: replace the placeholders (with a dummy secret)
  sed -i "s/=CHANGE_ME\$/=$SECRET_VALUE/" "$ROOTD/etc/form-api/env"
}

echo "== static checks"
check "bash -n install-server-services.sh" bash -n "$SCRIPT"
check "bash -n test-install.sh" bash -n "${BASH_SOURCE[0]}"
if command -v shellcheck >/dev/null 2>&1; then
  check "shellcheck (local binary)" shellcheck "$SCRIPT" "${BASH_SOURCE[0]}"
elif command -v docker >/dev/null 2>&1 && docker image inspect koalaman/shellcheck:stable >/dev/null 2>&1; then
  check "shellcheck (docker image koalaman/shellcheck:stable)" docker run --rm -v "$HERE":/mnt koalaman/shellcheck:stable /mnt/install-server-services.sh /mnt/test-install.sh
else
  echo "skip: shellcheck is not available here (install it, or run: docker run --rm -v \"\$PWD/ops/install\":/mnt koalaman/shellcheck:stable /mnt/*.sh)"
fi
check "no UFW-changing command in ops/install" not grep -nE "ufw (al""low|de""ny|de""lete|en""able|dis""able|re""set|de""fault)" "$SCRIPT" "$HERE/RUNBOOK-server-services.md"

echo "== dry run"
new_env dry
before=$(tree_hash)
run --dry-run
check "dry-run exits 0 when preconditions are ok" test "$RC" = 0
check "dry-run prints the step list" grep -q "Step 8: Caddy blocks" "$E/out.log"
check "dry-run changes nothing" test "$before" = "$(tree_hash)"
check "dry-run lists the missing secrets by name" grep -q "SMTP_PASSWORD" "$E/out.log"
run
check "no mode given means dry-run" grep -q "Mode: dry-run" "$E/out.log"

echo "== preconditions that must fail"
new_env nonroot; echo 1000 >"$STATE/uid"; run --dry-run
check "not root fails" test "$RC" != 0
new_env nodocker docker; run --dry-run
check "Docker missing fails" test "$RC" != 0
new_env caddyfail; touch "$STATE/caddy_fail"; run --dry-run
check "caddy validate failing fails" test "$RC" != 0
new_env ufwopen; sed -i 's/deny (incoming)/allow (incoming)/' "$STATE/ufw_status"; run --dry-run
check "UFW not default-deny fails" test "$RC" != 0
new_env ufwport; echo "3000/tcp  ALLOW  Anywhere" >>"$STATE/ufw_status"; run --dry-run
check "UFW with an extra open port fails" test "$RC" != 0
new_env portbusy; echo "LISTEN 0 4096 0.0.0.0:3000 0.0.0.0:*" >"$STATE/listeners"; run --dry-run
check "a port in use fails" test "$RC" != 0
new_env smtpblocked; touch "$STATE/nc_fail"; run --dry-run
check "outbound 587 blocked fails" test "$RC" != 0

echo "== apply (twice) against the fake root"
new_env apply
cp "$ROOTD/etc/caddy/Caddyfile" "$E/Caddyfile.orig"
run --apply
check "first apply stops (exit 10) for the secrets" test "$RC" = 10
check "env file created with mode 640" test "$(stat -c %a "$ROOTD/etc/form-api/env")" = 640
check "umami env created with mode 600" test "$(stat -c %a "$ROOTD/opt/umami/.env")" = 600
check "state dir has mode 700" test "$(stat -c %a "$ROOTD/var/lib/form-api")" = 700
check "the form service was not started with placeholders" not test -e "$STATE/active-form-api.service"
check "units installed" test -f "$ROOTD/etc/systemd/system/form-api.service"
fill_form_env
run --apply
check "second apply (secrets filled) exits 0" test "$RC" = 0
check "form-api and timer started" test -e "$STATE/active-form-api.service" -a -e "$STATE/active-form-api-retention.timer"
check "Umami and Kuma started" test -e "$STATE/up-umami" -a -e "$STATE/up-uptime-kuma"
check "Caddyfile has the form import and the stats block" bash -c "grep -q 'import contact_api' '$ROOTD/etc/caddy/Caddyfile' && grep -q 'stats.massimobergi.io' '$ROOTD/etc/caddy/Caddyfile' && grep -q 'reverse_proxy 127.0.0.1:8001' '$ROOTD/etc/caddy/Caddyfile'"
check "the (contact_api) snippet is defined before the line that imports it" bash -c "awk '/^\\(contact_api\\)/{d=NR} /import contact_api/{i=NR} END{exit !(d && i && d<i)}' '$ROOTD/etc/caddy/Caddyfile'"
check "caddy reloaded once after validation" test "$(grep -c 'reload caddy' "$STATE/systemctl.log")" = 1
check "a safety copy of the Caddyfile exists with a manifest" bash -c "ls '$ROOTD'/var/backups/massimobergi-services/*/MANIFEST && ls '$ROOTD'/var/backups/massimobergi-services/*/etc/caddy/Caddyfile"
hash1=$(tree_hash)
: >"$STATE/systemctl.log"
run --apply
check "third apply exits 0" test "$RC" = 0
check "applying again changes nothing (file hashes and modes equal)" test "$hash1" = "$(tree_hash)"
[ "$hash1" = "$(tree_hash)" ] || diff <(echo "$hash1") <(tree_hash) | head
check "applying again reloads nothing" not grep -q 'reload caddy' "$STATE/systemctl.log"
check "applying again starts nothing" not grep -qE 'systemctl (enable|start|restart)' "$STATE/systemctl.log"
run --verify
check "verify passes with the stubs" test "$RC" = 0
[ "$RC" = 0 ] || tail -15 "$E/out.log"

echo "== Caddy validation failure restores the file"
new_env caddyrestore
run --apply --only form
fill_form_env
run --apply --only form
touch "$STATE/caddy_fail_on_marker"
: >"$STATE/systemctl.log"
run --apply --only caddy
check "apply exits non-zero when the new Caddyfile does not validate" test "$RC" != 0
check "the previous Caddyfile is back, byte for byte" cmp -s "$ROOTD/etc/caddy/Caddyfile" "$E/Caddyfile.orig"
check "caddy was not reloaded" not grep -q 'reload caddy' "$STATE/systemctl.log"

echo "== rollback"
rm -f "$STATE/caddy_fail_on_marker"
run --apply --only caddy
check "caddy blocks installed again" grep -q 'import contact_api' "$ROOTD/etc/caddy/Caddyfile"
run --apply --only umami
run --apply --only kuma
: >"$STATE/calls.log"
run --rollback
check "rollback exits 0" test "$RC" = 0
check "units removed" not test -e "$ROOTD/etc/systemd/system/form-api.service"
check "service stopped" not test -e "$STATE/active-form-api.service"
check "Caddyfile is the original again" cmp -s "$ROOTD/etc/caddy/Caddyfile" "$E/Caddyfile.orig"
check "compose down without -v" bash -c "grep -q 'docker compose down' '$STATE/calls.log' && ! grep -q 'down -v' '$STATE/calls.log'"
check "data kept: database dir, env files" test -d "$ROOTD/var/lib/form-api" -a -f "$ROOTD/etc/form-api/env" -a -f "$ROOTD/opt/umami/.env"
run_input "no" --rollback --purge-data
check "--purge-data without the typed confirmation aborts" test "$RC" != 0
check "data still there after a refused purge" test -f "$ROOTD/etc/form-api/env"
run_input "DELETE-ALL-DATA" --rollback --purge-data
check "--purge-data with the typed confirmation deletes the data" not test -e "$ROOTD/etc/form-api/env"
check "purge uses down -v only then" grep -q 'down -v' "$STATE/calls.log"

echo "== no secret in any output; no firewall change"
new_env secrets
run --apply
fill_form_env
run --apply
run --verify
run --dry-run
leak=0
for f in "$ROOTD/etc/form-api/env" "$ROOTD/opt/umami/.env"; do
  while IFS='=' read -r k v; do
    case "$k" in RATE_SALT | APP_SECRET | POSTGRES_PASSWORD | SMTP_PASSWORD) [ -n "$v" ] && grep -qF -- "$v" "$E/out.log" && leak=1 ;; esac
  done <"$f"
done
check "no env value (including the generated ones) appears in the script output" test "$leak" = 0
check "UFW was only read (status), never changed" bash -c "! grep -vE '^ufw status' '$STATE/ufw.log'"

echo
echo "passed: $PASS, failed: $FAIL"
[ "$FAIL" -eq 0 ]
