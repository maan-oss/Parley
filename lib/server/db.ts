import { all, execLocked, run } from "./pg";
import { moveLegacyMedia } from "./blobs";
import { ipBind, isMark, isSealedAtRest, markOf, phoneColumns, phoneOf, sealAtRest, totpBind } from "./at-rest";
import { isIndianMobile } from "../session-policy";

// The key of the advisory lock that serializes schema changes across server processes ("parl" in ASCII).
const SCHEMA_LOCK = 0x7061726c;

// The schema of the Postgres database. A new database gets every table and column here; `migrate()` runs at start-up and
// does nothing when the tables already exist. Integers are BIGINT (timestamps are milliseconds). File bytes are not kept
// here any more: they live in files (lib/server/blobs.ts), and `data` stays empty for files stored that way.
export const SCHEMA = `
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    handle TEXT NOT NULL UNIQUE,
    phone TEXT UNIQUE,
    name TEXT NOT NULL,
    about TEXT NOT NULL DEFAULT '',
    hue BIGINT NOT NULL,
    password_hash TEXT NOT NULL,
    recovery_hash TEXT NOT NULL,
    totp_secret TEXT,
    totp_enabled BIGINT NOT NULL DEFAULT 0,
    last_seen BIGINT,
    created_at BIGINT NOT NULL,
    photo TEXT,
    banner TEXT,
    handle_changed_at BIGINT,
    lock_pin TEXT,
    lock_fails BIGINT NOT NULL DEFAULT 0,
    lock_retry_at BIGINT,
    languages TEXT NOT NULL DEFAULT '[]',
    interests TEXT NOT NULL DEFAULT '[]',
    area_label TEXT NOT NULL DEFAULT '',
    area_lat DOUBLE PRECISION,
    area_lng DOUBLE PRECISION,
    area_range BIGINT NOT NULL DEFAULT 10,
    meet_visibility TEXT NOT NULL DEFAULT 'everyone',
    totp_last_step BIGINT
  );
  CREATE INDEX IF NOT EXISTS users_photo ON users(photo) WHERE photo IS NOT NULL;
  CREATE INDEX IF NOT EXISTS users_banner ON users(banner) WHERE banner IS NOT NULL;

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    id TEXT NOT NULL UNIQUE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    device TEXT NOT NULL,
    created_at BIGINT NOT NULL,
    last_seen BIGINT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);
  -- Whether a session is a browser's or the app's (lib/session-policy.ts), and the SIM an app session is tied to.
  ALTER TABLE sessions ADD COLUMN IF NOT EXISTS kind TEXT NOT NULL DEFAULT 'web';
  ALTER TABLE sessions ADD COLUMN IF NOT EXISTS sim TEXT;
  -- When that SIM was last found in the phone, and since when it has been out of it (null while it is there).
  ALTER TABLE sessions ADD COLUMN IF NOT EXISTS sim_seen BIGINT;
  ALTER TABLE sessions ADD COLUMN IF NOT EXISTS sim_missing BIGINT;
  -- The address a session signed in from, kept while the device stays linked. Sign-in alerts use it to call out an address
  -- the account hasn't been seen on before. Sessions made before this have none.
  ALTER TABLE sessions ADD COLUMN IF NOT EXISTS ip TEXT;
  -- What its owner calls the device in Settings, Linked devices (sealed at rest); null until they name it.
  ALTER TABLE sessions ADD COLUMN IF NOT EXISTS name TEXT;
  -- Once, at the update that introduced the six-hour rule, nobody is signed out. Every session that was already there starts
  -- its clock now. A session from a phone stays the phone app's (90 days), since a phone's app and a phone's browser can't be
  -- told apart in the old rows; one from a computer becomes a browser's (six hours). The mark stops a second run.
  CREATE TABLE IF NOT EXISTS once_marks (name TEXT PRIMARY KEY, at BIGINT NOT NULL);
  DO $$
  BEGIN
    IF NOT EXISTS (SELECT 1 FROM once_marks WHERE name = 'session-lifetimes') THEN
      UPDATE sessions SET kind = 'app' WHERE device ~ ' on (Android|iPhone|iPad)$';
      UPDATE sessions SET created_at = (extract(epoch FROM now()) * 1000)::BIGINT;
      INSERT INTO once_marks (name, at) VALUES ('session-lifetimes', (extract(epoch FROM now()) * 1000)::BIGINT);
    END IF;
  END $$;

  CREATE TABLE IF NOT EXISTS docs (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    json TEXT NOT NULL,
    call_at BIGINT
  );

  -- One row per message in each person's copy (lib/server/docs.ts).
  CREATE TABLE IF NOT EXISTS messages (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    id TEXT NOT NULL,
    chat_id TEXT NOT NULL,
    created_at BIGINT NOT NULL,
    json TEXT NOT NULL,
    -- Insertion order, the tie-break for messages sent in the same millisecond (SQLite's rowid).
    seq BIGINT GENERATED ALWAYS AS IDENTITY,
    PRIMARY KEY (user_id, id)
  );
  CREATE INDEX IF NOT EXISTS messages_time ON messages(user_id, created_at);

  -- Delta sync (lib/server/sync.ts, lib/sync.ts). Every write of a message row, and every note of a removed one, takes the
  -- next number from message_rev, and docs.rev is the highest a person's copy has reached. A device that has seen rev N asks
  -- for what is above it. Rows written before this have no rev: a device always starts from a full load after them.
  CREATE SEQUENCE IF NOT EXISTS message_rev;
  ALTER TABLE messages ADD COLUMN IF NOT EXISTS rev BIGINT;
  CREATE INDEX IF NOT EXISTS messages_rev ON messages(user_id, rev) WHERE rev IS NOT NULL;
  ALTER TABLE docs ADD COLUMN IF NOT EXISTS rev BIGINT NOT NULL DEFAULT 0;
  -- Messages removed from a person's copy, kept 30 days (docs.ts pruneGone). An empty id: every message of the chat.
  CREATE TABLE IF NOT EXISTS message_gone (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    chat_id TEXT NOT NULL,
    id TEXT NOT NULL,
    rev BIGINT NOT NULL,
    at BIGINT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS message_gone_rev ON message_gone(user_id, rev);
  CREATE INDEX IF NOT EXISTS message_gone_at ON message_gone(at);
  -- When a row first took a pairwise envelope that is still there (lib/server/envelopes.ts clears it after
  -- PARLEY_ENVELOPE_KEEP_DAYS). Empty for a row with no envelope, a group message's stub, or a cleared one, so the index holds
  -- only the rows still to clear.
  ALTER TABLE messages ADD COLUMN IF NOT EXISTS sealed_at BIGINT;
  CREATE INDEX IF NOT EXISTS messages_sealed ON messages(sealed_at) WHERE sealed_at IS NOT NULL;
  -- Old messages put away in bundles in the blob store (lib/server/archive.ts): one row per bundle, with the chats it holds
  -- and the ids taken back out of it since. A chat cleared or left after a bundle was made has a cut, and its messages in the
  -- bundles made before then are skipped. archive_state says when a person's rows are next looked at.
  CREATE TABLE IF NOT EXISTS message_archive (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    first_at BIGINT NOT NULL,
    last_at BIGINT NOT NULL,
    count INTEGER NOT NULL,
    bytes INTEGER NOT NULL,
    chats TEXT[] NOT NULL,
    dropped TEXT[] NOT NULL DEFAULT '{}',
    created_at BIGINT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS message_archive_user ON message_archive(user_id, last_at);
  ALTER TABLE message_archive ADD COLUMN IF NOT EXISTS bloom BYTEA;
  CREATE TABLE IF NOT EXISTS message_archive_cuts (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    chat_id TEXT NOT NULL,
    at BIGINT NOT NULL,
    PRIMARY KEY (user_id, chat_id)
  );
  CREATE TABLE IF NOT EXISTS archive_state (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    next_at BIGINT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS media (
    id TEXT PRIMARY KEY,
    owner_id TEXT NOT NULL,
    mime TEXT NOT NULL,
    data BYTEA NOT NULL,
    created_at BIGINT NOT NULL
  );
  -- Bytes move to files (lib/server/blobs.ts): size is kept here, and data is cleared once the file is written.
  ALTER TABLE media ADD COLUMN IF NOT EXISTS size BIGINT NOT NULL DEFAULT 0;
  ALTER TABLE media ALTER COLUMN data DROP NOT NULL;
  -- When a file was last read (at most daily), and whether its bytes are in the cold bucket (lib/server/cold-media.ts).
  ALTER TABLE media ADD COLUMN IF NOT EXISTS read_at BIGINT;
  ALTER TABLE media ADD COLUMN IF NOT EXISTS cold BOOLEAN NOT NULL DEFAULT false;
  -- A person's own files, for their export and for deleting the account.
  CREATE INDEX IF NOT EXISTS media_owner ON media(owner_id);
  CREATE INDEX IF NOT EXISTS media_warm ON media ((GREATEST(created_at, COALESCE(read_at, 0)))) WHERE NOT cold;

  CREATE TABLE IF NOT EXISTS chats (
    id TEXT PRIMARY KEY,
    kind TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    hue BIGINT NOT NULL,
    community_id TEXT,
    created_by TEXT,
    created_at BIGINT NOT NULL,
    photo TEXT,
    perm_edit TEXT NOT NULL DEFAULT 'admins',
    advanced_privacy BIGINT NOT NULL DEFAULT 0,
    join_approval BIGINT NOT NULL DEFAULT 0,
    perm_send TEXT NOT NULL DEFAULT 'all',
    perm_add TEXT NOT NULL DEFAULT 'all'
  );
  CREATE INDEX IF NOT EXISTS chats_photo ON chats(photo) WHERE photo IS NOT NULL;
  -- End-to-end encrypted groups (lib/e2e/group.ts): the name and description sealed under the group's key. Null for a
  -- legacy group, which keeps its plain name and description.
  ALTER TABLE chats ADD COLUMN IF NOT EXISTS name_cipher TEXT;
  ALTER TABLE chats ADD COLUMN IF NOT EXISTS description_cipher TEXT;
  -- Who may set member tags: 'all' (each member their own, admins anyone's) or 'admins' (lib/groups.ts).
  ALTER TABLE chats ADD COLUMN IF NOT EXISTS perm_tags TEXT NOT NULL DEFAULT 'all';
  -- Who may share messages forwarded many times: 'all' or 'admins' (lib/groups.ts, lib/forwarding.ts).
  ALTER TABLE chats ADD COLUMN IF NOT EXISTS perm_viral TEXT NOT NULL DEFAULT 'all';
  -- Slow mode: seconds a member waits between messages in a group (0 is off; admins are never held back).
  ALTER TABLE chats ADD COLUMN IF NOT EXISTS slow_seconds BIGINT NOT NULL DEFAULT 0;
  -- When each member last sent in a slow group (the one row per member and group that a send claims, engine.ts claimSlowSlot).
  CREATE TABLE IF NOT EXISTS slow_sends (
    chat_id TEXT NOT NULL REFERENCES chats(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    at BIGINT NOT NULL,
    PRIMARY KEY (chat_id, user_id)
  );

  CREATE TABLE IF NOT EXISTS chat_members (
    chat_id TEXT NOT NULL REFERENCES chats(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role TEXT NOT NULL DEFAULT 'member',
    joined_at BIGINT NOT NULL,
    -- Insertion order. Members who joined in the same millisecond keep the order they were added in (the heir to an admin's
    -- place is the longest-standing one), as SQLite's rowid did.
    seq BIGINT GENERATED ALWAYS AS IDENTITY,
    PRIMARY KEY (chat_id, user_id)
  );
  CREATE INDEX IF NOT EXISTS chat_members_user ON chat_members(user_id);
  -- The group's key for each member, as an envelope to that member's devices (null until a member has it), and the
  -- person who sealed it (lib/server/engine.ts, grantGroupKey).
  ALTER TABLE chat_members ADD COLUMN IF NOT EXISTS key_envelope TEXT;
  ALTER TABLE chat_members ADD COLUMN IF NOT EXISTS key_from TEXT;
  -- A chat this member hasn't decided about yet (lib/server/screening.ts): 'request' for a one-to-one chat someone outside
  -- their contacts started, 'group' for a group someone outside their contacts added them to. Null once they accept,
  -- reply or stay, and for everything made before screening existed. screen_by is who started or added, screen_at when;
  -- once the member says yes, screen_at keeps when they did (contacts.ts, knownBefore: a call's screen-share warning).
  -- A supervised teen's membership can also be 'held' (a chat someone new started, waiting for the parent's yes, which the
  -- teen isn't sent) or 'declined' (the parent said no; nothing more reaches the teen there). See lib/server/family.ts.
  ALTER TABLE chat_members ADD COLUMN IF NOT EXISTS screen TEXT;
  ALTER TABLE chat_members ADD COLUMN IF NOT EXISTS screen_by TEXT;
  ALTER TABLE chat_members ADD COLUMN IF NOT EXISTS screen_at BIGINT;
  CREATE INDEX IF NOT EXISTS chat_members_screened ON chat_members(user_id) WHERE screen IS NOT NULL;
  -- A member's tag in an encrypted group ("Treasurer"), sealed under the group's key by a browser; null for none. Goes with
  -- the row when they leave.
  ALTER TABLE chat_members ADD COLUMN IF NOT EXISTS tag TEXT;

  -- Recent messages shared with people just added to a group (lib/server/member-share.ts). The browser of whoever added them
  -- seals the messages under a key of the share's own (batch), and that key to each new member's devices (key_cipher). The
  -- server only relays them: each device named in a target's row takes the share once, and the row goes when all have.
  CREATE TABLE IF NOT EXISTS group_shares (
    id TEXT PRIMARY KEY,
    chat_id TEXT NOT NULL REFERENCES chats(id) ON DELETE CASCADE,
    from_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    batch TEXT NOT NULL,
    ids TEXT NOT NULL,
    created_at BIGINT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS group_share_targets (
    share_id TEXT NOT NULL REFERENCES group_shares(id) ON DELETE CASCADE,
    to_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    key_cipher TEXT NOT NULL,
    devices TEXT NOT NULL,
    PRIMARY KEY (share_id, to_id)
  );
  CREATE INDEX IF NOT EXISTS group_share_targets_to ON group_share_targets(to_id);

  CREATE TABLE IF NOT EXISTS invites (
    chat_id TEXT PRIMARY KEY REFERENCES chats(id) ON DELETE CASCADE,
    token TEXT NOT NULL UNIQUE,
    created_at BIGINT NOT NULL
  );
  -- An encrypted group's invite link: the group's key sealed under the link's key (the fragment), and the link's key sealed
  -- under the group's key, so any member can show the link again. Null for a legacy group's link.
  ALTER TABLE invites ADD COLUMN IF NOT EXISTS key_cipher TEXT;
  ALTER TABLE invites ADD COLUMN IF NOT EXISTS link_cipher TEXT;

  CREATE TABLE IF NOT EXISTS communities (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    hue BIGINT NOT NULL,
    announcement_chat_id TEXT NOT NULL,
    created_by TEXT NOT NULL,
    created_at BIGINT NOT NULL
  );

  -- People who asked to join a group that approves new members (their invite link led here), until an admin decides.
  CREATE TABLE IF NOT EXISTS join_requests (
    chat_id TEXT NOT NULL REFERENCES chats(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    requested_at BIGINT NOT NULL,
    PRIMARY KEY (chat_id, user_id)
  );

  CREATE TABLE IF NOT EXISTS blocks (
    user_id TEXT NOT NULL,
    blocked_id TEXT NOT NULL,
    PRIMARY KEY (user_id, blocked_id)
  );
  -- Who has blocked someone, asked for every list of people they are shown.
  CREATE INDEX IF NOT EXISTS blocks_blocked ON blocks(blocked_id);

  -- One row per browser endpoint and account: a browser with more than one account signed in (lib/server/wallet.ts) has one
  -- endpoint, kept for each account that wants its alerts. Tables made before that were keyed by the endpoint alone; the block
  -- after native_push below moves them to this key.
  CREATE TABLE IF NOT EXISTS push_subscriptions (
    endpoint TEXT NOT NULL,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
    p256dh TEXT NOT NULL,
    auth TEXT NOT NULL,
    created_at BIGINT NOT NULL,
    PRIMARY KEY (endpoint, user_id)
  );
  CREATE INDEX IF NOT EXISTS push_user ON push_subscriptions(user_id);

  CREATE TABLE IF NOT EXISTS reports (
    id TEXT PRIMARY KEY,
    chat_id TEXT NOT NULL,
    reporter_id TEXT NOT NULL,
    at BIGINT NOT NULL
  );

  -- One-to-one chats someone started with a person who didn't have them as a contact (a message request), and what that
  -- person did about it: wrote back or accepted, blocked them, reported them. What the warnings about a sender say comes from
  -- these rows only (lib/server/outreach.ts). Rows go after 60 days.
  -- What sign-up asked of a closed account with an Indian number, sealed, for 180 days (lib/server/closed-accounts.ts).
  CREATE TABLE IF NOT EXISTS closed_accounts (id TEXT PRIMARY KEY, record TEXT NOT NULL, closed_at BIGINT NOT NULL);
  CREATE TABLE IF NOT EXISTS outreach (
    sender_id TEXT NOT NULL,
    recipient_id TEXT NOT NULL,
    at BIGINT NOT NULL,
    answered_at BIGINT,
    blocked_at BIGINT,
    reported_at BIGINT,
    PRIMARY KEY (sender_id, recipient_id)
  );
  CREATE INDEX IF NOT EXISTS outreach_at ON outreach(at);

  -- Websites people reported as scams from the Parley browser (lib/server/link-view.ts). One row a person a website; three
  -- people within 90 days and everyone opening a link to it is warned.
  CREATE TABLE IF NOT EXISTS link_reports (
    site TEXT NOT NULL,
    reporter_id TEXT NOT NULL,
    at BIGINT NOT NULL,
    PRIMARY KEY (site, reporter_id)
  );

  CREATE TABLE IF NOT EXISTS config (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
  -- This database's name for delta sync cursors (lib/server/sync.ts): a cursor from another database, or from before it was
  -- made again, doesn't carry it, and its device loads everything again.
  INSERT INTO config (key, value) SELECT 'sync_epoch', substr(md5(random()::text || clock_timestamp()::text), 1, 12) ON CONFLICT (key) DO NOTHING;

  CREATE TABLE IF NOT EXISTS contacts (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    contact_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at BIGINT NOT NULL,
    PRIMARY KEY (user_id, contact_id)
  );
  CREATE INDEX IF NOT EXISTS contacts_contact ON contacts(contact_id);
  -- People a person deleted from their contacts (Chat info → Delete contact): no shared chat makes them a contact again until
  -- they are added back (lib/server/contacts.ts).
  CREATE TABLE IF NOT EXISTS contact_removals (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    contact_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    at BIGINT NOT NULL,
    PRIMARY KEY (user_id, contact_id)
  );
  CREATE INDEX IF NOT EXISTS contact_removals_contact ON contact_removals(contact_id);
  -- How the contact was made: 'call' when placing (or answering) a call made it, null otherwise. The warning before sharing a
  -- screen leaves out the contact a call made as it was placed (lib/server/contacts.ts, knownBefore).
  ALTER TABLE contacts ADD COLUMN IF NOT EXISTS via TEXT;

  -- "Say hi" requests. Pending until the recipient answers; the note is the first line of the chat if accepted.
  CREATE TABLE IF NOT EXISTS connections (
    id TEXT PRIMARY KEY,
    from_id TEXT NOT NULL,
    to_id TEXT NOT NULL,
    note TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'pending',
    created_at BIGINT NOT NULL,
    updated_at BIGINT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS connections_to ON connections (to_id, status);
  CREATE INDEX IF NOT EXISTS connections_from ON connections (from_id, status);

  -- "Not now": a suggestion left out of someone's Meet people until this time.
  CREATE TABLE IF NOT EXISTS meet_hidden (
    user_id TEXT NOT NULL,
    other_id TEXT NOT NULL,
    until BIGINT NOT NULL,
    PRIMARY KEY (user_id, other_id)
  );

  -- Machine translations, shared between everyone who asks for the same message in the same language.
  CREATE TABLE IF NOT EXISTS translations (
    message_id TEXT NOT NULL,
    target TEXT NOT NULL,
    text TEXT NOT NULL,
    source TEXT NOT NULL,
    created_at BIGINT NOT NULL,
    PRIMARY KEY (message_id, target)
  );

  -- Status updates, who has seen them and who reacted (lib/server/statuses.ts).
  CREATE TABLE IF NOT EXISTS statuses (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    kind TEXT NOT NULL,
    body TEXT NOT NULL,
    bg TEXT NOT NULL,
    meta TEXT NOT NULL DEFAULT '{}',
    media TEXT,
    poster TEXT,
    created_at BIGINT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS statuses_user ON statuses(user_id, created_at);
  CREATE INDEX IF NOT EXISTS statuses_media ON statuses(media) WHERE media IS NOT NULL;
  CREATE INDEX IF NOT EXISTS statuses_poster ON statuses(poster) WHERE poster IS NOT NULL;
  -- An encrypted update's content, sealed under its own key (lib/e2e/flow.ts). Null for an update from before that.
  ALTER TABLE statuses ADD COLUMN IF NOT EXISTS cipher TEXT;

  -- The key of an encrypted update, for each person who may see it: an envelope trimmed to that person's devices.
  CREATE TABLE IF NOT EXISTS status_envelopes (
    status_id TEXT NOT NULL REFERENCES statuses(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    envelope TEXT NOT NULL,
    PRIMARY KEY (status_id, user_id)
  );
  CREATE INDEX IF NOT EXISTS status_envelopes_user ON status_envelopes(user_id);

  CREATE TABLE IF NOT EXISTS status_views (
    status_id TEXT NOT NULL REFERENCES statuses(id) ON DELETE CASCADE,
    viewer_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    at BIGINT NOT NULL,
    PRIMARY KEY (status_id, viewer_id)
  );

  CREATE TABLE IF NOT EXISTS status_reactions (
    status_id TEXT NOT NULL REFERENCES statuses(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    emoji TEXT NOT NULL,
    at BIGINT NOT NULL,
    PRIMARY KEY (status_id, user_id)
  );

  -- Votes on a status update's poll sticker (lib/e2e/status-poll.ts): the vote sealed to the poll, for the owner, and the voter's
  -- own pick sealed under the update's key, for the voter. The server reads neither.
  CREATE TABLE IF NOT EXISTS status_votes (
    status_id TEXT NOT NULL REFERENCES statuses(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    cipher TEXT NOT NULL,
    self TEXT NOT NULL,
    at BIGINT NOT NULL,
    PRIMARY KEY (status_id, user_id)
  );

  -- Who an update is for: 'rule' (the owner's status privacy, as it is at any moment) or 'close' (their close friends list),
  -- or 'group' / 'channel' with scope_id set to that group's chat id or that channel's id: its members or followers.
  -- Updates from before close friends are all 'rule'.
  ALTER TABLE statuses ADD COLUMN IF NOT EXISTS audience TEXT NOT NULL DEFAULT 'rule';
  ALTER TABLE statuses ADD COLUMN IF NOT EXISTS scope_id TEXT;
  CREATE INDEX IF NOT EXISTS statuses_scope ON statuses(scope_id) WHERE scope_id IS NOT NULL;
  -- The file of the music that plays with an update, kept with it so it goes when the update goes (lib/server/statuses.ts).
  ALTER TABLE statuses ADD COLUMN IF NOT EXISTS music TEXT;
  CREATE INDEX IF NOT EXISTS statuses_music ON statuses(music) WHERE music IS NOT NULL;
  -- A view kept quiet: the viewer's read receipts were off, so the owner isn't shown it.
  ALTER TABLE status_views ADD COLUMN IF NOT EXISTS quiet BOOLEAN NOT NULL DEFAULT false;

  -- Status updates booked to be shared later (lib/server/scheduled-statuses.ts). The update is sealed by the browser when it is
  -- booked: status holds its sealed content and the envelope of its key, never its words. own_envelope is the owner's own
  -- copy of that key, so their other devices can show what is waiting. notes lists the scheduled messages (in
  -- scheduled_messages) that tell the people it mentions, which move and go with it. The update's files are media and
  -- poster, kept for the owner alone until it is shared.
  CREATE TABLE IF NOT EXISTS scheduled_statuses (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status_id TEXT NOT NULL UNIQUE,
    send_at BIGINT NOT NULL,
    audience TEXT NOT NULL DEFAULT 'rule',
    status TEXT NOT NULL,
    own_envelope TEXT NOT NULL,
    notes TEXT NOT NULL DEFAULT '[]',
    media TEXT,
    poster TEXT,
    failed TEXT,
    claimed_until BIGINT,
    created_at BIGINT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS scheduled_statuses_due ON scheduled_statuses(send_at);
  CREATE INDEX IF NOT EXISTS scheduled_statuses_user ON scheduled_statuses(user_id, send_at);
  CREATE INDEX IF NOT EXISTS scheduled_statuses_media ON scheduled_statuses(media) WHERE media IS NOT NULL;
  ALTER TABLE scheduled_statuses ADD COLUMN IF NOT EXISTS music TEXT;

  -- View once photos and videos (lib/server/view-once.ts): which file belongs to which message, and who has opened it.
  CREATE TABLE IF NOT EXISTS view_once (
    media_id TEXT PRIMARY KEY,
    message_id TEXT NOT NULL UNIQUE,
    chat_id TEXT NOT NULL,
    sender_id TEXT NOT NULL,
    created_at BIGINT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS view_once_opens (
    message_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    opened_at BIGINT NOT NULL,
    served_at BIGINT,
    PRIMARY KEY (message_id, user_id)
  );

  -- Link previews (lib/server/link-preview.ts): what a page's card held, kept for a day per address.
  CREATE TABLE IF NOT EXISTS link_previews (
    url TEXT PRIMARY KEY,
    data TEXT NOT NULL,
    fetched_at BIGINT NOT NULL
  );

  -- Call links (lib/server/call-links.ts): only a hash of each link's token is kept.
  CREATE TABLE IF NOT EXISTS call_links (
    id TEXT PRIMARY KEY,
    token_hash TEXT NOT NULL UNIQUE,
    creator_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    media TEXT NOT NULL,
    created_at BIGINT NOT NULL,
    expires_at BIGINT NOT NULL,
    ended_at BIGINT
  );
  CREATE INDEX IF NOT EXISTS call_links_creator ON call_links(creator_id);
  -- "Require approval to join": people who open the link wait until its maker lets them in.
  ALTER TABLE call_links ADD COLUMN IF NOT EXISTS approval BOOLEAN NOT NULL DEFAULT FALSE;
  -- A call link made for a call at a set time (Schedule): when the call starts. Null for a link to use any time it works.
  ALTER TABLE call_links ADD COLUMN IF NOT EXISTS starts_at BIGINT;

  -- Someone without an account writing to a contact link's owner (lib/server/guests.ts, guest chats): the one chat they have.
  CREATE TABLE IF NOT EXISTS chat_link_guests (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    chat_id TEXT NOT NULL,
    created_at BIGINT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS call_link_guests (
    link_id TEXT NOT NULL REFERENCES call_links(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    joined_at BIGINT NOT NULL,
    PRIMARY KEY (link_id, user_id)
  );

  -- Plans (lib/server/plans.ts): a plan anyone with its link can open (app/plan/[id]). The plan and every answer to it are
  -- sealed in the browser with a key that is only in the link (after the #), so these rows hold text the server can't read.
  -- An answer from someone signed in carries their account (user_id), so it goes when they delete it; a guest's is kept
  -- under a hash of a token only their browser has.
  CREATE TABLE IF NOT EXISTS plans (
    id TEXT PRIMARY KEY,
    creator_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    body TEXT NOT NULL,
    version BIGINT NOT NULL DEFAULT 1,
    created_at BIGINT NOT NULL,
    updated_at BIGINT NOT NULL,
    expires_at BIGINT NOT NULL,
    cancelled_at BIGINT
  );
  CREATE INDEX IF NOT EXISTS plans_creator ON plans(creator_id, created_at);
  CREATE INDEX IF NOT EXISTS plans_expires ON plans(expires_at);
  -- What a plan's link shows when it is pasted into another app (lib/plans.ts PlanLook): its background, and its name and
  -- time only when its maker chose to show them. Everything else stays sealed in body.
  ALTER TABLE plans ADD COLUMN IF NOT EXISTS look TEXT;
  CREATE TABLE IF NOT EXISTS plan_answers (
    plan_id TEXT NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
    responder TEXT NOT NULL,
    user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
    sealed TEXT NOT NULL,
    at BIGINT NOT NULL,
    PRIMARY KEY (plan_id, responder)
  );
  -- A plan whose maker approves its guests (approve): an answer from anyone else waits (waiting) until the maker lets it in, and
  -- is shown to nobody but the two of them.
  ALTER TABLE plans ADD COLUMN IF NOT EXISTS approve BOOLEAN NOT NULL DEFAULT false;
  ALTER TABLE plan_answers ADD COLUMN IF NOT EXISTS waiting BOOLEAN NOT NULL DEFAULT false;
  -- Browsers that asked to hear about a plan (an update, a new time, calling it off): their push subscription, and who they
  -- answered as. What they are told is sealed with the plan's key by its maker's browser; this server only passes it on.
  CREATE TABLE IF NOT EXISTS plan_watchers (
    plan_id TEXT NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
    endpoint TEXT NOT NULL,
    responder TEXT NOT NULL,
    p256dh TEXT NOT NULL,
    auth TEXT NOT NULL,
    lang TEXT NOT NULL DEFAULT 'en',
    created_at BIGINT NOT NULL,
    PRIMARY KEY (plan_id, endpoint)
  );
  -- Gifts sent from a plan (lib/plan-gifts.ts): each envelope sealed with the plan's key, and what its maker did with it (reply, sealed too).
  -- Read by nobody but whoever sent it and the plan's maker. They go with the plan.
  CREATE TABLE IF NOT EXISTS plan_gifts (
    plan_id TEXT NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
    id TEXT NOT NULL,
    responder TEXT NOT NULL,
    user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
    sealed TEXT NOT NULL,
    reply TEXT,
    at BIGINT NOT NULL,
    PRIMARY KEY (plan_id, id)
  );
  -- A plan's photos (lib/server/plans.ts): each one sealed with the plan's key in the browser that added it, kept as two blobs
  -- (the photo, and a small copy for the grid). They go with the plan.
  CREATE TABLE IF NOT EXISTS plan_photos (
    plan_id TEXT NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
    id TEXT NOT NULL,
    responder TEXT NOT NULL,
    bytes BIGINT NOT NULL,
    at BIGINT NOT NULL,
    PRIMARY KEY (plan_id, id)
  );

  -- Group boards (lib/server/boards.ts): one board per encrypted group, the notes, lists, links and dates its members keep at
  -- the top of the group. Each thing on it is sealed in a browser with the board's own key, which the members hold sealed under
  -- the group's key (key_cipher), and which a board link carries after the "#" when its admins open it to anyone with the link.
  -- The server keeps who added each thing and when, and text it can't read.
  CREATE TABLE IF NOT EXISTS boards (
    chat_id TEXT PRIMARY KEY REFERENCES chats(id) ON DELETE CASCADE,
    id TEXT NOT NULL UNIQUE,
    key_cipher TEXT NOT NULL,
    meta TEXT,
    open BOOLEAN NOT NULL DEFAULT false,
    version BIGINT NOT NULL DEFAULT 1,
    created_by TEXT,
    created_at BIGINT NOT NULL,
    updated_at BIGINT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS board_items (
    chat_id TEXT NOT NULL REFERENCES boards(chat_id) ON DELETE CASCADE,
    id TEXT NOT NULL,
    author_id TEXT NOT NULL,
    body TEXT NOT NULL,
    state TEXT,
    pinned_at BIGINT,
    created_at BIGINT NOT NULL,
    updated_at BIGINT NOT NULL,
    PRIMARY KEY (chat_id, id)
  );

  -- The one thing on a board a new member is pointed to first, and who has seen what is pinned to a board's top (only people who
  -- send read receipts are counted).
  ALTER TABLE boards ADD COLUMN IF NOT EXISTS start_item TEXT;
  CREATE TABLE IF NOT EXISTS board_seen (
    chat_id TEXT NOT NULL,
    item_id TEXT NOT NULL,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    at BIGINT NOT NULL,
    PRIMARY KEY (chat_id, item_id, user_id),
    FOREIGN KEY (chat_id, item_id) REFERENCES board_items(chat_id, id) ON DELETE CASCADE
  );

  -- Contact links (lib/server/contact-links.ts): each account's own link, /add/<token>, which its QR code holds. The token
  -- is kept as it is, so the owner can show the same code again; Reset replaces it, and the old one stops working.
  CREATE TABLE IF NOT EXISTS contact_links (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    token TEXT NOT NULL UNIQUE,
    created_at BIGINT NOT NULL
  );

  -- The same link in eight letters, for passing on (made the first time it is asked for; gone when the link is reset).
  ALTER TABLE contact_links ADD COLUMN IF NOT EXISTS short TEXT;
  CREATE UNIQUE INDEX IF NOT EXISTS contact_links_short ON contact_links(short) WHERE short IS NOT NULL;

  -- Short-lived contact codes (lib/server/contact-links.ts): the code on Settings → QR code's screen, good for two minutes
  -- and replaced as it runs out, so a photo of the screen stops working soon after. It opens the same card as the link.
  CREATE TABLE IF NOT EXISTS contact_codes (
    token TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at BIGINT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS contact_codes_user ON contact_codes (user_id, expires_at);

  -- Device links (lib/server/device-link.ts): a code shown on a signed-in browser that lets a new browser sign in once
  -- it is approved there. Codes, QR tokens and the new browser's secret are kept as hashes.
  CREATE TABLE IF NOT EXISTS device_links (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    code_hash TEXT NOT NULL,
    qr_hash TEXT NOT NULL UNIQUE,
    created_at BIGINT NOT NULL,
    expires_at BIGINT NOT NULL,
    state TEXT NOT NULL DEFAULT 'open',
    claim_hash TEXT UNIQUE,
    device TEXT,
    claimed_at BIGINT,
    decided_at BIGINT
  );
  CREATE INDEX IF NOT EXISTS device_links_code ON device_links(code_hash);

  -- End-to-end encryption (lib/server/e2e.ts). One device per signed-in browser; its public keys and the one-time keys
  -- other people's devices claim to start a session with it. The server holds no private keys.
  CREATE TABLE IF NOT EXISTS e2e_devices (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    session_id TEXT NOT NULL UNIQUE REFERENCES sessions(id) ON DELETE CASCADE,
    curve25519 TEXT NOT NULL,
    ed25519 TEXT NOT NULL,
    created_at BIGINT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS e2e_devices_user ON e2e_devices(user_id);
  -- Each device's post-quantum key (ML-KEM-1024), signed by the device (lib/server/e2e.ts, lib/e2e/pq.ts): its id, the key, the
  -- signature, and when it was set. Every device has one. A device registered before these columns existed is dropped here, once:
  -- its browser registers again the next time it opens, with the same keys and a post-quantum key, as it does after a sign-in.
  ALTER TABLE e2e_devices ADD COLUMN IF NOT EXISTS kem_id TEXT;
  ALTER TABLE e2e_devices ADD COLUMN IF NOT EXISTS kem_key TEXT;
  ALTER TABLE e2e_devices ADD COLUMN IF NOT EXISTS kem_sig TEXT;
  ALTER TABLE e2e_devices ADD COLUMN IF NOT EXISTS kem_at BIGINT;
  DELETE FROM e2e_devices WHERE kem_id IS NULL;

  -- Sender keys for groups (lib/server/sender-keys.ts, lib/e2e/sender-keys.ts). A group message is sealed once with the sending
  -- device's Megolm session for the group: group_messages keeps that one ciphertext, and each person's row in messages keeps
  -- only a stub ('{"v":2}'). group_sessions records each session (whose, for which chat, from which device) and
  -- group_session_devices the devices it was given to. group_keys holds each session's key sealed with Olm to one device, until
  -- that device takes it. The server never holds a session's key.
  CREATE TABLE IF NOT EXISTS group_messages (
    id TEXT PRIMARY KEY,
    chat_id TEXT NOT NULL,
    sender_id TEXT NOT NULL,
    device_id TEXT NOT NULL,
    session_id TEXT NOT NULL,
    cipher TEXT NOT NULL,
    created_at BIGINT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS group_messages_chat ON group_messages(chat_id);
  CREATE INDEX IF NOT EXISTS group_messages_time ON group_messages(created_at);
  CREATE TABLE IF NOT EXISTS group_sessions (
    id TEXT PRIMARY KEY,
    chat_id TEXT NOT NULL,
    sender_id TEXT NOT NULL,
    device_id TEXT NOT NULL,
    created_at BIGINT NOT NULL,
    messages BIGINT NOT NULL DEFAULT 0
  );
  CREATE INDEX IF NOT EXISTS group_sessions_time ON group_sessions(created_at);
  CREATE TABLE IF NOT EXISTS group_session_devices (
    session_id TEXT NOT NULL REFERENCES group_sessions(id) ON DELETE CASCADE,
    device_id TEXT NOT NULL,
    PRIMARY KEY (session_id, device_id)
  );
  -- The sweep of sealed copies no saved copy points to looks messages up by id.
  CREATE INDEX IF NOT EXISTS messages_id ON messages(id);

  CREATE TABLE IF NOT EXISTS e2e_keys (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    device_id TEXT NOT NULL REFERENCES e2e_devices(id) ON DELETE CASCADE,
    key_id TEXT NOT NULL,
    public_key TEXT NOT NULL,
    signature TEXT NOT NULL,
    fallback BIGINT NOT NULL DEFAULT 0,
    claimed_at BIGINT
  );
  CREATE INDEX IF NOT EXISTS e2e_keys_device ON e2e_keys(device_id, fallback, claimed_at);

  -- A group session's key waiting for one device (lib/server/sender-keys.ts): an Olm entry from the sending device. It goes
  -- when the device takes it, or with the device.
  CREATE TABLE IF NOT EXISTS group_keys (
    device_id TEXT NOT NULL REFERENCES e2e_devices(id) ON DELETE CASCADE,
    session_id TEXT NOT NULL,
    sender_id TEXT NOT NULL,
    sender_device TEXT NOT NULL,
    chat_id TEXT NOT NULL,
    entry TEXT NOT NULL,
    created_at BIGINT NOT NULL,
    PRIMARY KEY (device_id, session_id)
  );
  CREATE INDEX IF NOT EXISTS group_keys_time ON group_keys(created_at);

  -- Imported chats, kept for every device of the account (lib/server/vault.ts, lib/e2e/vault.ts). The server keeps only sealed
  -- bytes: a chat's document and each of its files are blobs under keys that name neither the chat nor the file. The key that
  -- opens them is sealed to each device in vault_keys. vault_roots says a vault exists, so one device creates it.
  CREATE TABLE IF NOT EXISTS vault_roots (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    device_id TEXT,
    created_at BIGINT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS vault_keys (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    device_id TEXT NOT NULL REFERENCES e2e_devices(id) ON DELETE CASCADE,
    cipher TEXT NOT NULL,
    from_device TEXT REFERENCES e2e_devices(id) ON DELETE CASCADE,
    created_at BIGINT NOT NULL,
    PRIMARY KEY (user_id, device_id)
  );
  CREATE TABLE IF NOT EXISTS vault_chats (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    rev BIGINT NOT NULL,
    size BIGINT NOT NULL,
    blob TEXT NOT NULL,
    updated_at BIGINT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS vault_chats_user ON vault_chats(user_id);
  CREATE TABLE IF NOT EXISTS vault_media (
    id TEXT PRIMARY KEY,
    chat_id TEXT NOT NULL REFERENCES vault_chats(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    size BIGINT NOT NULL,
    blob TEXT NOT NULL,
    created_at BIGINT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS vault_media_user ON vault_media(user_id);
  CREATE INDEX IF NOT EXISTS vault_media_chat ON vault_media(chat_id);

  -- Chat backup (lib/server/cloud-backup.ts, lib/e2e/cloud-backup.ts): one current backup per account, sealed in the browser.
  -- The server keeps the sealed parts as blobs ("bk-<id>.<n>") and only what isn't secret: sizes, times, the format, how the
  -- backup is protected (a recovery key or a passkey), the salts and the key check. A new backup stays 'pending' until every
  -- part is in, and the one before it is kept until then.
  CREATE TABLE IF NOT EXISTS backups (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    state TEXT NOT NULL,
    version BIGINT NOT NULL,
    mode TEXT NOT NULL,
    key_salt TEXT NOT NULL,
    key_check TEXT NOT NULL,
    prf_id TEXT,
    prf_salt TEXT,
    data_salt TEXT NOT NULL,
    compression TEXT NOT NULL,
    device_id TEXT,
    device TEXT NOT NULL,
    made_at BIGINT NOT NULL,
    created_at BIGINT NOT NULL,
    completed_at BIGINT,
    parts BIGINT NOT NULL DEFAULT 0,
    size BIGINT NOT NULL DEFAULT 0,
    touched_at BIGINT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS backups_user ON backups(user_id, state);
  CREATE TABLE IF NOT EXISTS backup_parts (
    backup_id TEXT NOT NULL REFERENCES backups(id) ON DELETE CASCADE,
    idx BIGINT NOT NULL,
    size BIGINT NOT NULL,
    PRIMARY KEY (backup_id, idx)
  );
  -- How often to back up, whether videos' keys go in, Wi-Fi only, and which device makes the backups.
  CREATE TABLE IF NOT EXISTS backup_settings (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    frequency TEXT NOT NULL,
    videos BIGINT NOT NULL,
    wifi_only BIGINT NOT NULL,
    device_id TEXT,
    updated_at BIGINT NOT NULL
  );

  -- Files in parts (lib/server/uploads.ts, lib/e2e/chunks.ts). A file's media row holds no bytes; media_chunks says how many
  -- parts it takes and whether it is finished, and media_parts holds each part as it was sealed.
  CREATE TABLE IF NOT EXISTS media_chunks (
    media_id TEXT PRIMARY KEY REFERENCES media(id) ON DELETE CASCADE,
    owner_id TEXT NOT NULL,
    format BIGINT NOT NULL,
    size BIGINT NOT NULL,
    parts BIGINT NOT NULL,
    complete BIGINT NOT NULL DEFAULT 0,
    created_at BIGINT NOT NULL,
    touched_at BIGINT NOT NULL DEFAULT 0
  );
  -- An account's files on their way, and those started in the last day, are summed when it starts another
  -- (lib/server/uploads.ts, startChunked).
  CREATE INDEX IF NOT EXISTS media_chunks_owner ON media_chunks(owner_id, created_at);

  CREATE TABLE IF NOT EXISTS media_parts (
    media_id TEXT NOT NULL REFERENCES media(id) ON DELETE CASCADE,
    idx BIGINT NOT NULL,
    data BYTEA NOT NULL,
    PRIMARY KEY (media_id, idx)
  );
  ALTER TABLE media_parts ADD COLUMN IF NOT EXISTS size BIGINT NOT NULL DEFAULT 0;
  ALTER TABLE media_parts ALTER COLUMN data DROP NOT NULL;
  -- Files kept for a time, then fetched back from a device that has them (lib/server/file-supply.ts). A message's file says so
  -- when it starts (purpose); each part's hash is kept, so a part sent back is checked against the one first sent. A file
  -- whose bytes have gone keeps its rows, with when they went (gone_at). Who is waiting for one, and which parts are back.
  ALTER TABLE media ADD COLUMN IF NOT EXISTS purpose TEXT;
  ALTER TABLE media ADD COLUMN IF NOT EXISTS gone_at BIGINT;
  -- When a device let its own copy go and counts on the server's (holdFiles): such a file is never taken off the server.
  ALTER TABLE media ADD COLUMN IF NOT EXISTS held_at BIGINT;
  ALTER TABLE media_parts ADD COLUMN IF NOT EXISTS sha256 TEXT;
  CREATE INDEX IF NOT EXISTS media_expiring ON media ((GREATEST(created_at, COALESCE(read_at, 0)))) WHERE purpose = 'message' AND gone_at IS NULL;
  CREATE TABLE IF NOT EXISTS media_wanted (
    media_id TEXT NOT NULL REFERENCES media(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    chat_id TEXT NOT NULL,
    at BIGINT NOT NULL,
    PRIMARY KEY (media_id, user_id)
  );
  CREATE INDEX IF NOT EXISTS media_wanted_chat ON media_wanted(chat_id);
  CREATE TABLE IF NOT EXISTS media_back (
    media_id TEXT NOT NULL REFERENCES media(id) ON DELETE CASCADE,
    idx BIGINT NOT NULL,
    PRIMARY KEY (media_id, idx)
  );

  -- Native app push tokens (lib/server/native-push.ts): one row per app install that signed in, tied to its session.
  -- One row per app install's token and account, as push_subscriptions above.
  CREATE TABLE IF NOT EXISTS native_push (
    token TEXT NOT NULL,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
    platform TEXT NOT NULL,
    created_at BIGINT NOT NULL,
    PRIMARY KEY (token, user_id)
  );
  CREATE INDEX IF NOT EXISTS native_push_user ON native_push(user_id);
  -- The install's own key, which its alerts' words are sealed with (lib/server/native-push.ts). Null for an install from before.
  ALTER TABLE native_push ADD COLUMN IF NOT EXISTS seal_key TEXT;
  -- What the install's build of the app can do with a push (lib/server/native-push.ts, stopRing): 0 for one from before.
  ALTER TABLE native_push ADD COLUMN IF NOT EXISTS level INTEGER NOT NULL DEFAULT 0;

  -- push_subscriptions and native_push made keyed by the endpoint (or token) alone move to the key above, keeping every row.
  -- Checked again under the table's lock, so two servers starting at once move it once.
  DO $$
  DECLARE
    t TEXT;
    k TEXT;
    pk TEXT;
  BEGIN
    FOREACH t IN ARRAY ARRAY['push_subscriptions', 'native_push'] LOOP
      k := CASE WHEN t = 'push_subscriptions' THEN 'endpoint' ELSE 'token' END;
      IF (SELECT array_length(conkey, 1) FROM pg_constraint WHERE conrelid = t::regclass AND contype = 'p') = 1 THEN
        EXECUTE format('LOCK TABLE %I IN ACCESS EXCLUSIVE MODE', t);
        SELECT conname INTO pk FROM pg_constraint WHERE conrelid = t::regclass AND contype = 'p' AND array_length(conkey, 1) = 1;
        IF pk IS NOT NULL THEN
          EXECUTE format('ALTER TABLE %I DROP CONSTRAINT %I, ADD PRIMARY KEY (%I, user_id)', t, pk, k);
        END IF;
      END IF;
    END LOOP;
  END $$;

  -- Earlier messages for a new device (lib/server/history.ts).
  CREATE TABLE IF NOT EXISTS history_requests (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    device_id TEXT NOT NULL,
    label TEXT NOT NULL,
    created_at BIGINT NOT NULL,
    expires_at BIGINT NOT NULL,
    state TEXT NOT NULL DEFAULT 'open',
    approver_device TEXT
  );
  CREATE INDEX IF NOT EXISTS history_requests_user ON history_requests(user_id, state);
  -- How far back the new device asked for (ms since 1970; 0 for everything): the device sharing leaves out anything older.
  ALTER TABLE history_requests ADD COLUMN IF NOT EXISTS since BIGINT NOT NULL DEFAULT 0;
  -- The chats the new device picked (a JSON list of their ids); null for all of them.
  ALTER TABLE history_requests ADD COLUMN IF NOT EXISTS chats TEXT;

  CREATE TABLE IF NOT EXISTS history_batches (
    request_id TEXT NOT NULL REFERENCES history_requests(id) ON DELETE CASCADE,
    seq BIGINT NOT NULL,
    cipher TEXT NOT NULL,
    PRIMARY KEY (request_id, seq)
  );

  CREATE TABLE IF NOT EXISTS resends (
    id TEXT PRIMARY KEY,
    requester_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    device_id TEXT NOT NULL,
    message_id TEXT NOT NULL,
    sender_id TEXT NOT NULL,
    state TEXT NOT NULL DEFAULT 'open',
    cipher TEXT,
    created_at BIGINT NOT NULL,
    expires_at BIGINT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS resends_sender ON resends(sender_id, state);
  CREATE INDEX IF NOT EXISTS resends_requester ON resends(requester_id, state);

  CREATE TABLE IF NOT EXISTS passkeys (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    public_key TEXT NOT NULL,
    counter BIGINT NOT NULL,
    transports TEXT NOT NULL DEFAULT '[]',
    name TEXT NOT NULL,
    created_at BIGINT NOT NULL,
    last_used_at BIGINT
  );
  CREATE INDEX IF NOT EXISTS passkeys_user ON passkeys(user_id);

  CREATE TABLE IF NOT EXISTS webauthn_challenges (
    challenge TEXT PRIMARY KEY,
    purpose TEXT NOT NULL,
    user_id TEXT,
    expires_at BIGINT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS scheduled_messages (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    chat_id TEXT NOT NULL,
    message_id TEXT NOT NULL UNIQUE,
    send_at BIGINT NOT NULL,
    op TEXT NOT NULL,
    failed TEXT,
    created_at BIGINT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS scheduled_messages_due ON scheduled_messages(send_at);
  CREATE INDEX IF NOT EXISTS scheduled_messages_user ON scheduled_messages(user_id, chat_id);
  -- A machine that is sending a scheduled message holds it until this time, so no other machine sends it too.
  ALTER TABLE scheduled_messages ADD COLUMN IF NOT EXISTS claimed_until BIGINT;
  -- A repeating message (lib/repeat.ts): its rule and first time, and the latest time sealed so far. Its times wait in
  -- scheduled_messages, each sealed on its own by the device that booked it, which seals more as they go (series).
  CREATE TABLE IF NOT EXISTS scheduled_series (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    chat_id TEXT NOT NULL,
    repeat TEXT NOT NULL,
    anchor_at BIGINT NOT NULL,
    last_at BIGINT NOT NULL,
    last_message_id TEXT NOT NULL,
    created_at BIGINT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS scheduled_series_user ON scheduled_series(user_id);
  ALTER TABLE scheduled_messages ADD COLUMN IF NOT EXISTS series TEXT;
  CREATE INDEX IF NOT EXISTS scheduled_messages_series ON scheduled_messages(series) WHERE series IS NOT NULL;

  -- Scheduled-call reminders already sent, one row each, so one machine sends each reminder.
  CREATE TABLE IF NOT EXISTS call_reminders (key TEXT PRIMARY KEY, sent_at BIGINT NOT NULL);
  CREATE INDEX IF NOT EXISTS call_reminders_sent ON call_reminders(sent_at);

  -- Sign-in and link-code attempt counts (lib/server/security.ts), kept across restarts.
  CREATE TABLE IF NOT EXISTS attempts (
    key TEXT PRIMARY KEY,
    count BIGINT NOT NULL,
    reset_at BIGINT NOT NULL
  );

  -- What people tell the Parley team (components/parley/feedback.tsx). Never any message text.
  CREATE TABLE IF NOT EXISTS feedback (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    kind TEXT NOT NULL,
    category TEXT,
    body TEXT NOT NULL DEFAULT '',
    chat_id TEXT,
    context TEXT NOT NULL DEFAULT '{}',
    created_at BIGINT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS feedback_time ON feedback(kind, created_at);

  -- Channels (lib/server/channels.ts): one-way feeds that people follow. A post is read by the server, so it is not
  -- end-to-end encrypted, as a chat is. visibility: 'discoverable' (listed in Discover) or 'link' (found by its link only).
  CREATE TABLE IF NOT EXISTS channels (
    id TEXT PRIMARY KEY,
    owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    visibility TEXT NOT NULL DEFAULT 'discoverable',
    hue BIGINT NOT NULL,
    created_at BIGINT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS channels_owner ON channels(owner_id);
  -- Parley's own channel (its updates), set by hand on the server: shown first in Discover, with the app's mark beside its name.
  ALTER TABLE channels ADD COLUMN IF NOT EXISTS official BOOLEAN NOT NULL DEFAULT FALSE;
  -- Sign in with Google or Apple (lib/server/phone-proof.ts identityFromProof): which Google or Apple account opens which
  -- Parley account. The provider's own id for the person, never their email.
  CREATE TABLE IF NOT EXISTS sign_in_links (
    provider TEXT NOT NULL,
    subject TEXT NOT NULL,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at BIGINT NOT NULL,
    PRIMARY KEY (provider, subject)
  );
  CREATE INDEX IF NOT EXISTS sign_in_links_user ON sign_in_links(user_id);
  CREATE INDEX IF NOT EXISTS channels_discover ON channels(visibility, created_at);

  -- Who follows a channel. The owner has a row too. seen_at: posts made after it are unread for the follower.
  CREATE TABLE IF NOT EXISTS channel_follows (
    channel_id TEXT NOT NULL REFERENCES channels(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    muted BOOLEAN NOT NULL DEFAULT FALSE,
    seen_at BIGINT NOT NULL,
    created_at BIGINT NOT NULL,
    PRIMARY KEY (channel_id, user_id)
  );
  CREATE INDEX IF NOT EXISTS channel_follows_user ON channel_follows(user_id);

  -- Posts. media is the id of a picture uploaded with PUT /media/<id>; one picture is on one post only.
  CREATE TABLE IF NOT EXISTS channel_posts (
    id TEXT PRIMARY KEY,
    channel_id TEXT NOT NULL REFERENCES channels(id) ON DELETE CASCADE,
    body TEXT NOT NULL DEFAULT '',
    media TEXT,
    created_at BIGINT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS channel_posts_channel ON channel_posts(channel_id, created_at);
  CREATE UNIQUE INDEX IF NOT EXISTS channel_posts_media ON channel_posts(media) WHERE media IS NOT NULL;
  -- When the owner last changed a post's words.
  ALTER TABLE channel_posts ADD COLUMN IF NOT EXISTS edited_at BIGINT;

  -- Who has seen each post (a follower opening the feed with it in), counted for the owner. One row per person and post.
  CREATE TABLE IF NOT EXISTS channel_views (
    post_id TEXT NOT NULL REFERENCES channel_posts(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    at BIGINT NOT NULL,
    PRIMARY KEY (post_id, user_id)
  );

  -- Reactions: one row per person, post and emoji, so a person can use several emoji on one post.
  CREATE TABLE IF NOT EXISTS channel_reactions (
    post_id TEXT NOT NULL REFERENCES channel_posts(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    emoji TEXT NOT NULL,
    at BIGINT NOT NULL,
    PRIMARY KEY (post_id, user_id, emoji)
  );

  -- Reports of a channel, for the Parley team to review. The owner is not told who reported it.
  CREATE TABLE IF NOT EXISTS channel_reports (
    channel_id TEXT NOT NULL REFERENCES channels(id) ON DELETE CASCADE,
    reporter_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at BIGINT NOT NULL,
    PRIMARY KEY (channel_id, reporter_id)
  );

  -- Parley's key directory (lib/key-directory.ts, lib/server/key-directory.ts): a public, append-only log of every device key
  -- the server hands out. Each row is one leaf of a Merkle tree, numbered from 0 with no gaps. A leaf is never changed or
  -- deleted, and an account's leaves stay after the account has gone, since every later tree is built on them. leaf is the
  -- exact text that was hashed: hash is SHA-256 of a zero byte and that text (RFC 9162's leaf hash).
  CREATE TABLE IF NOT EXISTS kt_leaves (
    idx BIGINT PRIMARY KEY,
    user_id TEXT NOT NULL,
    device_id TEXT NOT NULL,
    op TEXT NOT NULL,
    leaf TEXT NOT NULL,
    hash BYTEA NOT NULL,
    at BIGINT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS kt_leaves_device ON kt_leaves(user_id, device_id, idx);
  -- How many leaves there are, in one row. Taking the next number updates it, so two changes wait for each other (or, in a
  -- serializable transaction, one is run again) and never get the same number.
  CREATE TABLE IF NOT EXISTS kt_size (
    one BOOLEAN PRIMARY KEY DEFAULT TRUE CHECK (one),
    size BIGINT NOT NULL
  );
  INSERT INTO kt_size (one, size) VALUES (TRUE, 0) ON CONFLICT (one) DO NOTHING;
  -- The devices the log lists now (those whose latest leaf is an add), to compare with e2e_devices at start-up.
  CREATE TABLE IF NOT EXISTS kt_current (
    device_id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    curve25519 TEXT NOT NULL,
    ed25519 TEXT NOT NULL,
    idx BIGINT NOT NULL
  );
  -- Every tree head the server has signed, so all machines show the same head for a size.
  CREATE TABLE IF NOT EXISTS kt_heads (
    size BIGINT PRIMARY KEY,
    root TEXT NOT NULL,
    at BIGINT NOT NULL,
    sig TEXT NOT NULL,
    key TEXT NOT NULL
  );

  -- Machines starting together would otherwise replace the functions below side by side, which Postgres can refuse. The
  -- schema runs as one transaction, so the lock is held until all of it has run.
  SELECT pg_advisory_xact_lock(7363746);

  -- Adds one leaf. Called by the trigger below, never by the server's code: the log is written in the same transaction as the
  -- change to the device, whichever statement made it.
  CREATE OR REPLACE FUNCTION kt_append(p_user TEXT, p_device TEXT, p_curve TEXT, p_ed TEXT, p_op TEXT) RETURNS VOID AS $kt$
  DECLARE
    n BIGINT;
    t BIGINT := floor(extract(epoch FROM clock_timestamp()) * 1000);
    body TEXT;
  BEGIN
    UPDATE kt_size SET size = size + 1 WHERE one RETURNING size - 1 INTO n;
    body := jsonb_build_object('v', 1, 'account', p_user, 'device', p_device, 'curve25519', p_curve, 'ed25519', p_ed, 'op', p_op, 'at', t)::text;
    INSERT INTO kt_leaves (idx, user_id, device_id, op, leaf, hash, at)
      VALUES (n, p_user, p_device, p_op, body, sha256(decode('00', 'hex') || convert_to(body, 'UTF8')), t);
    IF p_op = 'add' THEN
      INSERT INTO kt_current (device_id, user_id, curve25519, ed25519, idx) VALUES (p_device, p_user, p_curve, p_ed, n)
        ON CONFLICT (device_id) DO UPDATE SET user_id = EXCLUDED.user_id, curve25519 = EXCLUDED.curve25519, ed25519 = EXCLUDED.ed25519, idx = EXCLUDED.idx;
    ELSE
      DELETE FROM kt_current WHERE device_id = p_device;
    END IF;
  END
  $kt$ LANGUAGE plpgsql;

  -- A device's keys go into the log as they are registered, and are struck from it when the device goes. A device goes with
  -- its session (ON DELETE CASCADE): a sign-out, a device signed out from Linked devices, a session that expired, an account
  -- deleted. Those happen in many places, so the database writes the log itself, cascades included, rather than each place
  -- remembering to. A registration again with the same keys (a new session for the same browser) writes nothing.
  CREATE OR REPLACE FUNCTION kt_device_changed() RETURNS TRIGGER AS $kt$
  BEGIN
    IF TG_OP = 'DELETE' THEN
      PERFORM kt_append(OLD.user_id, OLD.id, OLD.curve25519, OLD.ed25519, 'remove');
      RETURN OLD;
    END IF;
    IF TG_OP = 'UPDATE' THEN
      IF OLD.id = NEW.id AND OLD.user_id = NEW.user_id AND OLD.curve25519 = NEW.curve25519 AND OLD.ed25519 = NEW.ed25519 THEN
        RETURN NEW;
      END IF;
      PERFORM kt_append(OLD.user_id, OLD.id, OLD.curve25519, OLD.ed25519, 'remove');
    END IF;
    PERFORM kt_append(NEW.user_id, NEW.id, NEW.curve25519, NEW.ed25519, 'add');
    RETURN NEW;
  END
  $kt$ LANGUAGE plpgsql;
  CREATE OR REPLACE TRIGGER kt_devices AFTER INSERT OR UPDATE OR DELETE ON e2e_devices FOR EACH ROW EXECUTE FUNCTION kt_device_changed();

  -- At every start the log is brought into line with the devices: devices registered before the log existed are added, and
  -- anything the log still lists that is no longer a device with those keys is struck. Once in line, this writes nothing.
  DO $kt$
  DECLARE
    r RECORD;
  BEGIN
    FOR r IN
      SELECT c.device_id, c.user_id, c.curve25519, c.ed25519 FROM kt_current c
        LEFT JOIN e2e_devices d ON d.id = c.device_id AND d.user_id = c.user_id AND d.curve25519 = c.curve25519 AND d.ed25519 = c.ed25519
        WHERE d.id IS NULL ORDER BY c.idx
    LOOP
      PERFORM kt_append(r.user_id, r.device_id, r.curve25519, r.ed25519, 'remove');
    END LOOP;
    FOR r IN
      SELECT d.id, d.user_id, d.curve25519, d.ed25519 FROM e2e_devices d
        LEFT JOIN kt_current c ON c.device_id = d.id
        WHERE c.device_id IS NULL ORDER BY d.created_at, d.id
    LOOP
      PERFORM kt_append(r.user_id, r.id, r.curve25519, r.ed25519, 'add');
    END LOOP;
  END
  $kt$;

  -- Whether followers may comment on the channel's posts. The owner turns it on or off; channels made before comments
  -- existed start with them off, new ones with them on (createChannel).
  ALTER TABLE channels ADD COLUMN IF NOT EXISTS comments BOOLEAN NOT NULL DEFAULT FALSE;

  -- Who wrote a post: the owner or one of the admins. Null on posts made before admins existed, which were the owner's, and
  -- once an admin's account is gone (their posts are then the owner's to change).
  ALTER TABLE channel_posts ADD COLUMN IF NOT EXISTS author_id TEXT REFERENCES users(id) ON DELETE SET NULL;
  -- A post's poll, as JSON: { question, options, multi, endsAt? }. Null when it has none.
  ALTER TABLE channel_posts ADD COLUMN IF NOT EXISTS poll TEXT;

  -- Followers the owner made admins: they post, delete comments and see insights. At most 16 a channel (lib/channel.ts).
  -- Unfollowing the channel ends it.
  CREATE TABLE IF NOT EXISTS channel_admins (
    channel_id TEXT NOT NULL REFERENCES channels(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    added_at BIGINT NOT NULL,
    PRIMARY KEY (channel_id, user_id)
  );
  CREATE INDEX IF NOT EXISTS channel_admins_user ON channel_admins(user_id);
  -- What someone helping run a channel may do (lib/channel.ts, CHANNEL_STAFF), and the wait between comments there (slow mode).
  ALTER TABLE channel_admins ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'admin';
  ALTER TABLE channels ADD COLUMN IF NOT EXISTS slow_seconds INTEGER NOT NULL DEFAULT 0;
  -- A public channel's own address (/c/<link>), its picture (an id under /media), and how long its posts stay (0: always).
  ALTER TABLE channels ADD COLUMN IF NOT EXISTS link TEXT;
  ALTER TABLE channels ADD COLUMN IF NOT EXISTS photo TEXT;
  ALTER TABLE channels ADD COLUMN IF NOT EXISTS keep_seconds INTEGER NOT NULL DEFAULT 0;
  CREATE UNIQUE INDEX IF NOT EXISTS channels_link ON channels(LOWER(link)) WHERE link IS NOT NULL;

  -- Votes on a post's poll: one row per follower and option picked. The owner and admins see the totals, nobody sees who.
  CREATE TABLE IF NOT EXISTS channel_votes (
    post_id TEXT NOT NULL REFERENCES channel_posts(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    choice INTEGER NOT NULL,
    at BIGINT NOT NULL,
    PRIMARY KEY (post_id, user_id, choice)
  );

  -- Comments on posts (lib/server/channel-comments.ts), newest last in a thread.
  CREATE TABLE IF NOT EXISTS channel_comments (
    id TEXT PRIMARY KEY,
    post_id TEXT NOT NULL REFERENCES channel_posts(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    body TEXT NOT NULL,
    created_at BIGINT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS channel_comments_post ON channel_comments(post_id, created_at);

  -- Reports of a comment, for the Parley team. The words are kept with the report, so it can still be read once the comment
  -- is deleted. The comment's author isn't told who reported it.
  CREATE TABLE IF NOT EXISTS channel_comment_reports (
    comment_id TEXT NOT NULL,
    reporter_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    channel_id TEXT NOT NULL REFERENCES channels(id) ON DELETE CASCADE,
    author_id TEXT NOT NULL,
    body TEXT NOT NULL,
    created_at BIGINT NOT NULL,
    PRIMARY KEY (comment_id, reporter_id)
  );

  -- Who has a post's comments open, until when. A new or deleted comment is pushed to them (a "channel" event), and the
  -- sheet asks again. The sheet renews its row while it stays open; the scheduler drops rows that have run out.
  CREATE TABLE IF NOT EXISTS channel_watchers (
    post_id TEXT NOT NULL REFERENCES channel_posts(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    until BIGINT NOT NULL,
    PRIMARY KEY (post_id, user_id)
  );
  CREATE INDEX IF NOT EXISTS channel_watchers_until ON channel_watchers(until);

  -- Posts booked to go out later (lib/server/channel-schedule.ts). At send_at the server posts them as the person who booked
  -- them, if they may still post then. poll: the poll as the composer made it (its length, not yet its end).
  CREATE TABLE IF NOT EXISTS channel_scheduled (
    id TEXT PRIMARY KEY,
    channel_id TEXT NOT NULL REFERENCES channels(id) ON DELETE CASCADE,
    author_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    body TEXT NOT NULL DEFAULT '',
    media TEXT,
    poll TEXT,
    send_at BIGINT NOT NULL,
    failed TEXT,
    claimed_until BIGINT,
    created_at BIGINT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS channel_scheduled_due ON channel_scheduled(send_at);
  CREATE INDEX IF NOT EXISTS channel_scheduled_channel ON channel_scheduled(channel_id, send_at);
  CREATE UNIQUE INDEX IF NOT EXISTS channel_scheduled_media ON channel_scheduled(media) WHERE media IS NOT NULL;

  -- A channel's counts for each day (day: days since 1970, UTC), added to as things happen, so the insights read at most 30
  -- rows. Counted from when this table was added.
  CREATE TABLE IF NOT EXISTS channel_daily (
    channel_id TEXT NOT NULL REFERENCES channels(id) ON DELETE CASCADE,
    day BIGINT NOT NULL,
    follows BIGINT NOT NULL DEFAULT 0,
    unfollows BIGINT NOT NULL DEFAULT 0,
    views BIGINT NOT NULL DEFAULT 0,
    reactions BIGINT NOT NULL DEFAULT 0,
    comments BIGINT NOT NULL DEFAULT 0,
    PRIMARY KEY (channel_id, day)
  );

  -- Family supervision (lib/family.ts, lib/server/family.ts). A parent's one-time code for linking a teen's account: only
  -- its hash is kept, it works once, and it runs out after 15 minutes.
  CREATE TABLE IF NOT EXISTS family_codes (
    code_hash TEXT PRIMARY KEY,
    parent_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at BIGINT NOT NULL,
    expires_at BIGINT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS family_codes_parent ON family_codes(parent_id);

  -- One row per supervised account: a teen has one parent, and a parent may supervise several teens. state is 'pending'
  -- once the teen has used the code and said yes, and 'active' once the parent confirms too. rules is the parent's choices
  -- (FamilyRules) as JSON. end_asked_at: when the teen asked to end it, which ends it by itself a week later. zone: the
  -- teen's device time zone, for quiet hours, as their browser last said.
  CREATE TABLE IF NOT EXISTS family_links (
    teen_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    parent_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    state TEXT NOT NULL,
    rules TEXT NOT NULL,
    created_at BIGINT NOT NULL,
    confirmed_at BIGINT,
    end_asked_at BIGINT,
    zone TEXT
  );
  CREATE INDEX IF NOT EXISTS family_links_parent ON family_links(parent_id);

  -- What waits for the parent's yes or no: someone new asking to message the teen ('message', chat_id is their one-to-one
  -- chat, where the teen's membership is held) or someone adding the teen to a group ('group'; key_envelope is the group's
  -- key as it came for the teen's devices, kept until the teen is added). The teen's membership of a held chat is
  -- chat_members.screen = 'held', and 'declined' once the parent says no.
  CREATE TABLE IF NOT EXISTS family_asks (
    id TEXT PRIMARY KEY,
    teen_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    kind TEXT NOT NULL,
    from_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    chat_id TEXT NOT NULL REFERENCES chats(id) ON DELETE CASCADE,
    key_envelope TEXT,
    created_at BIGINT NOT NULL,
    UNIQUE (teen_id, kind, chat_id)
  );
  CREATE INDEX IF NOT EXISTS family_asks_teen ON family_asks(teen_id);

  -- Messages sent to a teen in a chat held for the parent's yes, as the teen's own copy (sealed to their devices). They go
  -- to the teen if the parent says yes, and are deleted if they say no.
  CREATE TABLE IF NOT EXISTS family_held (
    teen_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    chat_id TEXT NOT NULL REFERENCES chats(id) ON DELETE CASCADE,
    id TEXT NOT NULL,
    json TEXT NOT NULL,
    created_at BIGINT NOT NULL,
    PRIMARY KEY (teen_id, id)
  );
  CREATE INDEX IF NOT EXISTS family_held_chat ON family_held(teen_id, chat_id, created_at);

  -- The largest of the group sizes (30, 100, 250) the parent has been told a group the teen is in reached.
  CREATE TABLE IF NOT EXISTS family_marks (
    teen_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    chat_id TEXT NOT NULL REFERENCES chats(id) ON DELETE CASCADE,
    mark BIGINT NOT NULL,
    PRIMARY KEY (teen_id, chat_id)
  );
  -- Business accounts (lib/server/business.ts, lib/business.ts). The profile is public, like the about line: anyone who can
  -- see the person sees it. Turning the account off keeps the row (enabled false), so turning it on again brings it all back.
  -- hours is a week of opening hours as JSON, with the time zone they are in, or NULL for none. The greeting and the away
  -- note are shown by each customer's own app, never sent as messages, so no sealed chat is written into.
  CREATE TABLE IF NOT EXISTS business_profiles (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    category TEXT NOT NULL DEFAULT 'other',
    description TEXT NOT NULL DEFAULT '',
    address TEXT NOT NULL DEFAULT '',
    website TEXT NOT NULL DEFAULT '',
    email TEXT NOT NULL DEFAULT '',
    hours TEXT,
    greeting TEXT NOT NULL DEFAULT '',
    greeting_on BOOLEAN NOT NULL DEFAULT FALSE,
    away TEXT NOT NULL DEFAULT '',
    away_on BOOLEAN NOT NULL DEFAULT FALSE,
    away_now BOOLEAN NOT NULL DEFAULT FALSE,
    created_at BIGINT NOT NULL,
    updated_at BIGINT NOT NULL
  );

  -- A business's catalogue: up to 100 items. price is in the currency's smallest unit (paise, cents), NULL for none. photos is
  -- a JSON list of up to three media ids, uploaded as plain pictures (PUT /media/<id>), since the catalogue is public.
  -- position orders the catalogue: the newest item has the highest and comes first.
  CREATE TABLE IF NOT EXISTS business_items (
    id TEXT PRIMARY KEY,
    owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    price BIGINT,
    currency TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    photos TEXT NOT NULL DEFAULT '[]',
    link TEXT NOT NULL DEFAULT '',
    position BIGINT NOT NULL,
    created_at BIGINT NOT NULL,
    updated_at BIGINT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS business_items_owner ON business_items(owner_id, position);

  -- Sealed profiles (lib/e2e/profile.ts, lib/server/profile-keys.ts). The about line, and the photo's and banner's references
  -- (each with its file's key), sealed under the person's profile key, which the server never holds. profile_epoch counts the
  -- keys: a new one each time someone has to lose the old one. Null for a profile from before this, which keeps its plain about
  -- line and photo until its owner's browser seals it. profile_vault is the key sealed under the account's vault key, for the
  -- owner's own devices. photo and banner still name the stored files (ciphertext), so the media route can refuse them to anyone
  -- the owner's choice leaves out.
  ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_epoch BIGINT;
  ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_vault TEXT;
  ALTER TABLE users ADD COLUMN IF NOT EXISTS about_cipher TEXT;
  ALTER TABLE users ADD COLUMN IF NOT EXISTS photo_cipher TEXT;
  ALTER TABLE users ADD COLUMN IF NOT EXISTS banner_cipher TEXT;
  ALTER TABLE users ADD COLUMN IF NOT EXISTS photo_motion BOOLEAN NOT NULL DEFAULT FALSE;
  -- Who holds which profile key: one row per person the owner's browser sent it to, with their copy of the envelope (only the
  -- entries for their devices) and the devices it covers, so a device they add later is sent it again. Every row is for the
  -- current epoch: a new key removes them all.
  CREATE TABLE IF NOT EXISTS profile_keys (
    owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    viewer_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    epoch BIGINT NOT NULL,
    envelope TEXT NOT NULL,
    devices TEXT NOT NULL,
    created_at BIGINT NOT NULL,
    PRIMARY KEY (owner_id, viewer_id)
  );
  CREATE INDEX IF NOT EXISTS profile_keys_viewer ON profile_keys(viewer_id);

  -- A sealed group photo (lib/e2e/group.ts): the photo's reference and its file's key, sealed under the group's key. chats.photo
  -- still names the stored file (ciphertext), so only members are given it and a replaced one is deleted. Null for a plain photo.
  ALTER TABLE chats ADD COLUMN IF NOT EXISTS photo_cipher TEXT;
  -- A group's banner picture (a /media/ id, "" or null for none), sealed under the group's key as its photo is (banner_cipher),
  -- and its colour (banner_hue, 0-359; null for the automatic colour from the group's own hue).
  ALTER TABLE chats ADD COLUMN IF NOT EXISTS banner TEXT;
  ALTER TABLE chats ADD COLUMN IF NOT EXISTS banner_cipher TEXT;
  ALTER TABLE chats ADD COLUMN IF NOT EXISTS banner_hue INTEGER;
  -- A sealed community: its name and description under the community's key, which is its announcement channel's group key
  -- (the channel's chats.name_cipher holds the same sealed name). Null for a community listed in Discover, whose name is plain.
  ALTER TABLE communities ADD COLUMN IF NOT EXISTS name_cipher TEXT;
  ALTER TABLE communities ADD COLUMN IF NOT EXISTS description_cipher TEXT;

  -- Parley Plus (lib/server/billing.ts). One Stripe customer per account. The subscriptions Stripe reports for it, each with the
  -- newest state seen (by Stripe's event time) and the time it started. Each webhook event handled, so a repeat is ignored.
  CREATE TABLE IF NOT EXISTS billing_customers (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    customer_id TEXT NOT NULL UNIQUE,
    created_at BIGINT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS subscriptions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    customer_id TEXT NOT NULL,
    price_id TEXT NOT NULL,
    billing_interval TEXT NOT NULL,
    status TEXT NOT NULL,
    period_end BIGINT NOT NULL,
    cancel_at_end BOOLEAN NOT NULL DEFAULT FALSE,
    started BIGINT NOT NULL,
    event_created BIGINT NOT NULL,
    updated_at BIGINT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS subscriptions_user ON subscriptions(user_id);
  -- The Stripe payment a one-time row came from, so a refund of that payment finds its row (charge.refunded).
  ALTER TABLE subscriptions ADD COLUMN IF NOT EXISTS payment_intent TEXT;
  CREATE INDEX IF NOT EXISTS subscriptions_payment ON subscriptions(payment_intent);
  CREATE TABLE IF NOT EXISTS billing_events (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL,
    at BIGINT NOT NULL
  );

  -- Secrets kept sealed under the server's data key (lib/server/at-rest.ts): a phone number's sealed copy (users.phone holds its
  -- mark, which is what lookups compare), and the mark of each session's address (sessions.ip holds the sealed address).
  ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_cipher TEXT;
  -- Whether the number was proved by a text message (lib/server/phone-proof.ts). A number that was only typed could be anyone's:
  -- nobody is found by one, and it gives way to the person who proves it (freeNumber in lib/server/accounts.ts).
  ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_proved INTEGER NOT NULL DEFAULT 0;
  ALTER TABLE sessions ADD COLUMN IF NOT EXISTS ip_mark TEXT;
  -- What is known of a plan's photo beyond the picture (when it was taken), sealed with the plan's key like the picture itself.
  ALTER TABLE plan_photos ADD COLUMN IF NOT EXISTS meta TEXT;
  -- When its writer last changed a comment on a channel's post.
  ALTER TABLE channel_comments ADD COLUMN IF NOT EXISTS edited_at BIGINT;

  -- How many people opened a profile photo in the last week, for people who turned that on (lib/server/photo-views.ts). The mark
  -- tells one viewer from another and can't be turned back into who.
  CREATE TABLE IF NOT EXISTS photo_views (
    owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    day INTEGER NOT NULL,
    mark TEXT NOT NULL,
    PRIMARY KEY (owner_id, day, mark)
  );

`;

