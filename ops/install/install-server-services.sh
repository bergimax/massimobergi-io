#!/usr/bin/env bash
# Install, check and roll back the server services of massimobergi.io (task 030):
# the contact form service, Umami, Uptime Kuma and their Caddy blocks.
#
#   sudo bash ops/install/install-server-services.sh [--dry-run | --apply | --verify | --rollback]
#                                                    [--only form|umami|kuma|caddy] [--purge-data]
#                                                    [--origin <https-origin>] [--dist <built dist dir>]
#
# The default mode is --dry-run: it prints every step and changes nothing. Read
# ops/install/RUNBOOK-server-services.md first. Agents have no VPS access: the maintainer runs this.
#
# Rules kept by this script: no `curl | sh`, no downloaded code (only apt/pip from pinned requirements
# and `docker pull` of pinned images, done by pip and docker compose), no eval, every variable quoted,
# env files are never printed, UFW is only read (never changed), no private identifier inside.
#
# Test hooks (used by ops/install/test-install.sh, harmless otherwise): INSTALL_ROOT is a path prefix
# for every system path (empty = the real root); commands are looked up on PATH.
set -euo pipefail
LC_ALL=C
export LC_ALL

SCRIPT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
REPO_DIR=${REPO_DIR:-$(cd "$SCRIPT_DIR/../.." && pwd)}
ROOT=${INSTALL_ROOT:-}
PYTHON=${PYTHON:-python3}

# Paths (AD-003, AD-004, AD-008; task 030 A5)
FORM_CODE="$ROOT/opt/form-api"
FORM_STATE="$ROOT/var/lib/form-api"
FORM_ETC="$ROOT/etc/form-api"
FORM_ENV="$FORM_ETC/env"
UMAMI_DIR="$ROOT/opt/umami"
KUMA_DIR="$ROOT/opt/uptime-kuma"
UNIT_DIR="$ROOT/etc/systemd/system"
CADDYFILE="$ROOT/etc/caddy/Caddyfile"
BACKUP_BASE="$ROOT/var/backups/massimobergi-services"
SERVICE_USER="form-api"
PORTS=(8001 3000 3001)
MARK_BEGIN='# BEGIN massimobergi-services'
MARK_END='# END massimobergi-services'
IMPORT_BEGIN='# BEGIN massimobergi-services-import'
IMPORT_END='# END massimobergi-services-import'

MODE=dry-run
ONLY=""
PURGE=0
ORIGIN="https://massimobergi.io"
DIST=""
FAILS=0
WARNS=0
BACKUP_DIR=""

usage() {
  sed -n '2,12p' "$0" | sed 's/^# \{0,1\}//' >&2
  exit 2
}

while [ "$#" -gt 0 ]; do
  case "$1" in
    --dry-run) MODE=dry-run ;;
    --apply) MODE=apply ;;
    --verify) MODE=verify ;;
    --rollback) MODE=rollback ;;
    --purge-data) PURGE=1 ;;
    --only)
      shift
      [ "$#" -gt 0 ] || usage
      case "$1" in form | umami | kuma | caddy) ONLY=$1 ;; *) usage ;; esac
      ;;
    --origin) shift; [ "$#" -gt 0 ] || usage; ORIGIN=${1%/} ;;
    --dist) shift; [ "$#" -gt 0 ] || usage; DIST=$1 ;;
    *) usage ;;
  esac
  shift
