package app.parley.messenger;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

// The ring's alert was swiped away: stop the ringing with it, and the phone's call system lets go of the call.
public class CallRingReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        if (!CallRing.ACTION_STOP.equals(intent.getAction())) return;
        String tag = intent.getStringExtra(CallRing.EXTRA_TAG);
        CallRing.stop(context, tag);
        ParleyTelecom.missed(tag);
    }
}
