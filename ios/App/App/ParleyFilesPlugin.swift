import Foundation
import Capacitor

// Files that opened Parley from the Files app or another app's share sheet (a WhatsApp or Telegram export, a contacts
// file). The file is copied into the app's caches, in a folder of its own, and the web app reads it in pieces. The same
// methods as ParleyFilesPlugin.java on Android, so the web side is the same on both.
@objc(ParleyFilesPlugin)
public class ParleyFilesPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "ParleyFilesPlugin"
    public let jsName = "ParleyFiles"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "listPending", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "readChunk", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "discard", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "importUrl", returnType: CAPPluginReturnPromise)
    ]

    private static let folderName = "incoming"
    private static let maxChunk = 1024 * 1024

    private var root: URL {
        let caches = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0]
        return caches.appendingPathComponent(ParleyFilesPlugin.folderName, isDirectory: true)
    }

    // The file in a folder that is ours. Anything else is refused, so the web app can't reach other files of the app.
    private func fileOf(_ id: String?) -> URL? {
        guard let id = id, UUID(uuidString: id) != nil else { return nil }
        let folder = root.appendingPathComponent(id, isDirectory: true)
        guard let inside = try? FileManager.default.contentsOfDirectory(at: folder, includingPropertiesForKeys: nil, options: [.skipsHiddenFiles]),
              inside.count == 1 else { return nil }
        return inside[0]
    }

    private func describe(_ id: String, _ file: URL) -> [String: Any] {
        let size = (try? file.resourceValues(forKeys: [.fileSizeKey]))?.fileSize ?? 0
        return ["id": id, "name": file.lastPathComponent, "size": size]
    }

    // A plain file name: no folders in it, and never empty.
    private func safeName(_ raw: String) -> String {
        let cleaned = raw
            .components(separatedBy: CharacterSet(charactersIn: "/\\:*?\"<>|"))
            .joined(separator: "_")
            .trimmingCharacters(in: .whitespacesAndNewlines)
        if cleaned.isEmpty || cleaned == "." || cleaned == ".." { return "shared-file" }
        return cleaned
    }

    // Copied into a ".part" folder first and renamed when complete, so a file being copied is never listed.
    private func copyIn(_ source: URL) throws -> [String: Any] {
        let id = UUID().uuidString.lowercased()
        let partial = root.appendingPathComponent(id + ".part", isDirectory: true)
        let folder = root.appendingPathComponent(id, isDirectory: true)
        let name = safeName(source.lastPathComponent)
        try FileManager.default.createDirectory(at: partial, withIntermediateDirectories: true)
        let scoped = source.startAccessingSecurityScopedResource()
        defer {
            if scoped { source.stopAccessingSecurityScopedResource() }
        }
        try FileManager.default.copyItem(at: source, to: partial.appendingPathComponent(name))
        try FileManager.default.moveItem(at: partial, to: folder)
        return describe(id, folder.appendingPathComponent(name))
    }

    // The files kept on the device, waiting for the web app.
    @objc func listPending(_ call: CAPPluginCall) {
        let folders = (try? FileManager.default.contentsOfDirectory(at: root, includingPropertiesForKeys: nil)) ?? []
        var files: [[String: Any]] = []
        for folder in folders {
            let id = folder.lastPathComponent
            if let file = fileOf(id) {
                files.append(describe(id, file))
            }
        }
        call.resolve(["files": files])
    }

    // Copies a file the system opened for Parley (a file: URL) into the caches, and describes the copy.
    @objc func importUrl(_ call: CAPPluginCall) {
        guard let text = call.getString("url"), let url = URL(string: text), url.isFileURL else {
            call.reject("Not a file.")
            return
        }
        do {
            call.resolve(try copyIn(url))
        } catch {
            call.reject("The file can't be read.")
        }
    }

    // A piece of a kept file, as base64. `offset` and `length` are in bytes.
    @objc func readChunk(_ call: CAPPluginCall) {
        guard let file = fileOf(call.getString("id")) else {
            call.reject("No such file.")
            return
        }
        let offset = call.getInt("offset", 0)
        let length = min(call.getInt("length", ParleyFilesPlugin.maxChunk), ParleyFilesPlugin.maxChunk)
        guard offset >= 0, length > 0 else {
            call.reject("Bad range.")
            return
        }
        do {
            let handle = try FileHandle(forReadingFrom: file)
            defer { try? handle.close() }
            let total = try handle.seekToEnd()
            if UInt64(offset) >= total {
                call.resolve(["data": "", "eof": true])
                return
            }
            try handle.seek(toOffset: UInt64(offset))
            let data = try handle.read(upToCount: length) ?? Data()
            let end = UInt64(offset) + UInt64(data.count)
            call.resolve(["data": data.base64EncodedString(), "eof": end >= total])
        } catch {
            call.reject("The file can't be read.")
        }
    }

    // Removes a kept file and its folder, once the web app has imported it.
    @objc func discard(_ call: CAPPluginCall) {
        if let file = fileOf(call.getString("id")) {
            try? FileManager.default.removeItem(at: file.deletingLastPathComponent())
        }
        call.resolve()
    }
}
