package app.parley.messenger;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicBoolean;
import org.json.JSONObject;

// Parley AI's native engine on Android (lib/assistant/native.ts): llama.cpp built into the app (ParleyAiNative.java and
// android/app/src/main/cpp), so the model is read straight from the phone's storage instead of copied into the WebAssembly
// heap. Its files (the core model and its packs) are kept in the app's own folder, parley-ai, downloaded here with their size
// and SHA-256 checked before they are kept. Chats never leave the phone: only the files come from the network, once.
//
// The model runs on one worker thread, so load, generate and unload never overlap; stop() can come at any time and ends the
// reply being written. Downloads run on their own thread.
@CapacitorPlugin(name = "ParleyAi")
public class ParleyAiPlugin extends Plugin {
    private static final String DIR = "parley-ai";

    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private final ExecutorService downloads = Executors.newSingleThreadExecutor();
    private final Map<String, AtomicBoolean> downloading = new ConcurrentHashMap<>();
    private volatile long handle = 0;
    private int devices = -1;

    private File folder() {
        File dir = new File(getContext().getFilesDir(), DIR);
        if (!dir.exists()) dir.mkdirs();
        return dir;
    }

    // A file name the web app gives, kept inside the folder: no paths, nothing hidden.
    private File fileFor(String name) throws IOException {
        if (name == null || name.isEmpty() || name.startsWith(".") || name.contains("/") || name.contains("\\")) {
            throw new IOException("bad file name");
        }
        return new File(folder(), name);
    }

    private synchronized boolean ready() {
        if (!ParleyAiNative.LINKED) return false;
        if (devices < 0) {
            String dir = getContext().getApplicationInfo().nativeLibraryDir;
            devices = ParleyAiNative.loadBackends(dir.getBytes(StandardCharsets.UTF_8));
        }
        return devices > 0;
    }

    @Override
    protected void handleOnDestroy() {
        for (AtomicBoolean stop : downloading.values()) stop.set(true);
        long h = handle;
        if (h != 0) ParleyAiNative.cancel(h);
        worker.execute(this::release);
        worker.shutdown();
        downloads.shutdownNow();
    }

    private void release() {
        long h = handle;
        handle = 0;
        if (h != 0) ParleyAiNative.unload(h);
    }

    // Whether this phone can run the native engine, whether a model is loaded, and the files kept, with their sizes.
    @PluginMethod
    public void status(PluginCall call) {
        worker.execute(() -> {
            JSObject out = new JSObject();
            out.put("available", ready());
            out.put("loaded", handle != 0);
            out.put("threads", threads());
            JSArray files = new JSArray();
            File[] list = folder().listFiles();
            if (list != null) {
                for (File f : list) {
                    if (f.getName().endsWith(".part")) continue;
                    JSObject item = new JSObject();
                    item.put("file", f.getName());
                    item.put("size", f.length());
                    files.put(item);
                }
            }
            out.put("files", files);
            out.put("free", folder().getUsableSpace());
            call.resolve(out);
        });
    }

    // Downloads `url` to `file`, picking up an interrupted download where it stopped, and keeps it only once its size and
    // SHA-256 (when given) match. Sends "progress" events ({file, loaded, total}) as it goes.
    @PluginMethod
    public void download(PluginCall call) {
        String url = call.getString("url");
        String name = call.getString("file");
        long bytes = call.getLong("bytes", 0L);
        String sha256 = call.getString("sha256", "");
        if (url == null || !url.startsWith("https://")) {
            call.reject("bad url");
            return;
        }
        final File target;
        try {
            target = fileFor(name);
        } catch (IOException e) {
            call.reject(e.getMessage());
            return;
        }
        AtomicBoolean stop = new AtomicBoolean(false);
        if (downloading.putIfAbsent(name, stop) != null) {
            call.reject("already downloading");
            return;
        }
        downloads.execute(() -> {
            try {
                fetch(url, target, bytes, sha256, stop);
                JSObject out = new JSObject();
                out.put("file", name);
                out.put("size", target.length());
                call.resolve(out);
            } catch (Exception e) {
                call.reject(stop.get() ? "cancelled" : String.valueOf(e.getMessage()), stop.get() ? "cancelled" : codeFor(e));
            } finally {
                downloading.remove(name);
            }
        });
    }

