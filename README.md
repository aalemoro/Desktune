<p align="center">
  <img src="design/logo.png" width="128" alt="Desktune icon" />
</p>

<h1 align="center">Desktune</h1>

<p align="center">
  The music widget for your Mac desktop: album art, controls and synced lyrics.<br/>
  <em>Formerly Rota.</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/macOS-14%2B-blue?logo=apple" alt="macOS 14+" />
  <img src="https://img.shields.io/badge/Swift-5.9-orange?logo=swift" alt="Swift 5.9" />
  <img src="https://img.shields.io/badge/dependencies-zero-brightgreen" alt="Zero dependencies" />
  <img src="https://img.shields.io/badge/license-MIT-lightgrey" alt="MIT" />
</p>

<p align="center">
  🌐 <a href="https://desktune.vercel.app"><strong>desktune.vercel.app</strong></a>, with a widget you can try in the browser<br/>
  Its sibling is <a href="https://github.com/aalemoro/Deskterm">Deskterm</a>, a terminal at the edge of your screen; the two share a desktop at <a href="https://deskapps.vercel.app">deskapps.vercel.app</a>
</p>

---

<p align="center">
  <img src="docs/shots/hover.png" width="340" alt="Desktune with the pointer over it: title, seek bar and controls" />
  &nbsp;&nbsp;
  <img src="docs/shots/lyrics.png" width="340" alt="Desktune showing synced lyrics" />
</p>
<p align="center"><em>The real app, recorded in CI. The songs, covers and lyrics were invented for the demo (<code>demo/</code>).</em></p>

**Desktune** puts a small, beautiful now-playing widget on your desktop. The album
cover fills the whole card, melting into frosted glass behind the controls —
and one click flips it into a karaoke-style **synced lyrics** view. It floats
above your windows (or below, your call), follows you across Spaces, and stays
out of the Dock.

## ✨ Features

- 🎨 **Artwork-first design** — the cover *is* the interface, with a progressive
  blur and scrim exactly like Apple Music's MiniPlayer. At rest it shows
  *only* the album art; every control fades in on hover.
- 🧩 **Gallery widget included** — a real WidgetKit widget (*Desktune → Now
  Playing*) you add from right-click on the desktop → **Edit Widgets**, in
  three sizes with working transport buttons.
- 🎛 **Full transport** — play/pause, next/previous, a draggable seek bar with
  elapsed/remaining time, shuffle and repeat (off → all → one).
