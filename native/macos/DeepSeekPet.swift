import AppKit
import Foundation
import QuartzCore

private enum MotionPreference: String {
    case system
    case full
    case still
}

private enum Activity: String {
    case idle
    case running
    case attention
    case completed
}

private final class PetView: NSView {
    var image: NSImage? {
        didSet {
            needsDisplay = true
            if window != nil { updateTrackingAreas() }
        }
    }
    var isCustomImage = false {
        didSet {
            needsDisplay = true
            if window != nil { updateTrackingAreas() }
        }
    }
    var activity: Activity = .idle {
        didSet {
            needsDisplay = true
            refreshMotion()
        }
    }
    var activityCount = 0 { didSet { needsDisplay = true } }
    var motionEnabled = true { didSet { refreshMotion() } }
    var onClick: (() -> Void)?
    var onMoveFinished: ((NSPoint) -> Void)?

    private var petTrackingArea: NSTrackingArea?
    private var hovering = false
    private var dragging = false
    private var lastDragX: CGFloat = 0

    override var isFlipped: Bool { true }
    override var acceptsFirstResponder: Bool { false }

    private var artworkRect: NSRect {
        guard let image else { return .zero }
        let maxWidth = bounds.width * (isCustomImage ? 0.88 : 0.82)
        let maxHeight = bounds.height * (isCustomImage ? 0.88 : 0.82)
        let imageRatio = max(image.size.width / max(image.size.height, 1), 0.01)
        let targetRatio = maxWidth / maxHeight
        let width = imageRatio > targetRatio ? maxWidth : maxHeight * imageRatio
        let height = imageRatio > targetRatio ? maxWidth / imageRatio : maxHeight
        return NSRect(
            x: (bounds.width - width) / 2,
            y: (bounds.height - height) / 2,
            width: width,
            height: height
        )
    }

    override func hitTest(_ point: NSPoint) -> NSView? {
        artworkRect.insetBy(dx: -3, dy: -3).contains(point) ? self : nil
    }

    override func updateTrackingAreas() {
        super.updateTrackingAreas()
        if let petTrackingArea { removeTrackingArea(petTrackingArea) }
        let area = NSTrackingArea(
            rect: artworkRect.insetBy(dx: -3, dy: -3),
            options: [.mouseEnteredAndExited, .activeAlways],
            owner: self,
            userInfo: nil
        )
        addTrackingArea(area)
        petTrackingArea = area
    }

    override func mouseEntered(with event: NSEvent) {
        hovering = true
        refreshMotion()
    }

    override func mouseExited(with event: NSEvent) {
        hovering = false
        if !dragging { refreshMotion() }
    }

    override func draw(_ dirtyRect: NSRect) {
        super.draw(dirtyRect)
        guard let image else { return }
        image.draw(
            in: artworkRect,
            from: .zero,
            operation: .sourceOver,
            fraction: 1,
            respectFlipped: true,
            hints: [.interpolation: NSImageInterpolation.high]
        )
        guard activityCount > 0 else { return }
        let badgeSize: CGFloat = 18
        let badgeRect = NSRect(
            x: bounds.maxX - badgeSize - 2,
            y: 2,
            width: badgeSize,
            height: badgeSize
        )
        let color: NSColor
        switch activity {
        case .attention: color = .systemOrange
        case .completed: color = .systemGreen
        default: color = .systemBlue
        }
        color.setFill()
        NSBezierPath(ovalIn: badgeRect).fill()
        let text = activity == .completed ? "✓" : String(min(activityCount, 9))
        let attributes: [NSAttributedString.Key: Any] = [
            .foregroundColor: NSColor.white,
            .font: NSFont.systemFont(ofSize: 10, weight: .semibold),
        ]
        let size = text.size(withAttributes: attributes)
        text.draw(
            at: NSPoint(x: badgeRect.midX - size.width / 2, y: badgeRect.midY - size.height / 2),
            withAttributes: attributes
        )
    }

