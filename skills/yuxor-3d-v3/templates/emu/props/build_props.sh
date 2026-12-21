#!/usr/bin/env bash
# Rebuilds the film's one Forma prop (the Lewis gun, from the skill's prop library) and packs it for the film.
#   usage: bash build_props.sh <project root> <name>        example: bash build_props.sh . emu
# <name> is the film's folder under src/videos/ that holds models/lewis.json (props3.ts imports it).
# The truck, the windmill and the fence are built in code (props3.ts); there is nothing to build for them.
set -euo pipefail
case "${1:-}" in -h|--help) sed -n '2,5p' "$0" | sed 's/^# \{0,1\}//'; exit 0;; esac
here="$(cd "$(dirname "$0")" && pwd)"
root="${1:?project root}"
name="${2:?folder name, for example emu}"
lib="$here/../../forma/library"
models="$root/src/videos/$name/models"
mkdir -p "$models"
npx -y -p forma-3d forma-3d eval --scene --strict --out "$models/lewis.glb" "$lib/lewis-gun.forma"
python3 "$here/pack.py" "$models/lewis.glb" "$models/lewis.json"
echo "props written to $models/"
