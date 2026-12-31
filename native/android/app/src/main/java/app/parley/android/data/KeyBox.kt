package app.parley.android.data

import android.content.Context
import android.content.Intent
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import java.security.KeyStore
import java.security.SecureRandom
import javax.crypto.AEADBadTagException
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

/**
 * The keys this install keeps for itself, each wrapped by one that never leaves the phone's own key store (its secure hardware): a
 * copy of the app's files, however it was taken, opens nothing on another machine.
 *
 * "db" locks the whole database: messages, names, and this device's private keys (native/core/src/store.rs).
 */
object KeyBox {
    private const val ALIAS = "parley.keys.1"
    private const val PREFS = "parley.keys"
    private const val STORE = "AndroidKeyStore"

    private fun wrapping(make: Boolean): SecretKey? {
        val ks = KeyStore.getInstance(STORE).apply { load(null) }
        (ks.getKey(ALIAS, null) as? SecretKey)?.let { return it }
        if (!make) return null
        return KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, STORE).apply {
            init(
                KeyGenParameterSpec.Builder(ALIAS, KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT)
                    .setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).setKeySize(256).build(),
            )
        }.generateKey()
    }

    private fun wrap(name: String, raw: ByteArray): String {
        val c = Cipher.getInstance("AES/GCM/NoPadding").apply { init(Cipher.ENCRYPT_MODE, wrapping(true)); updateAAD(name.toByteArray()) }
        return Base64.encodeToString(c.iv + c.doFinal(raw), Base64.NO_WRAP)
    }

    /** Null when it can never be opened again (the phone's key store was cleared); throws when it just couldn't be now. */
    private fun unwrap(name: String, kept: String): ByteArray? {
        val key = try { wrapping(false) } catch (e: java.security.UnrecoverableKeyException) { null } ?: return null
        val all = Base64.decode(kept, Base64.NO_WRAP)
        return try {
            Cipher.getInstance("AES/GCM/NoPadding").apply { init(Cipher.DECRYPT_MODE, key, GCMParameterSpec(128, all, 0, 12)); updateAAD(name.toByteArray()) }.doFinal(all, 12, all.size - 12)
        } catch (e: AEADBadTagException) { null } catch (e: android.security.keystore.KeyPermanentlyInvalidatedException) { null }
    }

    /**
     * A key by its name, made the first time (from [was], one kept another way before). Empty on a phone without a key store. The
     * key store is a service of the phone's and can be busy as it starts, so it is asked a few times: a key is given up for lost
     * only when the store itself says so.
     */
    @Synchronized fun key(context: Context, name: String, was: ByteArray? = null): ByteArray {
        val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        if (runCatching { KeyStore.getInstance(STORE) }.isFailure) return was ?: ByteArray(0)
        var last: Exception? = null
        for (go in 0 until 6) {
            try {
                prefs.getString(name, null)?.let { kept -> unwrap(name, kept)?.let { return it } }
                val raw = was ?: ByteArray(32).also { SecureRandom().nextBytes(it) }
                // Written before it is used: a database is never locked with a key that was not kept.
                val kept = wrap(name, raw)
                check(unwrap(name, kept)?.contentEquals(raw) == true)
                check(prefs.edit().putString(name, kept).commit())
                return raw
            } catch (e: Exception) { last = e; Thread.sleep(60L shl go) }
        }
        // It holds a key that can't be reached at the moment. Starting without it would take the account for lost.
        if (prefs.contains(name)) throw IllegalStateException("the phone's key store didn't answer", last)
        android.util.Log.w("KeyBox", "no key store: $last")
        return was ?: ByteArray(0)
    }

    fun kept(context: Context, name: String): Boolean = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).contains(name)

    // ----- Whose intent it is -----

    private const val MARK = "by"

    /** Marks an intent as Parley's own: the app's window is open to every other app, and what an alert or a widget asks of it isn't. */
    fun sign(context: Context, intent: Intent): Intent = intent.putExtra(MARK, mark(context))
    fun signed(context: Context, intent: Intent): Boolean = intent.getStringExtra(MARK)?.let { java.security.MessageDigest.isEqual(it.toByteArray(), mark(context).toByteArray()) } == true

    @Volatile private var ours: String? = null
    @Synchronized private fun mark(context: Context): String = ours ?: context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).let { p ->
        (p.getString("intents", null) ?: ByteArray(24).also { SecureRandom().nextBytes(it) }.let { Base64.encodeToString(it, Base64.NO_WRAP or Base64.URL_SAFE) }.also { p.edit().putString("intents", it).commit() }).also { ours = it }
    }
}
