//! What the native screens read: plain records made from the account's copy, already opened (decrypted). Built in Rust so every
//! platform shows the same thing, and so the screens never touch JSON or keys.

#[derive(uniffi::Record, Clone, Debug)]
pub struct Person {
    pub id: String,
    pub name: String,
    pub handle: String,
    pub hue: i32,
    /// A picture path on the server ("/media/<id>" or a plain URL), or "".
    pub photo: String,
    /// The wide picture above the photo, as photo is, or "" for the person's own colours.
    pub banner: String,
    pub about: String,
    pub online: bool,
    /// The status they have on, "focus" or "dnd", or "" (lib/presence.ts).
    pub mode: String,
    pub last_seen: Option<i64>,
    pub is_me: bool,
}

#[derive(uniffi::Record, Clone, Debug)]
pub struct ChatRow {
    pub id: String,
    /// "direct", "group" or "announcement".
    pub kind: String,
    pub name: String,
    pub hue: i32,
    pub photo: String,
    pub member_ids: Vec<String>,
    /// The other person in a one-to-one chat.
    pub other_id: Option<String>,
    pub online: bool,
    /// The status the other person has on in a one-to-one chat, "focus" or "dnd", or "".
    pub mode: String,
    pub unread: i32,
    pub pinned: bool,
    pub archived: bool,
    pub muted: bool,
    pub locked: bool,
    pub last_at: i64,
    pub preview: Option<Preview>,
    pub draft: String,
    /// This person's disappearing-messages timer for the chat: "off", "24h", "7d" or "90d".
    pub disappearing: String,
    /// This person has left the group (or was removed): it stays in the list, read-only, until deleted.
    pub exited: bool,
    /// The other person in a one-to-one chat is blocked by this person.
    pub blocked: bool,
    /// An unread message in this group mentions this person (by name, or @everyone).
    pub mentioned: bool,
    /// "request": someone outside this person's contacts started it, not accepted yet; "group": a group they were added to by
    /// someone outside their contacts, on its safety card; "" otherwise (lib/requests.ts).
    pub screen: String,
    /// In this person's Favourites (the other person for a one-to-one chat, the chat for a group).
    pub favorite: bool,
    /// When the mute ends: 0 not muted, -1 always, else a time in ms.
    pub muted_until: i64,
    /// The last message that counts (calls, notices, pins and deleted ones aside) came from someone else: it waits on a reply.
    pub awaits_reply: bool,
    /// The chat as the server keeps it (JSON), for what the list reads straight from it (its safety card's details, say).
    pub raw_json: String,
}

/// The newest message of a chat, as the chat list shows it.
#[derive(uniffi::Record, Clone, Debug)]
pub struct Preview {
    pub message_id: String,
    pub kind: String,
    pub text: String,
    pub sender_id: String,
    pub sender_name: String,
    pub mine: bool,
    pub ticks: String,
    pub at: i64,
    pub waiting: bool,
    pub deleted: bool,
    /// The message's details (JSON), as the website's previewOf reads them: a voice note's length, a file's name, a call.
    pub meta_json: String,
}

#[derive(uniffi::Record, Clone, Debug)]
pub struct Reaction {
    pub emoji: String,
    pub user_ids: Vec<String>,
    pub mine: bool,
}

#[derive(uniffi::Record, Clone, Debug)]
pub struct ReplyRef {
    pub message_id: String,
    pub sender_name: String,
    pub text: String,
    pub kind: String,
    pub mine: bool,
}

#[derive(uniffi::Record, Clone, Debug)]
pub struct MediaRef {
    /// Server path of the sealed file ("/media/<id>").
    pub src: String,
    pub mime: String,
    pub width: i32,
    pub height: i32,
    pub duration_ms: i64,
    /// A tiny blurred preview (thumbhash, base64) when the sender made one.
    pub thumb: String,
    pub size: i64,
    /// In an album, a video's own file ("/media/<id>"), `src` being its still; "" for anything else.
    pub clip: String,
}

