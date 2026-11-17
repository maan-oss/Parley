package app.parley.messenger;

import android.content.Context;
import android.content.SharedPreferences;
import android.util.Base64;
import androidx.annotation.Nullable;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Iterator;
import java.util.Map;
import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import org.json.JSONObject;

// The key this install's alerts are sealed with, and their opening. The web app makes the key (32 random bytes) and keeps it
// here (ParleyPushPlugin.setSealKey) as it registers for alerts; the server seals each alert's words with it (AES-256-GCM:
// the 12-byte nonce, then the ciphertext and its 16-byte tag, base64) so Google carries them without reading them
// (lib/server/native-push.ts). Kept in the app's own private storage, which no other app can read.
final class PushSeal {
    private static final String PREFS = "parley_push";
    private static final String KEY = "seal_key";

    private PushSeal() {}

    static void setKey(Context context, String base64) {
        SharedPreferences prefs = context.getApplicationContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        prefs.edit().putString(KEY, base64).apply();
    }

    @Nullable
    static String key(Context context) {
        return context.getApplicationContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(KEY, null);
    }

    // The fields of a sealed alert, or null when there is no key or it doesn't open (a key replaced since, or a damaged push).
    @Nullable
    static Map<String, String> open(Context context, String sealed) {
        String key = key(context);
        if (key == null || sealed == null) return null;
        try {
            byte[] raw = Base64.decode(key, Base64.DEFAULT);
            byte[] all = Base64.decode(sealed, Base64.DEFAULT);
            if (raw.length != 32 || all.length < 12 + 16) return null;
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(Cipher.DECRYPT_MODE, new SecretKeySpec(raw, "AES"), new GCMParameterSpec(128, all, 0, 12));
            byte[] plain = cipher.doFinal(all, 12, all.length - 12);
            JSONObject json = new JSONObject(new String(plain, StandardCharsets.UTF_8));
            Map<String, String> out = new HashMap<>();
            for (Iterator<String> it = json.keys(); it.hasNext(); ) {
                String name = it.next();
                out.put(name, json.optString(name, ""));
            }
            return out;
        } catch (Exception e) {
            return null;
        }
    }
}
