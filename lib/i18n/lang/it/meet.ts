import type { Translation } from "../../types";
import type { en } from "../../ns/meet";

// Meet people: the languages and interests people set up (setup.tsx "speak" and "nearby" steps, and
// Settings → Meet people), the People screen (people.tsx), the reasons a suggestion gives, the requests
// between people, the push that announces one, and translating messages (translation.tsx).
// Server codes for its failures are in ns/errors.ts under "meet.*".

export const it: Translation<typeof en> = {
  // The People tab's badge, read out (shell.tsx).
  "badge_one": "{label}, {count} richiesta in attesa",
  "badge_other": "{label}, {count} richieste in attesa",
  // Interests people can pick (lib/meet.ts INTERESTS).
  "interest.music": "Musica",
  "interest.cricket": "Cricket",
  "interest.football": "Calcio",
  "interest.cooking": "Cucina",
  "interest.running": "Corsa",
  "interest.coding": "Programmazione",
  "interest.art": "Arte",
  "interest.movies": "Film",
  "interest.books": "Libri",
  "interest.travel": "Viaggi",
  "interest.gaming": "Videogiochi",
  "interest.photography": "Fotografia",
  "interest.business": "Business",
  "interest.faith": "Fede",
  "interest.parenting": "Genitorialità",
  "interest.food": "Cibo",
  "interest.fitness": "Fitness",
  "interest.gardening": "Giardinaggio",
  "interest.pets": "Animali domestici",
  "interest.volunteering": "Volontariato",
  // More interests the editor is ready to show (meet-editors.tsx INTEREST_THEMES). Each appears once its key is in
  // lib/meet.ts INTERESTS, the list the server accepts.
  "interest.yoga": "Yoga",
  "interest.hiking": "Escursionismo",
  "interest.cycling": "Ciclismo",
  "interest.badminton": "Badminton",
  "interest.dance": "Danza",
  "interest.singing": "Canto",
  "interest.tv": "Serie TV",
  "interest.anime": "Anime",
  "interest.writing": "Scrittura",
  "interest.fashion": "Moda",
  "interest.science": "Scienza",
  "interest.history": "Storia",
  "interest.cars": "Auto",
  "interest.chess": "Scacchi",
  "interest.learnLanguages": "Studio delle lingue",
  // The themes the interests are grouped under.
  "interestGroup.sport": "Sport e fitness",
  "interestGroup.screen": "Musica, film e videogiochi",
  "interestGroup.create": "Arte, libri e stile",
  "interestGroup.home": "Cucina, casa e famiglia",
  "interestGroup.learn": "Studio e lavoro",
  "interestGroup.world": "Viaggi e comunità",
  within: "Entro {km} km",
  kmUnder: "Meno di 1 km",
  // How far to look, each distance in plain words (lib/meet.ts AREA_RANGES). "Anywhere" keeps no area at all.
  "range.km": "{km} km",
  "range.2": "Il suo quartiere",
  "range.10": "La sua zona",
  "range.25": "La sua città",
  "range.50": "La sua città e i paesi vicini",
  "range.any": "Ovunque",
  "range.anyText": "La distanza non conta",

  // Setup: languages and interests.
  "speak.search": "Cerca lingue",
  "speak.suggested": "Scelte rapide",
  "speak.yours": "Le sue lingue",
  "speak.clear": "Cancella ricerca",
  "speak.remove": "Rimuovi {language}",
  "speak.limit": "Può aggiungere fino a {max} lingue.",
  "speak.noMatch": "Nessuna lingua corrisponde a “{query}”. Provi con il nome in inglese o nella sua grafia.",
  "speak.interests.text": "Scelga alcune cose che le piacciono. Con chi condivide questi interessi è più facile iniziare una conversazione.",
  "speak.interests.count": "{count} su {max} scelti",
  "speak.interests.upTo": "Scelga fino a {max}.",

  // Setup: area, range and who can find you.
  "nearby.useLocation": "Usa la mia posizione",
  "nearby.locating": "Ricerca della sua posizione…",
  "nearby.denied": "Il browser non condivide la sua posizione. Cerchi invece la sua zona.",
  "nearby.failed": "Parley non è riuscito a trovarla in questo momento. Cerchi invece la sua zona.",
  "nearby.placeholder": "Paese, zona o città",
  "nearby.search": "Cerca",
  "nearby.searching": "Ricerca in corso…",
  "nearby.noResults": "Nessun luogo corrisponde a “{query}”. Provi con un paese vicino o una città più grande.",
  "nearby.yourArea": "La sua zona",
  "nearby.change": "Cambia",
  "nearby.range": "Fino a che distanza cercare",
  "nearby.needPlace": "Aggiunga la sua zona per usare questa distanza.",
  "visibility.label": "Chi può trovare Lei",
  "visibility.everyone": "Tutti",
  "visibility.contacts": "Amici in comune",
  "visibility.nobody": "Nessuno",
  "visibility.everyoneText": "Chiunque condivida con Lei una lingua, un interesse o una zona.",
  "visibility.contactsText": "Solo le persone che hanno un amico in comune con Lei.",
  "visibility.nobodyText": "Nessuno può trovare Lei in Persone. Le chat non ne risentono.",

  // What others see, and what Parley keeps. Shown in setup and in Settings.
  "transparency.title": "Cosa vedono gli altri e cosa conserva Parley",
  "transparency.shows": "Gli altri vedono",
  "transparency.showsText": "Il suo nome, il nome utente, la foto e la breve descrizione (se possono vederli), il suo quartiere, le sue lingue e i suoi interessi.",
  "transparency.keeps": "Parley conserva",
  "transparency.keepsText": "Un punto largo circa 1 km e il nome del quartiere. Mai il suo indirizzo, e mai le parole digitate per cercare un luogo.",
  "transparency.why": "Perché viene suggerita una persona",
  "transparency.whyText": "Si usa solo ciò che è in questa pagina: vicinanza, lingue in comune, interessi in comune e amici in comune. Ogni suggerimento indica su quale di questi punti si basa.",
  "transparency.export": "Scarica i miei dati di Conosci persone",

  // Settings → Meet people.
  "section.title": "Conosci persone",
  "section.sub": "Trova persone per lingua, zona e interessi",
  "section.languages": "Lingue",
  "section.interests": "Interessi",
  "section.area": "La sua zona",
  "section.none": "Non impostato",

  // The People screen.
  "people.title": "Persone",
  "people.forYou": "Per Lei",
  "people.requests": "Richieste",
  "people.filter": "Mostra persone",
  "people.all": "Tutte",
  "people.nearby": "Vicine",
  "people.languages": "Lingue",
  "people.interests": "Interessi",
  "people.interestPick": "Scelga un interesse",
  "people.intro": "Persone che parlano le sue lingue, vivono vicino o condividono i suoi interessi. Ogni suggerimento indica il motivo per cui compare.",
  "people.setupTitle": "Trovi persone con cui parlare",
  "people.setupText": "Aggiunga la sua zona, le sue lingue o i suoi interessi. Parley usa solo questi dati per suggerire persone.",
  "people.setupButton": "Configura Conosci persone",
  "people.emptyTitle": "Ancora nessun suggerimento",
  "people.emptyText": "Le nuove persone compaiono qui man mano che si iscrivono. Provi un altro filtro oppure amplii il raggio di ricerca nelle Impostazioni.",
  "people.emptyButton": "Apri impostazioni di Conosci persone",
  "people.loading": "Ricerca di persone…",
  "people.loadFailed": "Impossibile caricare le persone. Controlli la connessione e riprovi.",
  "people.retry": "Riprova",

  // A person's card.
  "card.away": "a {km} km di distanza",
  "card.nearAway": "A meno di 1 km di distanza",
  "card.sayHi": "Invia un saluto",
  "card.notNow": "Non ora",
  "card.requested": "Richiesta inviata",
  "card.takeBack": "Ritira",
  "card.why": "Perché compare {name}",

  // Reasons a suggestion gives, in the reader's language.
  "reason.nearby": "A {km} km da Lei",
  "reason.nearbyUnder": "A meno di 1 km da Lei",
  "reason.language": "Parla {languages}",
  "reason.interest": "Interessi: {interests}",
  "reason.mutual_one": "1 amico in comune",
  "reason.mutual_other": "{count} amici in comune",

  // Saying hi.
  "sayHi.title": "Invia un saluto a {name}",
  "sayHi.text": "Aggiunga una breve nota, se vuole. {name} può accettare o rifiutare. Se la risposta è no, nessun altro viene informato e Lei può riprovare dopo {days} giorni.",
  "sayHi.explain": "They can accept or decline. A no goes no further, and you can ask again after {days} days.", // en
  "sayHi.noteLabel": "Add a short note if you like", // en
  "sayHi.note": "La sua nota",
  "sayHi.notePlaceholder": "Di cosa vorrebbe parlare?",
  "sayHi.count": "{count} su {max}",
  "sayHi.send": "Invia richiesta",
  "sayHi.sending": "Invio in corso…",
  "sayHi.sent": "Richiesta inviata a {name}.",
  "sayHi.cancel": "Annulla",
  "sayHi.whyTitle": "Perché compare {name}",

  // Requests.
  "requests.incoming": "Richieste ricevute",
  "requests.outgoing": "Richieste inviate",
  "requests.waiting": "In attesa di risposta",
  "requests.sentAt": "Inviata {when}",
  "requests.notAccepted": "Non accettata per ora. Può riprovare dopo {days} giorni.",
  "requests.accept": "Accetta",
  "requests.decline": "Rifiuta",
  "requests.block": "Blocca",
  "requests.blockText": "{name} non potrà scrivere a Lei né chiamare Lei, e non comparirà tra le persone suggerite.",
  "requests.blockConfirm": "Blocca {name}",
  "requests.accepted": "Ora può parlare con {name}.",
  "requests.declined": "Richiesta rifiutata. Nessun altro ne viene informato.",
  "requests.blocked": "{name} è stato bloccato.",
  "requests.takenBack": "Richiesta ritirata.",
  "requests.emptyTitle": "Ancora nessuna richiesta",
  "requests.emptyText": "Quando qualcuno chiede di parlare, la richiesta compare qui. Anche le richieste inviate compaiono qui.",
  "requests.openChat": "Apri chat",
  "requests.more": "Altre opzioni",

  // Hiding someone for a while.
  "hidden": "{name} non verrà suggerito per {days} giorni.",

  // The push that announces a request.
  "push.title": "{name} vuole parlare con Lei",
  "push.body": "Apra Persone per rispondere",

  // Translating messages.
  "translate.action": "Traduci",
  "translate.showOriginal": "Mostra originale",
  "translate.showTranslation": "Mostra traduzione",
  "translate.label": "Tradotto in {language}",
  "translate.loading": "Traduzione in corso…",
  "translate.same": "Questo messaggio è già in {language}.",
  "translate.autoTitle": "Traduci i nuovi messaggi",
  "translate.autoText": "I messaggi degli altri in questa chat compaiono in {language} man mano che arrivano. Solo Lei vede la traduzione.",
};
