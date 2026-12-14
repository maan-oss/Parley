package app.parley.android.ui.settings

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.BuildConfig
import app.parley.android.ParleyApp
import app.parley.android.data.Accounts
import app.parley.android.data.t
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

/** The row under the profile card in Settings (accounts.tsx AccountsCardRow): add an account, or switch with more than one. */
@Composable
fun AccountsCardRow() {
    val c = P.colors
    val context = androidx.compose.ui.platform.LocalContext.current
    val me by ParleyApp.instance.repo.me.collectAsStateWithLifecycle()
    val others = remember(me) { Accounts.list(context).filter { it.id != me?.id } }
    val rule = c.foreground.copy(alpha = 0.07f)
    Row(
        Modifier.fillMaxWidth().heightIn(min = 52.dp)
            .drawBehind { drawLine(rule, androidx.compose.ui.geometry.Offset(0f, 0f), androidx.compose.ui.geometry.Offset(size.width, 0f), 1.dp.toPx()) }
            .press(scaleTo = 0.99f) { AccountsSheet.open() }.padding(horizontal = 20.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        if (others.isNotEmpty()) {
            Row(horizontalArrangement = Arrangement.spacedBy((-8).dp)) {
                others.take(3).forEach { a -> Box(Modifier.clip(CircleShape).background(c.glass).padding(2.dp)) { Avatar(a.name, a.hue, a.photo, 26.dp) } }
            }
        } else DashedCircle(26.dp) { Icon(Lucide.userPlus, c.foreground, size = 14.dp, stroke = 2f) }
        Txt(if (others.isNotEmpty()) t("settings.accounts.switch") else t("settings.accounts.add"), P.type.bodyMedium.copy(fontSize = 14.5.sp, lineHeight = 20.sp), maxLines = 1, modifier = Modifier.weight(1f))
        Icon(Lucide.chevronDown, c.mutedForeground.copy(alpha = 0.7f), size = 18.dp, stroke = 2f, modifier = Modifier.offset(x = 4.dp))
    }
}

/** A round frame drawn in dashes, as the website's "add" marks are. */
@Composable
private fun DashedCircle(size: androidx.compose.ui.unit.Dp, alpha: Float = 0.3f, content: @Composable () -> Unit) {
    val ink = P.colors.foreground.copy(alpha = alpha)
    Box(
        Modifier.size(size).drawBehind {
            val w = 1.dp.toPx()
            drawCircle(ink, radius = this.size.minDimension / 2 - w / 2, style = Stroke(w, pathEffect = PathEffect.dashPathEffect(floatArrayOf(3.dp.toPx(), 2.6.dp.toPx()))))
        },
        contentAlignment = Alignment.Center,
    ) { content() }
}

/**
 * The Accounts sheet (accounts.tsx AccountsSheet): every account on this phone, the one in use ticked; a row's arrow opens what can
 * be done with it under it (switch to it, take it off this phone). Add account, and Sign out of all with more than one.
 */
object AccountsSheet {
    fun open() {
        val activity = app.parley.android.MainActivity.current ?: return
        Sheets.show(null) { close ->
            var confirm by remember { mutableStateOf<Triple<String, String, Pair<String, () -> Unit>>?>(null) }
            AnimatedContent(
                confirm,
                transitionSpec = {
                    val going = targetState != null
                    (slideInHorizontally(tween(340)) { if (going) it / 9 else -it / 9 } + fadeIn(tween(220))).togetherWith(slideOutHorizontally(tween(340)) { if (going) -it / 9 else it / 9 } + fadeOut(tween(160)))
                },
                label = "accounts",
            ) { ask ->
                if (ask != null) Confirm(ask, onCancel = { confirm = null }) { confirm = null; ask.third.second() }
                else List(activity, close) { title, body, label, run -> confirm = Triple(title, body, label to run) }
            }
        }
    }

    @Composable
    private fun Confirm(ask: Triple<String, String, Pair<String, () -> Unit>>, onCancel: () -> Unit, onGo: () -> Unit) {
        val c = P.colors
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, bottom = 24.dp)) {
            Txt(ask.first, P.type.title.copy(fontSize = 22.sp, lineHeight = 28.sp, letterSpacing = (-0.3).sp), weight = FontWeight.Bold, modifier = Modifier.padding(bottom = 10.dp))
            Txt(ask.second, P.type.body.copy(fontSize = 14.5.sp, lineHeight = 23.5.sp), color = c.mutedForeground)
            Row(Modifier.fillMaxWidth().padding(top = 24.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Box(Modifier.weight(1f).height(48.dp).glass(c, CircleShape).press(scaleTo = 0.96f, onClick = onCancel), contentAlignment = Alignment.Center) {
                    Txt(t("common.cancel"), P.type.headline.copy(fontSize = 15.5.sp), weight = FontWeight.SemiBold)
                }
                Box(Modifier.weight(1f).height(48.dp).clip(CircleShape).background(c.danger).press(scaleTo = 0.96f, onClick = onGo), contentAlignment = Alignment.Center) {
                    Txt(ask.third.first, P.type.headline.copy(fontSize = 15.5.sp), color = androidx.compose.ui.graphics.Color.White, weight = FontWeight.SemiBold)
                }
            }
        }
    }

    @Composable
    private fun List(activity: android.app.Activity, close: () -> Unit, ask: (String, String, String, () -> Unit) -> Unit) {
        val c = P.colors
        val repo = ParleyApp.instance.repo
        val me by repo.me.collectAsStateWithLifecycle()
        var tick by remember { mutableStateOf(0) }
        val accounts = remember(me, tick) {
            val list = Accounts.list(activity)
            val mine = me
            if (mine != null && list.none { it.id == mine.id }) list + Accounts.Account(Accounts.current(activity), mine.id, mine.name, mine.handle, mine.hue, mine.photo) else list
        }
        var opened by remember { mutableStateOf<String?>(null) }
        val full = accounts.size >= Accounts.MAX
        Column(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, bottom = 20.dp)) {
            Txt(t("settings.accounts.title"), P.type.largeTitle.copy(fontSize = 26.sp, lineHeight = 32.sp, letterSpacing = (-0.52).sp), weight = FontWeight.Bold, modifier = Modifier.padding(start = 4.dp, bottom = 14.dp))
            Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(22.dp))) {
                accounts.forEachIndexed { i, a ->
                    val inUse = a.id == me?.id
                    val open = opened == a.id
                    if (i > 0) app.parley.android.ui.components.Divider(start = 74.dp)
                    Row(Modifier.fillMaxWidth().heightIn(min = 64.dp), verticalAlignment = Alignment.CenterVertically) {
                        Row(
                            Modifier.weight(1f).press(scaleTo = 0.99f) {
                                if (inUse) opened = if (open) null else a.id
                                else switch(activity, a)
                            }.padding(start = 16.dp, top = 10.dp, bottom = 10.dp),
                            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp),
                        ) {
                            Box {
                                Avatar(a.name, a.hue, a.photo, 44.dp)
                                if (inUse) Box(Modifier.align(Alignment.BottomEnd).offset(x = 2.dp, y = 2.dp).size(18.dp).clip(CircleShape).background(c.glass).padding(2.dp).clip(CircleShape).background(c.foreground), contentAlignment = Alignment.Center) {
                                    Icon(Lucide.check, c.background, size = 11.dp, stroke = 3f)
                                }
                            }
                            Column(Modifier.weight(1f)) {
                                Txt(a.name, P.type.headline.copy(fontSize = 15.5.sp, lineHeight = 21.sp), weight = FontWeight.SemiBold, maxLines = 1)
                                Txt("@" + a.handle + if (inUse) " · " + t("settings.accounts.inUse") else "", P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, maxLines = 1, modifier = Modifier.padding(top = 2.dp))
                            }
                        }
                        val turn by animateFloatAsState(if (open) 180f else 0f, tween(340, easing = androidx.compose.animation.core.CubicBezierEasing(0.32f, 0.72f, 0f, 1f)), label = "turn")
                        Box(
                            Modifier.padding(start = 4.dp, end = 8.dp).size(40.dp).clip(CircleShape).semantics { contentDescription = t("settings.accounts.more", "name" to a.name) }
                                .press(scaleTo = 0.92f) { opened = if (open) null else a.id },
                            contentAlignment = Alignment.Center,
                        ) { Icon(Lucide.chevronDown, if (open) c.foreground else c.mutedForeground, size = 20.dp, stroke = 2f, modifier = Modifier.graphicsLayer { rotationZ = turn }) }
                    }
                    AnimatedVisibility(open, enter = expandVertically(tween(340)) + fadeIn(tween(220)), exit = shrinkVertically(tween(300)) + fadeOut(tween(160))) {
                        Row(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 2.dp, bottom = 14.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            if (!inUse) Row(
                                Modifier.weight(1f).height(40.dp).glass(c, CircleShape).press(scaleTo = 0.96f) { switch(activity, a) }.padding(horizontal = 12.dp),
                                verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally),
                            ) {
                                Icon(Lucide.arrowRightLeft, c.foreground, size = 16.dp, stroke = 2f)
                                Txt(t("settings.accounts.switchTo"), P.type.subhead.copy(fontSize = 14.sp), weight = FontWeight.SemiBold, maxLines = 1)
                            }
                            Row(
                                Modifier.weight(1f).height(40.dp).clip(CircleShape).background(c.danger.copy(alpha = 0.12f)).press(scaleTo = 0.96f) {
                                    ask(t("settings.accounts.removeTitle", "name" to a.name), t("settings.accounts.removeBody"), t("settings.accounts.removeAction")) {
                                        if (inUse) {
                                            repo.scope.launch {
                                                runCatching { repo.signOut() }
                                                withContext(Dispatchers.Main) { close(); Accounts.afterSignOut(activity) }
                                            }
                                        } else repo.scope.launch {
                                            Accounts.remove(activity, a, System.getProperty("parley.server") ?: BuildConfig.SERVER)
                                            withContext(Dispatchers.Main) { Toasts.show(t("settings.accounts.removed", "name" to a.name)); opened = null; tick++ }
                                        }
                                    }
                                }.padding(horizontal = 12.dp),
                                verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally),
                            ) {
                                Icon(Lucide.userMinus, c.danger, size = 16.dp, stroke = 2f)
                                Txt(t("settings.accounts.remove"), P.type.subhead.copy(fontSize = 14.sp), color = c.danger, weight = FontWeight.SemiBold, maxLines = 1)
                            }
                        }
                    }
                }
                app.parley.android.ui.components.Divider(start = 74.dp)
                Row(
                    Modifier.fillMaxWidth().heightIn(min = 60.dp).press(scaleTo = 0.99f, enabled = !full) {
                        close()
                        Accounts.add(activity)
                    }.padding(horizontal = 16.dp, vertical = 12.dp).graphicsLayer { alpha = if (full) 0.5f else 1f },
                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp),
                ) {
                    DashedCircle(44.dp, 0.25f) { Icon(Lucide.userPlus, c.foreground, size = 20.dp, stroke = 1.8f) }
                    Txt(t("settings.accounts.add"), P.type.bodyMedium.copy(fontSize = 15.5.sp, lineHeight = 21.sp), color = if (full) c.mutedForeground else c.foreground)
                }
            }
            Txt(t("settings.accounts.holdPhone"), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = c.mutedForeground, modifier = Modifier.padding(start = 16.dp, end = 16.dp, top = 10.dp))
            if (accounts.size > 1) Column(Modifier.fillMaxWidth().padding(top = 20.dp).glass(c, RoundedCornerShape(22.dp))) {
                Row(
                    Modifier.fillMaxWidth().heightIn(min = 56.dp).press(scaleTo = 0.99f) {
                        ask(t("settings.accounts.signOutAllTitle"), t("settings.accounts.signOutAllBody"), t("settings.accounts.signOutAllAction")) {
                            repo.scope.launch {
                                val server = System.getProperty("parley.server") ?: BuildConfig.SERVER
                                for (other in Accounts.list(activity).filter { it.id != me?.id }) Accounts.remove(activity, other, server)
                                runCatching { repo.signOut() }
                                withContext(Dispatchers.Main) { close(); Accounts.afterSignOut(activity) }
                            }
                        }
                    }.padding(horizontal = 16.dp, vertical = 12.dp),
                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp),
                ) {
                    Box(Modifier.width(24.dp).height(36.dp), contentAlignment = Alignment.Center) { Icon(Lucide.logOut, c.danger, size = 22.dp, stroke = 1.8f) }
                    Txt(t("settings.accounts.signOutAll"), P.type.bodyMedium.copy(fontSize = 15.5.sp), color = c.danger)
                }
            }
        }
    }

    private fun switch(activity: android.app.Activity, a: Accounts.Account) {
        if (app.parley.android.calls.Calls.view.value != null || app.parley.android.calls.GroupCalls.view.value != null) return Toasts.show(t("settings.accounts.inCall"))
        Sheets.close()
        Accounts.switchTo(activity, a.dir)
    }
}
