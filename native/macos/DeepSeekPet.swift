import AppKit
import Foundation

private enum MotionPreference: String { case system, full, still }
private enum Activity: String { case idle, running, attention, completed }
private enum AnimationState: String {
    case idle, runningRight = "running-right", runningLeft = "running-left"
    case waving, jumping, failed, waiting, running, review

    var row: Int {
        switch self {
        case .idle: return 0; case .runningRight: return 1; case .runningLeft: return 2
        case .waving: return 3; case .jumping: return 4; case .failed: return 5
        case .waiting: return 6; case .running: return 7; case .review: return 8
        }
    }
    var durations: [Double] {
        switch self {
        case .idle: return [0.28, 0.11, 0.11, 0.14, 0.14, 0.32]
        case .runningRight, .runningLeft: return [0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.22]
        case .waving: return [0.14, 0.14, 0.14, 0.28]
        case .jumping: return [0.14, 0.14, 0.14, 0.14, 0.28]
        case .failed: return [0.14, 0.14, 0.14, 0.14, 0.14, 0.14, 0.14, 0.24]
        case .waiting: return [0.15, 0.15, 0.15, 0.15, 0.15, 0.26]
        case .running: return [0.12, 0.12, 0.12, 0.12, 0.12, 0.22]
        case .review: return [0.15, 0.15, 0.15, 0.15, 0.15, 0.28]
        }
    }
}

private final class PetView: NSView {
    var atlas: NSImage? { didSet { frameIndex = 0; needsDisplay = true; updateTrackingAreas() } }
    var activity: Activity = .idle { didSet { refreshAnimation() } }
    var activityCount = 0 { didSet { needsDisplay = true } }
    var motionEnabled = true { didSet { refreshAnimation() } }
    var onClick: (() -> Void)?
    var onMoveFinished: ((NSPoint) -> Void)?

    private var tracking: NSTrackingArea?
    private var hovering = false
    private var dragging = false
    private var dragState: AnimationState?
    private var frameIndex = 0
    private var animationToken = 0

    override var isFlipped: Bool { true }
    override var acceptsFirstResponder: Bool { false }
    private var artworkRect: NSRect { bounds.insetBy(dx: bounds.width * 0.02, dy: bounds.height * 0.02) }

    private var state: AnimationState {
        if let dragState { return dragState }
        if hovering { return .waving }
        switch activity {
        case .idle: return .idle
        case .running: return .running
        case .attention: return .waiting
        case .completed: return .jumping
        }
    }

    override func hitTest(_ point: NSPoint) -> NSView? { artworkRect.contains(point) ? self : nil }

    override func updateTrackingAreas() {
        super.updateTrackingAreas()
        if let tracking { removeTrackingArea(tracking) }
        let next = NSTrackingArea(rect: artworkRect, options: [.mouseEnteredAndExited, .activeAlways], owner: self)
        addTrackingArea(next)
        tracking = next
    }

    override func mouseEntered(with event: NSEvent) { hovering = true; refreshAnimation() }
    override func mouseExited(with event: NSEvent) { hovering = false; if !dragging { refreshAnimation() } }

    override func draw(_ dirtyRect: NSRect) {
        super.draw(dirtyRect)
        guard let atlas else { return }
        let cellWidth = atlas.size.width / 8
        let cellHeight = atlas.size.height / 9
        let source = NSRect(
            x: CGFloat(frameIndex) * cellWidth,
            y: atlas.size.height - CGFloat(state.row + 1) * cellHeight,
            width: cellWidth,
            height: cellHeight
        )
        atlas.draw(in: artworkRect, from: source, operation: .sourceOver, fraction: 1, respectFlipped: true,
                   hints: [.interpolation: NSImageInterpolation.high])
        drawBadge()
    }

    private func drawBadge() {
        guard activityCount > 0 else { return }
        let badge = NSRect(x: bounds.maxX - 20, y: 2, width: 18, height: 18)
        (activity == .attention ? NSColor.systemOrange : activity == .completed ? .systemGreen : .systemBlue).setFill()
        NSBezierPath(ovalIn: badge).fill()
        let text = activity == .completed ? "✓" : String(min(activityCount, 9))
        let attrs: [NSAttributedString.Key: Any] = [.foregroundColor: NSColor.white, .font: NSFont.systemFont(ofSize: 10, weight: .semibold)]
        let size = text.size(withAttributes: attrs)
        text.draw(at: NSPoint(x: badge.midX - size.width / 2, y: badge.midY - size.height / 2), withAttributes: attrs)
    }