#[derive(uniffi::Record, Clone, Debug)]
pub struct MessageRow {
    pub id: String,
    pub chat_id: String,
    pub sender_id: String,
    pub sender_name: String,
    pub sender_hue: i32,
    pub kind: String,
    pub body: String,
    pub created_at: i64,
    /// "sending", "sent", "delivered", "read", or "failed" (not sent; tap to try again).
    pub ticks: String,
    pub mine: bool,
    pub edited: bool,
    pub deleted: bool,
    pub starred: bool,
    pub forwarded: bool,
    /// Sealed and not opened on this device yet (its key hasn't reached it).
    pub waiting: bool,
    pub reply: Option<ReplyRef>,
    pub reactions: Vec<Reaction>,
    pub media: Vec<MediaRef>,
    /// The rest of the message's details as JSON, for kinds the screens draw specially (poll, location, contact, event).
    pub meta_json: String,
    /// A photo or video that opens once (its file is never listed in `media`, so nothing loads it by itself).
    pub view_once: bool,
    /// For a view once message: opened by this person (theirs to open), or by the other person (one this person sent).
    pub once_opened: bool,
    /// When one of this person's messages reached the other side and when it was read, if this device was told (0 if not).
    pub delivered_at: i64,
    pub read_at: i64,
}

#[derive(uniffi::Record, Clone, Debug)]
pub struct CallRow {
    pub id: String,
    pub user_id: String,
    pub name: String,
    pub hue: i32,
    pub photo: String,
    /// "voice" or "video".
    pub media: String,
    /// "in" or "out".
    pub direction: String,
    /// "answered", "missed" or "declined".
    pub result: String,
    pub at: i64,
    pub duration_s: i64,
    /// A group's call: the group. "" for a one-to-one call.
    pub chat_id: String,
    /// The call as the log keeps it (JSON: a call link's `link`, a voice chat's `voiceChat`...), as CallLog in lib/types.ts.
    pub raw_json: String,
}

/// One person's status updates, as the Updates tab lists them.
#[derive(uniffi::Record, Clone, Debug)]
pub struct StatusPerson {
    pub user_id: String,
    pub name: String,
    pub hue: i32,
    pub photo: String,
    pub count: i32,
    pub unseen: i32,
    pub latest_at: i64,
    pub mine: bool,
    /// One mark per update, oldest first: "1" seen, "0" not yet (the ring's pieces).
    pub pieces: String,
    /// The newest update went to close friends only (its ring is green).
    pub close: bool,
}

/// One status update, opened for the viewer.
#[derive(uniffi::Record, Clone, Debug)]
pub struct StatusView {
    pub id: String,
    pub user_id: String,
    /// "text", "photo", "video" or "voice".
    pub kind: String,
    /// A text update's words.
    pub text: String,
    /// A text update's colour id ("teal", "violet"...).
    pub bg: String,
    /// The photo's or clip's file ("/media/<id>").
    pub src: String,
    pub poster: String,
    pub caption: String,
    pub at: i64,
    pub viewed: bool,
    pub mine: bool,
    /// Sealed, and this device has no key for it yet.
    pub waiting: bool,
    pub duration_ms: i64,
    /// The update's sealed meta as JSON (font, ink, decor, words, sticker...), as the website reads it.
    pub meta: String,
    /// "close" for close friends, "group" or "channel" for one of those; empty for the status privacy.
    pub audience: String,
}

#[derive(uniffi::Enum, Clone, Debug)]
pub enum EngineEvent {
    /// The chat list should be read again.
    ChatsChanged,
    /// A chat's messages changed.
    MessagesChanged { chat_id: String },
    Typing { chat_id: String, user_id: String, kind: Option<String> },
    /// The live connection came up or went down.
    Connection { online: bool },
    /// The account's own profile or settings changed.
    MeChanged,
    /// The session ended (signed out elsewhere, or ran out): show the sign-in screen.
    SignedOut,
    /// Something happened in a one-to-one call (lib/protocol.ts CallEvent), as JSON. A "signal" comes opened: its `payload` is
    /// the offer, answer, candidate or note the other device sealed, and a "ring" carries `from` (the caller) and `media`.
    Call { json: String },
    /// A group call event (lib/protocol.ts GroupEvent) as JSON; a mesh signal arrives opened ({kind: "signal", callId, from,
    /// payload: {kind: "offer"|"answer", sdp}}).
    Group { json: String },
    /// How far a message's files have gone up, 0 to 1 (`sent` of `total` bytes), while it sends.
    Upload { message_id: String, sent: u64, total: u64 },
    /// Linking a device (lib/server/device-link.ts LinkEvent) as JSON: {kind: "claimed"|"linked"|"closed", id, device, at, reason}.
    Link { json: String },
}

