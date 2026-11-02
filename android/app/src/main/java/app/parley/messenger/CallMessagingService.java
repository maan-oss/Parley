package app.parley.messenger;

import androidx.annotation.NonNull;
import com.capacitorjs.plugins.pushnotifications.MessagingService;
import com.google.firebase.messaging.RemoteMessage;
import java.util.Map;

// Receives every push for the app. A call ring (data "ring" = "1") rings here while the app is not on screen, unless a call
// is going on in it already: that call's web app shows the new one as call waiting, with its own short tone, instead of
// the ringtone at full volume over the call. The ring goes through the phone's call system (ParleyTelecom), which shows
// it as before, or straight to the ring where that isn't there. Every message is then handed on to the push plugin as
// before, which passes it to the web app.
public class CallMessagingService extends MessagingService {
    @Override
    public void onMessageReceived(RemoteMessage message) {
        Map<String, String> data = message.getData();
        if ("1".equals(data.get("ring")) && !MainActivity.foreground && !ParleyCallService.inCall()) {
            ParleyTelecom.ring(this, data);
        }
        super.onMessageReceived(message);
    }

    // A new push token goes to the push plugin as before, which hands it to the web app to register.
    @Override
    public void onNewToken(@NonNull String token) {
        super.onNewToken(token);
    }
}
