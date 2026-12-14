#!/bin/sh
# Render with an alternate voice take, then put the canonical files back.
#
#   with_take.sh <take_dir> <voice_dir> <words_ts> [--label TEXT] [--keep] -- <command...>
#
# <take_dir>   folder with voice.wav + words.json for the alternate take
# <voice_dir>  the folder the film reads (e.g. stories/<slug>/voice)
# <words_ts>   the generated module (e.g. src/videos/<name>/words.ts)
#
# The first run copies voice.wav, words.json and words.ts to <voice_dir>/.canonical/.
# Then the take is installed, words.ts is regenerated from its words.json, the
# command runs, and a trap restores all three files byte-for-byte. --keep skips
# the restore, so the take stays installed (the .canonical/ backup remains).
#
# SIGKILL cannot run the trap. In that case copy <voice_dir>/.canonical/* back by
# hand. Add .canonical/ to .gitignore: it holds the canonical recording.
#
# environment: PYTHON (default python3), MAKE_WORDS_TS (default the sibling script)
set -eu

usage() {
  echo "usage: with_take.sh <take_dir> <voice_dir> <words_ts> [--label TEXT] [--keep] -- <command...>" >&2
  exit 2
}
[ $# -ge 3 ] || usage
TAKE=$1
VOICE=$2
WORDS_TS=$3
shift 3

LABEL=""
KEEP=0
while [ $# -gt 0 ]; do
  case "$1" in
  --label) [ $# -ge 2 ] || usage; LABEL=$2; shift 2 ;;
  --keep) KEEP=1; shift ;;
  --) shift; break ;;
  *) usage ;;
  esac
done
[ $# -ge 1 ] || usage

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
MAKE_WORDS=${MAKE_WORDS_TS:-$SCRIPT_DIR/make_words_ts.py}
PY=${PYTHON:-python3}
BACKUP="$VOICE/.canonical"

[ -f "$TAKE/voice.wav" ] && [ -f "$TAKE/words.json" ] || {
  echo "missing $TAKE/voice.wav or $TAKE/words.json" >&2
  exit 1
}
[ -f "$VOICE/voice.wav" ] && [ -f "$VOICE/words.json" ] || {
  echo "missing $VOICE/voice.wav or $VOICE/words.json" >&2
  exit 1
}
[ -f "$WORDS_TS" ] || {
  echo "missing $WORDS_TS" >&2
  exit 1
}
[ -f "$MAKE_WORDS" ] || {
  echo "missing $MAKE_WORDS (set MAKE_WORDS_TS)" >&2
  exit 1
}

# One-time backup of the canonical take and module.
if [ ! -f "$BACKUP/voice.wav" ] || [ ! -f "$BACKUP/words.json" ] || [ ! -f "$BACKUP/words.ts" ]; then
  mkdir -p "$BACKUP"
  cp -p "$VOICE/voice.wav" "$BACKUP/voice.wav"
  cp -p "$VOICE/words.json" "$BACKUP/words.json"
  cp -p "$WORDS_TS" "$BACKUP/words.ts"
  echo "backed up the canonical take to ${BACKUP}" >&2
fi

restore() {
  cp -p "$BACKUP/voice.wav" "$VOICE/voice.wav"
  cp -p "$BACKUP/words.json" "$VOICE/words.json"
  cp -p "$BACKUP/words.ts" "$WORDS_TS"
  echo "restored the canonical take" >&2
}
[ "$KEEP" -eq 1 ] || trap restore EXIT INT TERM

cp -p "$TAKE/voice.wav" "$VOICE/voice.wav"
cp -p "$TAKE/words.json" "$VOICE/words.json"
"$PY" "$MAKE_WORDS" "$VOICE/words.json" "$WORDS_TS" --label "${LABEL:-$TAKE/words.json}" >&2
echo "using the take in ${TAKE}" >&2
"$@"

if [ "$KEEP" -eq 1 ]; then
  echo "kept the take installed; canonical files are in ${BACKUP}" >&2
fi
