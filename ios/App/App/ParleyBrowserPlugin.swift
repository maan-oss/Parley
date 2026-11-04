import UIKit
import WebKit
import Capacitor

// The browser pane of the iPhone and iPad app (components/parley/browser-pane.tsx). Parley draws the pane's header; this draws
// the page, as a web view placed over the space the web page leaves open for it. The page slides in from the side the web page
// gives (`dx`) and slides back out the same way, in the same time as the web page's own motion. It is a separate web view with
// no Capacitor bridge, so a page can't reach the app's plugins. Only web addresses load here; any other link (a phone call, a
// mail, an app's own link) goes to the system, as it would from Safari.
@objc(ParleyBrowserPlugin)
public class ParleyBrowserPlugin: CAPPlugin, CAPBridgedPlugin, WKNavigationDelegate, WKUIDelegate {
    public let identifier = "ParleyBrowserPlugin"
    public let jsName = "ParleyBrowser"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "open", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setFrame", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "close", returnType: CAPPluginReturnPromise)
    ]

    // Seconds for the page to slide in or out. The web side uses the same length and curve (browser-pane.tsx), so the header and
    // the page arrive together.
    private static let slide: TimeInterval = 0.4

    // The web side's curve, cubic-bezier(0.22, 1, 0.36, 1) (components/parley/motion.ts), for both the slide in and the slide out.
    private static func curve() -> UICubicTimingParameters {
        return UICubicTimingParameters(controlPoint1: CGPoint(x: 0.22, y: 1), controlPoint2: CGPoint(x: 0.36, y: 1))
    }

    private var page: WKWebView?

    // Shows a link's page in the place the web page sends (x, y, width, height, in its own points), sliding in from `dx` away.
    // A page already showing turns to the new address where it is.
    @objc func open(_ call: CAPPluginCall) {
        guard let text = call.getString("url"), let url = URL(string: text), ParleyBrowserPlugin.isWeb(url) else {
            call.reject("Not a web address.")
            return
        }
        DispatchQueue.main.async {
            guard let container = self.bridge?.webView?.superview else {
                call.reject("No screen to show the page on.")
                return
            }
            let place = self.placed(call)
            if let current = self.page {
                current.frame = place
                current.load(URLRequest(url: url))
                call.resolve()
                return
            }
            let dx = CGFloat(call.getInt("dx", 0))
            let view = WKWebView(frame: place.offsetBy(dx: dx, dy: 0), configuration: ParleyBrowserPlugin.configuration())
            view.navigationDelegate = self
            view.uiDelegate = self
            view.allowsBackForwardNavigationGestures = true
            view.backgroundColor = .systemBackground
            container.addSubview(view)
            self.page = view
            view.load(URLRequest(url: url))
            let animator = UIViewPropertyAnimator(duration: ParleyBrowserPlugin.slide, timingParameters: ParleyBrowserPlugin.curve())
            animator.addAnimations {
                view.frame = place
            }
            animator.startAnimation()
            call.resolve()
        }
    }

    // Moves the page to where the pane is now, for a turned phone or a resized window. No motion: the page follows the pane.
    @objc func setFrame(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            self.page?.frame = self.placed(call)
            call.resolve()
        }
    }

    // Slides the page off to the side it came from (`dx`), then removes it.
    @objc func close(_ call: CAPPluginCall) {
        let dx = CGFloat(call.getInt("dx", 0))
        DispatchQueue.main.async {
            guard let view = self.page else {
                call.resolve()
                return
            }
            self.page = nil
            let animator = UIViewPropertyAnimator(duration: ParleyBrowserPlugin.slide, timingParameters: ParleyBrowserPlugin.curve())
            animator.addAnimations {
                view.frame = view.frame.offsetBy(dx: dx, dy: 0)
            }
            animator.addCompletion { _ in
                view.stopLoading()
                view.removeFromSuperview()
            }
            animator.startAnimation()
            call.resolve()
        }
    }

    // The place the web page sent, moved over to the app's own view: the web view sits at the origin of its superview.
    // Read on the main thread, with the bridge's web view.
    private func placed(_ call: CAPPluginCall) -> CGRect {
        let rect = CGRect(
            x: CGFloat(call.getInt("x", 0)),
            y: CGFloat(call.getInt("y", 0)),
            width: CGFloat(call.getInt("width", 0)),
            height: CGFloat(call.getInt("height", 0))
        )
        let origin = bridge?.webView?.frame.origin ?? .zero
        return rect.offsetBy(dx: origin.x, dy: origin.y)
    }

    // The page's own web view settings: the app's usual website data (a site stays signed in as it is in the app), no pop-up
    // windows that open by themselves, and video that plays where it is.
    private static func configuration() -> WKWebViewConfiguration {
        let config = WKWebViewConfiguration()
        config.websiteDataStore = WKWebsiteDataStore.default()
        config.allowsInlineMediaPlayback = true
        config.preferences.javaScriptCanOpenWindowsAutomatically = false
        return config
    }

    private static func isWeb(_ url: URL) -> Bool {
        let scheme = url.scheme?.lowercased() ?? ""
        return scheme == "http" || scheme == "https"
    }

    // A web address loads in the page. Anything else leaves for the system. Frames inside a page follow the page's own rules.
    public func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = navigationAction.request.url else {
            decisionHandler(.cancel)
            return
        }
        if navigationAction.targetFrame?.isMainFrame == false || ParleyBrowserPlugin.isWeb(url) {
            decisionHandler(.allow)
            return
        }
        UIApplication.shared.open(url, options: [:], completionHandler: nil)
        decisionHandler(.cancel)
    }

    // A link that asks for a new window opens in the same page instead.
    public func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = navigationAction.request.url, ParleyBrowserPlugin.isWeb(url) {
            webView.load(URLRequest(url: url))
        }
        return nil
    }
}