    override func mouseDown(with event: NSEvent) {
        guard artworkRect.insetBy(dx: -3, dy: -3).contains(convert(event.locationInWindow, from: nil)),
              let window else { return }
        let origin = window.frame.origin
        dragging = true
        lastDragX = NSEvent.mouseLocation.x
        clearMotionAnimations()
        layer?.setAffineTransform(.identity)
        let monitor = NSEvent.addLocalMonitorForEvents(matching: [.leftMouseDragged]) { [weak self] dragEvent in
            guard let self else { return dragEvent }
            let x = NSEvent.mouseLocation.x
            updateDragMotion(deltaX: x - lastDragX)
            lastDragX = x
            return dragEvent
        }
        window.performDrag(with: event)
        if let monitor { NSEvent.removeMonitor(monitor) }
        let next = window.frame.origin
        let moved = hypot(next.x - origin.x, next.y - origin.y) > 3
        dragging = false
        let windowPoint = window.convertPoint(fromScreen: NSEvent.mouseLocation)
        hovering = artworkRect.insetBy(dx: -3, dy: -3).contains(convert(windowPoint, from: nil))
        springBackToRest()
        if moved { onMoveFinished?(next) }
        else { onClick?() }
    }

    func refreshMotion() {
        wantsLayer = true
        guard !dragging else { return }
        clearMotionAnimations()
        layer?.setAffineTransform(.identity)
        guard motionEnabled else { return }
        if hovering {
            applyHoverMotion()
        } else {
            applyActivityMotion()
        }
    }

    private func clearMotionAnimations() {
        for key in [
            "pet-activity", "pet-hover-lift", "pet-hover-scale", "pet-hover-rock", "pet-drag-spring",
        ] {
            layer?.removeAnimation(forKey: key)
        }
    }

    private func applyHoverMotion() {
        let scale = CAKeyframeAnimation(keyPath: "transform.scale")
        scale.values = [1, 1.09, 1.045, 1.06]
        scale.keyTimes = [0, 0.38, 0.72, 1]
        scale.duration = 0.42
        scale.fillMode = .forwards
        scale.isRemovedOnCompletion = false
        scale.timingFunction = CAMediaTimingFunction(name: .easeInEaseOut)

        let lift = CAKeyframeAnimation(keyPath: "transform.translation.y")
        lift.values = [0, -3.5, -2, -3.5, 0]
        lift.duration = 1.35
        lift.repeatCount = .infinity
        lift.timingFunction = CAMediaTimingFunction(name: .easeInEaseOut)

        let rock = CAKeyframeAnimation(keyPath: "transform.rotation.z")
        rock.values = [0, -0.045, 0.035, 0]
        rock.duration = 1.55
        rock.repeatCount = .infinity
        rock.timingFunction = CAMediaTimingFunction(name: .easeInEaseOut)

        layer?.add(scale, forKey: "pet-hover-scale")
        layer?.add(lift, forKey: "pet-hover-lift")
        layer?.add(rock, forKey: "pet-hover-rock")
    }

    private func applyActivityMotion() {
        let animation = CAKeyframeAnimation(keyPath: activity == .running
            ? "transform.translation.x"
            : "transform.translation.y")
        switch activity {
        case .idle:
            animation.values = [1, -5, 1]
            animation.duration = 4.8
        case .running:
            animation.values = [-2, 3, -2]
            animation.duration = 1.35
        case .attention:
            animation.values = [0, -7, -2, 0]
            animation.duration = 0.78
        case .completed:
            animation.values = [0, -6, 0]
            animation.duration = 1.15
        }
        animation.repeatCount = activity == .completed ? 2 : .infinity
        animation.timingFunction = CAMediaTimingFunction(name: .easeInEaseOut)
        layer?.add(animation, forKey: "pet-activity")
    }

    private func updateDragMotion(deltaX: CGFloat) {
        guard motionEnabled, abs(deltaX) > 0.1 else { return }
        let direction: CGFloat = deltaX < 0 ? -1 : 1
        let energy = min(abs(deltaX) / 22, 1)
        let angle = direction * (0.08 + energy * 0.08)
        let transform = CGAffineTransform(translationX: direction * (2 + energy * 2), y: -1 - energy * 2)
            .rotated(by: angle)
            .scaledBy(x: 1.03 + energy * 0.055, y: 1 - energy * 0.055)
        CATransaction.begin()
        CATransaction.setAnimationDuration(0.07)
        CATransaction.setAnimationTimingFunction(CAMediaTimingFunction(name: .easeOut))
        layer?.setAffineTransform(transform)
        CATransaction.commit()
    }

