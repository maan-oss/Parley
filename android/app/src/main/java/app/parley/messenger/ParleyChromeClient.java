package app.parley.messenger;

import android.content.ContentResolver;
import android.content.Context;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.graphics.ImageDecoder;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.provider.OpenableColumns;
import android.webkit.ValueCallback;
import android.webkit.WebView;
import androidx.core.content.FileProvider;
import com.getcapacitor.Bridge;
import com.getcapacitor.BridgeWebChromeClient;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.util.Locale;
import java.util.UUID;

// Capacitor's own handling of the page's file pickers, with one thing added: a photo picked in HEIF (what a Samsung or a
// Pixel camera saves when "high efficiency" pictures are on) is handed to the page as a JPEG. The web view can't open HEIF
// at all, so a photo taken with the camera couldn't be added to a plan, a chat or a profile, while a downloaded one could.
// Android opens HEIF itself (from Android 9); it is opened here no larger than the page would make it anyway, kept the right
// way up, and written to the app's cache, where the page reads it like any picked file. Anything else is passed on as it was.
public class ParleyChromeClient extends BridgeWebChromeClient {
    private static final int MAX_SIDE = 4096;
    private final Context context;
    private final Handler main = new Handler(Looper.getMainLooper());

    public ParleyChromeClient(Bridge bridge) {
        super(bridge);
        this.context = bridge.getContext();
    }

    @Override
    public boolean onShowFileChooser(WebView webView, ValueCallback<Uri[]> filePathCallback, FileChooserParams fileChooserParams) {
        ValueCallback<Uri[]> converting = (uris) -> {
            if (uris == null || uris.length == 0 || Build.VERSION.SDK_INT < Build.VERSION_CODES.P) {
                filePathCallback.onReceiveValue(uris);
                return;
            }
            new Thread(() -> {
                Uri[] out = new Uri[uris.length];
                for (int i = 0; i < uris.length; i++) out[i] = asJpegIfHeif(uris[i]);
                main.post(() -> filePathCallback.onReceiveValue(out));
            }, "parley-heif").start();
        };
        return super.onShowFileChooser(webView, converting, fileChooserParams);
    }

    private Uri asJpegIfHeif(Uri uri) {
        if (uri == null || !isHeif(uri)) return uri;
        try {
            ImageDecoder.Source source = ImageDecoder.createSource(context.getContentResolver(), uri);
            Bitmap bitmap = ImageDecoder.decodeBitmap(source, (decoder, info, src) -> {
                int w = info.getSize().getWidth();
                int h = info.getSize().getHeight();
                float k = Math.min(1f, (float) MAX_SIDE / Math.max(w, h));
                if (k < 1f) decoder.setTargetSize(Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)));
                decoder.setAllocator(ImageDecoder.ALLOCATOR_SOFTWARE);
            });
            File dir = new File(context.getCacheDir(), "picked");
            if (!dir.exists() && !dir.mkdirs()) return uri;
            // Earlier conversions are cleared as new ones come (the page has read them by then).
            File[] old = dir.listFiles();
            if (old != null) for (File f : old) if (System.currentTimeMillis() - f.lastModified() > 60 * 60 * 1000) f.delete();
            File file = new File(dir, baseName(uri) + "-" + UUID.randomUUID().toString().substring(0, 8) + ".jpg");
            try (FileOutputStream stream = new FileOutputStream(file)) {
                bitmap.compress(Bitmap.CompressFormat.JPEG, 92, stream);
            } finally {
                bitmap.recycle();
            }
            return FileProvider.getUriForFile(context, context.getPackageName() + ".fileprovider", file);
        } catch (Throwable err) {
            // Left as it was: the page says it couldn't add it.
            return uri;
        }
    }

    private boolean isHeif(Uri uri) {
        ContentResolver resolver = context.getContentResolver();
        String type = resolver.getType(uri);
        if (type != null) {
            String t = type.toLowerCase(Locale.ROOT);
            if (t.equals("image/heic") || t.equals("image/heif") || t.equals("image/heic-sequence") || t.equals("image/heif-sequence")) return true;
            if (t.startsWith("image/") && !t.equals("application/octet-stream")) return false;
        }
        String name = displayName(uri).toLowerCase(Locale.ROOT);
        if (name.endsWith(".heic") || name.endsWith(".heif")) return true;
        // No type and no telling name: the file's own first bytes ("ftyp" and a HEIF brand).
        try (InputStream in = resolver.openInputStream(uri)) {
            if (in == null) return false;
            byte[] head = new byte[16];
            int n = in.read(head);
            if (n < 12) return false;
            String box = new String(head, 4, 4, "US-ASCII");
            String brand = new String(head, 8, 4, "US-ASCII");
            return box.equals("ftyp") && (brand.startsWith("hei") || brand.startsWith("hev") || brand.equals("mif1") || brand.equals("msf1"));
        } catch (Throwable err) {
            return false;
        }
    }

    private String displayName(Uri uri) {
        try (Cursor c = context.getContentResolver().query(uri, new String[] { OpenableColumns.DISPLAY_NAME }, null, null, null)) {
            if (c != null && c.moveToFirst()) {
                String name = c.getString(0);
                if (name != null) return name;
            }
        } catch (Throwable ignored) {
            // No name to read.
        }
        String last = uri.getLastPathSegment();
        return last == null ? "" : last;
    }

    private String baseName(Uri uri) {
        String name = displayName(uri).replaceAll("\\.[A-Za-z0-9]+$", "").replaceAll("[^A-Za-z0-9_-]", "");
        return name.isEmpty() ? "photo" : name.substring(0, Math.min(40, name.length()));
    }
}
