package app.parley.messenger;

import com.capacitorjs.plugins.pushnotifications.MessagingService;
import com.google.firebase.messaging.RemoteMessage;
import java.util.Map;

// Receives every push for the app. A call ring (data "ring" = "1") rings here while the app is not on screen. Every
// message is then handed on to the push plugin as before, which passes it to the web app.
public class CallMessagingService extends MessagingService {
    @Override
    public void onMessageReceived(RemoteMessage message) {
        Map<String, String> data = message.getData();
        if ("1".equals(data.get("ring")) && !MainActivity.foreground) {
            CallRing.show(this, data);
        }
        super.onMessageReceived(message);
    }
}