done
[[ $ORIGIN =~ ^https://[A-Za-z0-9.-]+$ ]] || usage
if [ "$PURGE" = 1 ] && [ "$MODE" != rollback ]; then
  echo "--purge-data is only valid with --rollback" >&2
  exit 2
fi

# ---- output helpers -----------------------------------------------------------------------------------
say() { printf '%s\n' "$*"; }
ok() { say "ok:   $*"; }
warn() { say "WARN: $*"; WARNS=$((WARNS + 1)); }
bad() { say "FAIL: $*"; FAILS=$((FAILS + 1)); }
step() { say ""; say "== $*"; }
status() { say "  [$1] $2"; }
want() { [ -z "$ONLY" ] || [ "$ONLY" = "$1" ]; }
# The form is needed by --only form and by the full install; likewise for the others.
dry() { [ "$MODE" = dry-run ]; }
# do_it <description> <command...>: run in apply mode, print only in dry-run mode.
do_it() {
  local desc=$1
  shift
  if dry; then
    status "would do" "$desc"
  else
    "$@"
    status "done" "$desc"
  fi
}

# ---- file helpers -------------------------------------------------------------------------------------
ensure_backup_dir() {
  if [ -z "$BACKUP_DIR" ]; then
    BACKUP_DIR="$BACKUP_BASE/$(date +%Y%m%d-%H%M%S)"
    mkdir -p "$BACKUP_DIR"
    chmod 700 "$BACKUP_BASE" "$BACKUP_DIR"
    : >"$BACKUP_DIR/MANIFEST"
    say "  safety copy directory: ${BACKUP_DIR#"$ROOT"}"
  fi
}
backup_file() { # copy a file that is about to change (lazy: no change, no copy)
  local f=$1 rel
  [ -e "$f" ] || return 0
  ensure_backup_dir
  rel=${f#"$ROOT"}
  mkdir -p "$BACKUP_DIR$(dirname "$rel")"
  cp -a "$f" "$BACKUP_DIR$rel"
  sha256sum "$f" | awk -v p="$rel" '{print $1 "  " p}' >>"$BACKUP_DIR/MANIFEST"
}
own() { # own <owner:group> <path>
  chown "$1" "$2"
}
put_file() { # put_file <src> <dst> <mode> <owner:group>: copy when content differs (old file saved first)
  local src=$1 dst=$2 mode=$3 who=$4
  if [ -f "$dst" ] && cmp -s "$src" "$dst"; then
    status "already done" "${dst#"$ROOT"}"
    return 0
  fi
  if dry; then
    status "would do" "install ${dst#"$ROOT"} (mode $mode)"
    return 0
  fi
  backup_file "$dst"
  mkdir -p "$(dirname "$dst")"
  cp "$src" "$dst.new"
  chmod "$mode" "$dst.new"
  own "$who" "$dst.new"
  mv "$dst.new" "$dst"
  status "done" "install ${dst#"$ROOT"} (mode $mode)"
  CHANGED=1
}
make_dir() { # make_dir <path> <mode> <owner:group>
  local d=$1 mode=$2 who=$3
  if [ -d "$d" ] && [ "$(stat -c %a "$d")" = "$mode" ]; then
    status "already done" "directory ${d#"$ROOT"}"
    return 0
  fi
  if dry; then
    status "would do" "directory ${d#"$ROOT"} (mode $mode, owner $who)"
    return 0
  fi
  mkdir -p "$d"
  chmod "$mode" "$d"
  own "$who" "$d"
  status "done" "directory ${d#"$ROOT"} (mode $mode, owner $who)"
}
placeholder_names() { # names of the settings of an env file that are still CHANGE_ME (names only, never values)
  grep -E '^[A-Z_]+=CHANGE_ME[[:space:]]*$' "$1" | cut -d= -f1 | paste -sd, - || true
}
create_env() { # create_env <template> <dest> <mode> <owner:group> [RANDOM_NAME...]: only if missing; never overwrites
  local tpl=$1 dest=$2 mode=$3 who=$4 tmp n v
  shift 4
  if [ -e "$dest" ]; then
    status "already done" "${dest#"$ROOT"} exists (not touched)"
    return 0
  fi
  if dry; then
    status "would do" "create ${dest#"$ROOT"} from the template (mode $mode); random values for: ${*:-none}"
    return 0
  fi
  mkdir -p "$(dirname "$dest")"
  tmp="$dest.new"
  (umask 077 && cp "$tpl" "$tmp")
  for n in "$@"; do
    v=$(openssl rand -hex 32)
    sed -i "s/^${n}=CHANGE_ME\$/${n}=${v}/" "$tmp"
  done
  chmod "$mode" "$tmp"
  own "$who" "$tmp"
  mv "$tmp" "$dest"
  status "done" "create ${dest#"$ROOT"} (mode $mode); random values generated on this server, not shown"
}

# ---- preconditions ------------------------------------------------------------------------------------
port_listeners() { ss -ltnH 2>/dev/null || true; }
check_preconditions() {
  step "Preconditions"
  if [ "$(id -u)" = 0 ]; then ok "running as root"; else bad "not running as root (use sudo)"; fi
  if [ -f "$ROOT/etc/os-release" ] && grep -q '^ID=debian' "$ROOT/etc/os-release" && grep -q '^VERSION_ID="13"' "$ROOT/etc/os-release"; then
    ok "Debian 13"
  else
    bad "this is not Debian 13"
  fi
  for f in form-api/app/main.py form-api/requirements.txt ops/form-api/form-api.service ops/umami/docker-compose.yml ops/uptime-kuma/docker-compose.yml ops/caddy/stats.caddy ops/caddy/contact-api.snippet.caddy; do
    [ -f "$REPO_DIR/$f" ] || bad "repository file missing: $f"
  done
  if git -C "$REPO_DIR" rev-parse --git-dir >/dev/null 2>&1; then
    if [ -n "$(git -C "$REPO_DIR" status --porcelain 2>/dev/null)" ]; then warn "the repository checkout has local changes"; else ok "repository checkout is clean"; fi
  else
    warn "the repository is not a git checkout (cannot tell if it is clean)"
  fi
  if "$PYTHON" -c 'import venv, ensurepip' >/dev/null 2>&1; then ok "Python 3 with venv"; else bad "Python 3 with venv/ensurepip missing (apt install python3-venv)"; fi
  if command -v docker >/dev/null 2>&1 && docker compose version >/dev/null 2>&1; then ok "Docker and the Compose plugin"; else bad "Docker or the Compose plugin missing"; fi
  if command -v caddy >/dev/null 2>&1; then
    if caddy validate --config "$CADDYFILE" --adapter caddyfile >/dev/null 2>&1; then ok "caddy validate passes on the current Caddyfile"; else bad "caddy validate fails on the current Caddyfile (fix it first)"; fi
  else
    bad "Caddy is not installed"
  fi
  check_ufw
  check_ports
  check_dns
  if check_smtp; then ok "outbound TCP 587 to smtp.gmail.com is reachable"; else bad "outbound TCP 587 to smtp.gmail.com is not reachable (Gmail SMTP would not work)"; fi
  local free
  free=$(df -Pk "$ROOT/var" 2>/dev/null | awk 'NR==2 {print int($4/1024)}')
  if [ -n "$free" ] && [ "$free" -ge 2048 ]; then ok "free disk space: ${free} MB"; else bad "less than 2 GB free on /var (${free:-unknown} MB)"; fi
  if getent passwd "$SERVICE_USER" >/dev/null 2>&1; then ok "user $SERVICE_USER exists"; else say "info: user $SERVICE_USER will be created"; fi
  for d in "$FORM_CODE" "$FORM_STATE" "$FORM_ETC" "$UMAMI_DIR" "$KUMA_DIR"; do
    if [ -d "$d" ]; then say "info: ${d#"$ROOT"} exists"; else say "info: ${d#"$ROOT"} will be created"; fi
  done
  report_missing_secrets
}
check_ufw() {
  if ! command -v ufw >/dev/null 2>&1; then bad "ufw not found (the firewall must be active)"; return; fi
  local out ports p extra=""
  out=$(ufw status verbose 2>&1 || true)
  if ! grep -q '^Status: active' <<<"$out"; then bad "ufw is not active"; return; fi
  if grep -q 'deny (incoming)' <<<"$out"; then ok "firewall default: deny incoming"; else bad "firewall default is not deny incoming"; fi
  ports=$(awk '/ALLOW/ {print $1}' <<<"$out" | tr ',' '\n' | sed 's#/.*##' | sort -u)
  for p in $ports; do
    case "$p" in 22 | 80 | 443 | Anywhere) ;; *) extra="$extra $p" ;; esac
  done
  if [ -z "$extra" ]; then ok "firewall opens only 22, 80 and 443"; else bad "firewall opens other ports:$extra"; fi
}
check_ports() {
  local p busy
  for p in "${PORTS[@]}"; do
    busy=$(port_listeners | awk -v p=":$p" '$4 ~ p"$" {print $4}' | head -n 1)
    if [ -z "$busy" ]; then
      ok "port $p is free"
    elif [ "$busy" = "127.0.0.1:$p" ] && { [ -f "$UNIT_DIR/form-api.service" ] || [ -f "$UMAMI_DIR/docker-compose.yml" ] || [ -f "$KUMA_DIR/docker-compose.yml" ]; }; then
      ok "port $p is in use on 127.0.0.1 (our own service from an earlier run)"
    else
      bad "port $p is already in use ($busy)"
    fi
  done
}
check_dns() {
  local ip="" mine
  if command -v dig >/dev/null 2>&1; then ip=$(dig +short A stats.massimobergi.io 2>/dev/null | head -n 1); fi
  if [ -z "$ip" ]; then
    warn "stats.massimobergi.io has no A record yet (add it before the Umami step; Caddy cannot get the certificate without it)"
    return
  fi
  mine=$(ip -4 -o addr show 2>/dev/null | awk '{print $4}' | cut -d/ -f1 || true)
  if grep -qx "$ip" <<<"$mine"; then ok "stats.massimobergi.io resolves to this server"; else warn "stats.massimobergi.io resolves to an address that is not on this server"; fi
}
check_smtp() {
  if command -v nc >/dev/null 2>&1; then nc -z -w 5 smtp.gmail.com 587 >/dev/null 2>&1; else timeout 6 bash -c 'exec 3<>/dev/tcp/smtp.gmail.com/587' >/dev/null 2>&1; fi
}
report_missing_secrets() {
  local n
  if [ -f "$FORM_ENV" ]; then
    n=$(placeholder_names "$FORM_ENV")
    if [ -n "$n" ]; then say "secrets still missing in /etc/form-api/env: $n"; else ok "/etc/form-api/env has no placeholder left"; fi
  else
    say "secrets to provide in /etc/form-api/env after it is created: SMTP_USER, SMTP_PASSWORD (Gmail app password), MAIL_TO, MAIL_FROM"
  fi
  if [ -f "$UMAMI_DIR/.env" ]; then
    n=$(placeholder_names "$UMAMI_DIR/.env")
    if [ -n "$n" ]; then say "secrets still missing in /opt/umami/.env: $n"; fi
  fi
}

# ---- apply steps --------------------------------------------------------------------------------------
CHANGED=0
step_user_dirs() {
  step "Step 2: system user and directories"
  if getent passwd "$SERVICE_USER" >/dev/null 2>&1; then
    status "already done" "user $SERVICE_USER"
  elif dry; then
    status "would do" "create system user $SERVICE_USER (no shell, no home)"
  else
    useradd --system --user-group --no-create-home --home-dir /nonexistent --shell /usr/sbin/nologin "$SERVICE_USER"
    status "done" "create system user $SERVICE_USER"
  fi
  make_dir "$FORM_CODE" 755 root:root
  make_dir "$FORM_STATE" 700 "$SERVICE_USER:$SERVICE_USER"
  make_dir "$FORM_ETC" 750 "root:$SERVICE_USER"
}
step_form_code() {
  step "Step 3: form-api code and virtual environment"
  local src="$REPO_DIR/form-api" venv="$FORM_CODE/venv"
  if [ -d "$FORM_CODE/app" ] && diff -rq -x __pycache__ "$src/app" "$FORM_CODE/app" >/dev/null 2>&1; then
    status "already done" "code in /opt/form-api/app"
  elif dry; then
    status "would do" "copy form-api/app to /opt/form-api/app"
  else
    rm -rf "$FORM_CODE/app"
    mkdir -p "$FORM_CODE"
    cp -a "$src/app" "$FORM_CODE/app"
    find "$FORM_CODE/app" -name __pycache__ -prune -exec rm -rf {} +
    chown -R root:root "$FORM_CODE/app"
    status "done" "copy form-api/app to /opt/form-api/app"
    CHANGED=1
  fi
  if [ ! -x "$venv/bin/python" ]; then
    do_it "create the virtual environment /opt/form-api/venv" "$PYTHON" -m venv "$venv"
    do_it "install the pinned requirements" "$venv/bin/pip" install --no-cache-dir -r "$src/requirements.txt"
    do_it "remember the installed requirements" cp "$src/requirements.txt" "$FORM_CODE/requirements.txt"
    CHANGED=1
  elif ! cmp -s "$src/requirements.txt" "$FORM_CODE/requirements.txt"; then
    do_it "install the pinned requirements (they changed)" "$venv/bin/pip" install --no-cache-dir -r "$src/requirements.txt"
    do_it "remember the installed requirements" cp "$src/requirements.txt" "$FORM_CODE/requirements.txt"
    CHANGED=1
  else
    status "already done" "virtual environment and requirements"
  fi
}
step_units() {
  step "Step 4: systemd unit and timer"
  CHANGED=0
  local u
  for u in form-api.service form-api-retention.service form-api-retention.timer; do
    put_file "$REPO_DIR/ops/form-api/$u" "$UNIT_DIR/$u" 644 root:root
  done
  if [ "$CHANGED" = 1 ]; then do_it "systemctl daemon-reload" systemctl daemon-reload; else status "already done" "no unit changed, no daemon-reload"; fi
}
step_env_form() {
  step "Step 5a: /etc/form-api/env (placeholders; the maintainer fills the secrets)"
  create_env "$REPO_DIR/ops/form-api/env.example" "$FORM_ENV" 640 "root:$SERVICE_USER" RATE_SALT
}
step_env_umami() {
  step "Step 5b: /opt/umami/.env"
  make_dir "$UMAMI_DIR" 750 root:root
  create_env "$REPO_DIR/ops/umami/env.example" "$UMAMI_DIR/.env" 600 root:root APP_SECRET POSTGRES_PASSWORD
}
form_env_complete() {
  [ -f "$FORM_ENV" ] && [ -z "$(placeholder_names "$FORM_ENV")" ]
}
step_start_form() {
  step "Step 6: enable and start form-api and the retention timer"
  if dry && ! [ -f "$FORM_ENV" ]; then
    status "would do" "start only when /etc/form-api/env has no CHANGE_ME left"
    return 0
  fi
  if ! form_env_complete; then
    status "skipped" "/etc/form-api/env still has placeholders: $(placeholder_names "$FORM_ENV")"
    return 0
  fi
  if systemctl is-active --quiet form-api; then
    status "already done" "form-api is active (after editing the env file run: systemctl restart form-api)"
  else
    do_it "enable and start form-api" systemctl enable --now form-api.service
  fi
  if systemctl is-enabled --quiet form-api-retention.timer 2>/dev/null; then
    status "already done" "retention timer enabled"
  else
    do_it "enable the retention timer" systemctl enable --now form-api-retention.timer
  fi
}
compose_stack() { # compose_stack <name> <dir> <repo-subdir> <port>
  local name=$1 dir=$2 sub=$3 port=$4
  step "Step 7: $name (Docker Compose)"
  CHANGED=0
  make_dir "$dir" "$([ "$name" = umami ] && echo 750 || echo 755)" root:root
  put_file "$REPO_DIR/ops/$sub/docker-compose.yml" "$dir/docker-compose.yml" 644 root:root
  if dry && ! [ -f "$dir/docker-compose.yml" ]; then
    status "would do" "docker compose config -q, docker compose up -d, check that port $port listens on 127.0.0.1 only"
    return 0
  fi
  if [ "$name" = umami ] && [ -n "$(placeholder_names "$dir/.env" 2>/dev/null)" ]; then
    status "skipped" "/opt/umami/.env still has placeholders"
    return 0
  fi
  if dry; then
    status "would do" "docker compose config -q, then up -d if the stack is not running or the compose file changed"
    return 0
  fi
  (cd "$dir" && docker compose config -q)
  status "done" "docker compose config -q"
  if [ "$CHANGED" = 1 ] || [ -z "$(cd "$dir" && docker compose ps -q)" ]; then
    (cd "$dir" && docker compose up -d)
    status "done" "docker compose up -d"
  else
    status "already done" "stack is running"
  fi
  check_listeners "$port"
}
check_listeners() { # the published port must listen on 127.0.0.1 only; nothing may expose PostgreSQL
  local p=$1 line
  line=$(port_listeners | awk -v p=":$p" '$4 ~ p"$" {print $4}')
  if [ "$line" = "127.0.0.1:$p" ]; then ok "port $p listens on 127.0.0.1 only"; else bad "port $p listeners: ${line:-none} (expected 127.0.0.1:$p)"; fi
  if [ -n "$(port_listeners | awk '$4 ~ /:5432$/')" ]; then bad "something listens on port 5432 (PostgreSQL must publish nothing)"; fi
}

# ---- Caddy --------------------------------------------------------------------------------------------
strip_blocks() { # remove both marked regions from stdin (and the one blank line written after the top-level region)
  awk -v b1="$MARK_BEGIN" -v e1="$MARK_END" -v b2="$IMPORT_BEGIN" -v e2="$IMPORT_END" '
    { t = $0; sub(/^[ \t]+/, "", t) }
    t == b1 || t == b2 { skip = 1; next }
    t == e1 || t == e2 { skip = 0; dropblank = (t == e1); next }
    skip { next }
    dropblank { dropblank = 0; if ($0 == "") next }
    { print }'
}
build_caddyfile() { # prints the new Caddyfile built from the current one
  # The region with the snippet and the stats block goes FIRST: Caddy must see the (contact_api)
  # snippet before the site block that imports it ("File to import not found" otherwise).
  local cur=$1 form=0 stats=0
  [ -d "$FORM_CODE/app" ] && form=1
  [ -f "$UMAMI_DIR/docker-compose.yml" ] && stats=1
  if [ "$form" = 1 ] || [ "$stats" = 1 ]; then
    printf '%s\n' "$MARK_BEGIN"
    [ "$form" = 1 ] && cat "$REPO_DIR/ops/caddy/contact-api.snippet.caddy"
    [ "$stats" = 1 ] && { [ "$form" = 1 ] && printf '\n'; cat "$REPO_DIR/ops/caddy/stats.caddy"; }
    printf '%s\n\n' "$MARK_END"
  fi
  strip_blocks <"$cur" | awk -v form="$form" -v ib="$IMPORT_BEGIN" -v ie="$IMPORT_END" '
    { print }
    form == 1 && $0 == "massimobergi.io {" { print "\t" ib; print "\timport contact_api"; print "\t" ie }'
}
step_caddy() {
  step "Step 8: Caddy blocks (between markers; validate before reload; automatic restore)"
  [ -f "$CADDYFILE" ] || { bad "no Caddyfile at /etc/caddy/Caddyfile"; return 1; }
  if ! grep -qx 'massimobergi.io {' "$CADDYFILE"; then
    bad "the Caddyfile has no line 'massimobergi.io {': paste the blocks by hand (see the runbook)"
    return 1
  fi
  local new="$CADDYFILE.new"
  build_caddyfile "$CADDYFILE" >"$new"
  if cmp -s "$new" "$CADDYFILE"; then
    rm -f "$new"
    status "already done" "Caddyfile already holds the current blocks"
    return 0
  fi
  if dry; then
    rm -f "$new"
    status "would do" "back up the Caddyfile, insert the blocks, caddy validate, then systemctl reload caddy only if valid"
    return 0
  fi
  backup_file "$CADDYFILE"
  local saved="$BACKUP_DIR${CADDYFILE#"$ROOT"}"
  cat "$new" >"$CADDYFILE"
  rm -f "$new"
  if caddy validate --config "$CADDYFILE" --adapter caddyfile >/dev/null 2>&1; then
    status "done" "caddy validate passed"
    systemctl reload caddy
    status "done" "systemctl reload caddy"
  else
    cat "$saved" >"$CADDYFILE"
    bad "caddy validate failed: the previous Caddyfile was restored and Caddy was NOT reloaded"
    return 1
  fi
}

final_checks() {
  step "Step 9: health checks"
  if systemctl is-active --quiet form-api; then
    if curl -fsS --max-time 10 http://127.0.0.1:8001/api/contact/health | grep -q '"status":"ok"'; then ok "form health answers ok on 127.0.0.1:8001"; else bad "form health does not answer ok"; fi
  else
    say "info: form-api is not running yet"
  fi
  if [ -n "$(cd "$UMAMI_DIR" 2>/dev/null && docker compose ps -q 2>/dev/null)" ]; then
    if [ "$(curl -sS --max-time 10 -o /dev/null -w '%{http_code}' http://127.0.0.1:3000/api/heartbeat)" = 200 ]; then ok "Umami heartbeat answers 200"; else warn "Umami heartbeat did not answer 200 yet (it can need a minute)"; fi
  fi
  if [ -n "$(cd "$KUMA_DIR" 2>/dev/null && docker compose ps -q 2>/dev/null)" ]; then
    if [ "$(curl -sS --max-time 10 -o /dev/null -w '%{http_code}' http://127.0.0.1:3001/)" != 000 ]; then ok "Uptime Kuma answers on 127.0.0.1:3001"; else warn "Uptime Kuma does not answer yet"; fi
  fi
}
summary() {
  step "Summary"
  say "problems: $FAILS, warnings: $WARNS"
  say "Manual follow-ups: Hostinger snapshot and one test restore; fill the secrets in /etc/form-api/env (editor, never in chat);"
  say "  restart form-api after editing it; Umami: change the default admin password, create the website, note the website ID;"
  say "  Kuma: first user and monitors through the SSH tunnel; send one real test request and confirm the email arrives;"
  say "  delete the safety copies in /var/backups/massimobergi-services when satisfied."
}

# ---- modes --------------------------------------------------------------------------------------------
mode_dry_or_apply() {
  say "Mode: $MODE${ONLY:+ (only $ONLY)}"
  check_preconditions
  if [ "$FAILS" -gt 0 ]; then
    say ""
    say "Preconditions failed ($FAILS). Nothing was changed."
    exit 1
  fi
  if dry; then
    say ""
    say "Dry run: the steps below are what --apply would do. Nothing is changed."
  else
    say ""
    say "Reminder: take a Hostinger snapshot BEFORE the first --apply (hPanel), and make sure you can restore it."
  fi
  if want form; then
    step_user_dirs
    step_form_code
    step_units
    step_env_form
  fi
  if want umami; then step_env_umami; fi
  if want form; then
    if ! dry && ! form_env_complete; then
      step_start_form
      say ""
      say "STOP: fill the placeholders in /etc/form-api/env with an editor ($(placeholder_names "$FORM_ENV")), then run this script again."
      say "      To go on with the other services now use --only umami or --only kuma."
      summary
      exit 10
    fi
    step_start_form
  fi
  if want umami; then compose_stack umami "$UMAMI_DIR" umami 3000; fi
  if want kuma; then compose_stack uptime-kuma "$KUMA_DIR" uptime-kuma 3001; fi
  if want caddy; then step_caddy || true; fi
  if ! dry; then final_checks; fi
  summary
  [ "$FAILS" -eq 0 ]
}

mode_verify() {
  say "Mode: verify (read only)"
  local u code
  for u in form-api.service form-api-retention.timer; do
    if systemctl is-active --quiet "$u"; then ok "$u is active"; else bad "$u is not active"; fi
  done
  code=$(curl -sS --max-time 15 -o /dev/null -w '%{http_code}' "$ORIGIN/api/contact/health" || echo 000)
  if [ "$code" = 200 ]; then ok "health through Caddy answers 200"; else bad "health through Caddy answers $code"; fi
  code=$(curl -sS --max-time 15 -o /dev/null -w '%{http_code}' -X POST -H 'Content-Type: application/json' --data '{}' "$ORIGIN/api/contact" || echo 000)
  case "$code" in 4??) ok "an invalid body is rejected with $code (no mail is sent)" ;; *) bad "an invalid body answered $code (expected 4xx)" ;; esac
  local p line
  for p in 3000 3001 5432 8001; do
    line=$(port_listeners | awk -v p=":$p" '$4 ~ p"$" {print $4}')
    case "$line" in
      "" | "127.0.0.1:$p") ok "port $p: ${line:-no listener}" ;;
      *) bad "port $p listens on $line (must be 127.0.0.1 only)" ;;
    esac
  done
  if command -v ufw >/dev/null 2>&1; then
    check_ufw
  else
    bad "ufw not found"
  fi
  if curl -sSI --max-time 15 "$ORIGIN/" | grep -qi '^strict-transport-security:'; then ok "site headers present"; else bad "site headers missing"; fi
  if [ -n "$DIST" ]; then
    if bash "$REPO_DIR/ops/deploy/post-deploy-checks.sh" --production "$ORIGIN" "$DIST" >/dev/null; then ok "post-deploy checks pass"; else bad "post-deploy checks fail"; fi
  else
    say "info: pass --dist <built dist dir> to also run ops/deploy/post-deploy-checks.sh"
  fi
  say "info: a test send is never done by this script; send one real request by hand and confirm the email arrives."
  say "problems: $FAILS"
  [ "$FAILS" -eq 0 ]
}

