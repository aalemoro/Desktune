APP_NAME    = Desktune
EXECUTABLE  = Rota
WIDGET_NAME = RotaWidgetExtension
VERSION     = 2.4.1
# CFBundleVersion: incrementare a ogni upload su App Store Connect
BUILD       = 2.4.1
ARCHS       =
BUILD_DIR   = $(if $(ARCHS),.build/apple/Products/Release,.build/release)
# Ad-hoc by default; pass SIGN_ID="Developer ID Application: …" for a notarizable build
SIGN_ID     = -
SIGN_FLAGS  = $(if $(filter -,$(SIGN_ID)),,--timestamp --options runtime)
APP_DIR     = build/$(APP_NAME).app
APPEX_DIR   = $(APP_DIR)/Contents/PlugIns/$(WIDGET_NAME).appex

.PHONY: all build icon app install run zip dmg notarize clean

all: app

## Compile both the app and the widget extension (release).
build:
	swift build -c release $(ARCHS)

## Build the .icns from the iconset (uses macOS's iconutil).
icon: build/AppIcon.icns

build/AppIcon.icns: design/AppIcon.iconset
	@mkdir -p build
	iconutil -c icns design/AppIcon.iconset -o build/AppIcon.icns

## Assemble a signed (ad-hoc) .app bundle with the widget extension inside.
app: build icon
	@rm -rf "$(APP_DIR)"
	@mkdir -p "$(APP_DIR)/Contents/MacOS" "$(APP_DIR)/Contents/Resources"
	@mkdir -p "$(APPEX_DIR)/Contents/MacOS" "$(APPEX_DIR)/Contents/Resources"
	@cp "$(BUILD_DIR)/$(EXECUTABLE)" "$(APP_DIR)/Contents/MacOS/$(EXECUTABLE)"
	@cp "$(BUILD_DIR)/$(WIDGET_NAME)" "$(APPEX_DIR)/Contents/MacOS/$(WIDGET_NAME)"
	@cp build/AppIcon.icns "$(APP_DIR)/Contents/Resources/AppIcon.icns"
	@cp build/AppIcon.icns "$(APPEX_DIR)/Contents/Resources/AppIcon.icns"
	@sed -e "s/@VERSION@/$(VERSION)/g" -e "s/@BUILD@/$(BUILD)/g" scripts/Info.plist > "$(APP_DIR)/Contents/Info.plist"
	@sed -e "s/@VERSION@/$(VERSION)/g" -e "s/@BUILD@/$(BUILD)/g" scripts/WidgetInfo.plist > "$(APPEX_DIR)/Contents/Info.plist"
	@printf 'APPL????' > "$(APP_DIR)/Contents/PkgInfo"
	@printf 'XPC!????' > "$(APPEX_DIR)/Contents/PkgInfo"
	@codesign --force $(SIGN_FLAGS) --sign "$(SIGN_ID)" --entitlements scripts/widget.entitlements "$(APPEX_DIR)"
	@codesign --force $(SIGN_FLAGS) --sign "$(SIGN_ID)" --entitlements scripts/app.entitlements "$(APP_DIR)"
	@echo "✅  Built $(APP_DIR) (widget extension included)"

## Copy the app into /Applications (falls back to ~/Applications).
install: app
	@if rm -rf "/Applications/$(APP_NAME).app" 2>/dev/null && cp -R "$(APP_DIR)" /Applications/ 2>/dev/null; then \
		echo "✅  Installed to /Applications/$(APP_NAME).app"; \
	else \
		mkdir -p ~/Applications && rm -rf ~/Applications/"$(APP_NAME).app" && cp -R "$(APP_DIR)" ~/Applications/; \
		echo "✅  Installed to ~/Applications/$(APP_NAME).app"; \
	fi

## Build and launch straight from ./build.
run: app
	open "$(APP_DIR)"

## Zip the app for a GitHub release (and for the one-line installer).
zip: app
	cd build && rm -f "$(APP_NAME).zip" && ditto -c -k --keepParent "$(APP_NAME).app" "$(APP_NAME).zip"
	@echo "✅  build/$(APP_NAME).zip"

## Disk image: drag the note into Applications (window design in design/dmg).
dmg: app
	@test -x build/venv/bin/dmgbuild || (python3 -m venv build/venv && build/venv/bin/pip install -q dmgbuild)
	@rm -f "build/$(APP_NAME).dmg"
	build/venv/bin/dmgbuild -s design/dmg/settings.py -D app="$(APP_DIR)" -D design=design/dmg \
		-D icon=build/AppIcon.icns "$(APP_NAME)" "build/$(APP_NAME).dmg"
	@echo "✅  build/$(APP_NAME).dmg"

## Notarize the disk image, so it opens with a plain double click:
##   make notarize SIGN_ID="Developer ID Application: …" NOTARY_PROFILE=desktune
notarize: dmg
	xcrun notarytool submit "build/$(APP_NAME).dmg" --keychain-profile "$(NOTARY_PROFILE)" --wait
	xcrun stapler staple "build/$(APP_NAME).dmg"

clean:
	rm -rf .build build