    func refreshAnimation() {
        animationToken += 1
        frameIndex = 0
        needsDisplay = true
        guard motionEnabled else { return }
        scheduleNext(token: animationToken)
    }

    private func scheduleNext(token: Int) {
        let animation = state
        let durations = animation.durations
        let delay = durations[min(frameIndex, durations.count - 1)]
        DispatchQueue.main.asyncAfter(deadline: .now() + delay) { [weak self] in
            guard let self, token == animationToken, motionEnabled, state == animation else { return }
            frameIndex = (frameIndex + 1) % durations.count
            needsDisplay = true
            scheduleNext(token: token)
        }
    }

    override func mouseDown(with event: NSEvent) {
        guard let window else { return }
        let origin = window.frame.origin
        dragging = true
        let monitor = NSEvent.addLocalMonitorForEvents(matching: [.leftMouseDragged]) { [weak self] dragEvent in
            guard let self else { return dragEvent }
            let delta = dragEvent.deltaX
            if abs(delta) > 0.1 {
                dragState = delta < 0 ? .runningLeft : .runningRight
                refreshAnimation()
            }
            return dragEvent
        }
        window.performDrag(with: event)
        if let monitor { NSEvent.removeMonitor(monitor) }
        let next = window.frame.origin
        let moved = hypot(next.x - origin.x, next.y - origin.y) > 3
        dragging = false
        dragState = nil
        refreshAnimation()
        if moved { onMoveFinished?(next) } else { onClick?() }
    }
}

private final class PetApplication: NSObject, NSApplicationDelegate {
    private let presetDirectoryURL: URL
    private let harnessBundleID: String
    private let positionURL: URL
    private let view = PetView(frame: .zero)
    private var panel: NSPanel!
    private var currentSize: CGFloat = 80
    private var motion: MotionPreference = .system