mode_rollback() {
  say "Mode: rollback (data is kept)"
  [ "$(id -u)" = 0 ] || { bad "not running as root"; exit 1; }
  if [ "$PURGE" = 1 ]; then
    say "--purge-data deletes the form database, the Docker volumes of Umami and Kuma and the env files. This cannot be undone."
    local answer
    printf 'Type DELETE-ALL-DATA to continue: '
    read -r answer || answer=""
    if [ "$answer" != "DELETE-ALL-DATA" ]; then
      say "Confirmation not given: aborting, nothing was changed."
      exit 1
    fi
  fi
  step "Caddy: remove the marked blocks"
  if [ -f "$CADDYFILE" ] && grep -q "massimobergi-services" "$CADDYFILE"; then
    ensure_backup_dir
    local saved="$BACKUP_DIR${CADDYFILE#"$ROOT"}"
    backup_file "$CADDYFILE"
    strip_blocks <"$CADDYFILE" >"$CADDYFILE.new"
    cat "$CADDYFILE.new" >"$CADDYFILE"
    rm -f "$CADDYFILE.new"
    if caddy validate --config "$CADDYFILE" --adapter caddyfile >/dev/null 2>&1; then
      systemctl reload caddy
      status "done" "blocks removed, validated and reloaded"
    else
      cat "$saved" >"$CADDYFILE"
      bad "validation failed after removing the blocks: Caddyfile restored from the safety copy, NOT reloaded"
    fi
  else
    status "already done" "no marked blocks in the Caddyfile"
  fi
  step "Services"
  local u
  for u in form-api.service form-api-retention.timer; do
    if systemctl is-enabled --quiet "$u" 2>/dev/null || systemctl is-active --quiet "$u" 2>/dev/null; then
      systemctl disable --now "$u"
      status "done" "stopped and disabled $u"
    fi
  done
  for u in form-api.service form-api-retention.service form-api-retention.timer; do
    if [ -f "$UNIT_DIR/$u" ]; then rm -f "$UNIT_DIR/$u"; status "done" "removed $u"; fi
  done
  systemctl daemon-reload
  local d down_args
  for d in "$UMAMI_DIR" "$KUMA_DIR"; do
    if [ -f "$d/docker-compose.yml" ]; then
      down_args=(down)
      [ "$PURGE" = 1 ] && down_args=(down -v)
      (cd "$d" && docker compose "${down_args[@]}")
      status "done" "docker compose ${down_args[*]} in ${d#"$ROOT"}"
    fi
  done
  if [ "$PURGE" = 1 ]; then
    rm -rf "$FORM_STATE" "$FORM_ETC" "$UMAMI_DIR/.env"
    status "done" "data and env files deleted"
  else
    say "Kept: the form database, Docker volumes and env files. The site falls back to the public email while the flags stay false."
  fi
  say "problems: $FAILS"
  [ "$FAILS" -eq 0 ]
}

case "$MODE" in
  dry-run | apply) mode_dry_or_apply ;;
  verify) mode_verify ;;
  rollback) mode_rollback ;;
esac