    private func springBackToRest() {
        guard motionEnabled, let layer else {
            self.layer?.setAffineTransform(.identity)
            refreshMotion()
            return
        }
        clearMotionAnimations()
        let current = layer.presentation()?.transform ?? layer.transform
        layer.setAffineTransform(.identity)
        let spring = CASpringAnimation(keyPath: "transform")
        spring.fromValue = NSValue(caTransform3D: current)
        spring.toValue = NSValue(caTransform3D: CATransform3DIdentity)
        spring.mass = 0.72
        spring.stiffness = 210
        spring.damping = 13
        spring.initialVelocity = 0.25
        spring.duration = spring.settlingDuration
        layer.add(spring, forKey: "pet-drag-spring")
        DispatchQueue.main.asyncAfter(deadline: .now() + spring.settlingDuration) { [weak self] in
            guard let self, !dragging else { return }
            refreshMotion()
        }
    }
}

private final class PetApplication: NSObject, NSApplicationDelegate {
    private let artworkURL: URL
    private let presetDirectoryURL: URL
    private let harnessBundleID: String
    private let positionURL: URL
    private let view = PetView(frame: .zero)
    private var panel: NSPanel!
    private var defaultImage: NSImage?
    private var currentSize: CGFloat = 80
    private var motion: MotionPreference = .system

