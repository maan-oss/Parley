package app.parley.messenger;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.tasks.Task;
import com.google.android.gms.tasks.Tasks;
import com.google.mlkit.common.model.DownloadConditions;
import com.google.mlkit.common.model.RemoteModelManager;
import com.google.mlkit.nl.languageid.LanguageIdentification;
import com.google.mlkit.nl.languageid.LanguageIdentifier;
import com.google.mlkit.nl.translate.TranslateLanguage;
import com.google.mlkit.nl.translate.TranslateRemoteModel;
import com.google.mlkit.nl.translate.Translation;
import com.google.mlkit.nl.translate.Translator;
import com.google.mlkit.nl.translate.TranslatorOptions;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

// Translating a message on the phone, so an end-to-end encrypted message's words never leave it (lib/native/translate.ts).
// Google's ML Kit works out which language the words are in and translates them with a model kept on the phone. Each
// language's model (about 30 MB) is downloaded from Google the first time it is needed; after that translating works
// without a network. Only the models come from Google: the text is never sent anywhere.
@CapacitorPlugin(name = "ParleyTranslate")
public class ParleyTranslatePlugin extends Plugin {
    // The same cap as the server's translator, so a message translates the same way on either.
    private static final int MAX_CHARS = 2000;

    private LanguageIdentifier identifier;
    private final Map<String, Translator> open = new HashMap<>();

    @Override
    public void load() {
        identifier = LanguageIdentification.getClient();
    }

    @Override
    protected void handleOnDestroy() {
        if (identifier != null) identifier.close();
        synchronized (open) {
            for (Translator translator : open.values()) translator.close();
            open.clear();
        }
    }

    // The language as a BCP 47 tag, or "und" when ML Kit isn't sure enough (a word or two often isn't enough to tell).
    @PluginMethod
    public void identify(PluginCall call) {
        String text = call.getString("text");
        if (text == null || text.isEmpty()) {
            call.reject("No text");
            return;
        }
        identifier
            .identifyLanguage(clip(text))
            .addOnSuccessListener(tag -> {
                JSObject result = new JSObject();
                result.put("language", tag);
                call.resolve(result);
            })
            .addOnFailureListener(e -> call.reject("The language couldn't be worked out"));
    }

    // "available" when both models are on the phone, "downloadable" when one has to come first, and "unavailable" for a
    // language ML Kit doesn't translate (the web app then offers Parley's server instead, after asking).
    @PluginMethod
    public void availability(PluginCall call) {
        String source = TranslateLanguage.fromLanguageTag(call.getString("source", ""));
        String target = TranslateLanguage.fromLanguageTag(call.getString("target", ""));
        if (source == null || target == null) {
            resolveStatus(call, "unavailable");
            return;
        }
        RemoteModelManager models = RemoteModelManager.getInstance();
        Task<Boolean> from = models.isModelDownloaded(new TranslateRemoteModel.Builder(source).build());
        Task<Boolean> to = models.isModelDownloaded(new TranslateRemoteModel.Builder(target).build());
        Tasks.<Boolean>whenAllSuccess(from, to)
            .addOnSuccessListener((List<Boolean> both) -> resolveStatus(call, Boolean.TRUE.equals(both.get(0)) && Boolean.TRUE.equals(both.get(1)) ? "available" : "downloadable"))
            // Not knowing is not a refusal: translate() downloads what's missing anyway.
            .addOnFailureListener(e -> resolveStatus(call, "downloadable"));
    }

    // Downloads the models first when they aren't on the phone, on any network: the person has just asked for this
    // translation, or turned on translating for the chat.
    @PluginMethod
    public void translate(PluginCall call) {
        String text = call.getString("text");
        String source = TranslateLanguage.fromLanguageTag(call.getString("source", ""));
        String target = TranslateLanguage.fromLanguageTag(call.getString("target", ""));
        if (text == null || text.isEmpty() || source == null || target == null) {
            call.reject("This phone can't translate between these languages");
            return;
        }
        if (source.equals(target)) {
            JSObject same = new JSObject();
            same.put("text", text);
            call.resolve(same);
            return;
        }
        Translator translator = translatorFor(source, target);
        translator
            .downloadModelIfNeeded(new DownloadConditions.Builder().build())
            .onSuccessTask(ready -> translator.translate(clip(text)))
            .addOnSuccessListener(words -> {
                JSObject result = new JSObject();
                result.put("text", words);
                call.resolve(result);
            })
            .addOnFailureListener(e -> call.reject("The message couldn't be translated"));
    }

    // One translator per language pair, kept until the app closes. A person reads only a few languages, and closing one
    // while a translation of it is still running would fail that translation.
    private Translator translatorFor(String source, String target) {
        String key = source + ">" + target;
        synchronized (open) {
            Translator translator = open.get(key);
            if (translator != null) return translator;
            translator = Translation.getClient(new TranslatorOptions.Builder().setSourceLanguage(source).setTargetLanguage(target).build());
            open.put(key, translator);
            return translator;
        }
    }

    private static String clip(String text) {
        return text.length() > MAX_CHARS ? text.substring(0, MAX_CHARS) : text;
    }

    private static void resolveStatus(PluginCall call, String status) {
        JSObject result = new JSObject();
        result.put("status", status);
        call.resolve(result);
    }
}
