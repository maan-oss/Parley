// The photo chosen while making an account, before there is an account to save it to: kept in this tab until the
// new account opens (setup.tsx), which uploads it as its own. A data URL, cropped already (profile-photo.tsx).
const KEY = "parley-signup-look";

export interface SignupLook {
  photo?: string;
}

export function keepSignupLook(handle: string, look: SignupLook) {
  try {
    if (look.photo) sessionStorage.setItem(KEY, JSON.stringify({ handle, ...look }));
  } catch {
    // No room, or storage is off: it can be added from Settings.
  }
}

// Read once: whoever's account this is, it is gone after.
export function takeSignupLook(handle: string): SignupLook | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    sessionStorage.removeItem(KEY);
    const v = JSON.parse(raw) as SignupLook & { handle: string };
    return v.handle === handle ? { photo: v.photo } : null;
  } catch {
    return null;
  }
}