    init(presetDirectoryURL: URL, harnessBundleID: String) {
        self.presetDirectoryURL = presetDirectoryURL
        self.harnessBundleID = harnessBundleID
        let support = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask).first!
        positionURL = support.appendingPathComponent("DeepSeek Harness", isDirectory: true)
            .appendingPathComponent("desktop-pet-position.json")
        super.init()
    }

    func applicationDidFinishLaunching(_ notification: Notification) {
        view.atlas = presetImage(for: "deepseek-whale")
        view.onClick = { [weak self] in self?.activateHarness() }
        view.onMoveFinished = { [weak self] in self?.savePosition($0) }
        panel = NSPanel(contentRect: NSRect(origin: restoredPosition(for: currentSize), size: NSSize(width: currentSize, height: currentSize)),
                        styleMask: [.borderless, .nonactivatingPanel], backing: .buffered, defer: false)
        panel.isOpaque = false
        panel.backgroundColor = .clear
        panel.hasShadow = false
        panel.level = .floating
        panel.hidesOnDeactivate = false
        panel.isReleasedWhenClosed = false
        panel.isMovable = true
        panel.collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary]
        panel.contentView = view
        panel.orderFrontRegardless()
        applyMotion()
        listenForCommands()
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { false }

    private func listenForCommands() {
        Thread.detachNewThread { [weak self] in
            while let line = readLine(), let data = line.data(using: .utf8),
                  let object = try? JSONSerialization.jsonObject(with: data) as? [String: Any] {
                DispatchQueue.main.async { self?.apply(object) }
            }
            DispatchQueue.main.async { NSApp.terminate(nil) }
        }
    }

    private func apply(_ command: [String: Any]) {
        guard let type = command["type"] as? String else { return }
        if type == "reset-position" { resetPosition(); return }
        if type == "asset" {
            if let dataURL = command["customSpritesheetDataUrl"] as? String, let image = image(from: dataURL) { view.atlas = image }
            else if let preset = command["presetId"] as? String { view.atlas = presetImage(for: preset) }
            return
        }
        guard type == "state" else { return }
        if let value = command["size"] as? NSNumber { resize(to: CGFloat(truncating: value)) }
        if let raw = command["motion"] as? String, let value = MotionPreference(rawValue: raw) { motion = value }
        if let raw = command["activity"] as? String, let value = Activity(rawValue: raw) { view.activity = value }
        if let value = command["activityCount"] as? NSNumber { view.activityCount = value.intValue }
        if (command["enabled"] as? Bool) == false { panel.ignoresMouseEvents = true; panel.orderOut(nil) }
        else { panel.ignoresMouseEvents = false; panel.orderFrontRegardless() }
        applyMotion()
    }

    private func image(from dataURL: String) -> NSImage? {
        guard let comma = dataURL.firstIndex(of: ","), let data = Data(base64Encoded: String(dataURL[dataURL.index(after: comma)...])) else { return nil }
        return NSImage(data: data)
    }
    private func presetImage(for id: String) -> NSImage? {
        let allowed = ["deepseek-whale", "yellow-heart", "whale-yellow-hug", "whale-thinking", "whale-white-hug"]
        guard allowed.contains(id) else { return nil }
        return NSImage(contentsOf: presetDirectoryURL.appendingPathComponent("\(id)-atlas.png"))
    }
    private func resize(to size: CGFloat) {
        let next = min(120, max(56, size)); guard next != currentSize else { return }
        let center = NSPoint(x: panel.frame.midX, y: panel.frame.midY); currentSize = next
        panel.setFrame(NSRect(x: center.x - next / 2, y: center.y - next / 2, width: next, height: next), display: true)
    }
    private func applyMotion() {
        view.motionEnabled = motion == .full || (motion == .system && !NSWorkspace.shared.accessibilityDisplayShouldReduceMotion)
    }
    private func activateHarness() {
        if let app = NSRunningApplication.runningApplications(withBundleIdentifier: harnessBundleID).first { app.activate(options: [.activateAllWindows]); return }
        guard let url = NSWorkspace.shared.urlForApplication(withBundleIdentifier: harnessBundleID) else { return }
        let config = NSWorkspace.OpenConfiguration(); config.activates = true
        NSWorkspace.shared.openApplication(at: url, configuration: config)
    }
    private func resetPosition() {
        guard let frame = (NSScreen.main ?? NSScreen.screens.first)?.visibleFrame else { return }
        let point = NSPoint(x: frame.maxX - currentSize - 36, y: frame.minY + 36); panel.setFrameOrigin(point); savePosition(point)
    }
    private func restoredPosition(for size: CGFloat) -> NSPoint {
        if let data = try? Data(contentsOf: positionURL), let object = try? JSONSerialization.jsonObject(with: data) as? [String: Double],
           let x = object["x"], let y = object["y"] { return NSPoint(x: x, y: y) }
        let frame = (NSScreen.main ?? NSScreen.screens.first)?.visibleFrame ?? .zero
        return NSPoint(x: frame.maxX - size - 36, y: frame.minY + 36)
    }
    private func savePosition(_ point: NSPoint) {
        do {
            try FileManager.default.createDirectory(at: positionURL.deletingLastPathComponent(), withIntermediateDirectories: true)
            try JSONSerialization.data(withJSONObject: ["x": point.x, "y": point.y]).write(to: positionURL, options: .atomic)
        } catch { FileHandle.standardError.write(Data("could not persist position: \(error)\n".utf8)) }
    }
}

private func argument(_ name: String) -> String? {
    guard let index = CommandLine.arguments.firstIndex(of: name), index + 1 < CommandLine.arguments.count else { return nil }
    return CommandLine.arguments[index + 1]
}
guard let presetDirectory = argument("--preset-directory"), let bundleID = argument("--harness-bundle-id") else {
    FileHandle.standardError.write(Data("missing --preset-directory or --harness-bundle-id\n".utf8)); exit(2)
}
let application = NSApplication.shared
application.setActivationPolicy(.accessory)
private let delegate = PetApplication(presetDirectoryURL: URL(fileURLWithPath: presetDirectory), harnessBundleID: bundleID)
application.delegate = delegate
application.run()
