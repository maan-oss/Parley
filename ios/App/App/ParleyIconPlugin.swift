import UIKit
import Capacitor

// The app's icon on the home screen, as the person chose it among Parley Plus's (Settings, App icon; lib/plus-icon.ts). Each
// icon is an alternate app icon in Assets.xcassets (AppIcon-<id>, scripts/plus-icons.mjs --native). iOS tells the person the
// icon changed, so it is set only when it differs from the one there now.
@objc(ParleyIconPlugin)
public class ParleyIconPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "ParleyIconPlugin"
    public let jsName = "ParleyIcon"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "set", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "get", returnType: CAPPluginReturnPromise)
    ]

    private static let icons: Set<String> = ["gloss", "glitter", "clay", "neon", "nebula", "candy", "velvet", "sunset", "outline", "mono", "tide", "ember", "dusk", "rose", "fern"]

    @objc func set(_ call: CAPPluginCall) {
        var id = call.getString("icon") ?? "default"
        if !ParleyIconPlugin.icons.contains(id) { id = "default" }
        let name: String? = id == "default" ? nil : "AppIcon-\(id)"
        DispatchQueue.main.async {
            let app = UIApplication.shared
            guard app.supportsAlternateIcons, app.alternateIconName != name else {
                call.resolve(["icon": id])
                return
            }
            app.setAlternateIconName(name) { error in
                if let error = error { call.reject(error.localizedDescription) } else { call.resolve(["icon": id]) }
            }
        }
    }

    @objc func get(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            let name = UIApplication.shared.alternateIconName ?? ""
            call.resolve(["icon": name.hasPrefix("AppIcon-") ? String(name.dropFirst(8)) : "default"])
        }
    }
}
