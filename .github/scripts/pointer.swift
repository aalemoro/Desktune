// Moves or clicks the mouse: swift pointer.swift move X Y | click X Y | rclick X Y
import CoreGraphics
import Foundation
let a = CommandLine.arguments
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
