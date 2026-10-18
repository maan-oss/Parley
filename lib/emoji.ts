// The emoji picker's emoji: a category each, with a few English words to search by. A "~" before an emoji means
// it takes a skin tone. Kept small on purpose: the everyday emoji people reach for, not the whole Unicode list.

export type EmojiCategory = "smileys" | "gestures" | "hearts" | "nature" | "food" | "travel" | "activities" | "objects";

interface EmojiEntry {
  char: string;
  words: string;
  tone: boolean;
}

const RAW: Record<EmojiCategory, string[]> = {
  smileys: [
    "😀 grin smile happy", "😃 smile happy joy", "😄 smile laugh happy", "😁 grin beam teeth", "😆 laugh squint", "😅 sweat smile phew relief",
    "🤣 rolling floor laugh rofl", "😂 tears joy laugh lol", "🙂 slight smile", "🙃 upside down silly", "🫠 melting", "😉 wink",
    "😊 blush smile", "😇 halo angel innocent", "🥰 hearts love adore", "😍 heart eyes love", "🤩 star struck wow", "😘 kiss blow",
    "😗 kiss", "😚 kiss closed eyes", "😋 yum tasty", "😛 tongue", "😜 wink tongue crazy", "🤪 zany crazy", "😝 squint tongue",
    "🤑 money", "🤗 hug", "🤭 giggle oops", "🫢 gasp surprise", "🤫 shush quiet secret", "🤔 thinking hmm", "🫡 salute",
    "🤐 zip mouth secret", "🤨 raised eyebrow skeptical", "😐 neutral", "😑 expressionless", "😶 no mouth speechless", "😏 smirk",
    "😒 unamused meh", "🙄 eye roll", "😬 grimace awkward", "😮‍💨 exhale sigh", "😌 relieved calm", "😔 pensive sad",
    "😪 sleepy", "😴 sleep zzz tired", "😷 mask sick", "🤒 thermometer ill", "🤕 bandage hurt", "🤢 nauseated", "🤮 vomit",
    "🥵 hot", "🥶 cold freezing", "🥴 woozy dizzy", "😵 dizzy", "🤯 mind blown exploding", "🤠 cowboy", "🥳 party celebrate",
    "🥸 disguise", "😎 cool sunglasses", "🤓 nerd", "🧐 monocle", "😕 confused", "😟 worried", "🙁 frown", "😮 open mouth wow",
    "😯 hushed", "😲 astonished shocked", "😳 flushed embarrassed", "🥺 pleading puppy eyes", "🥹 holding tears grateful",
    "😦 frown open", "😧 anguish", "😨 fearful", "😰 anxious sweat", "😥 sad relieved", "😢 cry tear sad", "😭 sob crying loud",
    "😱 scream fear", "😖 confounded", "😣 persevere", "😞 disappointed", "😓 sweat downcast", "😩 weary", "😫 tired",
    "🥱 yawn bored", "😤 triumph huff", "😡 angry pout rage", "😠 angry mad", "🤬 swearing cursing", "😈 devil smile",
    "💀 skull dead", "💩 poop", "🤡 clown", "👻 ghost", "👽 alien", "🤖 robot", "😺 cat smile", "😹 cat joy", "🙈 see no evil monkey",
    "🙉 hear no evil", "🙊 speak no evil",
  ],
  gestures: [
    "~👍 thumbs up like yes agree ok", "~👎 thumbs down dislike no", "~👏 clap applause bravo", "~🙌 raise hands hooray celebrate",
    "~🫶 heart hands love", "~🙏 pray please thanks folded hands", "🤝 handshake deal agree", "~👋 wave hello hi bye",
    "~🤚 raised back hand", "~✋ raised hand stop high five", "~🖐️ hand fingers splayed", "~👌 ok perfect", "~🤌 pinched fingers italian",
    "~🤏 pinch small", "~✌️ victory peace", "~🤞 fingers crossed luck hope", "~🫰 snap money heart", "~🤟 love you", "~🤘 rock on horns",
    "~🤙 call me shaka", "~👈 point left", "~👉 point right", "~👆 point up", "~👇 point down", "~☝️ index up one",
    "~🫵 point at you", "~👊 fist bump punch", "~✊ raised fist", "~🤛 left fist", "~🤜 right fist", "~💪 muscle strong flex",
    "~✍️ writing", "~💅 nail polish", "~🤳 selfie", "👀 eyes look", "🧠 brain smart", "~🙋 raise hand question", "~🤷 shrug dunno",
    "~🤦 facepalm", "~🙇 bow sorry", "~💃 dance woman", "~🕺 dance man", "~🏃 run", "~🚶 walk", "👨‍👩‍👧 family",
  ],
  hearts: [
    "❤️ red heart love", "🧡 orange heart", "💛 yellow heart", "💚 green heart", "💙 blue heart", "💜 purple heart", "🖤 black heart",
    "🤍 white heart", "🤎 brown heart", "🩷 pink heart", "🩵 light blue heart", "💔 broken heart", "❤️‍🔥 heart on fire", "❤️‍🩹 mending heart",
    "💕 two hearts", "💞 revolving hearts", "💓 beating heart", "💗 growing heart", "💖 sparkling heart", "💘 cupid arrow", "💝 heart gift",
    "💯 hundred perfect", "💢 anger", "💥 boom collision", "💫 dizzy star", "💦 sweat drops", "💨 dash wind", "✨ sparkles",
    "🔥 fire lit hot", "⭐ star", "🌟 glowing star", "⚡ lightning zap", "🎉 party popper tada", "🎊 confetti", "✅ check done yes",
    "❌ cross no wrong", "❓ question", "❗ exclamation", "💤 sleep zzz", "🆗 ok button", "🔔 bell", "🎵 music note",
  ],
  nature: [
    "🐶 dog puppy", "🐱 cat kitten", "🐭 mouse", "🐹 hamster", "🐰 rabbit bunny", "🦊 fox", "🐻 bear", "🐼 panda", "🐨 koala",
    "🐯 tiger", "🦁 lion", "🐮 cow", "🐷 pig", "🐸 frog", "🐵 monkey", "🐔 chicken", "🐧 penguin", "🐦 bird", "🦆 duck",
    "🦉 owl", "🦋 butterfly", "🐝 bee", "🐞 ladybug", "🐢 turtle", "🐍 snake", "🐙 octopus", "🐬 dolphin", "🐳 whale",
    "🦈 shark", "🐘 elephant", "🦒 giraffe", "🦄 unicorn", "🐴 horse", "🐑 sheep", "🌸 cherry blossom flower", "🌹 rose",
    "🌻 sunflower", "🌷 tulip", "🌱 seedling plant", "🌿 herb leaf", "🍀 clover luck", "🍁 maple leaf autumn", "🌵 cactus",
    "🌴 palm tree", "🌳 tree", "🌈 rainbow", "☀️ sun sunny", "🌤️ sun cloud", "⛅ partly cloudy", "🌧️ rain", "⛈️ storm thunder",
    "❄️ snowflake cold", "☃️ snowman", "🌙 moon night", "🌊 wave ocean sea",
  ],
  food: [
    "🍎 apple", "🍐 pear", "🍊 orange tangerine", "🍋 lemon", "🍌 banana", "🍉 watermelon", "🍇 grapes", "🍓 strawberry",
    "🫐 blueberries", "🍒 cherries", "🍑 peach", "🥭 mango", "🍍 pineapple", "🥥 coconut", "🥑 avocado", "🍅 tomato",
    "🌶️ chili hot pepper", "🌽 corn", "🥕 carrot", "🥦 broccoli", "🧄 garlic", "🧅 onion", "🥔 potato", "🍞 bread",
    "🥐 croissant", "🧀 cheese", "🥚 egg", "🍳 cooking fried egg", "🥞 pancakes", "🥓 bacon", "🍔 burger hamburger", "🍟 fries",
    "🍕 pizza", "🌭 hot dog", "🌮 taco", "🌯 burrito", "🥗 salad", "🍝 pasta spaghetti", "🍜 noodles ramen", "🍛 curry rice",
    "🍣 sushi", "🍱 bento", "🥟 dumpling", "🍦 ice cream", "🍩 donut doughnut", "🍪 cookie", "🎂 birthday cake", "🍰 cake slice",
    "🧁 cupcake", "🍫 chocolate", "🍬 candy sweet", "🍿 popcorn", "☕ coffee tea hot", "🍵 tea green", "🧋 bubble tea boba",
    "🥤 soda drink cup", "🍺 beer", "🍻 cheers beers", "🥂 toast champagne cheers", "🍷 wine", "🍹 cocktail tropical",
  ],
  travel: [
    "🚗 car", "🚕 taxi", "🚌 bus", "🚎 trolleybus", "🏎️ race car", "🚓 police car", "🚑 ambulance", "🚒 fire engine",
    "🚲 bike bicycle", "🛵 scooter", "🏍️ motorcycle", "🚂 train steam", "🚆 train", "🚇 metro subway", "✈️ plane flight airplane",
    "🛫 departure takeoff", "🛬 arrival landing", "🚀 rocket launch", "🛸 ufo", "🚁 helicopter", "⛵ sailboat", "🚢 ship",
    "⚓ anchor", "🗺️ map", "🧭 compass", "🏔️ mountain snow", "🏕️ camping", "🏖️ beach", "🏝️ island", "🏜️ desert",
    "🏙️ city", "🌆 sunset city", "🌃 night city", "🗽 statue liberty", "🗼 tower", "🏰 castle", "🕌 mosque", "⛪ church",
    "🛕 temple", "🏠 house home", "🏡 garden house", "🏢 office building", "🏥 hospital", "🏫 school", "⛽ fuel gas",
    "🚦 traffic light", "🎡 ferris wheel", "🎢 roller coaster", "🌍 earth globe world", "🧳 luggage suitcase", "⏰ alarm clock time",
  ],
  activities: [
    "⚽ football soccer", "🏀 basketball", "🏈 american football", "⚾ baseball", "🎾 tennis", "🏐 volleyball", "🏉 rugby",
    "🏏 cricket", "🏸 badminton", "🏓 ping pong table tennis", "🥊 boxing", "🥋 martial arts", "⛳ golf", "⛸️ ice skate",
    "🎿 ski", "🏂 snowboard", "🏋️ weightlifting gym", "🚴 cycling", "🏊 swim", "🧘 yoga meditate", "🏆 trophy win",
    "🥇 gold medal first", "🥈 silver medal", "🥉 bronze medal", "🏅 medal", "🎯 target bullseye", "🎳 bowling", "🎮 video game",
    "🕹️ joystick", "🎲 dice game", "🧩 puzzle", "♟️ chess", "🎨 art palette paint", "🎭 theatre masks", "🎤 microphone sing karaoke",
    "🎧 headphones music", "🎸 guitar", "🎹 piano keyboard", "🥁 drum", "🎺 trumpet", "🎻 violin", "🎬 film movie clapper",
    "🎁 gift present", "🎈 balloon party", "🎄 christmas tree", "🎃 pumpkin halloween", "🪔 diya lamp diwali", "🧨 firecracker",
  ],
  objects: [
    "📱 phone mobile", "💻 laptop computer", "⌨️ keyboard", "🖥️ desktop computer", "🖨️ printer", "📷 camera photo",
    "📸 camera flash", "🎥 movie camera", "📺 tv television", "📻 radio", "⏱️ stopwatch", "⌛ hourglass", "💡 bulb idea",
    "🔦 flashlight torch", "🕯️ candle", "💰 money bag", "💵 dollar cash", "💳 card credit", "💎 gem diamond", "🔧 wrench tool",
    "🔨 hammer", "🛠️ tools", "⚙️ gear settings", "🔑 key", "🔒 lock", "🔓 unlock", "🚪 door", "🛏️ bed", "🛋️ couch sofa",
    "🧸 teddy bear", "🛒 cart shopping", "🎒 backpack school", "👓 glasses", "🕶️ sunglasses", "👕 t-shirt shirt", "👗 dress",
    "👟 shoe sneaker", "👑 crown king queen", "💍 ring wedding", "📚 books study", "📖 book read", "✏️ pencil", "🖊️ pen",
    "📝 memo note write", "📌 pin pushpin", "📎 paperclip", "✂️ scissors", "📦 package box parcel", "✉️ envelope mail letter",
    "📅 calendar date", "📈 chart up growth", "📉 chart down", "🗑️ trash bin", "💊 pill medicine", "🩺 stethoscope doctor",
    "🧪 test tube science", "🔭 telescope", "🧹 broom", "🧼 soap", "🪴 potted plant",
  ],
};

