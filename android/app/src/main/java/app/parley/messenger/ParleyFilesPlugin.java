package app.parley.messenger;

import android.content.ContentResolver;
import android.content.Context;
import android.database.Cursor;
import android.net.Uri;
import android.provider.OpenableColumns;
import android.util.Base64;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.io.RandomAccessFile;
import java.util.UUID;
import java.util.regex.Pattern;

// Files that another app shared with Parley, or that opened Parley (WhatsApp's chat export, a Telegram export, a contacts
// file). MainActivity copies each one into the app's cache, under its own folder, and offers it here. The web app then
// reads it in pieces (readChunk), so a large export never has to fit in memory at once. A file stays until the web app
// discards it, so a share made before sign-in is still there afterwards.
@CapacitorPlugin(name = "ParleyFiles")
public class ParleyFilesPlugin extends Plugin {
    private static final String DIR = "incoming";
    private static final Pattern ID = Pattern.compile("^[0-9a-f-]{36}$");
    private static final int MAX_CHUNK = 1024 * 1024;
    // The plugin that is loaded now, so a file shared while the app runs can be sent to the web app at once.
    static volatile ParleyFilesPlugin active;

    @Override
    public void load() {
        active = this;
    }

    @Override
    protected void handleOnDestroy() {
        if (active == this) active = null;
    }

    // Copies a shared file into the cache and returns its description, or null when it can't be read.
    static JSObject importUri(Context context, Uri uri) {
        try {
            ContentResolver resolver = context.getContentResolver();
            String name = nameOf(resolver, uri);
            // Copied into a ".part" folder first and renamed when complete, so a file being copied is never offered.
            String id = UUID.randomUUID().toString();
            File root = new File(context.getCacheDir(), DIR);
            File partial = new File(root, id + ".part");
            File folder = new File(root, id);
            if (!partial.mkdirs()) return null;
            File out = new File(partial, name);
            try (InputStream in = resolver.openInputStream(uri); OutputStream os = new FileOutputStream(out)) {
                if (in == null) return null;
                byte[] buffer = new byte[64 * 1024];
                int n;
                while ((n = in.read(buffer)) > 0) os.write(buffer, 0, n);
            }
            if (!partial.renameTo(folder)) return null;
            return describe(id, new File(folder, name));
        } catch (IOException | SecurityException e) {
            return null;
        }
    }

    // Tells the web app about a file that has just arrived while it runs. It is kept until the app takes it.
    static void offer(JSObject file) {
        ParleyFilesPlugin plugin = active;
        if (plugin != null) plugin.notifyListeners("incomingFile", file, true);
    }

    @PluginMethod
    public void listPending(PluginCall call) {
        JSArray files = new JSArray();
        File root = new File(getContext().getCacheDir(), DIR);
        File[] folders = root.listFiles();
        if (folders != null) {
            for (File folder : folders) {
                File[] inside = folder.listFiles();
                if (inside != null && inside.length == 1 && ID.matcher(folder.getName()).matches()) {
                    files.put(describe(folder.getName(), inside[0]));
                }
            }
        }
        JSObject result = new JSObject();
        result.put("files", files);
        call.resolve(result);
    }

    @PluginMethod
    public void readChunk(PluginCall call) {
        File file = fileOf(call.getString("id"));
        Long offset = call.getLong("offset", 0L);
        Integer length = call.getInt("length", MAX_CHUNK);
        if (file == null || offset == null || length == null || offset < 0 || length <= 0) {
            call.reject("No such file.");
            return;
        }
        int size = Math.min(length, MAX_CHUNK);
        try (RandomAccessFile raf = new RandomAccessFile(file, "r")) {
            long total = raf.length();
            if (offset >= total) {
                JSObject empty = new JSObject();
                empty.put("data", "");
                empty.put("eof", true);
                call.resolve(empty);
                return;
            }
            raf.seek(offset);
            byte[] bytes = new byte[(int) Math.min(size, total - offset)];
            raf.readFully(bytes);
            JSObject result = new JSObject();
            result.put("data", Base64.encodeToString(bytes, Base64.NO_WRAP));
            result.put("eof", offset + bytes.length >= total);
            call.resolve(result);
        } catch (IOException e) {
            call.reject("The file can't be read.");
        }
    }

    @PluginMethod
    public void discard(PluginCall call) {
        File file = fileOf(call.getString("id"));
        if (file != null) {
            File folder = file.getParentFile();
            file.delete();
            if (folder != null) folder.delete();
        }
        call.resolve();
    }

    // The one file in a folder, when the id names a folder that's ours. Anything else is refused, so the web app can't
    // reach other files of the app.
    private File fileOf(String id) {
        if (id == null || !ID.matcher(id).matches()) return null;
        File folder = new File(new File(getContext().getCacheDir(), DIR), id);
        File[] inside = folder.listFiles();
        if (inside == null || inside.length != 1) return null;
        return inside[0];
    }

    private static JSObject describe(String id, File file) {
        JSObject object = new JSObject();
        object.put("id", id);
        object.put("name", file.getName());
        object.put("size", file.length());
        return object;
    }

    private static String nameOf(ContentResolver resolver, Uri uri) {
        String name = null;
        try (Cursor cursor = resolver.query(uri, new String[] {OpenableColumns.DISPLAY_NAME}, null, null, null)) {
            if (cursor != null && cursor.moveToFirst()) name = cursor.getString(0);
        } catch (RuntimeException ignored) {
            // Some providers don't answer a name query; the path's last part is used instead.
        }
        if (name == null) name = uri.getLastPathSegment();
        if (name == null) name = "shared-file";
        // A plain file name: no folders in it, and a sensible length.
        name = name.replaceAll("[/\\\\:*?\"<>|\\x00-\\x1f]", "_").trim();
        if (name.isEmpty() || name.equals(".") || name.equals("..")) name = "shared-file";
        return name.length() > 120 ? name.substring(name.length() - 120) : name;
    }
}
