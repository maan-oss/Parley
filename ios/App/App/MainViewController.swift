import UIKit
import Capacitor

// The app's screen: Capacitor's bridge view, with Parley's own native plugins added to it.
class MainViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(ParleyFilesPlugin())
        bridge?.registerPluginInstance(ParleyAudioPlugin())
        bridge?.registerPluginInstance(ParleyBrowserPlugin())
        bridge?.registerPluginInstance(ParleyIconPlugin())
    }
}
