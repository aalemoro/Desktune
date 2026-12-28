// Moves or clicks the mouse: swift pointer.swift move X Y | click X Y | rclick X Y
import CoreGraphics
import Foundation
let a = CommandLine.arguments
if a[1] == "mode" {   // the sharpest display mode this machine offers
    let d = CGMainDisplayID()
    let all = (CGDisplayCopyAllDisplayModes(d, [kCGDisplayShowDuplicateLowResolutionModes: true] as CFDictionary) as? [CGDisplayMode]) ?? []
    for m in all { print(m.width, m.height, m.pixelWidth, m.pixelHeight) }
    let retina = all.filter { $0.pixelWidth == 2 * $0.width && (1100...1600).contains($0.width) }.max { $0.width < $1.width }
    let plain = all.filter { $0.width <= 1920 }.max { $0.width * $0.height < $1.width * $1.height }
    if let m = retina ?? plain { 
        var c: CGDisplayConfigRef?
        CGBeginDisplayConfiguration(&c); CGConfigureDisplayWithDisplayMode(c, d, m, nil)
        print("->", m.width, m.height, m.pixelWidth, CGCompleteDisplayConfiguration(c, .forSession).rawValue); sleep(2)
     }
    let b = CGDisplayBounds(d); print("size", Int(b.width), Int(b.height))
    exit(0)
}
let p = CGPoint(x: Double(a[2])!, y: Double(a[3])!)
let src = CGEventSource(stateID: .hidSystemState)
func post(_ t: CGEventType, _ q: CGPoint, _ b: CGMouseButton = .left) {
    CGEvent(mouseEventSource: src, mouseType: t, mouseCursorPosition: q, mouseButton: b)?.post(tap: .cghidEventTap)
}
let from = CGEvent(source: nil)?.location ?? .zero
for i in 1...40 {
    let k = Double(i) / 40, e = k * k * (3 - 2 * k)
    post(.mouseMoved, CGPoint(x: from.x + (p.x - from.x) * e, y: from.y + (p.y - from.y) * e))
    usleep(12000)
}
if a[1] == "click" { post(.leftMouseDown, p); usleep(60000); post(.leftMouseUp, p) }
if a[1] == "rclick" { post(.rightMouseDown, p, .right); usleep(60000); post(.rightMouseUp, p, .right) }
