import { BellOff, Camera, Eye, Lock, Mic, MicOff, Monitor, Pin, PhoneOff, Video } from "lucide-react";
import { cn } from "@/lib/cn";

// Small pictures of real screens, one per feature card. Names are made up; each one shows a single behaviour.

const panel = "relative h-full w-full overflow-hidden rounded-[22px] border border-[var(--glass-line)] bg-[var(--card)] p-4 shadow-[inset_0_1px_0_var(--glass-edge)]";

function Avatar({ initials, tone, size = 30 }: { initials: string; tone: string; size?: number }) {
  return (
    <span
      className="grid shrink-0 place-items-center rounded-full text-[11px] font-semibold text-[var(--foreground)]"
      style={{ width: size, height: size, background: tone }}
    >
      {initials}
    </span>
  );
}

function ChatsVisual() {
  const rows = [
    { name: "Family", text: "Dinner at mum's on Sunday?", time: "18:04", unread: 3, tone: "linear-gradient(160deg,#e4e4ea,#b9b9c3)", i: "FA", pinned: true },
    { name: "Ben", text: "Sent you the draft", time: "17:51", unread: 0, tone: "linear-gradient(160deg,#ebebf0,#a9a9b4)", i: "BE" },
    { name: "Book club", text: "Moved to the 19th", time: "Mon", unread: 1, tone: "linear-gradient(160deg,#dcdce3,#8d8d99)", i: "BC" },
  ];
  return (
    <div className={panel}>
      <div className="mb-3 flex gap-1.5 text-[12px]">
        {["All", "Family", "Work"].map((tab, i) => (
          <span key={tab} className={cn("rounded-full px-2.5 py-1", i === 0 ? "metal text-[var(--metal-text)]" : "text-muted-foreground")}>
            {tab}
          </span>
        ))}
      </div>
      <div className="flex flex-col gap-1">
        {rows.map((r) => (
          <div key={r.name} className="flex items-center gap-3 rounded-2xl px-2 py-2 hover:bg-[var(--muted)]">
            <Avatar initials={r.i} tone={r.tone} />
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1.5 truncate text-[13.5px] font-semibold">
                {r.name}
                {r.pinned ? <Pin className="size-3 text-muted-foreground" aria-label="Pinned" /> : null}
              </p>
              <p className="truncate text-[12.5px] text-muted-foreground">{r.text}</p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className="text-[11px] text-muted-foreground">{r.time}</span>
              {r.unread ? <span className="grid h-5 min-w-5 place-items-center rounded-full bg-[var(--foreground)] px-1.5 text-[11px] font-semibold text-[var(--background)]">{r.unread}</span> : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function GroupsVisual() {
  const perms = [
    { label: "Edit group info", value: "Only admins" },
    { label: "Send messages", value: "Everyone" },
    { label: "Add members", value: "Only admins" },
  ];
  return (
    <div className={panel}>
      <div className="flex items-center gap-3">
        <div className="flex -space-x-2">
          <Avatar initials="AD" tone="linear-gradient(160deg,#e4e4ea,#b9b9c3)" size={34} />
          <Avatar initials="MA" tone="linear-gradient(160deg,#ebebf0,#a9a9b4)" size={34} />
          <Avatar initials="BE" tone="linear-gradient(160deg,#dcdce3,#8d8d99)" size={34} />
        </div>
        <div className="min-w-0">
          <p className="text-[14px] font-semibold">Saturday walkers</p>
          <p className="text-[12px] text-muted-foreground">12 members · you&apos;re an admin</p>
        </div>
      </div>
      <div className="mt-4 divide-y divide-[var(--glass-line)] rounded-2xl border border-[var(--glass-line)]">
        {perms.map((p) => (
          <div key={p.label} className="flex items-center justify-between px-3 py-2.5 text-[13px]">
            <span className="font-medium">{p.label}</span>
            <span className="rounded-full bg-[var(--muted)] px-2.5 py-1 text-[12px] text-muted-foreground">{p.value}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between rounded-2xl bg-[var(--muted)] px-3 py-2.5 text-[12.5px]">
        <span className="font-medium">Event · Sat 17:00</span>
        <span className="text-muted-foreground">Going 6 · Maybe 2</span>
      </div>
    </div>
  );
}

function CallsVisual() {
  const people = [
    { i: "MA", tone: "linear-gradient(160deg,#e4e4ea,#b9b9c3)", on: true },
    { i: "BE", tone: "linear-gradient(160deg,#ebebf0,#a9a9b4)", on: false },
    { i: "AD", tone: "linear-gradient(160deg,#dcdce3,#8d8d99)", on: true },
    { i: "IN", tone: "linear-gradient(160deg,#e6e6ec,#a3a3ae)", on: true },
  ];
  return (
    <div className={cn(panel, "flex flex-col")}>
      <div className="grid flex-1 grid-cols-2 gap-2">
        {people.map((p, idx) => (
          <div key={p.i} className="relative grid place-items-center overflow-hidden rounded-2xl bg-[linear-gradient(160deg,#f4f4f6,#e3e3e8)] text-[var(--foreground)]">
            <Avatar initials={p.i} tone={p.tone} size={idx === 0 ? 44 : 36} />
            <span className="absolute bottom-1.5 left-2 text-[11px] opacity-80">{idx === 0 ? "Maya · talking" : p.i}</span>
            {p.on ? null : <MicOff className="absolute top-2 right-2 size-3.5 opacity-70" aria-label="Muted" />}
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-center gap-2">
        <span className="grid size-10 place-items-center rounded-full bg-[var(--muted)]"><Mic className="size-4" aria-label="Mic on" /></span>
        <span className="grid size-10 place-items-center rounded-full bg-[var(--muted)]"><Video className="size-4" aria-label="Camera on" /></span>
        <span className="grid size-10 place-items-center rounded-full bg-[var(--muted)]"><Monitor className="size-4" aria-label="Share screen" /></span>
        <span className="grid size-10 place-items-center rounded-full bg-[var(--foreground)] text-[var(--background)]"><PhoneOff className="size-4" aria-label="End call" /></span>
      </div>
      <p className="mt-2 text-center text-[12px] text-muted-foreground">Group call · 4 of 16 · 12:41</p>
    </div>
  );
}

function MediaVisual() {
  return (
    <div className={panel}>
      <div className="grid h-[9.5rem] grid-cols-2 gap-1.5">
        <div className="rounded-xl bg-[linear-gradient(160deg,#ececf0,#c4c4cc)]" />
        <div className="rounded-xl bg-[linear-gradient(200deg,#e2e2e8,#9c9ca7)]" />
        <div className="rounded-xl bg-[linear-gradient(160deg,#e6e6ec,#a8a8b3)]" />
        <div className="relative grid place-items-center rounded-xl bg-[linear-gradient(160deg,#f4f4f6,#e3e3e8)] text-[14px] font-semibold text-[var(--foreground)]">
          +4
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between text-[12.5px]">
        <span className="flex items-center gap-1.5 font-semibold">
          <Camera className="size-3.5" aria-hidden /> Album · 8 photos
        </span>
        <span className="rounded-full bg-[var(--muted)] px-2.5 py-1 text-muted-foreground">Crop · Rotate · Caption</span>
      </div>
      <div className="mt-3 flex items-center gap-2.5 rounded-2xl bg-[var(--foreground)] px-3 py-2.5 text-[var(--background)]">
        <Lock className="size-4 shrink-0" aria-hidden />
        <p className="min-w-0 flex-1 truncate text-[12.5px]">Video · view once · 38 MB</p>
        <span className="text-[12px] opacity-70">Opened</span>
      </div>
    </div>
  );
}

function StatusVisual() {
  const reactions = ["❤️", "😂", "😮", "👏", "🔥", "🙏"];
  return (
    <div className={panel}>
      <div className="flex items-center gap-3">
        <span className="relative grid size-12 place-items-center rounded-full">
          <svg viewBox="0 0 48 48" className="absolute inset-0 size-12 -rotate-90" aria-hidden>
            {[0, 1, 2, 3].map((n) => {
              const gap = 6;
              const arc = 360 / 4 - gap;
              const circ = 2 * Math.PI * 21;
              return (
                <circle
                  key={n}
                  cx="24"
                  cy="24"
                  r="21"
                  fill="none"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  stroke={n < 2 ? "#8c8c93" : "url(#metal-ring)"}
                  strokeDasharray={`${(arc / 360) * circ} ${circ}`}
                  transform={`rotate(${n * (360 / 4)} 24 24)`}
                />
              );
            })}
            <defs>
              <linearGradient id="metal-ring" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#ffffff" />
                <stop offset="0.5" stopColor="#6b6b73" />
                <stop offset="1" stopColor="#111112" />
              </linearGradient>
            </defs>
          </svg>
          <Avatar initials="MA" tone="linear-gradient(160deg,#e4e4ea,#b9b9c3)" size={38} />
        </span>
        <div className="min-w-0">
          <p className="text-[14px] font-semibold">Maya</p>
          <p className="text-[12px] text-muted-foreground">Updated 2 hours ago · 24-hour update</p>
        </div>
      </div>
      <div className="mt-4 rounded-2xl bg-[linear-gradient(160deg,#f1f1f4,#c9c9d1_70%,#8e8e98)] p-4 text-[15px] leading-snug font-semibold text-[var(--foreground)]">
        Found the bakery that does the lemon cake.
      </div>
      <div className="mt-3 flex items-center justify-between">
        <div className="flex gap-1">
          {reactions.map((r) => (
            <span key={r} className="grid size-8 place-items-center rounded-full bg-[var(--muted)] text-[15px]">{r}</span>
          ))}
        </div>
        <span className="flex items-center gap-1.5 text-[12.5px] text-muted-foreground">
          <Eye className="size-3.5" aria-hidden /> 12 viewed
        </span>
      </div>
    </div>
  );
}

function PrivacyVisual() {
  const choices = ["Everyone", "My contacts", "Nobody"];
  return (
    <div className={panel}>
      <div className="flex flex-col gap-3">
        <div>
          <p className="mb-2 text-[13px] font-semibold">Last seen and online</p>
          <div className="grid grid-cols-3 gap-1 rounded-full bg-[var(--muted)] p-1 text-[12.5px]">
            {choices.map((c) => (
              <span key={c} className={cn("rounded-full py-1.5 text-center", c === "My contacts" ? "metal text-[var(--metal-text)]" : "text-muted-foreground")}>
                {c}
              </span>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between rounded-2xl border border-[var(--glass-line)] px-3 py-2.5 text-[13px]">
          <span className="flex items-center gap-2 font-medium">
            <BellOff className="size-4" aria-hidden /> Silence unknown callers
          </span>
          <span className="relative h-5 w-9 rounded-full bg-[var(--foreground)]" aria-label="On">
            <span className="absolute top-0.5 right-0.5 size-4 rounded-full bg-[var(--background)]" />
          </span>
        </div>
        <div className="flex items-center justify-between rounded-2xl border border-[var(--glass-line)] px-3 py-2.5 text-[13px]">
          <span className="flex items-center gap-2 font-medium">
            <Lock className="size-4" aria-hidden /> Locked chats
          </span>
          <span className="text-muted-foreground">PIN · 4 to 6 digits</span>
        </div>
      </div>
    </div>
  );
}

export const VISUALS: Record<string, () => React.JSX.Element> = {
  chats: ChatsVisual,
  groups: GroupsVisual,
  calls: CallsVisual,
  media: MediaVisual,
  status: StatusVisual,
  privacy: PrivacyVisual,
};
