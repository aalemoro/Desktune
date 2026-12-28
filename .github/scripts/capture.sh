#!/bin/bash
# Runs the real app on the CI Mac with the made-up songs in demo/ and records it.
# Everything ends up in capture/ (PNG stills and a screen recording).
set -x
OUT="$PWD/capture"; mkdir -p "$OUT"
APP=/Applications/Desktune.app   # installed by the step before
[ -d "$APP" ] || cp -R build/Desktune.app /Applications/
ID=io.github.aalemoro.rota
swiftc -O .github/scripts/pointer.swift -o /tmp/pointer
timeout() { local t=$1; shift; perl -e 'alarm shift; exec @ARGV' "$t" "$@"; }
defaults write com.apple.dock autohide -bool true; killall Dock
/tmp/pointer mode | tee /tmp/mode; SW=$(awk '/^size/{print $2}' /tmp/mode); SH=$(awk '/^size/{print $3}' /tmp/mode)
osascript -e "tell application \"System Events\" to tell every desktop to set picture to \"$PWD/demo/wallpaper.jpg\""

# The CI Mac has nobody to press Allow: grant this app the one permission it asks for.
DB="$HOME/Library/Application Support/com.apple.TCC/TCC.db"
NOW=$(date +%s)
sqlite3 "$DB" "INSERT OR REPLACE INTO access (service,client,client_type,auth_value,auth_reason,auth_version,indirect_object_identifier_type,indirect_object_identifier,flags,last_modified) VALUES ('kTCCServiceAppleEvents','$ID',0,2,3,1,0,'com.apple.Music',0,$NOW);"
for c in /bin/bash /usr/bin/osascript; do sqlite3 "$DB" "INSERT OR REPLACE INTO access (service,client,client_type,auth_value,auth_reason,auth_version,indirect_object_identifier_type,indirect_object_identifier,flags,last_modified) VALUES ('kTCCServiceAppleEvents','$c',1,2,3,1,0,'com.apple.Music',0,$NOW);"; done
AGENT=$(ps -axo comm= | grep -m1 hosted-compute-agent); echo "agent: $AGENT"
sqlite3 "$DB" "SELECT DISTINCT client, client_type FROM access" | head -30
[ -n "$AGENT" ] && sqlite3 "$DB" "INSERT OR REPLACE INTO access (service,client,client_type,auth_value,auth_reason,auth_version,indirect_object_identifier_type,indirect_object_identifier,flags,last_modified) VALUES ('kTCCServiceAppleEvents','$AGENT',1,2,3,1,0,'com.apple.Music',0,$NOW);"
killall tccd; sleep 1
system_profiler SPAudioDataType SPDisplaysDataType | head -40

defaults write com.apple.Music userWantsPlaybackNotifications -bool false
open -a Music; sleep 12
screencapture -x "$OUT/00-music.png"
osascript -e 'tell application "System Events" to tell process "Music" to get name of every button of every window' || true
osascript -e 'tell application "System Events" to tell process "Music" to get {position, size} of every window'
# "Start Listening" sits in the lower middle of the welcome sheet
read BX BY <<<"$(osascript -e 'tell application "System Events" to tell process "Music"
set p to position of window 1
set z to size of window 1
return ((item 1 of p) + (item 1 of z) / 2 as integer as text) & " " & ((item 2 of p) + 548 - 0 as integer as text)
end tell')"
for dy in 0 -20 -40 -60 -80; do /tmp/pointer click $BX $((BY+dy)); sleep .4; done
sleep 3; /tmp/pointer click $((BX-187)) $((BY+52)); sleep 2; /tmp/pointer click $((BX-187)) $((BY+52)); sleep 2   # "Not Now"
( timeout 25 osascript -e 'tell application "Music" to get player state' & )
sleep 4; screencapture -x "$OUT/01-music.png"
timeout 15 osascript -e 'tell application "System Events" to tell process "UserNotificationCenter" to click button "Allow" of window 1' || true
sleep 2; screencapture -x "$OUT/02-music.png"
for s in night-swim paper-suns blue-line tangerine-radio glass-houseplants; do
  timeout 40 osascript -e "tell application \"Music\" to add POSIX file \"$PWD/demo/$s.m4a\"" ; sleep 1
done
mkdir -p "$HOME/Library/Caches/Rota/Lyrics"
for s in night-swim paper-suns blue-line tangerine-radio glass-houseplants; do
  T=$(python3 -c "import json;print(json.load(open('demo/$s.lyrics.json'))['trackName'])")
  P=$(timeout 30 osascript -e "tell application \"Music\" to get persistent ID of (first track of library playlist 1 whose name is \"$T\")")
  echo "$s $P"; [ -n "$P" ] && cp "demo/$s.lyrics.json" "$HOME/Library/Caches/Rota/Lyrics/$P.json"
done
timeout 60 osascript -e 'tell application "Music"
set p to make new user playlist with properties {name:"Demo"}
repeat with n in {"Night Swim, No Moon", "Paper Suns", "Last Train, Blue Line", "Tangerine Radio", "Glass Houseplants"}
duplicate (first track of library playlist 1 whose name is (n as text)) to p
end repeat
set shuffle enabled to false
end tell'
play() { timeout 30 osascript -e "tell application \"Music\" to play (first track of user playlist \"Demo\" whose name is \"$1\")" -e 'delay 1' -e "tell application \"Music\" to set player position to $2"; }
timeout 20 osascript -e 'tell application "Music" to set sound volume to 60'
play "Night Swim, No Moon" 12; sleep 3
timeout 20 osascript -e 'tell application "Music" to return {player state as text, player position, name of current track}'

