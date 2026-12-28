//
//  Installer.swift
//  Desktune
//
//  Opening the app straight from the disk image (or from Downloads) works,
//  but then the login item points at a place that disappears. So the first
//  thing Desktune does there is offer to move itself into Applications.
//

import AppKit

enum Installer {

    private static let declinedKey = "didDeclineMove"

    /// Returns true when the app is moving and this copy is about to quit.
    static func offerToMoveToApplications() -> Bool {
        let source = Bundle.main.bundleURL
        guard needsMove(source) else { return false }

        let alert = NSAlert()
        alert.messageText = "Move Desktune to your Applications folder?"
        alert.informativeText = "It can then start with your Mac, and you can throw away the download."
        alert.addButton(withTitle: "Move to Applications")
        alert.addButton(withTitle: "Not Now")
        // A background app is not always allowed to come forward: keep the
        // question above the Finder window it was opened from.
        alert.window.level = .floating
        NSApp.activate(ignoringOtherApps: true)

        guard alert.runModal() == .alertFirstButtonReturn else {
            UserDefaults.standard.set(true, forKey: declinedKey)
            return false
        }

        do {
            let destination = try install(source)
            relaunch(destination)
            return true
        } catch {
            let failure = NSAlert(error: error)
            failure.messageText = "Desktune couldn't move itself"
            failure.informativeText = "Drag Desktune into Applications in the Finder, then open it from there."
            failure.runModal()
            return false
        }
    }

    private static func needsMove(_ url: URL) -> Bool {
        // App Store copies are sandboxed and always in the right place.
        guard ProcessInfo.processInfo.environment["APP_SANDBOX_CONTAINER_ID"] == nil,
              url.pathExtension == "app",
              !UserDefaults.standard.bool(forKey: declinedKey)
        else { return false }
        let path = url.path
        // Only for a downloaded copy: a build folder is left alone.
        let downloaded = path.hasPrefix("/Volumes/")
            || path.contains("/AppTranslocation/")
            || path.hasPrefix(NSHomeDirectory() + "/Downloads/")
        return downloaded
    }

    private static func install(_ source: URL) throws -> URL {
        let fm = FileManager.default
        let system = URL(fileURLWithPath: "/Applications", isDirectory: true)
        let personal = fm.homeDirectoryForCurrentUser.appendingPathComponent("Applications", isDirectory: true)
        let folder = fm.isWritableFile(atPath: system.path) ? system : personal
        try fm.createDirectory(at: folder, withIntermediateDirectories: true)

        let destination = folder.appendingPathComponent("Desktune.app")
        if fm.fileExists(atPath: destination.path) {
            try fm.trashItem(at: destination, resultingItemURL: nil)
        }
        try fm.copyItem(at: source, to: destination)
        return destination
    }

    private static func relaunch(_ app: URL) {
        let configuration = NSWorkspace.OpenConfiguration()
        configuration.createsNewApplicationInstance = true
        NSWorkspace.shared.openApplication(at: app, configuration: configuration) { _, _ in
            DispatchQueue.main.async { NSApp.terminate(nil) }
        }
    }
}
