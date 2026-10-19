package app.parley.messenger;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

// The ring's alert was swiped away: stop the ringing with it.
public class CallRingReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        if (!CallRing.ACTION_STOP.equals(intent.getAction())) return;
        CallRing.stop(context, intent.getStringExtra(CallRing.EXTRA_TAG));
    }
}
