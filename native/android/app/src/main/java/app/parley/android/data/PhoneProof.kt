package app.parley.android.data

import android.app.Activity
import com.google.firebase.FirebaseException
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.FirebaseAuthInvalidCredentialsException
import com.google.firebase.auth.PhoneAuthCredential
import com.google.firebase.auth.PhoneAuthOptions
import com.google.firebase.auth.PhoneAuthProvider
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withContext
import java.util.concurrent.TimeUnit
import kotlin.coroutines.resume

/**
 * Proving the phone number at sign-up by text message (lib/server/phone-proof.ts; lib/phone-sms.ts is the website's half).
 * Firebase sends and checks the code; its signed ID token goes to the server, which reads the number from it. The number is
 * then kept hidden, as Signal keeps it.
 */
object PhoneProof {
    /** What the server asks for and offers at sign-up: a proved number, and the Google and Apple sign-ins it has on. */
    data class Config(val required: Boolean = false, val providers: List<String> = emptyList())

    /** Whether numbers are proved here, once asked: only then does a number find anyone, so only then is finding by one offered. */
    val on = kotlinx.coroutines.flow.MutableStateFlow(false)

    /** GET /api/phone-proof. Nothing asked or offered when it can't be reached. */
    suspend fun config(): Config = withContext(Dispatchers.IO) {
        runCatching {
            val conn = java.net.URL(app.parley.android.BuildConfig.SERVER + "/api/phone-proof").openConnection() as java.net.HttpURLConnection
            conn.connectTimeout = 8000
            conn.readTimeout = 8000
            val o = conn.inputStream.bufferedReader().use { org.json.JSONObject(it.readText()) }
            val list = o.optJSONArray("providers")
            // Google needs this app's sign-in id, which the Firebase settings carry once Google is turned on there.
            val google = SocialSignIn.googleClientId(app.parley.android.ParleyApp.instance) != null
            Config(o.optBoolean("required"), (0 until (list?.length() ?: 0)).map { list!!.optString(it) }.filter { it == "apple" || (it == "google" && google) })
        }.onSuccess { on.value = it.required }.getOrDefault(Config())
    }

    /** The number as Firebase wants it (+61412345678), read in this phone's country when typed without a country code. */
    fun e164(typed: String, region: String?): String? {
        val t = typed.trim()
        val digits = t.filter(Char::isDigit)
        if (digits.length < 6 || digits.length > 15) return null
        if (t.startsWith("+")) return "+$digits"
        if (t.startsWith("00")) return "+" + digits.drop(2)
        return region?.let { android.telephony.PhoneNumberUtils.formatNumberToE164(t, it.uppercase()) }
    }

    sealed interface Sent {
        /** Android read the text by itself: signed in with this. */
        class Auto(val credential: PhoneAuthCredential) : Sent
        /** The code went out; `confirm` checks what was typed. */
        class Code(val verificationId: String, val resend: PhoneAuthProvider.ForceResendingToken?) : Sent
        /** Android read the text by itself (or the number was proved without one): the proof is ready. */
        class Done(val token: String) : Sent
        class Failed(val wrongNumber: Boolean) : Sent
    }

    /** The screen tests' stand-in for the text message; null in the app. */
    @androidx.annotation.VisibleForTesting internal var standIn: ((String) -> Sent)? = null

    /** Sends the code to `e164` (again, with `resend`). */
    suspend fun send(activity: Activity, e164: String, resend: PhoneAuthProvider.ForceResendingToken? = null): Sent {
        val auth = FirebaseAuth.getInstance()
        auth.setLanguageCode(java.util.Locale.getDefault().language)
        val first: Sent = suspendCancellableCoroutine { cont ->
            val callbacks = object : PhoneAuthProvider.OnVerificationStateChangedCallbacks() {
                override fun onVerificationCompleted(credential: PhoneAuthCredential) {
                    if (cont.isActive) cont.resume(Sent.Auto(credential))
                }
                override fun onVerificationFailed(e: FirebaseException) {
                    if (cont.isActive) cont.resume(Sent.Failed(e is FirebaseAuthInvalidCredentialsException))
                }
                override fun onCodeSent(id: String, token: PhoneAuthProvider.ForceResendingToken) {
                    if (cont.isActive) cont.resume(Sent.Code(id, token))
                }
            }
            val options = PhoneAuthOptions.newBuilder(auth).setPhoneNumber(e164).setTimeout(60L, TimeUnit.SECONDS).setActivity(activity).setCallbacks(callbacks)
            if (resend != null) options.setForceResendingToken(resend)
            PhoneAuthProvider.verifyPhoneNumber(options.build())
        }
        return if (first is Sent.Auto) runCatching { Sent.Done(tokenFor(first.credential)) }.getOrElse { Sent.Failed(false) } else first
    }

    /** The code typed in: Firebase's token for the number, or null when the code is wrong or has run out. */
    suspend fun confirm(verificationId: String, code: String): String? =
        runCatching { tokenFor(PhoneAuthProvider.getCredential(verificationId, code.filter(Char::isDigit))) }.getOrNull()

    internal suspend fun <T> com.google.android.gms.tasks.Task<T>.await(): T = suspendCancellableCoroutine { cont ->
        addOnCompleteListener { task ->
            if (!cont.isActive) return@addOnCompleteListener
            if (task.isSuccessful) cont.resume(task.result) else cont.resumeWith(Result.failure(task.exception ?: IllegalStateException("task failed")))
        }
    }

    private suspend fun tokenFor(credential: PhoneAuthCredential): String {
        val auth = FirebaseAuth.getInstance()
        val user = auth.signInWithCredential(credential).await().user ?: error("no user")
        val token = user.getIdToken(true).await().token ?: error("no token")
        // Firebase keeps no session of ours: the token is all that is needed, once.
        auth.signOut()
        return token
    }
}
