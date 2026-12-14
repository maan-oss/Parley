package app.parley.android.ui.components

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.data.t
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P

/**
 * A list of things to do, shown as one of the app's own drawers (the same panel, title and close as every other): the quick
 * ones as tiles across the top, then the rest as rows on cards (a card for each part of the list, where it had a divider),
 * each row its symbol on a soft tile, then its words, as the drawers' choices are drawn (chat-sheets.tsx ChoiceSheet). A row
 * with more under it opens in place.
 */
fun menuDrawer(title: String?, items: List<MenuItem>, note: String? = null) {
    if (items.isEmpty()) return
    Sheets.show(SheetSpec(title, note) { close -> DrawerMenu(items, close) })
}

/**
 * The few choices of an action sheet in a drawer: a question (a title with what it means under it) gets its answer as a button
 * beside Cancel, as every other question in the app is asked; a plain list of actions becomes a drawer menu.
 */
fun actionDrawer(title: String?, actions: List<SheetAction>, message: String? = null) {
    if (actions.isEmpty()) return
    if (message != null) {
        Sheets.show(title, message) { close ->
            Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                if (actions.size == 1) {
                    val a = actions[0]
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        SecondaryButton(t("common.cancel"), Modifier.weight(1f)) { close() }
                        if (a.danger) DestructiveButton(a.label, Modifier.weight(1f)) { close(); a.onClick() } else PrimaryButton(a.label, Modifier.weight(1f)) { close(); a.onClick() }
                    }
                } else {
                    actions.forEach { a ->
                        Button(a.label, Modifier.fillMaxWidth().height(48.dp), if (a.danger) ButtonKind.Destructive else ButtonKind.Metal) { close(); a.onClick() }
                    }
                    Button(t("common.cancel"), Modifier.fillMaxWidth().height(48.dp), ButtonKind.Glass) { close() }
                }
            }
        }
        return
    }
    menuDrawer(title, actions.mapIndexed { i, a -> MenuItem("a$i", a.label, a.icon, a.danger, divider = a.danger && i > 0) { a.onClick() } })
}

@Composable
fun DrawerMenu(items: List<MenuItem>, close: () -> Unit) {
    val c = P.colors
    val strip = items.filter { it.strip }
    // The rows in parts: a new card wherever the list had a divider.
    val parts = mutableListOf<MutableList<MenuItem>>()
    items.filter { !it.strip }.forEach { if (parts.isEmpty() || it.divider) parts.add(mutableListOf()); parts.last().add(it) }
    Column(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 2.dp, bottom = 20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        if (strip.isNotEmpty()) Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            strip.forEach { item -> DrawerTile(item, Modifier.weight(1f)) { close(); item.onSelect() } }
        }
        var open by remember { mutableStateOf<String?>(null) }
        parts.forEach { part ->
            Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(22.dp))) {
                part.forEachIndexed { i, item ->
                    if (i > 0) Box(Modifier.padding(start = 66.dp).fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
                    if (item.children.isEmpty()) DrawerRow(item, -1) { close(); item.onSelect() }
                    else {
                        val on = open == item.key
                        DrawerRow(item, if (on) 1 else 0) { open = if (on) null else item.key }
                        AnimatedVisibility(on, enter = expandVertically(Motion.springOf(0.3f)) + fadeIn(tween(160)), exit = shrinkVertically(Motion.springOf(0.3f)) + fadeOut(tween(120))) {
                            Column(Modifier.background(c.foreground.copy(alpha = 0.035f))) {
                                item.children.forEach { child ->
                                    Box(Modifier.padding(start = 66.dp).fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
                                    DrawerRow(child, -1) { close(); child.onSelect() }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

/** A row on a drawer's card: the symbol on its soft tile (red on red for one that removes something), the words, a state or a hint at the end. */
@Composable
private fun DrawerRow(item: MenuItem, chevron: Int, onClick: () -> Unit) {
    val c = P.colors
    val ink = if (item.danger) c.danger else c.foreground
    Row(
        Modifier.fillMaxWidth().heightIn(min = 58.dp).press(scaleTo = 0.985f, onClick = onClick).padding(horizontal = 14.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Box(Modifier.size(38.dp).clip(RoundedCornerShape(12.dp)).background(if (item.danger) c.danger.copy(alpha = 0.12f) else c.foreground.copy(alpha = 0.065f)), contentAlignment = Alignment.Center) {
            item.icon?.let { Icon(it, ink, size = 19.dp, stroke = 1.8f) }
        }
        Column(Modifier.weight(1f)) {
            Txt(item.label, P.type.bodyMedium.copy(fontSize = 15.5.sp, lineHeight = 21.sp), color = ink, maxLines = 2)
            item.detail?.let { Txt(it, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 17.5.sp), color = c.mutedForeground, maxLines = 1, modifier = Modifier.padding(top = 1.dp)) }
        }
        item.hint?.let { Txt(it, P.type.subhead.copy(fontSize = 14.sp), color = c.mutedForeground, maxLines = 1) }
        if (chevron >= 0) {
            val turn by animateFloatAsState(if (chevron == 1) 180f else 0f, Motion.springOf(0.3f), label = "drawerChevron")
            Icon(Lucide.chevronDown, c.mutedForeground, Modifier.graphicsLayer { rotationZ = turn }, size = 18.dp, stroke = 2f)
        }
    }
}

/** One of the quick actions across the top of a drawer: a card of its own with the symbol over its name. */
@Composable
private fun DrawerTile(item: MenuItem, modifier: Modifier, onClick: () -> Unit) {
    val c = P.colors
    val ink = if (item.danger) c.danger else c.foreground
    Column(
        modifier.semantics { contentDescription = item.label; role = Role.Button }.press(scaleTo = 0.95f, onClick = onClick)
            .glass(c, RoundedCornerShape(18.dp)).padding(start = 6.dp, end = 6.dp, top = 13.dp, bottom = 11.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        item.icon?.let { Icon(it, ink, size = 21.dp, stroke = 1.8f) }
        Txt(item.label, P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 15.sp), color = ink, weight = FontWeight.Medium, maxLines = 1, align = TextAlign.Center)
    }
}
