package app.parley.android.data

import android.app.Activity
import android.content.Context
import app.parley.android.data.PhoneProof.await
import com.google.firebase.auth.AuthCredential
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.GoogleAuthProvider
import com.google.firebase.auth.OAuthProvider

/**
 * Sign in with Google and Sign in with Apple, through the same Firebase project as number proving (lib/server/phone-proof.ts
 * identityFromProof). Each gives back Firebase's signed token for the account; the server reads who it is from that.
 */
object SocialSignIn {
    /** This app's Google sign-in id, which the Firebase settings (google-services.json) carry once Google is turned on there. */
    fun googleClientId(context: Context): String? {
        val id = context.resources.getIdentifier("default_web_client_id", "string", context.packageName)
        return if (id == 0) null else context.getString(id).takeIf { it.isNotBlank() }
    }

    /** Google's own account chooser; null if it was closed or couldn't be shown. */
    suspend fun google(activity: Activity): String? = runCatching {
        val client = googleClientId(activity) ?: return null
        val option = com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption.Builder(client).build()
        val request = androidx.credentials.GetCredentialRequest.Builder().addCredentialOption(option).build()
        val result = androidx.credentials.CredentialManager.create(activity).getCredential(activity, request)
        val google = com.google.android.libraries.identity.googleid.GoogleIdTokenCredential.createFrom(result.credential.data)
        token(GoogleAuthProvider.getCredential(google.idToken, null))
    }.getOrNull()

    /** Apple's sign-in page; null if it was closed. */
    suspend fun apple(activity: Activity): String? = runCatching {
        val provider = OAuthProvider.newBuilder("apple.com").setScopes(listOf("name")).build()
        val auth = FirebaseAuth.getInstance()
        val user = auth.startActivityForSignInWithProvider(activity, provider).await().user ?: return null
        val token = user.getIdToken(true).await().token
        auth.signOut()
        token
    }.getOrNull()

    private suspend fun token(credential: AuthCredential): String? {
        val auth = FirebaseAuth.getInstance()
        val user = auth.signInWithCredential(credential).await().user ?: return null
        val token = user.getIdToken(true).await().token
        // Firebase keeps no session of ours: the token is all that is needed, once.
        auth.signOut()
        return token
    }
}