export const EMOJI_CATEGORIES: EmojiCategory[] = ["smileys", "gestures", "hearts", "nature", "food", "travel", "activities", "objects"];

export const EMOJI: Record<EmojiCategory, EmojiEntry[]> = Object.fromEntries(
  EMOJI_CATEGORIES.map((c) => [
    c,
    RAW[c].map((line) => {
      const tone = line.startsWith("~");
      const body = tone ? line.slice(1) : line;
      const space = body.indexOf(" ");
      return { char: body.slice(0, space), words: body.slice(space + 1), tone };
    }),
  ]),
) as Record<EmojiCategory, EmojiEntry[]>;

// The five skin tone modifiers (Fitzpatrick 1-2 to 6); 0 is the default yellow.
export const SKIN_TONES = ["", "\u{1F3FB}", "\u{1F3FC}", "\u{1F3FD}", "\u{1F3FE}", "\u{1F3FF}"] as const;

// An emoji in a skin tone: the modifier goes straight after the first character, replacing its variation
// selector (✌️ → ✌🏽, 🤷 → 🤷🏽). Emoji that don't take a tone come back as they are.
export function withTone(e: EmojiEntry, tone: number): string {
  if (!e.tone || !tone) return e.char;
  const first = String.fromCodePoint(e.char.codePointAt(0)!);
  const rest = e.char.slice(first.length).replace(/^️/, "");
  return first + SKIN_TONES[tone] + rest;
}

// Emoji whose words start with what was typed, best matches first.
export function searchEmoji(query: string): EmojiEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const out: { e: EmojiEntry; score: number }[] = [];
  const seen = new Set<string>();
  for (const c of EMOJI_CATEGORIES) {
    for (const e of EMOJI[c]) {
      if (seen.has(e.char)) continue;
      const words = e.words.split(" ");
      const score = words[0].startsWith(q) ? 0 : words.some((w) => w.startsWith(q)) ? 1 : e.words.includes(q) ? 2 : -1;
      if (score < 0) continue;
      seen.add(e.char);
      out.push({ e, score });
    }
  }
  return out.sort((a, b) => a.score - b.score).map((x) => x.e).slice(0, 64);
}
