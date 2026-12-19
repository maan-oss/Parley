// Parts of Parley held back while the release is being tested, switched off in one place so each comes back with one line
// (the phone app's are in native/android/.../data/Release.kt).
export const RELEASE = {
  // The Parley AI chat in the chat list (its model still writes the summaries in chats).
  aiChat: false,
} as const;