- 🎤 **Synced lyrics** — line-by-line highlighting that scrolls with the song,
  via the free [LRCLIB](https://lrclib.net) database. Click any line to jump
  there. Falls back to plain lyrics when no synced version exists.
- ⭐ **Favourite** the current song without touching the Music app.
- 🔊 **Volume** control tucked into the hover toolbar.
- 🖥 **A true desktop widget** — it sits just above your wallpaper, under your
  windows, exactly like macOS's own widgets. Hit 📌 to float it above
  everything instead. Visible on every Space either way.
- 🧊 **Static, like a real widget** — its position is locked by default so a
  stray drag never moves it. Relocate with **⌘-drag**, the menu, or
  `desktune://move`.
- ⌨️ **Keyboard shortcuts** — click the widget, then:
  `space` play/pause · `←`/`→` previous/next · `↑`/`↓` volume · `L` lyrics ·
  `F` favourite · `esc` close lyrics / hide.
- 📐 **Three official widget sizes** — small, medium and large (the same
  footprints as macOS's own widgets), switched from the right-click menu.
  Drag the widget and it **snaps into the native widget grid**.
- 🖼 **Covers always load** — local artwork first; if a streaming track
  exposes none, Desktune resolves it from Apple's catalogue automatically.
- 👻 **Alive even when Music is closed** — the widget keeps showing the last
  album cover; hover reveals a Resume button that reopens Music and picks up
  where you left off, in one click.
- 🫥 **Chrome-free, like a real widget** — no Dock icon, no menu bar item, no
  window buttons. Everything lives in the right-click menu; launch Desktune
  again (Spotlight) to bring the widget back after hiding it.
- 🪶 **Native and tiny** — pure Swift + SwiftUI, zero third-party dependencies,
  no Electron, about 4 MB on disk.

## 📦 Install

> Desktune controls the **Music app**, so it works with an Apple Music
> subscription *and* with a local library. Nothing to sign into.

### Option 1 — Download

<img src="docs/shots/dmg.png" width="420" alt="The disk image: drag the note into Applications" />

1. Get [**Desktune.dmg**](https://github.com/aalemoro/Desktune/releases/latest/download/Desktune.dmg) and open it.
2. Drag **Desktune** into **Applications** and open it.
3. The build is not notarized yet, so macOS blocks it the first time: **System
   Settings → Privacy & Security → Open Anyway**.
4. Click **Allow** when macOS asks if Desktune may control Music. Done. 🎉

### Option 2 — One line in Terminal

Downloads the finished app, checks its signature, puts it in Applications and
opens it. No security message to dismiss, no developer tools needed:

```bash
curl -fsSL https://desktune.vercel.app/install.sh | bash
```

### Option 3 — Build from source

Requires Apple's Command Line Tools (`xcode-select --install`). No Xcode
project, no signing setup, just a Swift package:

```bash
# 1. Get the code
git clone https://github.com/aalemoro/Desktune.git
cd Desktune

# 2. Compile and assemble Desktune.app into ./build
make app

# 3. Copy it into /Applications (falls back to ~/Applications)
make install

# or just build and launch it in place:
make run
```

Other targets:

```bash
make dmg      # build/Desktune.dmg, the app beside a shortcut to Applications
make zip      # build/Desktune.zip, what the one-line installer downloads
make clean    # remove all build products

# A build that opens with a plain double click (needs a Developer ID certificate)
make notarize SIGN_ID="Developer ID Application: …" NOTARY_PROFILE=desktune
```

## 🕹 Using Desktune

| You want to… | Do this |
|---|---|
| Change size | Right-click → **Widget Size** → Small / Medium / Large |
| Move the widget | Drag it — it snaps into the native widget grid (lock it from the menu; ⌘-drag still works when locked) |
| See the controls | Hover the widget — at rest it's pure album art |
| Lyrics mode | Hover → 💬 button, or press `L`, or right-click → *Show Lyrics* |
| Jump inside a song | Drag the seek bar, or click a lyrics line |
| Bring it above your windows | Hover → 📌 pin (click again to send it back to the desktop) |
| Hide / bring back | Right-click → *Hide Desktune* (or `esc`) · open **Desktune** from Spotlight to bring it back |
| Start at login | Right-click → *Start at Login* (on by default after first launch) |

### ⚡ Scripting (`desktune://` URLs)

Desktune answers to URL commands (`rota://` still works too), so you can wire it into Raycast, Shortcuts,
aliases — anything that can `open` a URL:

```bash
open "desktune://playpause"   # toggle playback        desktune://next · desktune://previous
open "desktune://lyrics"      # open lyrics mode       desktune://player closes it
open "desktune://toggle"      # show / hide the widget desktune://favorite ⭐ the song
open "desktune://dump"        # write player state to /tmp/rota_state.json (JSON)
open "desktune://snapshot"    # save a PNG of the widget to /tmp/rota_snapshot.png
open "desktune://move?corner=topleft&margin=40"   # park it in a corner
open "desktune://move?x=60&y=80"                  # or at exact coordinates
```

## 🔒 Privacy & permissions

- Desktune needs **one** permission: *Automation → Music* (macOS asks on first
  launch). That's how it reads what's playing and presses play for you.
- Lyrics lookups send only **title, artist, album and duration** to
  [LRCLIB](https://lrclib.net) over HTTPS — no account, no keys, no tracking.
  Results are cached locally in `~/Library/Caches/Rota`.
- When a streaming track has no local artwork, Desktune asks Apple's public
  **iTunes Search API** for the cover (artist + album only, HTTPS).
- Nothing else ever leaves your Mac. No analytics, no other network calls.

If you denied the permission by accident:
**System Settings → Privacy & Security → Automation → Desktune → enable Music** —
or run:

```bash
# Resets the Automation permission so macOS asks again
tccutil reset AppleEvents io.github.aalemoro.rota
```

## 🛠 How it works

- **UI** — SwiftUI inside a borderless, non-activating `NSPanel` (that's why
  clicking the widget never steals focus from the app you're working in).
- **Playback bridge** — a compiled `NSAppleScript` bridge to the Music app:
  one round-trip per second returns the full player state, and distributed
  notifications (`com.apple.Music.playerInfo`) make track changes feel
  instant. The same battle-tested approach used by long-standing third-party
  mini players — no MusicKit authorization flows, no private APIs.
- **Lyrics** — `[mm:ss.xx]`-timestamped LRC parsing with a small scorer that
  matches the right edit of a song by duration, plus an on-disk cache.

```
Sources/Rota
├── main.swift              app entry
├── AppDelegate.swift       floating panel, menu bar, shortcuts
├── Installer.swift         offers to move the app into Applications
├── Player
│   ├── MusicBridge.swift   Apple Events bridge (state, commands, artwork)
│   └── PlayerStore.swift   observable state, polling, optimistic actions
├── Lyrics
│   └── Lyrics.swift        LRCLIB client, LRC parser, disk cache
└── Views
    ├── RootView.swift      shell, background, hover chrome, empty states
    ├── PlayerView.swift    title row, seek bar, transport controls
    └── LyricsView.swift    synced karaoke view / plain fallback
```

## 🩹 Troubleshooting

| Symptom | Fix |
|---|---|
| "Music isn't running" card | Click **Open Music** — Desktune never launches Music behind your back |
| Controls do nothing | Grant the Automation permission (see above) |
| No lyrics for a song | LRCLIB simply may not have them — the words view falls back or tells you |
| macOS can't check Desktune on first launch | System Settings → Privacy & Security → **Open Anyway**, or use the one-line install |
| Widget vanished | Open **Desktune** from Spotlight / Launchpad — the widget pops right back |

## 🗺 Roadmap

- 📱 iOS companion widget (WidgetKit + App Intents)
- 🟢 Spotify as a second, auto-detected source
- 🔏 Notarized releases
- 🏪 Mac App Store build (sandbox + scripting-targets entitlement)

## 📄 License

[MIT](LICENSE) © 2026 Alessandro Gaudio.
Album artwork belongs to its copyright holders. Lyrics data courtesy of
[LRCLIB](https://lrclib.net).
