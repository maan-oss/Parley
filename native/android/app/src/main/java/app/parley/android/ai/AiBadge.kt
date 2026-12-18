package app.parley.android.ai

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import app.parley.android.data.t
import app.parley.android.ui.components.metal
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P

/**
 * assistant-badge.tsx: the mark beside Parley AI's name, drawn by the app and never part of a name, so a chat named like it
 * still reads as an ordinary chat. Names that read as "Parley" are kept for Parley anyway (ReservedNames).
 */
@Composable
fun AiBadge() {
    val c = P.colors
    Box(Modifier.size(16.dp).metal(c, CircleShape, lifted = false).semantics { contentDescription = t("assistant.official") }, contentAlignment = Alignment.Center) {
        Icon(Lucide.check, c.metalText, size = 10.dp, stroke = 3.4f)
    }
}
