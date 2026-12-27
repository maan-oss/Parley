package app.parley.android.ui.components

import app.parley.android.data.t

/** A menu out of what was just pressed. */
fun menuCard(title: String?, items: List<MenuItem>) = Menus.show(MenuSpec(items, title))

/**
 * A few things to do with one thing, from a key or a row: the app's one menu, out of what was pressed. One thing to agree to, with
 * what it means under it, is a question instead, beside its Cancel.
 */
fun actionDrawer(title: String?, actions: List<SheetAction>, message: String? = null) {
    if (actions.isEmpty()) return
    val answers = actions.map { Dialogs.Action(it.label, if (it.danger) Dialogs.Kind.Danger else Dialogs.Kind.Main, it.onClick) }
    when {
        message != null && actions.size == 1 -> Dialogs.show(title.orEmpty(), message, listOf(Dialogs.Action(t("common.cancel"))) + answers)
        // Whether to do what can't be undone, and how: a question, with its Cancel.
        message != null && actions.any { it.danger } -> Dialogs.choose(title, message, answers)
        else -> Menus.show(MenuSpec(actions.mapIndexed { i, a -> MenuItem("a$i", a.label, a.icon, a.danger, divider = a.danger && i > 0) { a.onClick() } }, title, note = message))
    }
}

/** One of a few to pick: the app's menu with a tick on the one picked now, its name over it and what it means under that. */
fun pickMenu(title: String, options: List<Pair<String, String>>, picked: String?, note: String? = null, onPick: (String) -> Unit) =
    Menus.show(MenuSpec(options.map { (key, label) -> MenuItem(key, label, checked = key == picked) { onPick(key) } }, title, note = note))