/// A call placed: its id, and whether it rings ("ringing"), waits for the other person to come online ("waiting"), or can't
/// go through ("unavailable", "busy", "screen").
#[derive(uniffi::Record, Clone, Debug)]
pub struct CallStart {
    pub call_id: String,
    pub status: String,
}

#[derive(uniffi::Enum, Clone, Debug)]
pub enum SignInOutcome {
    Done,
    /// The account has two-step verification: ask for the 6-digit code and sign in again with it.
    NeedsCode,
}

#[derive(uniffi::Error, thiserror::Error, Debug, Clone)]
pub enum EngineError {
    /// A failure with the server's (or the engine's) code, such as "auth.mismatch", "e2e.noDevices" or "network".
    #[error("{code}")]
    Failed { code: String },
}

impl EngineError {
    pub fn code(code: &str) -> EngineError {
        EngineError::Failed { code: code.to_string() }
    }
}

/// One answer of a poll, with how it stands.
#[derive(uniffi::Record, Clone, Debug)]
pub struct PollOption {
    pub text: String,
    pub count: u32,
    pub mine: bool,
    /// Who chose it (empty when the poll hides voters).
    pub voter_ids: Vec<String>,
}

/// A poll as this device opened it: its question and options sealed in the message, each vote opened with the poll's key.
#[derive(uniffi::Record, Clone, Debug)]
pub struct PollView {
    pub question: String,
    pub multi: bool,
    pub options: Vec<PollOption>,
    /// How many people have voted.
    pub voters: u32,
    /// Past its end time (ms since 1970, 0 for none): no more votes.
    pub ended: bool,
    /// A quiz's right answer (an index into options), or -1.
    pub quiz_answer: i32,
}

/// Someone in a group, and whether they run it.
#[derive(uniffi::Record, Clone, Debug)]
pub struct Member {
    pub person: Person,
    pub admin: bool,
    pub maker: bool,
}

/// A group as its info screen shows it: name and description opened with its key, and the people in it.
#[derive(uniffi::Record, Clone, Debug)]
pub struct GroupInfo {
    pub name: String,
    pub description: String,
    pub members: Vec<Member>,
    pub i_am_admin: bool,
    pub encrypted: bool,
}

/// An event in a chat, opened: what and when, and who answered what (each answer sealed with the event's key).
#[derive(uniffi::Record, Clone, Debug)]
pub struct EventView {
    pub title: String,
    pub starts_at: i64,
    /// 0 when it has no end time.
    pub ends_at: i64,
    pub place: String,
    pub details: String,
    pub going: Vec<String>,
    pub maybe: Vec<String>,
    pub not_going: Vec<String>,
    /// This person's answer: "yes", "maybe", "no" or "".
    pub mine: String,
}

/// One photo of an album being sent: already sized and encoded by the app, with its tiny preview.
#[derive(uniffi::Record, Clone, Debug)]
pub struct AlbumPhoto {
    pub bytes: Vec<u8>,
    pub mime: String,
    pub width: i32,
    pub height: i32,
    pub thumb: String,
    /// A video among them: its file on this phone ("" for a photo), `bytes` being its still; and how long it is, in seconds.
    #[uniffi(default = "")]
    pub clip_path: String,
    #[uniffi(default = 0.0)]
    pub duration: f64,
}

/// A community this person is in: its name (opened with its announcements' key when sealed), and its chats.
#[derive(uniffi::Record, Clone, Debug)]
pub struct CommunityRow {
    pub id: String,
    pub name: String,
    pub description: String,
    pub hue: i32,
    pub announcement_chat_id: String,
    /// Its groups this person is in, the announcements first.
    pub chat_ids: Vec<String>,
    pub admin: bool,
}