let migrated: Promise<void> | undefined;

// Creates every table and index the server needs, and moves any file bytes an older database kept in its rows out to
// files. Safe to call again, and concurrent callers share one run. Server processes that start together take turns on
// the schema (see execLocked), so two of them never deadlock on it.
export function migrate(): Promise<void> {
  migrated ??= execLocked(SCHEMA_LOCK, SCHEMA)
    .then(() => moveLegacyMedia())
    .then(() => sealOldSecrets())
    .then(() => indexNames())
    .then(() => undefined)
    .catch((err) => {
      migrated = undefined;
      throw err;
    });
  return migrated;
}

// The latest time of a scheduled call or a reminder to call back (when the person wants call reminders), or of a reminder about
// a message or an event; null when there is none (see docs.ts). The scheduler only reads the copies whose time hasn't long passed.
export function callAtOf(doc: { settings?: { notifications?: { calls?: boolean } }; scheduled?: { at: number }[]; callbacks?: { at: number }[]; reminders?: { at: number }[] }): number | null {
  const calls = doc.settings?.notifications?.calls ? [...(doc.scheduled ?? []), ...(doc.callbacks ?? [])] : [];
  let latest: number | null = null;
  for (const c of [...calls, ...(doc.reminders ?? [])]) if (Number.isFinite(c.at) && (latest === null || c.at > latest)) latest = c.at;
  return latest;
}

