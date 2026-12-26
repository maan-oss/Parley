package app.parley.android.ui.thread

import app.parley.android.ui.components.moves
import app.parley.android.ui.components.metal
import app.parley.android.data.t
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.BackHeader
import app.parley.android.ui.components.SearchField
import app.parley.android.ui.components.SectionLabel
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.theme.P

/** Forwarding a message: up to five chats, picked from your chats; the bar at the foot names them and sends. */
@Composable
fun ForwardScreen(nav: Navigator, messageId: String) {
    val repo = ParleyApp.instance.repo
    val chats by repo.chats.collectAsStateWithLifecycle()
    var query by remember { mutableStateOf("") }
    val picked = remember { mutableStateListOf<String>() }
    // One message, or several picked in the chat (their ids joined with commas, oldest first).
    val ids = remember(messageId) { messageId.split(",").filter { it.isNotBlank() } }
    val many = remember(messageId) { ids.any { id -> try { org.json.JSONObject(repo.engine.messageMeta(id)).optInt("forwards") >= 4 } catch (e: Exception) { false } } }
    val limit = if (many) 1 else 5
    val shown = chats.filter { !it.archived || query.isNotBlank() }.filter { query.isBlank() || it.name.contains(query.trim(), ignoreCase = true) }
    val listState = androidx.compose.foundation.lazy.rememberLazyListState()
    val morph = app.parley.android.ui.components.rememberTitleMorph(listState)
    app.parley.android.ui.components.PillPage(header = {
        Column {
            BackHeader(t("thread.forward.title"), onBack = { nav.pop() }, morph = { morph.value })
            SearchField(query, { query = it }, t("thread.location.mode.search"), Modifier.padding(horizontal = 16.dp))
            if (many) Txt(t("thread.forward.manyNote"), P.type.footnote, color = P.colors.mutedForeground, modifier = Modifier.padding(horizontal = 22.dp, vertical = 8.dp))
        }
    }) { top, fade ->
    Column(Modifier.fillMaxSize()) {
        LazyColumn(Modifier.weight(1f).then(fade), state = listState, contentPadding = androidx.compose.foundation.layout.PaddingValues(top = top)) {
            item(key = "label") { SectionLabel(t("chats.palette.recent")) }
            items(shown, key = { it.id }) { chat -> androidx.compose.foundation.layout.Column(moves()) {
                val on = chat.id in picked
                Row(
                    Modifier.fillMaxWidth().press(scaleTo = 0.99f) {
                        if (on) picked.remove(chat.id)
                        else if (picked.size < limit) picked.add(chat.id)
                        else Toasts.show(if (limit == 1) t("thread.forward.manyNote") else t("thread.forward.limitChats", "count" to 5))
                    }.padding(horizontal = 16.dp, vertical = 9.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Avatar(chat.name, chat.hue, chat.photo, 46.dp)
                    Spacer(Modifier.width(12.dp))
                    Txt(chat.name, P.type.headline, maxLines = 1, modifier = Modifier.weight(1f))
                    PickTick(on)
                }
            } }
        }
        AnimatedVisibility(picked.isNotEmpty(), enter = fadeIn() + slideInVertically { it }, exit = fadeOut() + slideOutVertically { it }) {
            Row(Modifier.fillMaxWidth().navigationBarsPadding().padding(horizontal = 16.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.weight(1f).clip(RoundedCornerShape(22.dp)).background(P.colors.card).border(1.dp, P.colors.border, RoundedCornerShape(22.dp)).padding(horizontal = 16.dp, vertical = 13.dp)) {
                    Txt(picked.mapNotNull { id -> chats.firstOrNull { it.id == id }?.name }.joinToString(", "), P.type.subhead, maxLines = 1)
                }
                Spacer(Modifier.width(10.dp))
                Box(
                    Modifier.size(48.dp).metal(P.colors, CircleShape).press(haptic = true) {
                        val ok = ids.map { id -> try { repo.engine.forward(id, picked.toList()) > 0u } catch (e: Exception) { false } }.all { it }
                        if (ok) { Toasts.show(t("thread.forward.doneChats", "count" to picked.size)); nav.pop() }
                        else Toasts.show(t("thread.native.forwardFailed"))
                    },
                    contentAlignment = Alignment.Center,
                ) { Icon(Lucide.arrowUp, P.colors.metalText, size = 22.dp, stroke = 2.2f) }
            }
        }
    }
    }
}

@Composable
private fun PickTick(on: Boolean) {
    val c = P.colors
    val scale by animateFloatAsState(if (on) 1f else 0f, label = "tick")
    Box(Modifier.size(24.dp).clip(CircleShape).border(1.6.dp, if (on) c.foreground else c.border, CircleShape), contentAlignment = Alignment.Center) {
        Box(Modifier.size(24.dp).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; scaleX = scale; scaleY = scale; alpha = scale }.clip(CircleShape).background(c.foreground), contentAlignment = Alignment.Center) {
            Icon(Lucide.check, c.background, size = 14.dp, stroke = 2.6f)
        }
    }
}
