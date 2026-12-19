package app.parley.android.ui.thread

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.data.t
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import java.text.NumberFormat
import java.util.Currency
import java.util.Locale

// A rupee amount in a message (Chips.kt), tapped: pay it from a UPI app with the amount filled in, or copy it, as the website's
// MoneySheet (chip-sheets.tsx). The UPI ID is the one in the message, or the one used for this person last time (kept on this
// phone only). Parley never holds the money.

private val UPI_ID = Regex("^[A-Za-z0-9._-]{2,64}@[A-Za-z][A-Za-z0-9]{1,30}$")

internal fun rupees(n: Double): String = NumberFormat.getCurrencyInstance(Locale(Locale.getDefault().language, "IN")).apply {
    currency = Currency.getInstance("INR")
    maximumFractionDigits = if (n % 1.0 != 0.0) 2 else 0
}.format(n)

private fun upiLink(id: String, name: String, amount: Double): String =
    Uri.Builder().scheme("upi").authority("pay")
        .appendQueryParameter("pa", id).appendQueryParameter("pn", name.take(40))
        .appendQueryParameter("am", String.format(Locale.ROOT, "%.2f", amount)).appendQueryParameter("cu", "INR").appendQueryParameter("tn", t("settings.plus.iconDefault"))
        .build().toString()

internal fun moneySheet(chip: Chip.Money, who: String, name: String) {
    Sheets.show(t("thread.chip.payTitle", "amount" to rupees(chip.rupees))) { close ->
        val c = P.colors
        val context = LocalContext.current
        val prefs = remember { context.getSharedPreferences("parley.upi", android.content.Context.MODE_PRIVATE) }
        var upi by remember { mutableStateOf(chip.upi ?: prefs.getString(who, "") ?: "") }
        val valid = UPI_ID.matches(upi.trim())
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp)) {
            Txt(t("thread.chip.payText", "name" to name), P.type.body.copy(fontSize = 14.sp, lineHeight = 21.sp), color = c.mutedForeground, modifier = Modifier.padding(bottom = 16.dp))
            app.parley.android.ui.auth.FloatField(upi, { upi = it.trim() }, t("thread.chip.upiId"), Modifier.fillMaxWidth(), keyboard = KeyboardType.Email, ime = ImeAction.Done)
            Button(t("thread.chip.openUpi"), Modifier.padding(top = 16.dp).fillMaxWidth().height(48.dp), icon = Lucide.indianRupee, enabled = valid) {
                prefs.edit().putString(who, upi.trim()).apply()
                try {
                    context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(upiLink(upi.trim(), name, chip.rupees))))
                    close()
                } catch (e: Exception) {
                    Toasts.show(t("errors.network"))
                }
            }
            Button(t("thread.chip.copyAmount"), Modifier.padding(top = 8.dp).fillMaxWidth().height(48.dp), ButtonKind.Ghost, icon = Lucide.copy) {
                context.getSystemService(android.content.ClipboardManager::class.java)?.setPrimaryClip(android.content.ClipData.newPlainText("Parley", if (chip.rupees % 1.0 == 0.0) chip.rupees.toLong().toString() else chip.rupees.toString()))
                Toasts.show(t("thread.chip.copied"))
            }
        }
    }
}
