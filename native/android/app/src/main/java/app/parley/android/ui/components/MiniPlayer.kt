package app.parley.android.ui.components

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.VoicePlayer
import app.parley.android.data.t
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.theme.P
import app.parley.android.ui.thread.PauseMark
import app.parley.android.ui.thread.PlayMark
import app.parley.android.ui.thread.speedMenu
import app.parley.android.ui.thread.speedText

/** A wave with a gap in it, stepped over. */
internal val SkipQuiet = LineIcon("skip-quiet", "M3 10v4", "M7 6.5v11", "M11.5 7l5 5-5 5", "M21 6.5v11")

/** What plays on after its chat has been left: across the top of the app, which makes room for it (Framed). */
object MiniPlayer {
    val TALL = 40.dp

    /** While a chat's message plays and that chat isn't the page in front. */
    @Composable
    fun shown(): Boolean {
        val now by VoicePlayer.now.collectAsState()
        val m = VoicePlayer.message ?: return false
        if (now == null || !VoicePlayer.spoken(m)) return false
        val top = Navigator.here?.get()?.stack?.lastOrNull()
        return !(top is Route.Thread && top.chatId == m.chatId)
    }

    @Composable
    fun Bar() {
        val c = P.colors
        val now by VoicePlayer.now.collectAsState()
        var last by remember { mutableStateOf(VoicePlayer.message) }
        VoicePlayer.message?.let { last = it }
        val m = last ?: return
        val repo = ParleyApp.instance.repo
        val chat = remember(m.chatId) { repo.chat(m.chatId) }
        val who = if (m.mine) t("common.you") else m.senderName
        val k = now?.takeIf { it.id == m.id }
        Column(Modifier.fillMaxWidth().statusBarsPadding().height(TALL)) {
            Box(Modifier.weight(1f).fillMaxWidth().press(scaleTo = 1f) { repo.openRequest.value = m.chatId + "#" + m.id }.padding(horizontal = 4.dp)) {
                Box(Modifier.align(Alignment.CenterStart)) { Key(if (k?.playing == true) PauseMark else PlayMark, t(if (k?.playing == true) "thread.voice.pause" else "thread.voice.play"), filled = true) { VoicePlayer.toggle(m) } }
                AnimatedContent(who + "\n" + chat?.name.orEmpty(), Modifier.align(Alignment.Center).padding(horizontal = 84.dp), transitionSpec = { fadeIn(tween(180)) togetherWith fadeOut(tween(120)) }, label = "who") { w ->
                    val (a, b) = w.split("\n", limit = 2)
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Txt(a, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 16.sp), weight = FontWeight.SemiBold, maxLines = 1)
                        Txt(if (b.isNotEmpty() && b != a) b else t("thread.preview.voice"), P.type.caption.copy(fontSize = 11.sp, lineHeight = 13.sp), color = c.mutedForeground, maxLines = 1)
                    }
                }
                Row(Modifier.align(Alignment.CenterEnd), verticalAlignment = Alignment.CenterVertically) {
                    val speed by VoicePlayer.speed.collectAsState()
                    Box(Modifier.size(38.dp).semantics { contentDescription = t("thread.voice.speed", "speed" to speedText(speed)); role = Role.Button }.pointerInput(Unit) { detectTapGestures(onLongPress = { speedMenu() }, onTap = { VoicePlayer.cycleSpeed() }) }, contentAlignment = Alignment.Center) {
                        Txt(speedText(speed), P.type.callout.copy(fontSize = 14.sp), color = if (speed == 1f) c.mutedForeground else c.foreground, weight = FontWeight.SemiBold, maxLines = 1)
                    }
                    Key(Lucide.x, t("common.close")) { VoicePlayer.stop() }
                }
            }
            val ink = c.foreground
            Canvas(Modifier.fillMaxWidth().height(2.dp)) {
                drawRect(ink.copy(alpha = 0.1f))
                val w = size.width * (k?.progress ?: 0f)
                val rtl = layoutDirection == androidx.compose.ui.unit.LayoutDirection.Rtl
                drawRoundRect(ink, Offset(if (rtl) size.width - w else 0f, 0f), Size(w, size.height), CornerRadius(size.height))
            }
        }
    }

    @Composable
    private fun Key(icon: LineIcon, label: String, filled: Boolean = false, onClick: () -> Unit) {
        Box(Modifier.size(38.dp).semantics { contentDescription = label; role = Role.Button }.press(scaleTo = 0.88f, onClick = onClick), contentAlignment = Alignment.Center) {
            Icon(icon, P.colors.foreground, size = if (filled) 19.dp else 17.dp, filled = filled, stroke = if (filled) 1f else 2f)
        }
    }
}
