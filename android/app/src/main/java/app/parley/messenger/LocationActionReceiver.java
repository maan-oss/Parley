package app.parley.messenger;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

// Stop on the live location notification (ParleyLocationService).
public class LocationActionReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        if (ParleyLocationService.ACTION_STOP.equals(intent.getAction())) ParleyLocationService.stopFromNotification(context);
    }
}
