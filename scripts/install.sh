#!/bin/bash
#
# Desktune: one-line installer.
# Downloads the current release, puts it in Applications and opens it.
#
set -euo pipefail

ZIP_URL="${DESKTUNE_ZIP:-https://github.com/aalemoro/Rota/releases/latest/download/Desktune.zip}"
BUNDLE_ID="io.github.aalemoro.rota"

say()  { printf '%s\n' "$*"; }
fail() { printf 'Desktune was not installed: %s\n' "$*" >&2; exit 1; }

main() {
  [ "$(uname -s)" = "Darwin" ] || fail "it only runs on a Mac."
  local major; major="$(sw_vers -productVersion | cut -d. -f1)"
  [ "$major" -ge 14 ] || fail "it needs macOS 14 Sonoma or later (this Mac has $(sw_vers -productVersion))."

  local tmp; tmp="$(mktemp -d)"
  trap "rm -rf '$tmp'" EXIT

  say "Downloading Desktune…"
  curl -fsSL "$ZIP_URL" -o "$tmp/Desktune.zip" || fail "the download did not finish. Check your connection and try again."
  ditto -x -k "$tmp/Desktune.zip" "$tmp/app"
  codesign --verify --deep --strict "$tmp/app/Desktune.app" || fail "the download is damaged. Try again."

  local folder="/Applications"
  if [ ! -w "$folder" ]; then folder="$HOME/Applications"; mkdir -p "$folder"; fi

  # Quit a running copy, then move earlier versions (it used to be called Rota) to the Trash.
  pkill -x Rota 2>/dev/null && sleep 1 || true
  local old
  for old in "$folder/Desktune.app" "$folder/Rota.app"; do
    if [ -d "$old" ] && [ "$(defaults read "$old/Contents/Info" CFBundleIdentifier 2>/dev/null)" = "$BUNDLE_ID" ]; then
      mv "$old" "$HOME/.Trash/$(basename "$old" .app) $(date +%H.%M.%S).app"
    fi
  done

  ditto "$tmp/app/Desktune.app" "$folder/Desktune.app"
  open "$folder/Desktune.app"
  say "Desktune is in $folder and running."
  say "Play a song in Music, then press Allow when macOS asks if Desktune may control it."
}

main "$@"
