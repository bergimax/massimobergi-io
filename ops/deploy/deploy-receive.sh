#!/bin/bash
# Forced-command wrapper for the GitHub deploy keys (task 020, AD-005).
# Installed on the VPS as /usr/local/sbin/deploy-receive (root:root, 755) and used in
# authorized_keys as:  command="/usr/local/sbin/deploy-receive production",restrict ssh-ed25519 ...
# The argument picks the base directory; each key can reach only its own base.
#
# Allowed, nothing else:
#   rsync --server ...        handed to rrsync, write-only, confined to <base>/releases
#   activate <40-hex SHA>     switch <base>/current to releases/<SHA> (atomic), prune old releases
#   activate initial          same, for the hand-made first release
# Anything else: "command not allowed" on stderr, a log line without the command text, exit 1.
# No sudo, no network, no eval.
set -euo pipefail
umask 022

PRODUCTION_BASE=/var/www/massimobergi.io
PREVIEW_BASE=/var/www/preview
RRSYNC=/usr/bin/rrsync
KEEP=5   # newest 40-hex releases kept, besides the current and the previous one

TARGET=${1-}

refuse() {
  logger -t deploy-receive "refused a command for target=${TARGET:-none}" 2>/dev/null || true
  echo "command not allowed" >&2
  exit 1
}

[ "$#" -eq 1 ] || refuse
case "$TARGET" in
  production) BASE=$PRODUCTION_BASE ;;
  preview) BASE=$PREVIEW_BASE ;;
  *) refuse ;;
esac

cmd=${SSH_ORIGINAL_COMMAND-}

if [[ $cmd == "rsync --server "* ]]; then
  exec "$RRSYNC" -wo "$BASE/releases"
fi

if [[ ! $cmd =~ ^activate\ ([0-9a-f]{40}|initial)$ ]]; then
  refuse
fi
name=${BASH_REMATCH[1]}

if [ ! -f "$BASE/releases/$name/index.html" ]; then
  echo "release missing" >&2
  exit 1
fi

# One activation at a time per base.
exec 9>"$BASE/.deploy.lock"
flock -w 30 9

previous=none
if [ -L "$BASE/current" ]; then
  t=$(readlink "$BASE/current")
  t=${t##*/}
  if [[ $t =~ ^([0-9a-f]{40}|initial)$ ]]; then
    previous=$t
  fi
fi

# Mark the release as freshly activated (pruning orders by this time), then switch.
touch -- "$BASE/releases/$name"
ln -sfn "releases/$name" "$BASE/current.new"
mv -T "$BASE/current.new" "$BASE/current"
printf 'previous=%s\n' "$previous"

# Prune: only 40-hex directories; never the current, the previous or the newest $KEEP.
i=0
while IFS= read -r d; do
  i=$((i + 1))
  [ "$i" -le "$KEEP" ] && continue
  [ "$d" = "$name" ] && continue
  [ "$d" = "$previous" ] && continue
  rm -rf -- "$BASE/releases/$d"
done < <(find "$BASE/releases" -mindepth 1 -maxdepth 1 -type d -regextype posix-extended \
  -regex '.*/[0-9a-f]{40}' -printf '%T@ %f\n' | sort -rn | cut -d' ' -f2)
echo "activated=$name"
