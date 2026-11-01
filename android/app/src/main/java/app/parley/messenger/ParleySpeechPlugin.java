package app.parley.messenger;

import android.Manifest;
import android.content.Intent;
import android.media.AudioFormat;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.ParcelFileDescriptor;
import android.speech.ModelDownloadListener;
import android.speech.RecognitionListener;
import android.speech.RecognitionSupport;
import android.speech.RecognitionSupportCallback;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.util.Base64;
import androidx.annotation.NonNull;
import androidx.annotation.RequiresApi;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Pattern;

// Writing down a voice message that arrived without words, on the phone (lib/native/speech.ts). Android's on-device
// recognizer listens to the note's own audio instead of the microphone, which Android allows from 13 (EXTRA_AUDIO_SOURCE),
// so the recording never leaves the phone. The web app decodes the note into plain 16-bit samples and appends them here a
// piece at a time; they sit in the app's cache only until the recognizer has heard them. Older Android, or a phone without
// an on-device recognizer, answers "unsupported" and the web app says this phone can't write voice messages down yet.
//
// Android asks the app that uses a recognizer to hold the microphone permission even when the audio comes from a file, so
// the permission is asked for (or already held, from recording voice messages) before the first listen.
@CapacitorPlugin(name = "ParleySpeech", permissions = { @Permission(alias = "microphone", strings = { Manifest.permission.RECORD_AUDIO }) })
public class ParleySpeechPlugin extends Plugin {
    private static final String DIR = "listen";
    private static final Pattern ID = Pattern.compile("^[0-9a-f-]{36}$");
    // Fifteen minutes (the longest note the web app hands over) at the highest rate open() takes.
    private static final long MAX_BYTES = 15L * 60 * 48_000 * 2;
    // A recognizer that never answers is given up on after twice the note's length and a little more.
    private static final long SLACK_MS = 20_000;

    private final Handler main = new Handler(Looper.getMainLooper());
    // The sample rate of each recording that's being handed over, by its id.
    private final Map<String, Integer> rates = new ConcurrentHashMap<>();

    @Override
    public void load() {
        // Anything left from a listen the app never finished (it was closed halfway) goes now.
        File[] old = new File(getContext().getCacheDir(), DIR).listFiles();
        if (old != null) for (File f : old) f.delete();
    }

    // Android 13 or later, with an on-device recognizer. The version is also checked beside each call that needs 13, where
    // the build's API check can see it.
    private boolean supported() {
        return Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU && SpeechRecognizer.isOnDeviceRecognitionAvailable(getContext());
    }

