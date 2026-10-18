// Puts text on the clipboard. Resolves true only when it really did, so a "Copied" notice is never shown for a copy that
// failed (no clipboard access, or the page isn't focused or isn't on HTTPS).
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
