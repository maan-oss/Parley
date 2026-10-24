import type { Translation } from "../../types";
import type { en } from "../../ns/meet";

// Meet people: the languages and interests people set up (setup.tsx "speak" and "nearby" steps, and
// Settings → Meet people), the People screen (people.tsx), the reasons a suggestion gives, the requests
// between people, the push that announces one, and translating messages (translation.tsx).
// Server codes for its failures are in ns/errors.ts under "meet.*".

export const be: Translation<typeof en> = {
  // The People tab's badge, read out (shell.tsx).
  "badge_one": "{label}, {count} запыт чакае",
  "badge_few": "{label}, {count} запыты чакаюць",
  "badge_many": "{label}, {count} запытаў чакаюць",
  "badge_other": "{label}, {count} запытаў чакаюць",
  // Interests people can pick (lib/meet.ts INTERESTS).
  "interest.music": "Музыка",
  "interest.cricket": "Крыкет",
  "interest.football": "Футбол",
  "interest.cooking": "Кулінарыя",
  "interest.running": "Бег",
  "interest.coding": "Праграмаванне",
  "interest.art": "Мастацтва",
  "interest.movies": "Фільмы",
  "interest.books": "Кнігі",
  "interest.travel": "Падарожжы",
  "interest.gaming": "Гульні",
  "interest.photography": "Фатаграфія",
  "interest.business": "Бізнес",
  "interest.faith": "Вера",
  "interest.parenting": "Бацькоўства",
  "interest.food": "Ежа",
  "interest.fitness": "Фітнес",
  "interest.gardening": "Садоўніцтва",
  "interest.pets": "Хатнія жывёлы",
  "interest.volunteering": "Валянцёрства",
  // More interests the editor is ready to show (meet-editors.tsx INTEREST_THEMES). Each appears once its key is in
  // lib/meet.ts INTERESTS, the list the server accepts.
  "interest.yoga": "Ёга",
  "interest.hiking": "Паходы",
  "interest.cycling": "Веласпорт",
  "interest.badminton": "Бадмінтон",
  "interest.dance": "Танцы",
  "interest.singing": "Спеў",
  "interest.tv": "Тэлешоу",
  "interest.anime": "Анімэ",
  "interest.writing": "Пісанне",
  "interest.fashion": "Мода",
  "interest.science": "Навука",
  "interest.history": "Гісторыя",
  "interest.cars": "Аўтамабілі",
  "interest.chess": "Шахматы",
  "interest.learnLanguages": "Вывучэнне моў",
  // The themes the interests are grouped under.
  "interestGroup.sport": "Спорт і фітнес",
  "interestGroup.screen": "Музыка, кіно і гульні",
  "interestGroup.create": "Мастацтва, кнігі і стыль",
  "interestGroup.home": "Ежа, дом і сям’я",
  "interestGroup.learn": "Навучанне і праца",
  "interestGroup.world": "Падарожжы і супольнасць",
  within: "У радыусе {km} км",
  kmUnder: "Менш за 1 км",
  // How far to look, each distance in plain words (lib/meet.ts AREA_RANGES). "Anywhere" keeps no area at all.
  "range.km": "{km} км",
  "range.2": "Ваш раён",
  "range.10": "Ваша частка горада",
  "range.25": "Ваш горад",
  "range.50": "Ваш горад і бліжэйшыя мястэчкі",
  "range.any": "Дзе заўгодна",
  "range.anyText": "Адлегласць не мае значэння",

  // Setup: languages and interests.
  "speak.search": "Пошук моў",
  "speak.suggested": "Хуткі выбар",
  "speak.yours": "Вашы мовы",
  "speak.clear": "Ачысціць пошук",
  "speak.remove": "Выдаліць мову: {language}",
  "speak.limit": "Можна дадаць да {max} моў.",
  "speak.noMatch": "Ніводная мова не адпавядае «{query}». Паспрабуйце назву па-англійску або на яе ўласным пісьме.",
  "speak.interests.text": "Выберыце некалькі любімых рэчаў. З людзьмі, якія маюць такія самыя інтарэсы, лягчэй пачаць размову.",
  "speak.interests.count": "Выбрана {count} з {max}",
  "speak.interests.upTo": "Выберыце не больш за {max}.",

  // Setup: area, range and who can find you.
  "nearby.useLocation": "Выкарыстаць маё месцазнаходжанне",
  "nearby.locating": "Вызначаем вас…",
  "nearby.denied": "Ваш браўзер не дзеліцца месцазнаходжаннем. Знайдзіце свой раён пошукам.",
  "nearby.failed": "Parley зараз не змог вас знайсці. Знайдзіце свой раён пошукам.",
  "nearby.placeholder": "Мястэчка, раён ці горад",
  "nearby.search": "Шукаць",
  "nearby.searching": "Пошук…",
  "nearby.noResults": "Ніводнае месца не адпавядае «{query}». Паспрабуйце суседняе мястэчка або большы горад.",
  "nearby.yourArea": "Ваш раён",
  "nearby.change": "Змяніць",
  "nearby.range": "Як далёка шукаць",
  "nearby.needPlace": "Дадайце свой раён, каб карыстацца гэтай адлегласцю.",
  "visibility.label": "Хто можа вас знайсці",
  "visibility.everyone": "Усе",
  "visibility.contacts": "Агульныя сябры",
  "visibility.nobody": "Ніхто",
  "visibility.everyoneText": "Любы, хто мае з вамі агульную мову, інтарэс або раён.",
  "visibility.contactsText": "Толькі людзі, якія маюць з вамі агульнага сябра.",
  "visibility.nobodyText": "Ніхто не зможа вас знайсці ў «Людзях». Вашы чаты не змяняюцца.",

  // What others see, and what Parley keeps. Shown in setup and in Settings.
  "transparency.title": "Што бачаць іншыя і што захоўвае Parley",
  "transparency.shows": "Іншыя бачаць",
  "transparency.showsText": "Ваша імя, імя карыстальніка, фота і радок «Пра сябе» (калі яны могуць гэта бачыць), ваш раён, вашы мовы і інтарэсы.",
  "transparency.keeps": "Parley захоўвае",
  "transparency.keepsText": "Кропку шырынёй каля 1 км і назву раёна. Ніколі ні адрас вашай вуліцы, ні словы, якія вы ўводзілі для пошуку месца.",
  "transparency.why": "Чаму прапануюць гэтага чалавека",
  "transparency.whyText": "Выкарыстоўваецца толькі тое, што ёсць на гэтай старонцы: блізкасць, агульныя мовы, агульныя інтарэсы і агульныя сябры. Кожная прапанова кажа, па чым яна супала.",
  "transparency.export": "Спампаваць мае даныя знаёмстваў",

  // Settings → Meet people.
  "section.title": "Знаёмства з людзьмі",
  "section.sub": "Знаходзьце людзей па мове, раёне і інтарэсах",
  "section.languages": "Мовы",
  "section.interests": "Інтарэсы",
  "section.area": "Ваш раён",
  "section.none": "Не зададзена",

  // The People screen.
  "people.title": "Людзі",
  "people.forYou": "Для вас",
  "people.requests": "Запыты",
  "people.filter": "Паказаць людзей",
  "people.all": "Усе",
  "people.nearby": "Побач",
  "people.languages": "Мовы",
  "people.interests": "Інтарэсы",
  "people.interestPick": "Выберыце інтарэс",
  "people.intro": "Людзі, якія гавораць вашымі мовамі, жывуць паблізу або маюць ваш інтарэс. Кожная прапанова кажа, чаму яна тут.",
  "people.setupTitle": "Знайдзіце людзей, з якімі можна размаўляць",
  "people.setupText": "Дадайце свой раён, мовы або інтарэсы. Parley выкарыстоўвае толькі гэта, каб прапаноўваць людзей.",
  "people.setupButton": "Наладзіць знаёмства з людзьмі",
  "people.emptyTitle": "Пакуль няма прапаноў",
  "people.emptyText": "Новыя людзі з’яўляюцца тут па меры таго, як далучаюцца. Паспрабуйце іншы фільтр або пашырце радыус у Наладах.",
  "people.emptyButton": "Адкрыць налады знаёмстваў",
  "people.loading": "Шукаем людзей…",
  "people.loadFailed": "Не ўдалося загрузіць людзей. Праверце злучэнне і паспрабуйце яшчэ раз.",
  "people.retry": "Паспрабаваць яшчэ раз",

  // A person's card.
  "card.away": "{km} км ад вас",
  "card.nearAway": "Менш за 1 км ад вас",
  "card.sayHi": "Павітацца",
  "card.notNow": "Не зараз",
  "card.requested": "Запыт адпраўлены",
  "card.takeBack": "Забраць",
  "card.why": "Чаму вы бачыце {name}",

  // Reasons a suggestion gives, in the reader's language.
  "reason.nearby": "{km} км ад вас",
  "reason.nearbyUnder": "Менш за 1 км ад вас",
  "reason.language": "Гаворыць: {languages}",
  "reason.interest": "Любіць: {interests}",
  "reason.mutual_one": "1 агульны сябар",
  "reason.mutual_few": "{count} агульныя сябры",
  "reason.mutual_many": "{count} агульных сяброў",
  "reason.mutual_other": "{count} агульных сяброў",

  // Saying hi.
  "sayHi.title": "Павітацца: {name}",
  "sayHi.text": "Можна дадаць кароткую нататку. {name} можа прыняць або адмовіцца. Калі адмовіць, больш ніхто не даведаецца, і вы зможаце спытаць яшчэ раз праз {days} дзён.",
  "sayHi.explain": "They can accept or decline. A no goes no further, and you can ask again after {days} days.", // en
  "sayHi.noteLabel": "Add a short note if you like", // en
  "sayHi.note": "Ваша нататка",
  "sayHi.notePlaceholder": "Пра што б вы хацелі пагутарыць?",
  "sayHi.count": "{count} з {max}",
  "sayHi.send": "Адправіць запыт",
  "sayHi.sending": "Адпраўляем…",
  "sayHi.sent": "Запыт адпраўлены: {name}.",
  "sayHi.cancel": "Скасаваць",
  "sayHi.whyTitle": "Чаму вы бачыце {name}",

  // Requests.
  "requests.incoming": "Просяць пагутарыць",
  "requests.outgoing": "Вы папрасілі",
  "requests.waiting": "Чакаем адказу",
  "requests.sentAt": "Адпраўлена {when}",
  "requests.notAccepted": "Пакуль не прынята. Вы зможаце спытаць яшчэ раз праз {days} дзён.",
  "requests.accept": "Прыняць",
  "requests.decline": "Адмовіць",
  "requests.block": "Заблакаваць",
  "requests.blockText": "{name} не зможа пісаць вам або тэлефанаваць і не ўбачыць вас у «Людзях».",
  "requests.blockConfirm": "Заблакаваць: {name}",
  "requests.accepted": "Размова адкрыта: {name}.",
  "requests.declined": "Адмоўлена. Больш ніхто не даведаецца.",
  "requests.blocked": "Заблакавана: {name}.",
  "requests.takenBack": "Запыт адкліканы.",
  "requests.emptyTitle": "Запытаў пакуль няма",
  "requests.emptyText": "Калі хто-небудзь просіць пагутарыць, запыт з’яўляецца тут. Тут жа паказваюцца і запыты, якія адправілі вы.",
  "requests.openChat": "Адкрыць чат",
  "requests.more": "Яшчэ параметры",

  // Hiding someone for a while.
  "hidden": "{name} не будзе прапаноўвацца {days} дзён.",

  // The push that announces a request.
  "push.title": "{name} хоча пагутарыць",
  "push.body": "Адкрыйце «Людзі», каб адказаць",

  // Translating messages.
  "translate.action": "Перакласці",
  "translate.showOriginal": "Паказаць арыгінал",
  "translate.showTranslation": "Паказаць пераклад",
  "translate.label": "Перакладзена на {language}",
  "translate.loading": "Перакладаем…",
  "translate.same": "Гэта паведамленне ўжо на {language}.",
  "translate.autoTitle": "Перакладаць новыя паведамленні",
  "translate.autoText": "Паведамленні іншых у гэтым чаце з’яўляюцца на {language} па меры надыходу. Пераклад бачыце толькі вы.",
};
