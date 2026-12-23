#!/usr/bin/env bash
# Build from the repository root. Never process the originals under static/.
set -euo pipefail
cd "$(dirname "$0")/.."
export MAGICK_THREAD_LIMIT=1
if command -v magick >/dev/null; then
  export converter=magick
else
  export converter=convert
fi
command -v "$converter" >/dev/null || { echo "Install ImageMagick with HEIC support" >&2; exit 1; }

# Build into a fresh directory so repeat builds never compress a previous result.
stage=$(mktemp -d)
trap 'rm -rf -- "$stage"' EXIT
hugo --destination "$stage"
test -s "$stage/index.html"

optimize() {
  set -euo pipefail
  local photo=$1 mime tmp
  mime=$(file -b --mime-type "$photo")
  case "$mime" in
    image/png) return ;; # Preserve diagrams with transparency, even under .jpg names.
    image/jpeg|image/heic|image/heif) ;;
    *) echo "Unexpected photo format: $photo ($mime)" >&2; exit 1 ;;
  esac
  tmp="$photo.optimized"
  "$converter" "${photo}[0]" -auto-orient -resize '2560x2560>' \
    +profile '!icc,*' -sampling-factor 4:2:0 -quality 90 -interlace Plane "jpeg:$tmp"
  test -s "$tmp"
  if [[ $mime != image/jpeg || $(stat -c %s "$tmp") -lt $(stat -c %s "$photo") ]]; then
    mv -- "$tmp" "$photo"
  else
    rm -- "$tmp"
  fi
}
export -f optimize
# The child Bash expands its own positional argument.
# shellcheck disable=SC2016
find "$stage" -type f \( -iname '*.jpg' -o -iname '*.jpeg' \) -print0 |
  xargs -0 -r -n1 -P 3 bash -c 'optimize "$1"' _
bytes=$(du -sb "$stage" | cut -f1)
echo "Built site: $bytes bytes"
if (( bytes >= 900000000 )); then
  echo "Build exceeds the 900 MB publishing budget" >&2
  exit 1
fi
# public/ is Hugo's generated output. Refuse symlinks before syncing.
[[ ! -L public ]] || exit 1
mkdir -p public
# mktemp creates a private directory. Do not copy mode 0700 onto the web root.
chmod 0755 "$stage"
rsync -a --delete "$stage/" public/
