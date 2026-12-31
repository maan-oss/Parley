//! Where a question is answered in some PDFs. Each sentence (or cell, or heading) is scored by how many of the question's words, or
//! their near relations (due, payable, deadline), are in it, beside it or just over it, rare words counting for more; and by whether what
//! is asked for (a date, an amount, a length of time, a number) is there too. That thing nearest the words is the answer.

use crate::{Page, Seg};
use regex_lite::Regex;
use std::collections::HashMap;
use std::sync::OnceLock;

#[derive(Clone, Debug)]
pub struct Hit {
    pub doc: usize,
    /// From 0.
    pub page: usize,
    /// The sentence, and the words in it that are the answer ("" when the whole sentence is).
    pub text: String,
    pub answer: String,
    pub line: Vec<[i32; 4]>,
    pub mark: Vec<[i32; 4]>,
    pub score: f64,
    /// Whether it answers the question, or is only the nearest there is.
    pub sure: bool,
}

const STOP: &str = "the a an and or but to of in on at for with is are was were be been it this that these those they them he she we you i me my our your their his her its has have had will would can could do does did not no if as from by just also so up out about into over under than then there here any some please tell show find get give say says said what when where who whom which why how whose much many long is there does it do i am when's what's who's where's how's need want know should must may might pdf pdfs document documents file files page often number code need go up mentioned written time times date day days number many opening el la los las del cuando cuándo cuanto cuánto cuanta cuánta es se dura durée dure dauert combien mi le les des du quand combien est mon ma mes qui der die das den dem wann wie viel ist mein meine wer ich os quando quanto meu minha quem que qué por para pour für und et y e o hai hain ka ki ke ko se mein kya kab kahan kaun kitna kitne kitni tha thi aur है हैं का की के को से में क्या कब कहाँ कौन कितना कितने कितनी और છે ના ની નો ને થી માં શું ક્યારે ક્યાં કોણ કેટલા કેટલું અને";
/// Words that stand for one another in papers people send. The first letters of each are enough.
const KIN: &[&[&str]] = &[
    &["due", "payable", "deadline", "before", "pay", "payment", "instalment", "installment"],
    &["rent", "rental"],
    &["house", "home", "premises", "property", "rental", "apartment", "flat", "unit", "place"],
    &["inspect", "inspection", "visit", "visits"],
    &["job", "responsible", "responsibility", "duties", "duty", "maintain", "maintained"],
    &["hand", "carry", "cabin"],
    &["price", "rate", "tariff"],
    &["buy", "purchase", "purchased", "bought"],
    &["job", "role", "position", "title", "designation"],
    &["marks", "score", "grade", "result", "results"],
    &["medicine", "tablet", "tablets", "dose", "dosage", "mg", "take"],
    &["school", "class", "term"],
    &["manager", "boss", "supervisor", "reporting", "reports"],
    &["plate", "registration", "rego", "vehicle"],
    &["photo", "photos", "photographs", "pictures", "images"],
    &["include", "included", "includes", "covers"],
    &["vence", "vencimiento", "caduca"], &["cuesta", "precio", "importe"], &["fällig", "fälligkeit", "zahlbar"], &["miete", "monatsmiete"], &["loyer", "mensuel"], &["échéance", "expire"],
    &["open", "opens", "opening", "hours", "close", "closes"],
    &["car", "vehicle"],
    &["parking", "carport", "garage"],
    &["wedding", "ceremony", "reception"],
    &["pay", "paid", "payable", "payment", "due"],
    &["deposit", "bond", "security", "advance"],
    &["phone", "mobile", "telephone", "tel", "contact", "call", "helpline"],
    &["cost", "price", "total", "amount", "fee", "fees", "charge", "charges", "fare", "pay", "payable", "due", "bill"],
    &["owe", "total", "amount", "due", "payable", "balance"],
    &["total", "sum", "grand"],
    &["end", "ends", "ending", "expire", "expires", "expiry", "expiration", "until", "till", "valid", "finish", "maturity"],
    &["start", "starts", "begin", "begins", "commence", "commences", "commencement", "commencing", "from", "effective"],
    &["cancel", "cancellation", "terminate", "termination", "refund", "refundable"],
    &["leave", "vacate", "notice", "terminate", "termination", "moving"],
    &["address", "located", "premises", "property", "venue", "location"],
    &["flight", "depart", "departs", "departure", "boarding", "leaves", "leave"],
    &["arrive", "arrives", "arrival", "lands", "landing"],
    &["bag", "bags", "baggage", "luggage", "check"],
    &["pet", "pets", "animal", "animals", "dog", "cat"],
    &["salary", "wage", "wages", "remuneration", "ctc", "pay"],
    &["holiday", "holidays", "vacation", "leave"],
    &["warranty", "guarantee"],
    &["email", "mail"],
    &["repair", "repairs", "maintenance", "fix", "broken"],
    &["late", "overdue", "penalty", "arrears"],
    &["increase", "increased", "raise", "raised", "rise", "higher"],
    &["landlord", "lessor", "owner"],
    &["tenant", "tenants", "lessee", "renter"],
    &["insurance", "policy", "cover", "covered", "insured", "premium"],
    &["birthday", "birth", "born", "dob"],
    &["pnr", "booking", "reference", "confirmation"],
    &["check", "checkin", "reporting"],
    &["exam", "examination", "test", "paper"],
    &["doctor", "dr", "physician", "consultant"],
    &["wifi", "wi", "network", "internet", "broadband"],
];