defaults write $ID didShowWelcome -bool true; defaults write $ID showWelcomeAtLaunch -bool false; defaults write $ID didSetupLoginItem -bool true
open --stderr /tmp/app.err --stdout /tmp/app.out "$APP"; sleep 6
osascript -e 'tell application "System Events" to set visible of process "Music" to false' || true
osascript -e 'tell application "System Events" to set visible of process "Terminal" to false' || true
R() { open -a "$APP" "desktune://$1"; }
R "move?corner=center"; R dump; sleep 2; cat /tmp/rota_state.json
read X Y W H <<<"$(python3 -c "import json;print(*[int(v) for v in json.load(open('/tmp/rota_state.json'))['captureRect']])")"
CX=$((X+W/2)); CY=$((Y+H/2))
snap() { rm -f /tmp/rota_snapshot.png; R snapshot; sleep 1.5; cp /tmp/rota_snapshot.png "$OUT/$1.png"; screencapture -x -R"$X,$Y,$W,$H" "$OUT/$1-screen.png"; }
/tmp/pointer move 60 $((SH-90)); sleep 1; snap 10-idle
/tmp/pointer move $CX $CY; sleep 1; snap 11-hover
R lyrics; sleep 2; /tmp/pointer move 60 $((SH-90)); sleep 1; snap 12-lyrics
pgrep -lx Rota || echo "CRASH app gone after lyrics"
sed 's/^/CRASH err /' /tmp/app.err | tail -20
log show --last 40s --style compact --predicate '(process == "Rota" AND messageType >= 16 AND NOT eventMessage CONTAINS "CGS") OR (process == "launchd" AND eventMessage CONTAINS "aalemoro.rota") OR (eventMessage CONTAINS "aalemoro.rota" AND eventMessage CONTAINS "exit") OR (process == "ReportCrash")' | sed 's/^/CRASH log /' | tail -60
R player; sleep 1
screencapture -x "$OUT/13-desktop.png"
/tmp/pointer rclick $CX $((Y+80)); sleep 1.5; screencapture -x "$OUT/14-menu.png"; osascript -e 'tell application "System Events" to key code 53'; sleep 1

# Screen recording
play "Night Swim, No Moon" 24
/tmp/pointer move 60 $((SH-90))
screencapture -x -C -v -V 36 "$OUT/recording.mov" &
REC=$!; sleep 3
/tmp/pointer move $CX $((CY-20)); sleep 2.5
R next; sleep 3.5; R next; sleep 3.5; R next; sleep 3
R lyrics; /tmp/pointer move $((X+W+60)) $((CY+60)); sleep 6
R player; sleep 1
R "size?value=medium"; sleep 2; R "size?value=small"; sleep 2; R "size?value=large"; sleep 2
wait $REC
ls -la "$OUT"
sleep 8; ls ~/Library/Logs/DiagnosticReports
python3 - <<'P'
import glob,json,os
for f in glob.glob(os.path.expanduser('~/Library/Logs/DiagnosticReports/Rota*.ips'))[:2]:
    h,b=open(f).read().split('\n',1); d=json.loads(b); print('CRASH',f,d.get('exception'),d.get('termination'),d.get('asi'))
    t=d['threads'][d['faultingThread']]
    for fr in t['frames'][:45]: print('CRASH  ',d['usedImages'][fr['imageIndex']].get('name'),fr.get('symbol'),fr.get('imageOffset'),fr.get('sourceFile',''),fr.get('sourceLine',''))
P

echo "CRASH -- permissions asked by the app:"; sqlite3 "$DB" "SELECT service, auth_value FROM access WHERE client LIKE '%aalemoro%'" | sed 's/^/CRASH tcc /'
ls -la "$HOME/Library/Application Support/Desktune/Shared" | sed 's/^/CRASH shared /'; ls -d "$HOME/Library/Group Containers/"*rota* 2>/dev/null | sed 's/^/CRASH old group folder /'
codesign -d --entitlements - "$APP/Contents/PlugIns/RotaWidgetExtension.appex" 2>/dev/null | grep -A3 temporary | sed 's/^/CRASH ent /'

# Music closed, then resumed from the widget: its window must not come up
osascript -e 'tell application "Music" to quit'; sleep 5; R playpause
for i in 1 2 3 4 5 6 7 8 9 10 11 12; do sleep 1; echo "CRASH music t=$i $(osascript -e 'tell application "System Events" to get {visible, frontmost} of process "Music"' 2>&1 | cut -c1-60) front=$(osascript -e 'tell application "System Events" to get name of first process whose frontmost is true')"; [ $i = 3 ] && screencapture -x "$OUT/20-resume3.png"; done
screencapture -x "$OUT/21-resume12.png"; echo "CRASH music $(osascript -e 'tell application "Music" to return {player state as text, name of current track}' 2>&1)"
