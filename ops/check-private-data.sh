#!/usr/bin/env bash
# Private-data scan for the massimobergi.io repository (task 020a).
#
# Usage (run from anywhere inside the repository):
#   bash ops/check-private-data.sh --staged          files in the index (what the next commit would add)
#   bash ops/check-private-data.sh --tracked         every tracked file (index content)
#   bash ops/check-private-data.sh --files <list>    paths from a text file, one per line, relative to the
#                                                    repository root; the working-tree content is scanned
#
# Checks: (a) forbidden file names; (b) content patterns over text files.
# Output is "path:line: rule" or "path: forbidden-name": the matched text is NEVER printed.
# Exit: 0 clean, 1 at least one hit not in ops/private-data-allowlist.txt, 2 usage or read error.
# Last line: private-data scan: N files, F forbidden names, H pattern hits (A allow-listed)
#
# The scan cannot know the real VAT number, PEC, phone or address: it only knows shapes.
# The allow-list holds "path|rule" lines (no values); "#" starts a comment.

set -u
LC_ALL=C
export LC_ALL

usage() {
  echo "usage: check-private-data.sh --staged | --tracked | --files <list>" >&2
  exit 2
}

[ "$#" -ge 1 ] || usage
mode=$1
list=""
case "$mode" in
  --staged | --tracked) [ "$#" -eq 1 ] || usage ;;
  --files)
    [ "$#" -eq 2 ] || usage
    list=$(realpath -- "$2" 2>/dev/null) || list=""
    ;;
  *) usage ;;
esac

root=$(git rev-parse --show-toplevel 2>/dev/null) || {
  echo "not inside a git repository" >&2
  exit 2
}
if [ "$mode" = "--files" ] && [ ! -r "$list" ]; then
  echo "cannot read the file list" >&2
  exit 2
fi
cd "$root" || exit 2

allowfile="ops/private-data-allowlist.txt"

declare -a FILES=()
case "$mode" in
  --staged) mapfile -d '' -t FILES < <(git diff --cached --name-only --diff-filter=ACMR -z) ;;
  --tracked) mapfile -d '' -t FILES < <(git ls-files -z) ;;
  --files)
    while IFS= read -r line || [ -n "$line" ]; do
      [ -n "$line" ] && FILES+=("$line")
    done <"$list"
    ;;
esac

# ---------------------------------------------------------------- allow-list
declare -A ALLOW=()
if [ -r "$allowfile" ]; then
  while IFS= read -r line || [ -n "$line" ]; do
    case "$line" in '' | '#'*) continue ;; esac
    ALLOW["$line"]=1
  done <"$allowfile"
fi

# ---------------------------------------------------------------- fake test values
# Obviously fake 11-digit values used in task files and tests. They are built at run time
# so that this file itself holds no 11-digit literal (and needs no self-exemption).
nines=$(printf '9%.0s' {1..11})
seq10=1234567890
FAKE=" $(printf '%011d' 0) ${seq10}1 ${nines} $(printf '%011d' 39) "

# ---------------------------------------------------------------- forbidden names
# Case-insensitive extended regexes over the repository-relative path.
FORBIDDEN_NAME_RE='(^|/)Profile\.pdf$'
FORBIDDEN_NAME_RE+='|(^|/)Basic_LinkedIn'
FORBIDDEN_NAME_RE+='|(^|/)build/'
FORBIDDEN_NAME_RE+='|(^|/)\.env($|\.)'
FORBIDDEN_NAME_RE+='|\.(pem|key|p12|pfx|kdbx|zip|pdf|csv|tgz|bak|orig|swp|log|secret)$'
FORBIDDEN_NAME_RE+='|\.tar\.gz$'
FORBIDDEN_NAME_RE+='|(^|/)(id_rsa|id_ed25519|id_ecdsa)'
FORBIDDEN_NAME_RE+='|(^|/)\.htpasswd$|(^|/)\.netrc$'
FORBIDDEN_NAME_RE+='|(^|/)(secrets|scratch|tmp|backups|node_modules|dist|\.astro|\.vscode|\.idea)/'
FORBIDDEN_NAME_RE+='|(^|/)\.claude/settings\.local\.json$'
FORBIDDEN_NAME_RE+='|^tasks/006-baseline/'
FORBIDDEN_NAME_RE+='|(^|/)(\.DS_Store|Thumbs\.db)$'

