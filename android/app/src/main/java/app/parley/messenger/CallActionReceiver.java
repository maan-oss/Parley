package app.parley.messenger;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

// Mute or Hang up on the ongoing-call notification (ParleyCallService).
public class CallActionReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        ParleyCallService.action(context, intent.getAction());
    }
}
