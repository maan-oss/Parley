package app.parley.android.data

/**
 * Parts of the app held back while the release is being tested, switched off in one place so each comes back with one line.
 */
object Release {
    /** The Parley AI chat in the chat list (its model still writes the summaries in chats). On since it answers from PDFs and messages
     * without the model (ai/PdfAsk.kt). */
    const val AI_CHAT = true

    /** The A to Z down the edge of New chat and New group. */
    const val LETTER_INDEX = false
}
