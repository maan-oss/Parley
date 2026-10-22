import AVFoundation
import Capacitor
import UIKit

// Where a call's sound comes out, as WhatsApp's speaker key chooses it: the loudspeaker, or the receiver at the top of
// the phone (a headset or AirPods instead, while one is connected). While a voice call plays at the ear, the screen goes
// dark when the phone is held to it. The same methods as ParleyAudioPlugin.java on Android.
@objc(ParleyAudioPlugin)
public class ParleyAudioPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "ParleyAudioPlugin"
    public let jsName = "ParleyAudio"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "setRoute", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "reset", returnType: CAPPluginReturnPromise)
    ]

    @objc func setRoute(_ call: CAPPluginCall) {
        let speaker = call.getBool("speaker", false)
        let ear = call.getBool("proximity", false)
        let session = AVAudioSession.sharedInstance()
        do {
            try session.overrideOutputAudioPort(speaker ? .speaker : .none)
        } catch {
            call.reject("Couldn't change where the sound plays")
            return
        }
        let headset = !speaker && session.currentRoute.outputs.contains { ![.builtInReceiver, .builtInSpeaker].contains($0.portType) }
        DispatchQueue.main.async {
            UIDevice.current.isProximityMonitoringEnabled = ear && !speaker && !headset
        }
        call.resolve(["speaker": speaker, "headset": headset])
    }

    @objc func reset(_ call: CAPPluginCall) {
        try? AVAudioSession.sharedInstance().overrideOutputAudioPort(.none)
        DispatchQueue.main.async {
            UIDevice.current.isProximityMonitoringEnabled = false
        }
        call.resolve()
    }
}