    private static String codeFor(Exception e) {
        String m = String.valueOf(e.getMessage()).toLowerCase(Locale.ROOT);
        if (m.contains("enospc") || m.contains("no space")) return "space";
        if (m.contains("mismatch")) return "mismatch";
        return "network";
    }

    private void fetch(String url, File target, long bytes, String sha256, AtomicBoolean stop) throws Exception {
        File part = new File(target.getPath() + ".part");
        long have = part.exists() ? part.length() : 0;
        if (bytes > 0 && have > bytes) {
            part.delete();
            have = 0;
        }
        if (bytes > 0 && folder().getUsableSpace() < (bytes - have) + 64L * 1024 * 1024) throw new IOException("no space");
        HttpURLConnection conn = (HttpURLConnection) new URL(url).openConnection();
        conn.setConnectTimeout(20000);
        conn.setReadTimeout(30000);
        conn.setInstanceFollowRedirects(true);
        if (have > 0) conn.setRequestProperty("Range", "bytes=" + have + "-");
        int code = conn.getResponseCode();
        if (code == 200) have = 0; // the server sent the whole file
        else if (code != 206) throw new IOException("http " + code);
        long total = code == 206 ? have + conn.getContentLengthLong() : conn.getContentLengthLong();
        if (total <= 0) total = bytes;
        long lastSent = 0;
        try (InputStream in = conn.getInputStream(); OutputStream out = new FileOutputStream(part, have > 0)) {
            byte[] buf = new byte[1 << 16];
            long loaded = have;
            int n;
            while ((n = in.read(buf)) > 0) {
                if (stop.get()) throw new IOException("cancelled");
                out.write(buf, 0, n);
                loaded += n;
                long now = System.currentTimeMillis();
                if (now - lastSent > 250) {
                    lastSent = now;
                    progress(target.getName(), loaded, total);
                }
            }
        } finally {
            conn.disconnect();
        }
        if (bytes > 0 && part.length() != bytes) {
            part.delete();
            throw new IOException("size mismatch");
        }
        if (!sha256.isEmpty() && !sha256.equalsIgnoreCase(digest(part))) {
            part.delete();
            throw new IOException("hash mismatch");
        }
        if (target.exists()) target.delete();
        if (!part.renameTo(target)) throw new IOException("could not keep the file");
        progress(target.getName(), target.length(), target.length());
    }

    private void progress(String file, long loaded, long total) {
        JSObject data = new JSObject();
        data.put("file", file);
        data.put("loaded", loaded);
        data.put("total", total);
        notifyListeners("progress", data);
    }

    private static String digest(File f) throws Exception {
        MessageDigest md = MessageDigest.getInstance("SHA-256");
        try (InputStream in = new FileInputStream(f)) {
            byte[] buf = new byte[1 << 20];
            int n;
            while ((n = in.read(buf)) > 0) md.update(buf, 0, n);
        }
        StringBuilder sb = new StringBuilder();
        for (byte b : md.digest()) sb.append(String.format(Locale.ROOT, "%02x", b));
        return sb.toString();
    }

    @PluginMethod
    public void cancelDownload(PluginCall call) {
        AtomicBoolean stop = downloading.get(call.getString("file", ""));
        if (stop != null) stop.set(true);
        call.resolve();
    }

    // Deletes kept files (and any part-downloaded copy). The model is let go of first if it is one of them.
    @PluginMethod
    public void remove(PluginCall call) {
        JSArray names = call.getArray("files", new JSArray());
        worker.execute(() -> {
            release();
            for (int i = 0; i < names.length(); i++) {
                try {
                    File f = fileFor(names.getString(i));
                    f.delete();
                    new File(f.getPath() + ".part").delete();
                } catch (Exception ignored) {
                    // Not a file of ours.
                }
            }
            call.resolve();
        });
    }

