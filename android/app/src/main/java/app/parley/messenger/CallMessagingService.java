package app.parley.messenger;

import androidx.annotation.NonNull;
import com.capacitorjs.plugins.pushnotifications.MessagingService;
import com.google.firebase.messaging.RemoteMessage;
import java.util.Map;

// Receives every push for the app. Its words come sealed for this install ("s", lib/server/native-push.ts) and are opened here
// (PushSeal); a push from before sealing carries them as they are. A call ring (data "ring" = "1") rings here while the app
// is not on screen, unless a call is going on in it already: that call's web app shows the new one as call waiting, with its
// own short tone, instead of the ringtone at full volume over the call. The ring goes through the phone's call system
// (ParleyTelecom), which shows it as before, or straight to the ring where that isn't there. A push with "ring" = "0" stops
// that ring (CallRing.over). A sealed message's alert is drawn here (MessageNotice) while the app is not on screen, and
// drawn again with the message's words once the phone has opened it (AlertReader): on screen, the web app shows it. Every
// push is then handed on to the push plugin as before, which passes it to the web app.
public class CallMessagingService extends MessagingService {
    @Override
    public void onMessageReceived(RemoteMessage message) {
        Map<String, String> data = message.getData();
        String sealed = data.get("s");
        if (sealed != null) {
            Map<String, String> opened = PushSeal.open(this, sealed);
            if (opened == null) return;
            data = opened;
            String ring = data.get("ring");
            if ("1".equals(ring)) {
                if (!MainActivity.foreground && !ParleyCallService.inCall()) ParleyTelecom.ring(this, data);
            } else if ("0".equals(ring)) {
                // The call this phone rings for is over elsewhere (its caller gave up, or it was answered or declined on
                // another of the person's devices): the ring stops now, not when its minute is up.
                CallRing.over(this, data.get("tag"));
            } else if (!MainActivity.foreground) {
                // The plain alert at once (who wrote, "New message"); then the words, once the phone has opened the message
                // itself (AlertReader).
                MessageNotice.show(this, data);
                AlertReader.read(this, data);
            }
            return;
        }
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
