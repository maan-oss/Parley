import fs from "node:fs";
// Every icon the website imports from lucide-react (its components and pages), found by name, so a screen ported from there
// draws the very same icon. The names it uses are aliases as often as not (AlertCircle is circle-alert): lucide-react's own
// export list says which file each is. Each icon is generated once, under its file's name, and the names the website uses
// for it are kept beside it.
const index = fs.readFileSync(`${process.cwd()}/node_modules/lucide-react/dist/esm/lucide-react.mjs`, "utf8");
const fileOf = new Map();
for (const m of index.matchAll(/export \{([^}]*)\} from '\.\/icons\/([a-z0-9-]+)\.mjs'/g)) {
  for (const part of m[1].split(",")) {
    const name = part.trim().split(" as ")[1]?.trim();
    if (name) fileOf.set(name, m[2]);
  }
}
const wanted = new Set();
const walk = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === "node_modules" || e.name.startsWith(".")) continue;
    const f = `${dir}/${e.name}`;
    if (e.isDirectory()) walk(f);
    else if (/\.tsx?$/.test(e.name)) {
      const src = fs.readFileSync(f, "utf8");
      for (const m of src.matchAll(/import\s*(?:type\s*)?\{([^}]*)\}\s*from\s*"lucide-react"/gs))
        for (const part of m[1].split(",")) {
          const name = part.trim().split(" as ")[0].trim();
          if (name && !name.startsWith("type ") && name !== "LucideIcon" && name !== "LucideProps") wanted.add(name);
        }
    }
  }
};
walk(`${process.cwd()}/components`);
walk(`${process.cwd()}/app`);
// The ones the native screens named before this list was the website's.
const own = ["message-circle","phone","settings","search","plus","ellipsis","chevron-left","chevron-right","chevron-down","chevron-up","delete","video","mic","send-horizontal","arrow-up","check","check-check","clock","lock","camera","paperclip","x","reply","copy","star","trash","pin","archive","user","shield","bell","bell-off","info","qr-code","image","file-text","map-pin","users","user-plus","log-out","key-round","palette","globe","circle-question-mark","sparkles","smartphone","laptop","link","inbox","radio","megaphone","phone-incoming","phone-outgoing","phone-missed","forward","pencil","arrow-down","eye","at-sign","calendar-clock","heart","circle-check","refresh-cw","download","square-pen","hand","message-square-dashed","shield-check","database","hard-drive","languages","moon","sun","message-circle-more","user-round","circle-alert","wifi-off","lock-keyhole","list-filter","mail","house","store","mic-off","volume-2","phone-off","switch-camera","video-off","monitor","chart-column","user-minus","keyboard","ban","flag","eraser","badge-alert","message-square-warning","shield-alert","heart-crack","eye-off"];
const files = new Set(own.filter((n) => fs.existsSync(`${process.cwd()}/node_modules/lucide-react/dist/esm/icons/${n}.mjs`)));
const aliases = new Map();
for (const name of wanted) {
  const file = fileOf.get(name);
  if (!file) continue;
  files.add(file);
  aliases.set(name, file);
}
const names = [...files].sort();
const num = (v) => Number(v);
function toPath(tag, a) {
  switch (tag) {
    case "path": return a.d;
    case "circle": { const cx=num(a.cx), cy=num(a.cy), r=num(a.r); return `M${cx-r},${cy}a${r},${r} 0 1,0 ${2*r},0a${r},${r} 0 1,0 ${-2*r},0`; }
    case "ellipse": { const cx=num(a.cx), cy=num(a.cy), rx=num(a.rx), ry=num(a.ry); return `M${cx-rx},${cy}a${rx},${ry} 0 1,0 ${2*rx},0a${rx},${ry} 0 1,0 ${-2*rx},0`; }
    case "line": return `M${a.x1},${a.y1}L${a.x2},${a.y2}`;
    case "polyline": case "polygon": { const p=a.points.trim().split(/[\s,]+/).map(Number); let s=`M${p[0]},${p[1]}`; for(let i=2;i<p.length;i+=2) s+=`L${p[i]},${p[i+1]}`; return tag==="polygon"? s+"Z": s; }
    case "rect": { const x=num(a.x??0), y=num(a.y??0), w=num(a.width), h=num(a.height); let rx=num(a.rx??a.ry??0), ry=num(a.ry??a.rx??0); rx=Math.min(rx,w/2); ry=Math.min(ry,h/2);
      if(!rx) return `M${x},${y}h${w}v${h}h${-w}Z`;
      return `M${x+rx},${y}h${w-2*rx}a${rx},${ry} 0 0 1 ${rx},${ry}v${h-2*ry}a${rx},${ry} 0 0 1 ${-rx},${ry}h${-(w-2*rx)}a${rx},${ry} 0 0 1 ${-rx},${-ry}v${-(h-2*ry)}a${rx},${ry} 0 0 1 ${rx},${-ry}Z`; }
  }
  throw new Error(tag);
}
const camel = (n) => n.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
let out = `// Generated from lucide (ISC license, https://lucide.dev) by native/android/tools: the same line icons the website draws.\npackage app.parley.android.ui.icons\n\nobject Lucide {\n`;
for (const n of names) {
  const mod = await import(`${process.cwd()}/node_modules/lucide-react/dist/esm/icons/${n}.mjs`);
  const node = mod.__iconData.node;
  const paths = node.map(([tag, a]) => toPath(tag, a));
  out += `    val ${camel(n)} = LineIcon(${JSON.stringify(n)}, ${paths.map((p) => JSON.stringify(p)).join(", ")})\n`;
}
// The website's own names for them (AlertCircle, CheckSquare...), camel-cased, where they differ from the file's.
const fileNames = new Set(names.map(camel));
for (const [name, file] of [...aliases].sort()) {
  const alias = name.charAt(0).toLowerCase() + name.slice(1);
  if (!fileNames.has(alias) && alias !== camel(file)) out += `    val ${alias} get() = ${camel(file)}\n`;
}
out += `}\n`;
fs.writeFileSync(process.argv[2], out);
console.log("icons", names.length);
