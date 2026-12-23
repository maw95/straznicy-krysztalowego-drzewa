#!/usr/bin/env bash
# Sizes against GitHub's limits (make rozmiar): what a push would send, the published game (public/) and the whole history. Fails over a hard limit.
#   push: 2 GB, enforced; a Pages site: 1 GB; the repository: under 5 GB strongly recommended (docs.github.com, checked 23.12.2026).
# Reads only: nothing is fetched, pushed or repacked. Compares with origin/master as last fetched.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
rc=0
row() { # name, MB, warn at, limit
  local note=ok
  if (( $2 >= $4 )); then note='ZA DUŻO'; rc=1; elif (( $2 >= $3 )); then note='UWAGA, blisko limitu'; fi
  printf '%-34s %6d MB z %5d MB   %s\n' "$1" "$2" "$4" "$note"
}
push=$(printf 'HEAD\n^origin/master\n' | git pack-objects --revs --thin --stdout -q --threads=4 | wc -c)
game=$(git ls-tree -r -l HEAD public | awk '{s+=$4} END{printf "%d", s}')
hist=$(git count-objects -v | awk '/^size(-pack)?:/{s+=$2} END{printf "%d", s*1024}')
row 'Paczka do wypchnięcia' $((push / 1000000)) 1500 2000
row 'Gra na Pages (public/)' $((game / 1000000)) 850 1000
row 'Całe repozytorium (.git)' $((hist / 1000000)) 4000 5000
echo; echo 'Największe foldery gry:'
git ls-tree -r -l HEAD public/assets | awk '{split($5,p,"/"); a[p[3]]+=$4} END{for(k in a) printf "%6d MB  %s\n", a[k]/1e6, k}' | sort -rn | head -6
exit $rc