    // "available" when the language is on the phone, "downloadable" when the phone can fetch it, "unavailable" for a
    // language it doesn't have, and "unsupported" when it can't write anything down on the device. `lang` in the answer
    // is the phone's own tag for it (en-GB when en-US was asked for and only en-GB is there).
    @PluginMethod
    public void availability(PluginCall call) {
        String lang = call.getString("lang");
        if (lang == null) {
            resolveStatus(call, "unavailable", null);
            return;
        }
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU || !supported()) {
            resolveStatus(call, "unsupported", lang);
            return;
        }
        main.post(() -> checkSupport(call, lang));
    }

    @RequiresApi(Build.VERSION_CODES.TIRAMISU)
    private void checkSupport(PluginCall call, String lang) {
        SpeechRecognizer recognizer;
        try {
            recognizer = SpeechRecognizer.createOnDeviceSpeechRecognizer(getContext());
        } catch (RuntimeException e) {
            resolveStatus(call, "unsupported", lang);
            return;
        }
        recognizer.checkRecognitionSupport(intentFor(lang), getContext().getMainExecutor(), new RecognitionSupportCallback() {
            @Override
            public void onSupportResult(@NonNull RecognitionSupport support) {
                main.post(recognizer::destroy);
                String installed = match(support.getInstalledOnDeviceLanguages(), lang);
                if (installed != null) {
                    resolveStatus(call, "available", installed);
                    return;
                }
                String offered = match(support.getSupportedOnDeviceLanguages(), lang);
                if (offered == null) offered = match(support.getPendingOnDeviceLanguages(), lang);
                resolveStatus(call, offered != null ? "downloadable" : "unavailable", offered != null ? offered : lang);
            }

            // The recognizer can't say what it supports (ERROR_CANNOT_CHECK_SUPPORT on some phones): it isn't relied on.
            @Override
            public void onError(int error) {
                main.post(recognizer::destroy);
                resolveStatus(call, "unsupported", lang);
            }
        });
    }

    // Asks the phone to download the language. From Android 14 the phone says when it's done; on 13 it only starts, so the
    // answer is "scheduled" and the web app asks the person to try again in a while.
    @PluginMethod
    public void install(PluginCall call) {
        String lang = call.getString("lang");
        if (lang == null || Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU || !supported()) {
            resolveState(call, "failed");
            return;
        }
        main.post(() -> download(call, lang));
    }

    @RequiresApi(Build.VERSION_CODES.TIRAMISU)
    private void download(PluginCall call, String lang) {
        SpeechRecognizer recognizer;
        try {
            recognizer = SpeechRecognizer.createOnDeviceSpeechRecognizer(getContext());
        } catch (RuntimeException e) {
            resolveState(call, "failed");
            return;
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            downloadAndWait(call, recognizer, lang);
        } else {
            recognizer.triggerModelDownload(intentFor(lang));
            // Let go of the recognizer once the download has had time to be handed to the speech service.
            main.postDelayed(recognizer::destroy, 60_000);
            resolveState(call, "scheduled");
        }
    }

    // Android 14 says how the download went, so the web app can go straight on to listening.
    @RequiresApi(Build.VERSION_CODES.UPSIDE_DOWN_CAKE)
    private void downloadAndWait(PluginCall call, SpeechRecognizer recognizer, String lang) {
        recognizer.triggerModelDownload(intentFor(lang), getContext().getMainExecutor(), new ModelDownloadListener() {
            @Override
            public void onProgress(int completedPercent) {}

            @Override
            public void onSuccess() {
                main.post(recognizer::destroy);
                resolveState(call, "installed");
            }

            @Override
            public void onScheduled() {
                main.post(recognizer::destroy);
                resolveState(call, "scheduled");
            }

            @Override
            public void onError(int error) {
                main.post(recognizer::destroy);
                resolveState(call, "failed");
            }
        });
    }

    // A new recording to hand over, at the given sample rate (16-bit samples, one channel).
    @PluginMethod
    public void open(PluginCall call) {
        Integer rate = call.getInt("sampleRate");
        if (rate == null || rate < 8_000 || rate > 48_000) {
            call.reject("Unsupported sample rate");
            return;
        }
        File root = new File(getContext().getCacheDir(), DIR);
        if (!root.isDirectory() && !root.mkdirs()) {
            call.reject("No room to listen");
            return;
        }
        String id = UUID.randomUUID().toString();
        try {
            if (!new File(root, id).createNewFile()) {
                call.reject("No room to listen");
                return;
            }
        } catch (IOException e) {
            call.reject("No room to listen");
            return;
        }
        rates.put(id, rate);
        JSObject result = new JSObject();
        result.put("id", id);
        call.resolve(result);
    }

    @PluginMethod
    public void append(PluginCall call) {
        File file = fileOf(call.getString("id"));
        String data = call.getString("data");
        if (file == null || data == null) {
            call.reject("No such recording");
            return;
        }
        byte[] bytes;
        try {
            bytes = Base64.decode(data, Base64.DEFAULT);
        } catch (IllegalArgumentException e) {
            call.reject("Not audio");
            return;
        }
        if (file.length() + bytes.length > MAX_BYTES) {
            forget(call.getString("id"));
            call.reject("The voice message is too long");
            return;
        }
        try (FileOutputStream out = new FileOutputStream(file, true)) {
            out.write(bytes);
        } catch (IOException e) {
            forget(call.getString("id"));
            call.reject("No room to listen");
            return;
        }
        call.resolve();
    }

    @PluginMethod
    public void discard(PluginCall call) {
        forget(call.getString("id"));
        call.resolve();
    }

    @PluginMethod
    public void transcribe(PluginCall call) {
        if (!supported()) {
            forget(call.getString("id"));
            call.reject("This phone can't write voice messages down", "unsupported");
            return;
        }
        if (getPermissionState("microphone") != PermissionState.GRANTED) {
            requestPermissionForAlias("microphone", call, "microphoneAnswered");
            return;
        }
        listen(call);
    }

    @PermissionCallback
    private void microphoneAnswered(PluginCall call) {
        if (getPermissionState("microphone") == PermissionState.GRANTED) {
            listen(call);
        } else {
            forget(call.getString("id"));
            call.reject("The microphone permission was refused", "permission");
        }
    }

    private void listen(PluginCall call) {
        String id = call.getString("id");
        String lang = call.getString("lang");
        File file = fileOf(id);
        Integer rate = id != null ? rates.get(id) : null;
        if (file == null || lang == null || rate == null) {
            forget(id);
            call.reject("No such recording");
            return;
        }
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
            forget(id);
            call.reject("This phone can't write voice messages down", "unsupported");
            return;
        }
        main.post(() -> new Listening(call, id, file, lang, rate).start());
    }

    // One note being heard, from start to its words. Everything here runs on the main thread, as SpeechRecognizer needs.
    @RequiresApi(Build.VERSION_CODES.TIRAMISU)
    private final class Listening implements RecognitionListener {
        private final PluginCall call;
        private final String id;
        private final File file;
        private final String lang;
        private final int rate;
        private final StringBuilder words = new StringBuilder();
        private SpeechRecognizer recognizer;
        private ParcelFileDescriptor audio;
        private boolean over;

        Listening(PluginCall call, String id, File file, String lang, int rate) {
            this.call = call;
            this.id = id;
            this.file = file;
            this.lang = lang;
            this.rate = rate;
        }

        void start() {
            try {
                audio = ParcelFileDescriptor.open(file, ParcelFileDescriptor.MODE_READ_ONLY);
                recognizer = SpeechRecognizer.createOnDeviceSpeechRecognizer(getContext());
            } catch (IOException | RuntimeException e) {
                fail("failed");
                return;
            }
            Intent intent = intentFor(lang);
            intent.putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE, audio);
            intent.putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_CHANNEL_COUNT, 1);
            intent.putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_ENCODING, AudioFormat.ENCODING_PCM_16BIT);
            intent.putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_SAMPLING_RATE, rate);
            // One session for the whole note, not just its first sentence: the recognizer goes on until the audio ends,
            // giving the words a piece at a time (onSegmentResults).
            intent.putExtra(RecognizerIntent.EXTRA_SEGMENTED_SESSION, RecognizerIntent.EXTRA_AUDIO_SOURCE);
            recognizer.setRecognitionListener(this);
            try {
                recognizer.startListening(intent);
            } catch (RuntimeException e) {
                fail("failed");
                return;
            }
            long seconds = file.length() / (2L * rate);
            main.postDelayed(this::finish, seconds * 2_000 + SLACK_MS);
        }

        private void add(Bundle results) {
            if (results == null) return;
            ArrayList<String> heard = results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
            if (heard == null || heard.isEmpty() || heard.get(0) == null) return;
            String piece = heard.get(0).trim();
            if (piece.isEmpty()) return;
            if (words.length() > 0) words.append(' ');
            words.append(piece);
        }

        private void close() {
            over = true;
            if (recognizer != null) {
                try {
                    recognizer.destroy();
                } catch (RuntimeException ignored) {
                    // Already gone.
                }
            }
            if (audio != null) {
                try {
                    audio.close();
                } catch (IOException ignored) {
                    // Already closed.
                }
            }
            forget(id);
        }

        private void finish() {
            if (over) return;
            close();
            JSObject result = new JSObject();
            result.put("text", words.toString().trim());
            call.resolve(result);
        }

        private void fail(String code) {
            if (over) return;
            close();
            call.reject("The voice message couldn't be written down", code);
        }

        @Override
        public void onSegmentResults(@NonNull Bundle segmentResults) {
            add(segmentResults);
        }

        @Override
        public void onEndOfSegmentedSession() {
            finish();
        }

        // A recognizer that doesn't do segmented sessions answers once, for the whole note.
        @Override
        public void onResults(Bundle results) {
            add(results);
            finish();
        }

        @Override
        public void onError(int error) {
            switch (error) {
                case SpeechRecognizer.ERROR_NO_MATCH:
                case SpeechRecognizer.ERROR_SPEECH_TIMEOUT:
                    // Nothing more was heard: what was heard so far (perhaps nothing) is the answer.
                    finish();
                    break;
                case SpeechRecognizer.ERROR_LANGUAGE_NOT_SUPPORTED:
                case SpeechRecognizer.ERROR_LANGUAGE_UNAVAILABLE:
                    fail("language");
                    break;
                case SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS:
                    fail("permission");
                    break;
                default:
                    fail("failed");
            }
        }

        @Override
        public void onReadyForSpeech(Bundle params) {}

        @Override
        public void onBeginningOfSpeech() {}

        @Override
        public void onRmsChanged(float rmsdB) {}

        @Override
        public void onBufferReceived(byte[] buffer) {}

        @Override
        public void onEndOfSpeech() {}

        @Override
        public void onPartialResults(Bundle partialResults) {}

        @Override
        public void onEvent(int eventType, Bundle params) {}
    }

    private static Intent intentFor(String lang) {
        Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang);
        intent.putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, true);
        intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
        return intent;
    }

    // The phone's tag for `lang`: the same tag, or failing that the same language in another region (en-GB for en-US).
    private static String match(List<String> tags, String lang) {
        if (tags == null) return null;
        String want = lang.toLowerCase(Locale.ROOT).replace('_', '-');
        String base = want.split("-")[0];
        String near = null;
        for (String tag : tags) {
            String have = tag.toLowerCase(Locale.ROOT).replace('_', '-');
            if (have.equals(want)) return tag;
            if (near == null && have.split("-")[0].equals(base)) near = tag;
        }
        return near;
    }

    // The recording's file, when the id names one of ours. Anything else is refused, so the web app can't reach other files.
    private File fileOf(String id) {
        if (id == null || !ID.matcher(id).matches() || !rates.containsKey(id)) return null;
        File file = new File(new File(getContext().getCacheDir(), DIR), id);
        return file.isFile() ? file : null;
    }

    private void forget(String id) {
        if (id == null || !ID.matcher(id).matches()) return;
        rates.remove(id);
        new File(new File(getContext().getCacheDir(), DIR), id).delete();
    }

    private static void resolveStatus(PluginCall call, String status, String lang) {
        JSObject result = new JSObject();
        result.put("status", status);
        if (lang != null) result.put("lang", lang);
        call.resolve(result);
    }

    private static void resolveState(PluginCall call, String state) {
        JSObject result = new JSObject();
        result.put("state", state);
        call.resolve(result);
    }
}