    init(artworkURL: URL, presetDirectoryURL: URL, harnessBundleID: String) {
        self.artworkURL = artworkURL
        self.presetDirectoryURL = presetDirectoryURL
        self.harnessBundleID = harnessBundleID
        let support = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask).first!
        self.positionURL = support
            .appendingPathComponent("DeepSeek Harness", isDirectory: true)
            .appendingPathComponent("desktop-pet-position.json")
        super.init()
    }

    func applicationDidFinishLaunching(_ notification: Notification) {
        defaultImage = NSImage(contentsOf: artworkURL)
        view.image = defaultImage
        view.onClick = { [weak self] in self?.activateHarness() }
        view.onMoveFinished = { [weak self] point in self?.savePosition(point) }

        panel = NSPanel(
            contentRect: NSRect(origin: restoredPosition(for: currentSize), size: NSSize(width: currentSize, height: currentSize)),
            styleMask: [.borderless, .nonactivatingPanel],
            backing: .buffered,
            defer: false
        )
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
            while let line = readLine() {
                guard let data = line.data(using: .utf8),
                      let object = try? JSONSerialization.jsonObject(with: data) as? [String: Any] else { continue }
                DispatchQueue.main.async { self?.apply(object) }
            }
            DispatchQueue.main.async { NSApp.terminate(nil) }
        }
    }

    private func apply(_ command: [String: Any]) {
        guard let type = command["type"] as? String else { return }
        if type == "reset-position" {
            resetPosition()
            return
        }
        guard type == "state" else { return }
        if let size = command["size"] as? NSNumber { resize(to: CGFloat(truncating: size)) }
        if let rawMotion = command["motion"] as? String,
           let nextMotion = MotionPreference(rawValue: rawMotion) { motion = nextMotion }
        if let rawActivity = command["activity"] as? String,
           let nextActivity = Activity(rawValue: rawActivity) { view.activity = nextActivity }
        if let count = command["activityCount"] as? NSNumber { view.activityCount = count.intValue }
        if let dataURL = command["customImageDataUrl"] as? String,
           let custom = image(from: dataURL) {
            view.image = custom
            view.isCustomImage = true
        } else if let presetID = command["presetId"] as? String,
                  let preset = presetImage(for: presetID) {
            view.image = preset
            view.isCustomImage = true
        } else {
            view.image = defaultImage
            view.isCustomImage = false
        }
        if (command["enabled"] as? Bool) == false {
            panel.ignoresMouseEvents = true
            panel.orderOut(nil)
        } else {
            panel.ignoresMouseEvents = false
            panel.orderFrontRegardless()
        }
        applyMotion()
    }

    private func image(from dataURL: String) -> NSImage? {
        guard let comma = dataURL.firstIndex(of: ","),
              let data = Data(base64Encoded: String(dataURL[dataURL.index(after: comma)...])) else { return nil }
        return NSImage(data: data)
    }

    private func presetImage(for presetID: String) -> NSImage? {
        let filename: String
        switch presetID {
        case "yellow-heart": filename = "yellow-heart.png"
        case "whale-yellow-hug": filename = "whale-yellow-hug.png"
        case "whale-thinking": filename = "whale-thinking.png"
        case "whale-white-hug": filename = "whale-white-hug.png"
        default: return nil
        }
        return NSImage(contentsOf: presetDirectoryURL.appendingPathComponent(filename))
    }

    private func resize(to size: CGFloat) {
        let clamped = min(120, max(56, size))
        guard clamped != currentSize else { return }
        let center = NSPoint(x: panel.frame.midX, y: panel.frame.midY)
        currentSize = clamped
        panel.setFrame(
            NSRect(x: center.x - clamped / 2, y: center.y - clamped / 2, width: clamped, height: clamped),
            display: true
        )
    }

    private func applyMotion() {
        let reduce = NSWorkspace.shared.accessibilityDisplayShouldReduceMotion
        view.motionEnabled = motion == .full || (motion == .system && !reduce)
    }

    private func activateHarness() {
        let applications = NSRunningApplication.runningApplications(withBundleIdentifier: harnessBundleID)
        if let app = applications.first {
            app.activate(options: [.activateAllWindows])
            return
        }
        if let appURL = NSWorkspace.shared.urlForApplication(withBundleIdentifier: harnessBundleID) {
            let configuration = NSWorkspace.OpenConfiguration()
            configuration.activates = true
            NSWorkspace.shared.openApplication(at: appURL, configuration: configuration)
        }
    }

    private func resetPosition() {
        let screen = NSScreen.main ?? NSScreen.screens.first
        guard let frame = screen?.visibleFrame else { return }
        let origin = NSPoint(x: frame.maxX - currentSize - 36, y: frame.minY + 36)
        panel.setFrameOrigin(origin)
        savePosition(origin)
    }

    private func restoredPosition(for size: CGFloat) -> NSPoint {
        if let data = try? Data(contentsOf: positionURL),
           let object = try? JSONSerialization.jsonObject(with: data) as? [String: Double],
           let x = object["x"], let y = object["y"] {
            return NSPoint(x: x, y: y)
        }
        let frame = (NSScreen.main ?? NSScreen.screens.first)?.visibleFrame ?? .zero
        return NSPoint(x: frame.maxX - size - 36, y: frame.minY + 36)
    }

    private func savePosition(_ point: NSPoint) {
        do {
            try FileManager.default.createDirectory(
                at: positionURL.deletingLastPathComponent(),
                withIntermediateDirectories: true
            )
            let data = try JSONSerialization.data(withJSONObject: ["x": point.x, "y": point.y])
            try data.write(to: positionURL, options: .atomic)
        } catch {
            FileHandle.standardError.write(Data("could not persist position: \(error)\n".utf8))
        }
    }
}

private func argument(_ name: String) -> String? {
    guard let index = CommandLine.arguments.firstIndex(of: name), index + 1 < CommandLine.arguments.count else { return nil }
    return CommandLine.arguments[index + 1]
}

guard let artwork = argument("--artwork"),
      let presetDirectory = argument("--preset-directory"),
      let bundleID = argument("--harness-bundle-id") else {
    FileHandle.standardError.write(Data("missing --artwork, --preset-directory, or --harness-bundle-id\n".utf8))
    exit(2)
}

let application = NSApplication.shared
application.setActivationPolicy(.accessory)
private let delegate = PetApplication(
    artworkURL: URL(fileURLWithPath: artwork),
    presetDirectoryURL: URL(fileURLWithPath: presetDirectory),
    harnessBundleID: bundleID
)
application.delegate = delegate
application.run()