// Finding people by a part of their name (searchDirectory) reads an index of three-letter pieces instead of every account: with
// 200,000 of them, 9 ms rather than 138. A database where the extension can't be added is searched as before.
async function indexNames(): Promise<void> {
  try {
    await run("CREATE EXTENSION IF NOT EXISTS pg_trgm");
    await run("CREATE INDEX IF NOT EXISTS users_name_find ON users USING gin (lower(name) gin_trgm_ops)");
    await run("CREATE INDEX IF NOT EXISTS users_handle_find ON users USING gin (handle gin_trgm_ops)");
  } catch (e) {
    console.warn("[db] people are searched without an index:", e instanceof Error ? e.message : e);
  }
}

// Phone numbers, two-step secrets and sign-in addresses kept in the clear by an older server are sealed, once (each row only
// while it is still plain, so a second run, or a second process, finds nothing to do).
async function sealOldSecrets(): Promise<void> {
  const phones = await all<{ id: string; phone: string }>("SELECT id, phone FROM users WHERE phone IS NOT NULL AND phone NOT LIKE 'm1.%'");
  for (const r of phones) {
    if (isMark(r.phone)) continue;
    const c = phoneColumns(r.id, r.phone);
    await run("UPDATE users SET phone = ?, phone_cipher = ? WHERE id = ? AND phone = ?", [c.phone, c.phone_cipher, r.id, r.phone]);
  }
  const secrets = await all<{ id: string; totp_secret: string }>("SELECT id, totp_secret FROM users WHERE totp_secret IS NOT NULL AND totp_secret NOT LIKE 's1.%'");
  for (const r of secrets) {
    if (isSealedAtRest(r.totp_secret)) continue;
    await run("UPDATE users SET totp_secret = ? WHERE id = ? AND totp_secret = ?", [sealAtRest(r.totp_secret, totpBind(r.id)), r.id, r.totp_secret]);
  }
  // Link cards cached under their plain address by an older server: only a cache, so they go.
  await run("DELETE FROM link_previews WHERE url NOT LIKE 'm1.%'");
  // Browser sessions of accounts not tied to an Indian number don't run out at six hours (lib/session-policy.ts): the ones
  // still open move to the kind that lasts.
  const browsers = await all<{ sid: string; id: string; phone: string | null; phone_cipher: string | null }>(
    "SELECT s.id AS sid, u.id, u.phone, u.phone_cipher FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.kind = 'web'",
  );
  for (const r of browsers) if (!isIndianMobile(phoneOf(r))) await run("UPDATE sessions SET kind = 'browser' WHERE id = ? AND kind = 'web'", [r.sid]);
  const addresses = await all<{ id: string; ip: string }>("SELECT id, ip FROM sessions WHERE ip IS NOT NULL AND ip NOT LIKE 's1.%'");
  for (const r of addresses) {
    await run("UPDATE sessions SET ip = ?, ip_mark = ? WHERE id = ? AND ip = ?", [sealAtRest(r.ip, ipBind(r.id)), markOf(r.ip, "ip"), r.id, r.ip]);
  }
}