    // Loads the model with its packs (LoRA adapters), packs switched off. Resolves with how many packs loaded and the ones
    // that didn't.
    @PluginMethod
    public void load(PluginCall call) {
        String model = call.getString("model");
        JSArray packs = call.getArray("packs", new JSArray());
        int nCtx = call.getInt("context", 4096);
        worker.execute(() -> {
            try {
                if (!ready()) throw new IOException("unavailable");
                release();
                byte[][] packPaths = new byte[packs.length()][];
                for (int i = 0; i < packs.length(); i++) packPaths[i] = fileFor(packs.getString(i)).getPath().getBytes(StandardCharsets.UTF_8);
                byte[][] skipped = new byte[1][];
                File modelFile = fileFor(model);
                if (!modelFile.exists()) throw new IOException("not downloaded");
                handle = ParleyAiNative.load(modelFile.getPath().getBytes(StandardCharsets.UTF_8), packPaths, nCtx, threads(), skipped);
                JSObject out = new JSObject();
                out.put("packs", ParleyAiNative.packCount(handle));
                JSArray left = new JSArray();
                if (skipped[0] != null) {
                    for (String line : new String(skipped[0], StandardCharsets.UTF_8).split("\n")) {
                        if (!line.isEmpty()) left.put(new File(line).getName());
                    }
                }
                out.put("skipped", left);
                call.resolve(out);
            } catch (Throwable e) {
                call.reject(String.valueOf(e.getMessage()));
            }
        });
    }

    // Writes the model's reply to `messages`, sending each piece of text as a "text" event ({id, text}); resolves with the
    // token counts and times once the reply ends or stop() is called.
    @PluginMethod
    public void generate(PluginCall call) {
        String id = call.getString("id", "");
        JSArray messages = call.getArray("messages", new JSArray());
        int maxTokens = call.getInt("maxTokens", 320);
        float temperature = call.getFloat("temperature", 0.2f);
        float topP = call.getFloat("topP", 0.9f);
        JSArray scales = call.getArray("packScales", new JSArray());
        worker.execute(() -> {
            long h = handle;
            if (h == 0) {
                call.reject("not loaded");
                return;
            }
            try {
                byte[][] roles = new byte[messages.length()][];
                byte[][] contents = new byte[messages.length()][];
                for (int i = 0; i < messages.length(); i++) {
                    JSONObject m = messages.getJSONObject(i);
                    roles[i] = m.optString("role", "user").getBytes(StandardCharsets.UTF_8);
                    contents[i] = m.optString("content", "").getBytes(StandardCharsets.UTF_8);
                }
                float[] packScales = new float[scales.length()];
                for (int i = 0; i < scales.length(); i++) packScales[i] = (float) scales.getDouble(i);
                double[] stats = ParleyAiNative.generate(h, roles, contents, maxTokens, temperature, topP, packScales, utf8 -> {
                    JSObject data = new JSObject();
                    data.put("id", id);
                    data.put("text", new String(utf8, StandardCharsets.UTF_8));
                    notifyListeners("text", data);
                });
                JSObject out = new JSObject();
                out.put("promptTokens", (int) stats[0]);
                out.put("replyTokens", (int) stats[1]);
                out.put("promptMs", stats[2]);
                out.put("replyMs", stats[3]);
                call.resolve(out);
            } catch (Throwable e) {
                call.reject(String.valueOf(e.getMessage()));
            }
        });
    }

    @PluginMethod
    public void stop(PluginCall call) {
        long h = handle;
        if (h != 0) ParleyAiNative.cancel(h);
        call.resolve();
    }

    @PluginMethod
    public void unload(PluginCall call) {
        long h = handle;
        if (h != 0) ParleyAiNative.cancel(h);
        worker.execute(() -> {
            release();
            call.resolve();
        });
    }

    // The phone's big cores: more threads than that only wait on each other.
    private static int threads() {
        int cores = Runtime.getRuntime().availableProcessors();
        return Math.max(2, Math.min(4, cores / 2));
    }
}