#[derive(PartialEq, Clone, Copy, Debug)]
enum Ask { When, Much, Many, Span, Phone, Mail, Code, Percent, Who, Where, Any }

fn rx(cell: &'static OnceLock<Regex>, s: &str) -> &'static Regex {
    cell.get_or_init(|| Regex::new(s).unwrap())
}
macro_rules! re {
    ($s:expr) => {{
        static R: OnceLock<Regex> = OnceLock::new();
        rx(&R, $s)
    }};
}

fn asks(q: &str) -> Ask {
    let q = q.to_lowercase();
    // Yes or no: the sentence is the answer.
    if re!(r"^\s*(?:is|are|am|can|could|do|does|did|will|would|may|should|must|has|have|was|were|kya|क्या|શું) ").is_match(&q) && !re!(r"\b(?:tell|say|know|show|give) (?:me )?(?:when|what|how|who|where)\b").is_match(&q) { return Ask::Any }
    let has = |r: &Regex| r.is_match(&q);
    if has(re!(r"\bhow long\b|\bhow much (?:notice|time|warning)\b|\bnotice period\b|\bwhat (period|duration|term)\b|\bhow many (days|weeks|months|years|hours|nights|minutes)\b|\bkitne din\b|\bdura\b|\bdauert\b|\bdurée\b|कितने दिन|કેટલા દિવસ")) { Ask::Span }
    else if has(re!(r"\bhow much (?:hand |carry.on |cabin |checked |check.in )?(?:luggage|baggage|bags?|weight|water|power|electricity|gas|data|storage|space|leave)\b")) { Ask::Many }
    else if has(re!(r"\be-?mail\b")) { Ask::Mail }
    else if has(re!(r"\b(phone|mobile|telephone|contact|helpline|whatsapp)\b( number)?")) { Ask::Phone }
    else if has(re!(r"\b(?:number|no\.?) (?:for|to call|to ring|of the)\b")) && !has(re!(r"\b(?:account|policy|invoice|order|flight|ticket|reference|booking|seat|gate|room)\b")) { Ask::Phone }
    else if has(re!(r"\b(reference|booking|confirmation|policy|account|invoice|order|ticket|flight|seat|gate|room|tax|licen[cs]e|registration|serial|customer|consumer|receipt|roll|gst(in)?|abn|pan|ifsc|bsb|vin)\b.{0,14}\b(number|no|code|id)\b|\bpnr\b|\b(?:code|number|reference|seat)\b|\b(?:booking|order|payment|flight) (?:reference|ref|code)\b|\b(gstin|abn|ifsc|bsb)\b|\b(?:which|what) (seat|gate|room|platform|terminal|flight)\b|\b(password|passcode|access code|door code|pin)\b")) { Ask::Code }
    else if has(re!(r"\b(percent|percentage|interest|rate)\b|%")) { Ask::Percent }
    else if has(re!(r"\bwhen\b|\bwhat (date|day|time)\b|\bwhich (date|day)\b|\bdue date\b|\bdeadline\b|\bhow soon\b|\bby when\b|\buntil when\b|\bexpir|\bhow often\b|\bkab\b|\bcuándo\b|\bcuando\b|\bquando\b|\bquand\b|\bwann\b|\bvence\b|कब|तारीख|ક્યારે|તારીખ")) { Ask::When }
    else if has(re!(r"\bhow much\b|\bcost\b|\bprice\b|\bfees?\b|\btotal\b|\bamount\b|\bcharges?\b|\bsalary\b|\bdeposit\b|\bbond\b|\bbalance\b|\bpremium\b|\bi owe\b|\brent\b|\bfare\b|\bkitna\b|\bcu[aá]nto\b|\bcu[aá]nta\b|\bcombien\b|\bwie ?viel\b|\bquanto\b|\bkitne\b|कितना|कितने|किराया|ભાડું|કેટલા|કેટલું")) { Ask::Much }
    else if has(re!(r"\bhow many\b")) { Ask::Many }
    else if has(re!(r"\bwho\b|\bwhose\b|\bname of\b|\bqui[eé]n\b|\bqui est\b|\bwer\b|\bquem\b|कौन|કોણ")) { Ask::Who }
    else if has(re!(r"\bwhere\b|\baddress\b|\blocation\b|कहाँ|ક્યાં")) { Ask::Where }
    else { Ask::Any }
}

/// The things of the kind asked for in some words: where each starts and ends, in bytes.
fn things(kind: Ask, clock: bool, s: &str) -> Vec<(usize, usize)> {
    const MONTH: &str = r"(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)";
    const DAY: &str = r"(?:mon|tues?|wed(?:nes)?|thu(?:rs)?|fri|sat(?:ur)?|sun)(?:day)?s?";
    static WHEN: OnceLock<Regex> = OnceLock::new();
    let mut out: Vec<(usize, usize)> = match kind {
        Ask::When => WHEN.get_or_init(|| Regex::new(&format!(
            r"(?i)\b\d{{1,2}}\.? (?:de )?(?:जनवरी|फ़रवरी|फरवरी|मार्च|अप्रैल|मई|जून|जुलाई|अगस्त|सितंबर|सितम्बर|अक्टूबर|अक्तूबर|नवंबर|नवम्बर|दिसंबर|दिसम्बर|જાન્યુઆરી|ફેબ્રુઆરી|માર્ચ|એપ્રિલ|મે|જૂન|જુલાઈ|ઑગસ્ટ|ઓગસ્ટ|સપ્ટેમ્બર|ઑક્ટોબર|ઓક્ટોબર|નવેમ્બર|ડિસેમ્બર)(?:,? \d{{4}}\b)?|\b\d{{1,2}}\.? (?:de )?(?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre|januar|februar|märz|juni|juli|oktober|dezember|janeiro|fevereiro|março|maio|junho|julho|setembro|outubro|novembro|dezembro)\b(?:,? (?:de )?\d{{4}}\b)?|\b(?:the )?(?:\d{{1,2}}(?:st|nd|rd|th)|first|second|last)(?: business| working| calendar)?(?: day)? of (?:each|every|the|that) (?:calendar )?(?:month|week|quarter|year)\b|\b(?:every|each) (?:second |other |third |alternate )?(?:{DAY}|month|week|fortnight|quarter|year)\b|\b\d{{1,2}}(?:st|nd|rd|th)?(?: of)?[ -]{MONTH}\b\.?(?:,?[ -]+\d{{4}}\b|[ -]\d{{2}}\b)?|\b{MONTH}\.? \d{{1,2}}(?:st|nd|rd|th)?\b(?:,? \d{{4}}\b)?|\b\d{{1,4}}[/.-]\d{{1,2}}[/.-]\d{{2,4}}\b|\b{MONTH} \d{{4}}\b|\b\d{{1,2}}(?:[:.]\d{{2}})? ?(?:am|pm|a\.m\.|p\.m\.)(?:\b|$)|\b(?:[01]?\d|2[0-3]):[0-5]\d\b(?: ?(?:hrs|hours|IST|AEST|AEDT))?|\b\d+ (?:minutes?|mins?|hours?|hrs?|days?|weeks?|months?) (?:before|after|prior to|from|of)\b(?: \w+)?|\b(?:every|each) (?:\w+ )?(?:days?|weeks?|months?|quarters?|years?)\b|\b(?:once|twice) (?:a|per|every|each|in any)(?: \d+| \w+)? (?:day|week|fortnight|month|quarter|year)s?\b|\bwithin \d+ (?:business |working |calendar )?(?:days?|weeks?|months?|hours?)\b|\b{DAY}\b"
        )).unwrap()).find_iter(s).map(|m| (m.start(), m.end())).collect(),
        Ask::Much => re!(r"(?i)(?:(?:A\$|US\$|NZ\$|C\$|S\$|[$€£₹¥]|\bRs\.?|\b(?:INR|AUD|USD|EUR|GBP|NZD|SGD|AED|CAD)\b)\s?\d[\d,]*(?:\.\d+)?(?:\s?(?:lakhs?|crores?|million|k)\b)?|\b\d[\d,]*(?:\.\d+)?\s?(?:dollars|rupees|euros|pounds|INR|AUD|USD|EUR|GBP|/-))(?:\s?(?:/|per |a |each )\s?(?:calendar )?(?:week|month|year|day|night|fortnight|person|annum|hour|unit|kwh)\b|\s?p\.?[wma]\.?\b| each\b)?").find_iter(s).map(|m| (m.start(), m.end())).collect(),
        Ask::Span => re!(r"(?i)\b(?:\d+(?:\.\d+)?|one|two|three|four|five|six|seven|eight|nine|ten|twelve|fourteen|fifteen|thirty|sixty|ninety|un|una|dos|tres|cuatro|cinco|seis|deux|trois|quatre|six|zwei|drei|vier|sechs|dois|duas)(?: \(\d+\))?[ -](?:business |working |calendar |full )?(?:days?|weeks?|months?|years?|hours?|nights?|minutes?|mins?|hrs?|días|semanas|mes|meses|años?|jours|semaines|mois|ans|tage|wochen|monate|jahre|dias|anos?)\b").find_iter(s).map(|m| (m.start(), m.end())).collect(),
        Ask::Many => re!(r"\b\d[\d,]*(?:\.\d+)?\b(?:\s?(?:kg|km|gb|mb|units?|pieces?|people|persons?|adults?|children|guests?|seats?|rooms?|kwh|litres?|m2|sqft|sqm))?").find_iter(s).map(|m| (m.start(), m.end())).collect(),
        Ask::Phone => re!(r"\+?\(?\d[\d()\s-]{6,16}\d\b").find_iter(s).filter(|m| (8..=15).contains(&m.as_str().chars().filter(|c| c.is_ascii_digit()).count())).map(|m| (m.start(), m.end())).collect(),
        Ask::Mail => re!(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+").find_iter(s).map(|m| (m.start(), m.end())).collect(),
        Ask::Percent => re!(r"\b\d+(?:\.\d+)?\s?(?:%|per ?cent\b)(?:\s?(?:p\.?a\.?|per annum|per year|a year))?").find_iter(s).map(|m| (m.start(), m.end())).collect(),
        Ask::Code => re!(r"\b(?:[Tt]erminal|[Gg]ate|[Pp]latform|[Rr]oom|[Ss]eat|[Uu]nit|[Ll]evel|[Bb]ay|[Rr]oll) [A-Z]?\d+[A-Z]?\b|\b[A-Za-z/_-]*\d[A-Za-z0-9/_-]*\b(?: \d{2,}\b)*").find_iter(s).filter(|m| m.as_str().len() >= 2).map(|m| (m.start(), m.end())).collect(),
        Ask::Who => re!(r"\b(?:(?:Mr|Mrs|Ms|Dr|Prof|Shri|Smt)\.? )?[A-ZÀ-Þ][a-zß-ÿ'’-]+(?: [A-Z]\.?)?(?: (?:de |van |bin |al-)?[A-ZÀ-Þ][A-Za-zÀ-ÿ'’-]+){1,3}\b").find_iter(s).map(|m| (m.start(), m.end())).collect(),
        Ask::Where => re!(r"\b\d+[A-Za-z]?(?:/\d+)? (?:[A-Z][A-Za-z'’-]+ ){1,3}(?:St|Street|Rd|Road|Ave|Avenue|Dr|Drive|Ct|Court|Pl|Place|Cres|Crescent|Lane|Ln|Way|Tce|Terrace|Blvd|Boulevard|Parade|Pde|Highway|Hwy|Nagar|Marg|Society|Chowk)\b(?:,? [A-Z][A-Za-z'’-]+)*(?: [A-Z]{2,3})?(?: \d{4,6}\b)?").find_iter(s).map(|m| (m.start(), m.end())).collect(),
        Ask::Any => vec![],
    };
    // "What time" is a time where there is one.
    if clock && out.iter().any(|t| s[t.0..t.1].contains(':') || s[t.0..t.1].trim_end_matches('.').to_lowercase().ends_with('m')) {
        out.retain(|t| s[t.0..t.1].contains(':') || s[t.0..t.1].trim_end_matches('.').to_lowercase().ends_with('m'));
    }
    // A day, its date and its time are one answer: "Friday 12 March 2027 at 7:45 pm".
    if kind == Ask::When {
        let mut all: Vec<(usize, usize)> = Vec::new();
        for t in out {
            match all.last_mut() {
                Some(l) if matches!(s[l.1..t.0].trim(), "" | "," | "at" | "on" | "by" | ", at" | "-" | "–" | "from" | "to" | "until") => l.1 = t.1,
                _ => all.push(t),
            }
        }
        out = all;
    }
    out
}

#[allow(dead_code)]
struct Word { stem: String, from: usize, to: usize }
fn stem(w: &str) -> String {
    let w = w.strip_suffix("'s").or_else(|| w.strip_suffix("’s")).unwrap_or(w);
    let n = w.chars().count();
    if n > 5 { w.chars().take(5).collect() } else if n > 3 && w.ends_with('s') && !w.ends_with("ss") { w[..w.len() - 1].to_string() } else { w.to_string() }
}
fn plain(c: char) -> char {
    match c { 'á' | 'à' | 'â' | 'ä' | 'ã' | 'å' | 'ā' => 'a', 'é' | 'è' | 'ê' | 'ë' | 'ē' => 'e', 'í' | 'ì' | 'î' | 'ï' | 'ī' => 'i', 'ó' | 'ò' | 'ô' | 'ö' | 'õ' | 'ō' => 'o', 'ú' | 'ù' | 'û' | 'ü' | 'ū' => 'u', 'ñ' => 'n', 'ç' => 'c', '’' => '\'', c => c }
}
fn mark(c: char) -> bool { let c = c as u32; (0x300..0x370).contains(&c) || ((0x900..0xe00).contains(&c)) }
fn words(s: &str) -> Vec<Word> {
    let mut out = Vec::new();
    let (mut cur, mut from) = (String::new(), 0);
    for (i, c) in s.char_indices().chain([(s.len(), ' ')]) {
        if c.is_alphanumeric() || mark(c) || (matches!(c, '\'' | '’') && !cur.is_empty()) {
            if cur.is_empty() { from = i }
            cur.extend(c.to_lowercase().map(plain));
        } else if !cur.is_empty() {
            out.push(Word { stem: stem(cur.trim_end_matches('\'')), from, to: i });
            cur.clear();
        }
    }
    out
}

/// Whether `b` carries on the paragraph `a` is in.
fn runs_on(a: &Seg, b: &Seg) -> bool {
    let tall = a.h.max(b.h).max(1);
    let d = b.y - a.y;
    d > tall / 2 && d < tall * 2 && (a.x - b.x).abs() < 700 && (a.h - b.h).abs() < tall / 4 && a.w > 2200
}
struct Want { stems: Vec<(String, f64)> }

pub fn find(question: &str, docs: &[(String, Vec<Page>)]) -> Vec<Hit> {
    let mut plainly = question.to_string();
    for (a, b) in [(re!(r"(?i)\b(?:go|goes|going) up\b"), "increase"), (re!(r"(?i)\bmov(?:e|es|ing) out\b"), "vacate"), (re!(r"(?i)\bmov(?:e|es|ing) in\b"), "start"), (re!(r"(?i)\b(?:get|gets|getting) (?:my |the |a )?money back\b"), "refund"), (re!(r"(?i)\btak(?:e|es|ing) off\b"), "depart"), (re!(r"(?i)\bcheck[- ]?in\b"), "check"), (re!(r"(?i)\brun(?:s|ning)? out\b"), "expire"), (re!(r"(?i)\bpay ?day\b"), "paid"), (re!(r"(?i)\b(?:start|begin) (?:my |the |a )?(?:new )?(?:work|job)\b"), "first start"), (re!(r"(?i)\binsured for\b"), "value"), (re!(r"(?i)\bget paid\b"), "salary paid")] { plainly = a.replace_all(&plainly, b).into_owned() }
    let question = plainly.as_str();
    let mut kind = asks(question);
    if re!(r"कितने बजे|કેટલા વાગ્યે|\bkitne baje\b").is_match(question) { kind = Ask::When }
    let clock = kind == Ask::When && re!(r"(?i)\bwhat time\b|\bwhat'?s the time\b|\bo'?clock\b|कितने बजे|કેટલા વાગ્યે|\bkitne baje\b").is_match(question);
    let stop: Vec<&str> = STOP.split(' ').collect();
    let mut seen = Vec::new();
    let mut want: Vec<Want> = Vec::new();
    for w in question.to_lowercase().split(|c: char| !(c.is_alphanumeric() || mark(c) || c == '\'' || c == '’')).filter(|w| w.chars().count() > 1 && !stop.contains(w)) {
        let w: String = w.chars().map(plain).collect();
        let s = stem(w.trim_matches('\''));
        if s.is_empty() || seen.contains(&s) { continue }
        seen.push(s.clone());
        let mut stems = vec![(s.clone(), 1.0)];
        for k in KIN {
            if k.iter().any(|x| *x == w || stem(x) == s) {
                for x in k.iter() { let x = stem(x); if !stems.iter().any(|y| y.0 == x) { stems.push((x, 0.62)) } }
            }
        }
        want.push(Want { stems });
    }
    if want.is_empty() {
        // Only small words ("can the rent go up" has "rent"; "what's the number" has none).
        return vec![];
    }
    // What has to be paid by a day is due on it.
    if kind == Ask::When {
        for w in want.iter_mut().filter(|w| matches!(w.stems[0].0.as_str(), "pay" | "owe" | "payme" | "payab")) {
            w.stems.retain(|s| s.0 != "due" && s.0 != "befor");
            w.stems.push(("due".into(), 1.0));
        }
    }

    // The page as what is said on it: each sentence of a paragraph, and each thing that stands on its own (a cell, a heading).
    let mut units: Vec<Unit> = Vec::new();
    for (d, (_, pages)) in docs.iter().enumerate() {
        for (p, page) in pages.iter().enumerate() {
            let mut j = 0;
            while j < page.segs.len() {
                let from = j;
                while j + 1 < page.segs.len() && runs_on(&page.segs[j], &page.segs[j + 1]) { j += 1 }
                said(d, p, &page.segs[from..=j], &mut units);
                j += 1;
            }
        }
    }
    let mut df: HashMap<&str, usize> = HashMap::new();
    for u in &units {
        let mut s: Vec<&str> = u.words.iter().map(|w| w.stem.as_str()).collect();
        s.sort_unstable();
        s.dedup();
        for w in s { *df.entry(w).or_default() += 1 }
    }
    let n = units.len() as f64;
    // A rare word says more; one that is nowhere, a little less than the rarest.
    let weight: Vec<f64> = want.iter().map(|w| {
        let d = w.stems.iter().filter(|x| x.1 == 1.0).map(|x| df.get(x.0.as_str()).copied().unwrap_or(0)).sum::<usize>() as f64;
        (1.0 + (n + 1.0) / (d + 1.0)).ln().min(5.0) * if d == 0.0 { 0.8 } else { 1.0 }
    }).collect();
    let sum: f64 = weight.iter().sum();
    // A word that names the file ("the lease") is met by all of it. So is one in its own large print at the top (the company on a bill).
    let named: Vec<Vec<bool>> = docs.iter().map(|(name, pages)| {
        let mut have: Vec<String> = words(&name.replace(['_', '-', '.'], " ")).into_iter().map(|w| w.stem).collect();
        if let Some(p) = pages.first() {
            let mut tall: Vec<i32> = p.segs.iter().map(|s| s.h).collect();
            tall.sort_unstable();
            let usual = tall.get(tall.len() / 2).copied().unwrap_or(0);
            for s in p.segs.iter().filter(|s| s.y < 3000 && s.h * 4 > usual * 5).take(4) { have.extend(words(&s.text).into_iter().map(|w| w.stem)) }
        }
        want.iter().map(|w| have.contains(&w.stems[0].0)).collect()
    }).collect();

    // A date where a time was asked for is a poor answer.
    let miss = |s: &str, a: usize| if clock && !re!(r"^\d{1,2}(?:[:.]\d{2})? ?(?:[ap]\.?m|\D|$)").is_match(&s[a..]) { 0.4 } else { 0.0 };
    // "Terminal 1" for "which terminal", over the gate beside it.
    let holds = |s: &str| if kind == Ask::Code && words(s).iter().any(|w| want.iter().any(|x| x.stems[0].0 == w.stem)) { 0.3 } else { 0.0 };
    let asked = |w: &Word| want.iter().any(|x| x.stems.iter().any(|y| y.0 == w.stem));
    let of = |u: &Unit, k: usize| -> f64 { want[k].stems.iter().filter(|x| u.words.iter().any(|w| w.stem == x.0)).map(|x| x.1).fold(0.0, f64::max) };
    // "How much is the bill" is its total, not one of its lines.
    let whole_of = kind == Ask::Much && re!(r"(?i)\b(?:bill|invoice|total|owe|pay|due|factura|receipt|quote)\b").is_match(question);
    // The usual size of the print on each page: what stands larger is what the page is about.
    let usual: Vec<Vec<i32>> = docs.iter().map(|(_, pages)| pages.iter().map(|p| { let mut h: Vec<i32> = p.segs.iter().map(|s| s.h).collect(); h.sort_unstable(); h.get(h.len() / 2).copied().unwrap_or(1).max(1) }).collect()).collect();
    let bare = matches!(kind, Ask::Phone | Ask::Mail);
    let mut hits: Vec<(f64, usize, Option<(usize, usize, usize)>, f64)> = Vec::new();
    for (i, u) in units.iter().enumerate() {
        if u.words.is_empty() { continue }
        let own: Vec<f64> = (0..want.len()).map(|k| of(u, k)).collect();
        // A phone number of the one the paper is from needn't have a word of the question beside it.
        let theirs = bare && (0..want.len()).any(|k| named[u.doc][k]) && !things(kind, clock, &u.text).is_empty();
        if own.iter().all(|x| *x == 0.0) && !theirs { continue }
        // (which, how near, whether what it holds can be the answer): beside it on its row, under it, over it, the sentences either side.
        let mut near: Vec<(usize, f64, bool)> = Vec::new();
        let on = |j: usize| units.get(j).filter(|m| m.doc == u.doc && m.page == u.page);
        let a = u.first;
        for j in (i.saturating_sub(16)..i).chain(i + 1..i + 17) {
            let Some(m) = on(j) else { continue };
            if m.para == u.para { if j + 1 == i || j == i + 1 { near.push((j, 0.5, false)) } continue }
            let b = m.first;
            let tall = a.h.max(b.h).max(1);
            if (a.y + a.h - b.y - b.h).abs() < tall / 2 { if m.words.len() <= 14 { near.push((j, if b.x > a.x { 0.95 } else { 0.8 }, true)) } continue }
            let over = (a.x + a.w).min(b.x + b.w) - a.x.max(b.x);
            if over <= 0 && (a.x - b.x).abs() > 300 { continue }
            let down = b.y - if b.y > a.y { u.last.y } else { a.y };
            let k = if down > 0 && down < tall * 9 / 4 { 0.85 } else if down > 0 && down < tall * 4 { 0.55 } else if down < 0 && -down < tall * 9 / 4 { 0.7 } else if down < 0 && -down < tall * 7 / 2 && b.h > a.h { 0.6 } else { continue };
            near.push((j, k, !bare && u.words.len() <= 8 && k != 0.6));
        }
        // The head of the column a thing on the same row stands in ("Seat" over 24B).
        let has = kind != Ask::Any && !things(kind, clock, &u.text).is_empty();
        for j in near.iter().filter(|n| !has && matches!(n.1, 0.8 | 0.95) && units[n.0].words.len() <= 4).map(|n| n.0).chain([i]).collect::<Vec<_>>() {
            let c = units[j].first;
            for h in (i.saturating_sub(60)..i.min(j)).rev() {
                let Some(m) = on(h) else { break };
                let s = m.first;
                if s.y + s.h < c.y && m.words.len() <= 3 && c.y - s.y < 3000 && ((s.x + s.w - c.x - c.w).abs() < 60 || (s.x - c.x).abs() < 40) && !near.iter().any(|n| n.0 == h) { near.push((h, 0.6, false)) }
            }
        }
        let met: Vec<f64> = (0..want.len()).map(|k| {
            let best = near.iter().map(|(j, w, _)| of(&units[*j], k) * w).fold(own[k], f64::max);
            if named[u.doc][k] { best.max(0.9) } else { best }
        }).collect();
        let mut score = met.iter().zip(&weight).map(|(m, w)| m * w).sum::<f64>() / sum;
        // What is asked for, nearest the words.
        let mut thing: Option<(usize, usize, usize)> = None;
        if kind != Ask::Any {
            let mut best = f64::MIN;
            let at: Vec<usize> = u.words.iter().filter(|w| asked(w)).map(|w| w.to).collect();
            // Not the question's own words, given back.
            let echo = |s: &str| kind == Ask::Who && words(s).iter().any(|w| asked(w));
            for (a, b) in things(kind, clock, &u.text) {
                if echo(&u.text[a..b]) { continue }
                let d = at.iter().map(|w| if *w <= a { (a - w) as f64 } else { w.saturating_sub(a) as f64 * 1.6 }).fold(f64::MAX, f64::min);
                let s = 1.0 - (d / 200.0).min(0.5) - miss(&u.text, a) + holds(&u.text[a..b]);
                if s > best { best = s; thing = Some((i, a, b)) }
            }
            for (j, w, _) in near.iter().filter(|n| n.2) {
                let t = &units[*j].text;
                for (a, b) in things(kind, clock, t) {
                    if echo(&t[a..b]) { continue }
                    let s = w * 0.8 - a as f64 / 1000.0 - miss(t, a) + holds(&t[a..b]);
                    if s > best { best = s; thing = Some((*j, a, b)) }
                }
            }
            // The word for the thing itself is met by having it.
            let own_word: &[&str] = match kind {
                Ask::Phone | Ask::Mail => &["email", "mail", "phone", "mobil", "telep", "conta", "whats", "helpl", "addre"],
                Ask::Much => &["cost", "price", "amoun", "cuest", "preci", "impor", "coute", "coûte", "prix", "koste", "preis", "custa", "preço", "money"],
                Ask::Percent => &["rate", "perce", "inter"],
                _ => &[],
            };
            if thing.is_some() {
                score += (0..want.len()).filter(|k| own_word.contains(&want[*k].stems[0].0.as_str())).map(|k| weight[k] * (1.0 - met[k])).sum::<f64>() / sum;
            }
            let cover = score;
            if whole_of && thing.is_some() && re!(r"(?i)\b(?:amount (?:due|payable|owing)|total(?: (?:due|payable|amount|to pay))?|balance due|grand total|please pay|total a pagar)\b").is_match(&format!("{} {}", u.text, near.iter().filter(|n| n.1 >= 0.7).map(|n| units[n.0].text.as_str()).filter(|t| t.len() < 40).collect::<Vec<_>>().join(" "))) { score *= 1.25 }
            score *= if thing.is_some() { 1.0 + 0.45 * best.max(0.3) } else if kind == Ask::Where { 1.0 } else { 0.62 };
            if let Some((j, _, _)) = thing { score *= 1.0 + 0.08 * (units[j].first.h as f64 / usual[u.doc][u.page] as f64 - 1.0).clamp(0.0, 1.0) }
            score *= 1.0 + 0.06 * (own.iter().filter(|x| **x > 0.0).count() as f64 / u.words.len() as f64).min(1.0);
            hits.push((score, i, thing, cover));
        } else {
            // A short line that is nearly all about it says more than a long one that touches on it.
            hits.push((score * (1.0 + 0.06 * (own.iter().filter(|x| **x > 0.0).count() as f64 / u.words.len() as f64).min(1.0)), i, None, score));
        }
    }
    hits.sort_by(|a, b| b.0.total_cmp(&a.0).then(a.1.cmp(&b.1)));
    let top = hits.first().map(|h| h.0).unwrap_or(0.0);
    if top < 0.46 { return vec![] }
    let mut good: Vec<Hit> = Vec::new();
    for (score, i, thing, cover) in hits.into_iter().take(60) {
        if score < top * 0.6 || good.len() == 12 { break }
        let mut home = thing.map(|t| t.0).unwrap_or(i);
        // A heading or a name alone says nothing: what is beside or under it does.
        if thing.is_none() && units[i].words.len() <= 4 {
            let a = units[i].first;
            let on = |j: &usize| units.get(*j).is_some_and(|m| m.doc == units[i].doc && m.page == units[i].page);
            let row = (i + 1..i + 4).filter(on).find(|j| { let b = units[*j].first; (a.y + a.h - b.y - b.h).abs() < a.h.max(b.h) / 2 && b.x > a.x });
            if let Some(j) = row.or((i + 1..i + 2).filter(on).find(|j| { let b = units[*j].first; b.y > a.y && b.y - a.y < a.h * 4 && units[*j].words.len() > units[i].words.len() })) { home = j }
        }
        let u = &units[home];
        let (mut text, mut line) = (u.text.clone(), u.boxes(0, u.text.len()));
        // A name beside its value ("Rent due" ... "1st of each month") is part of what is shown.
        if home != i && units[i].words.len() <= 7 && u.words.len() <= 14 && units[i].para != u.para {
            text = format!("{} {}", units[i].text, text);
            let mut b = units[i].boxes(0, units[i].text.len());
            b.extend(line);
            line = b;
        }
        let have = words(&text);
        let says = (0..want.len()).map(|k| want[k].stems.iter().filter(|x| have.iter().any(|w| w.stem == x.0)).map(|x| x.1).fold(0.0, f64::max) * weight[k]).sum::<f64>() / sum;
        // Said as the answer only where most of what was asked is met there; else it is the nearest page.
        let sure = cover >= 0.6 && (kind == Ask::Any || kind == Ask::Where || thing.is_some());
        let (answer, mark) = match thing.filter(|_| sure) {
            Some((_, a, b)) => (u.text[a..b].trim().trim_end_matches(['.', ',']).to_string(), u.boxes(a, b)),
            None => (String::new(), line.clone()),
        };
        good.push(Hit { doc: u.doc, page: u.page, text, answer, line, mark, score: score * (0.8 + 0.3 * says), sure });
    }
    good.sort_by(|a, b| b.sure.cmp(&a.sure).then(b.score.total_cmp(&a.score)));
    let top = good.first().map(|h| h.score).unwrap_or(0.0);
    let mut out: Vec<Hit> = Vec::new();
    for h in good {
        if h.score < top * 0.7 || out.len() == 3 { break }
        if out.iter().any(|o| o.doc == h.doc && o.page == h.page && (o.mark == h.mark || o.line.iter().any(|b| h.line.contains(b)) || (!h.answer.is_empty() && o.answer == h.answer))) { continue }
        out.push(h);
    }
    out
}

/// A sentence, or a thing that stands alone, and where its letters are.
struct Unit<'a> { doc: usize, page: usize, para: usize, text: String, parts: Vec<(&'a Seg, usize, usize, usize)>, first: &'a Seg, last: &'a Seg, words: Vec<Word> }
impl Unit<'_> {
    /// The boxes of some of its letters, a line each.
    fn boxes(&self, a: usize, b: usize) -> Vec<[i32; 4]> {
        self.parts.iter().filter_map(|(s, at, from, len)| {
            let (x, y) = (a.max(*at), b.min(at + len));
            (x < y).then(|| part(s, from + x - at, from + y - at))
        }).collect()
    }
}
/// A paragraph's lines as its sentences.
fn said<'a>(doc: usize, page: usize, lines: &'a [Seg], out: &mut Vec<Unit<'a>>) {
    let para = out.len();
    let mut all = String::new();
    let mut at = Vec::new();
    for s in lines {
        if !all.is_empty() { all.push(' ') }
        at.push((s, all.len()));
        all.push_str(&s.text);
    }
    let mut ends = Vec::new();
    for (i, c) in all.char_indices() {
        if !matches!(c, '.' | '?' | '!' | '।') { continue }
        // Not a number's or a short word's ("No. 4", "Rs. 500", "9 a.m. on").
        let rest = &all[i + c.len_utf8()..];
        let before = all[..i].rsplit(|c: char| !c.is_alphanumeric()).next().unwrap_or("");
        let next = rest.trim_start().chars().next();
        if rest.starts_with(' ') && !next.is_some_and(|n| n.is_lowercase()) && (c != '.' || !(before.chars().count() <= 3 && before.chars().next().is_some_and(|c| c.is_uppercase()) || before.chars().count() == 1 && !before.chars().all(|c| c.is_ascii_digit()))) { ends.push(i + c.len_utf8()) }
    }
    ends.push(all.len());
    let mut from = 0;
    for to in ends {
        let lead = all[from..to].len() - all[from..to].trim_start().len();
        let text = all[from + lead..to].trim_end().to_string();
        let start = from + lead;
        from = to;
        if text.is_empty() { continue }
        let parts: Vec<(&Seg, usize, usize, usize)> = at.iter().filter_map(|(s, o)| {
            let (x, y) = (start.max(*o), (start + text.len()).min(o + s.text.len()));
            (x < y).then(|| (*s, x - start, x - o, y - x))
        }).collect();
        if parts.is_empty() { continue }
        let (first, last) = (parts[0].0, parts[parts.len() - 1].0);
        out.push(Unit { doc, page, para, words: words(&text), text, parts, first, last });
    }
}
/// The box of some of a line's letters.
fn part(s: &Seg, a: usize, b: usize) -> [i32; 4] {
    let n = |i: usize| s.text[..i.min(s.text.len())].chars().count();
    let x = |i: usize| s.at.get(i).copied().unwrap_or(s.x + (s.w as i64 * i as i64 / s.text.chars().count().max(1) as i64) as i32);
    let (x0, x1) = (x(n(a)), x(n(b)));
    [x0.min(x1), s.y, (x1 - x0).abs(), s.h]
}
