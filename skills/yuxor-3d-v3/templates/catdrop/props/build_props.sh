#!/usr/bin/env bash
# Rebuilds this film's Forma props (.forma -> .glb) into a project's public folder.
#   usage: bash build_props.sh <project root> <name>        example: bash build_props.sh . catdrop
# <name> is the folder under public/ that world.ts loads from (loadKit: "catdrop/crate.glb").
# All four props live in the skill's prop library (templates/forma/library). The names on the right are the
# ones world.ts loads; the names on the left are the library's.
set -euo pipefail
case "${1:-}" in -h|--help) sed -n '2,7p' "$0" | sed 's/^# \{0,1\}//'; exit 0;; esac
here="$(cd "$(dirname "$0")" && pwd)"
root="${1:?project root}"
name="${2:?folder name, for example catdrop}"
lib="$here/../../forma/library"
mkdir -p "$root/public/$name"
build() { npx -y -p forma-3d forma-3d eval --scene --strict --out "$root/public/$name/$2.glb" "$lib/$1.forma"; }
build cat-crate crate
build cargo-plane plane
build mousetrap trap
build stilt-hut hut
echo "props written to $root/public/$name/"