# ---------------------------------------------------------------- content rules
# name | grep flag ("-i" for case-insensitive, "-" for none) | extended regex
RULES=(
  'private-key-header|-|-----BEGIN [A-Z ]*PRIVATE KEY-----'
  'github-token|-|(gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})'
  'aws-key-id|-|AKIA[0-9A-Z]{16}'
  'slack-token|-|xox[abprs]-[A-Za-z0-9-]{10,}'
  'bcrypt-hash|-|\$2[abxy]\$[0-9]{2}\$[./A-Za-z0-9]{53}'
  'htpasswd-entry|-|[A-Za-z0-9._-]+:\$apr1\$[./0-9A-Za-z]{1,8}\$[./0-9A-Za-z]{22}'
  'phone-intl|-|(\+|\b00)39[ .-]?[0-9]'
  'phone-mobile|-|\b3[0-9]{2}[ .-]?[0-9]{6,7}\b'
  'phone-tel-link|-|tel:[ +0-9]'
  'pec-address|-i|@[A-Za-z0-9.-]*(pec|legalmail|postecert)\.[A-Za-z]{2,}'
  'tax-code|-i|\b[A-Z]{6}[0-9]{2}[A-EHLMPR-T][0-9]{2}[A-Z][0-9]{3}[A-Z]\b'
  'iban|-i|\bIT ?[0-9]{2} ?[A-Z] ?([0-9] ?){10}([A-Z0-9] ?){12}\b'
)
# Rules with a value check (fake test values are skipped) are handled in scan_digits below.

forbidden=0
hits=0
allowed=0
nfiles=0
tmp=$(mktemp) || exit 2
trap 'rm -f "$tmp"' EXIT

report_hit() { # path line rule
  hits=$((hits + 1))
  if [ -n "${ALLOW["$1|$3"]+x}" ]; then
    allowed=$((allowed + 1))
    return
  fi
  unallowed=$((unallowed + 1))
  printf '%s:%s: %s\n' "$1" "$2" "$3"
}
unallowed=0

# scan_digits <path> <rule> <regex> <exact length or 0>: every match is reduced to its digits
# and compared with FAKE inside bash; only the line number and the rule name are ever printed.
scan_digits() {
  local path=$1 rule=$2 re=$3 len=$4 ln m d
  while IFS=: read -r ln m; do
    [ -n "$ln" ] || continue
    d=${m//[^0-9]/}
    if [ "$len" -gt 0 ] && [ "${#d}" -ne "$len" ]; then continue; fi
    case "$FAKE" in *" $d "*) continue ;; esac
    report_hit "$path" "$ln" "$rule"
  done < <(grep -noIE -e "$re" "$tmp" 2>/dev/null)
}

for f in "${FILES[@]}"; do
  nfiles=$((nfiles + 1))

  # (a) forbidden names (".env.example" is the one allowed .env-like name)
  base=${f##*/}
  if [ "$base" != ".env.example" ] && printf '%s\n' "$f" | grep -qiE -e "$FORBIDDEN_NAME_RE"; then
    forbidden=$((forbidden + 1))
    printf '%s: forbidden-name\n' "$f"
  fi

  # (b) content, from the index (staged, tracked) or the working tree (--files)
  if [ "$mode" = "--files" ]; then
    if [ ! -f "$f" ]; then
      echo "$f: missing file" >&2
      exit 2
    fi
    cp -- "$f" "$tmp" || exit 2
  else
    git show ":$f" >"$tmp" 2>/dev/null || {
      echo "$f: cannot read from the index" >&2
      exit 2
    }
  fi

  for r in "${RULES[@]}"; do
    IFS='|' read -r name flag re <<<"$r"
    # the regex itself may contain "|": re-join the remainder
    re=${r#*|*|}
    gflags=(-nIE)
    [ "$flag" = "-i" ] && gflags=(-nIiE)
    while IFS= read -r ln; do
      [ -n "$ln" ] && report_hit "$f" "$ln" "$name"
    done < <(grep "${gflags[@]}" -e "$re" "$tmp" 2>/dev/null | cut -d: -f1)
  done

  scan_digits "$f" "vat-env" "PUBLIC_VAT_NUMBER[[:space:]]*[=:][[:space:]]*['\"]?[0-9]{8,}" 0
  scan_digits "$f" "eleven-digits" '[0-9]{11,}' 11
done

echo "private-data scan: $nfiles files, $forbidden forbidden names, $hits pattern hits ($allowed allow-listed)"
if [ "$forbidden" -gt 0 ] || [ "$unallowed" -gt 0 ]; then
  exit 1
fi
exit 0
