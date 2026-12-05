#!/usr/bin/env bash
# Rebuilds this film's Forma props (.forma -> .glb) into a project's public folder.
#   usage: bash build_props.sh <project root> <name>        example: bash build_props.sh . goddard
# <name> is the folder under public/ that world.ts loads from (FORMA_FILES: "goddard/nell.glb").
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
root="${1:?project root}"
name="${2:?folder name, for example goddard}"
mkdir -p "$root/public/$name"
build() { npx -y -p forma-3d forma-3d eval --scene --strict --out "$root/public/$name/$(basename "$1" .forma).glb" "$1"; }
for f in "$here"/*.forma; do build "$f"; done
# the desk lamp is not modelled for this film: it comes from the skill's prop library
build "$here/../../forma/library/oil-lamp.forma"
echo "props written to $root/public/$name/"
