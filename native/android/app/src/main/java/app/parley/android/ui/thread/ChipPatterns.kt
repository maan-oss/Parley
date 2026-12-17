// Written by scripts/chips-kotlin.mjs from lib/chips.ts. Don't edit: change the website's rules and run the script.
package app.parley.android.ui.thread

internal object ChipPatterns {
    val rules: List<Pair<String, Regex>> = listOf(
        "dayAfter" to Regex("""(?<![\p{L}\p{M}\p{N}])(day after tomorrow|day after tmrw)(?![\p{L}\p{M}\p{N}])""", setOf(RegexOption.IGNORE_CASE)),
        "tomorrow" to Regex("""(?<![\p{L}\p{M}\p{N}])(tomorrow|tmrw|tmr|tomoz|tommorow|tommorrow)(?![\p{L}\p{M}\p{N}])""", setOf(RegexOption.IGNORE_CASE)),
        "tonight" to Regex("""(?<![\p{L}\p{M}\p{N}])(tonight|tonite)(?![\p{L}\p{M}\p{N}])""", setOf(RegexOption.IGNORE_CASE)),
        "today" to Regex("""(?<![\p{L}\p{M}\p{N}])(today)(?![\p{L}\p{M}\p{N}])""", setOf(RegexOption.IGNORE_CASE)),
        "hiToday" to Regex("""(?<![\p{L}\p{M}\p{N}])(आज)(?![\p{L}\p{M}\p{N}])"""),
        "hiKal" to Regex("""(?<![\p{L}\p{M}\p{N}])(कल)(?![\p{L}\p{M}\p{N}])"""),
        "hiParson" to Regex("""(?<![\p{L}\p{M}\p{N}])(परसों)(?![\p{L}\p{M}\p{N}])"""),
        "guToday" to Regex("""(?<![\p{L}\p{M}\p{N}])(આજે|આજ)(?![\p{L}\p{M}\p{N}])"""),
        "guTomorrow" to Regex("""(?<![\p{L}\p{M}\p{N}])(આવતીકાલે|આવતી કાલે)(?![\p{L}\p{M}\p{N}])"""),
        "guKale" to Regex("""(?<![\p{L}\p{M}\p{N}])(કાલે|કાલ)(?![\p{L}\p{M}\p{N}])"""),
        "guParam" to Regex("""(?<![\p{L}\p{M}\p{N}])(પરમ દિવસે|પરમદિવસે)(?![\p{L}\p{M}\p{N}])"""),
        "weekday" to Regex("""(?<![\p{L}\p{M}\p{N}])(?:(on|this|next|coming)\s+)?(sunday|monday|tuesday|wednesday|thursday|friday|saturday|रविवार|इतवार|सोमवार|मंगलवार|बुधवार|गुरुवार|बृहस्पतिवार|शुक्रवार|शनिवार|રવિવારે|સોમવારે|મંગળવારે|બુધવારે|ગુરુવારે|શુક્રવારે|શનિવારે|રવિવાર|સોમવાર|મંગળવાર|બુધવાર|ગુરુવાર|શુક્રવાર|શનિવાર)(?:\s*(?:को))?(?![\p{L}\p{M}\p{N}])""", setOf(RegexOption.IGNORE_CASE)),
        "weekdayShort" to Regex("""(?<![\p{L}\p{M}\p{N}])(on|this|next|coming)\s+(sun|mon|tues|tue|wed|thurs|thu|fri|sat)\.?(?![\p{L}\p{M}\p{N}])""", setOf(RegexOption.IGNORE_CASE)),
        "dayMonth" to Regex("""(?<![\p{L}\p{M}\p{N}])([0-9०-९૦-૯]{1,2})(?:st|nd|rd|th)?\s*(?:of\s+)?(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sept|sep|oct|nov|dec|जनवरी|फ़रवरी|फरवरी|मार्च|अप्रैल|मई|जून|जुलाई|अगस्त|सितंबर|सितम्बर|अक्टूबर|अक्तूबर|नवंबर|नवम्बर|दिसंबर|दिसम्बर|જાન્યુઆરી|ફેબ્રુઆરી|માર્ચ|એપ્રિલ|મે|જૂન|જુલાઈ|ઓગસ્ટ|ઑગસ્ટ|સપ્ટેમ્બર|ઓક્ટોબર|ઑક્ટોબર|નવેમ્બર|ડિસેમ્બર)(?:ે|े)?\.?(?:,?\s*([0-9०-९૦-૯]{4}))?(?![\p{L}\p{M}\p{N}])""", setOf(RegexOption.IGNORE_CASE)),
        "monthDay" to Regex("""(?<![\p{L}\p{M}\p{N}])(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sept|sep|oct|nov|dec|जनवरी|फ़रवरी|फरवरी|मार्च|अप्रैल|मई|जून|जुलाई|अगस्त|सितंबर|सितम्बर|अक्टूबर|अक्तूबर|नवंबर|नवम्बर|दिसंबर|दिसम्बर|જાન્યુઆરી|ફેબ્રુઆરી|માર્ચ|એપ્રિલ|મે|જૂન|જુલાઈ|ઓગસ્ટ|ઑગસ્ટ|સપ્ટેમ્બર|ઓક્ટોબર|ઑક્ટોબર|નવેમ્બર|ડિસેમ્બર)\.?\s+([0-9]{1,2})(?:st|nd|rd|th)?(?:,?\s*([0-9]{4}))?(?![\p{L}\p{M}\p{N}])""", setOf(RegexOption.IGNORE_CASE)),
        "slashDate" to Regex("""(?<![\p{L}\p{M}\p{N}])([0-9]{1,2})[/-]([0-9]{1,2})(?:[/-]([0-9]{2}|[0-9]{4}))?(?![\p{L}\p{M}\p{N}])(?![/-][0-9])"""),
        "meridiem" to Regex("""(?<![\p{L}\p{M}\p{N}])([0-9]{1,2})(?:[:.]([0-5][0-9]))?\s*(a\.?m\.?|p\.?m\.?)(?![\p{L}])""", setOf(RegexOption.IGNORE_CASE)),
        "colon" to Regex("""(?<![\p{L}\p{M}\p{N}])([01]?[0-9]|2[0-3]):([0-5][0-9])(?![\p{L}\p{M}\p{N}])(?!\s*(?:a\.?m|p\.?m))""", setOf(RegexOption.IGNORE_CASE)),
        "oclock" to Regex("""(?<![\p{L}\p{M}\p{N}])([0-9]{1,2})\s*o'?clock(?![\p{L}\p{M}\p{N}])""", setOf(RegexOption.IGNORE_CASE)),
        "atHour" to Regex("""(?<![\p{L}\p{M}\p{N}])(?:at|by|around|@)\s+([0-9]{1,2})(?:[:.]([0-5][0-9]))?(?![\p{L}\p{M}\p{N}])(?!\s*(?:a\.?m|p\.?m|%|[/:.-][0-9]|[\p{L}]))""", setOf(RegexOption.IGNORE_CASE)),
        "noon" to Regex("""(?<![\p{L}\p{M}\p{N}])(noon|midday)(?![\p{L}\p{M}\p{N}])""", setOf(RegexOption.IGNORE_CASE)),
        "midnight" to Regex("""(?<![\p{L}\p{M}\p{N}])(midnight)(?![\p{L}\p{M}\p{N}])""", setOf(RegexOption.IGNORE_CASE)),
        "hiBaje" to Regex("""(?<![\p{L}\p{M}\p{N}])(?:(साढ़े|साढे|सवा|पौने)\s*)?([0-9०-९]{1,2})(?:[:.]([0-5०-५][0-9०-९]))?\s*(बजे|बजकर|बज)(?![\p{L}\p{M}\p{N}])"""),
        "hiQuarter" to Regex("""(?<![\p{L}\p{M}\p{N}])(?:(साढ़े|साढे|सवा|पौने)\s+)([0-9०-९]{1,2})(?![\p{L}\p{M}\p{N}])"""),
        "guVagye" to Regex("""(?<![\p{L}\p{M}\p{N}])(?:(સાડા|સવા|પોણા)\s*)?([0-9૦-૯]{1,2})(?:[:.]([0-5૦-૫][0-9૦-૯]))?\s*(વાગ્યે|વાગે|વાગ્યા)(?![\p{L}\p{M}\p{N}])"""),
        "guQuarter" to Regex("""(?<![\p{L}\p{M}\p{N}])(?:(સાડા|સવા|પોણા)\s+)([0-9૦-૯]{1,2})(?![\p{L}\p{M}\p{N}])"""),
        "hiMorning" to Regex("""(?<![\p{L}\p{M}\p{N}])(सुबह|सवेरे|સવારે|સવાર)(?![\p{L}\p{M}\p{N}])"""),
        "hiNoon" to Regex("""(?<![\p{L}\p{M}\p{N}])(दोपहर|બપોરે|બપોર)(?![\p{L}\p{M}\p{N}])"""),
        "hiEvening" to Regex("""(?<![\p{L}\p{M}\p{N}])(शाम|સાંજે|સાંજ)(?![\p{L}\p{M}\p{N}])"""),
        "hiNight" to Regex("""(?<![\p{L}\p{M}\p{N}])(रात|રાત્રે|રાતે|રાત)(?![\p{L}\p{M}\p{N}])"""),
        "enMorning" to Regex("""(?<![\p{L}\p{M}\p{N}])(this morning|in the morning)(?![\p{L}\p{M}\p{N}])""", setOf(RegexOption.IGNORE_CASE)),
        "enAfternoon" to Regex("""(?<![\p{L}\p{M}\p{N}])(this afternoon|in the afternoon)(?![\p{L}\p{M}\p{N}])""", setOf(RegexOption.IGNORE_CASE)),
        "enEvening" to Regex("""(?<![\p{L}\p{M}\p{N}])(this evening|in the evening)(?![\p{L}\p{M}\p{N}])""", setOf(RegexOption.IGNORE_CASE)),
        "bareMorning" to Regex("""(?<![\p{L}\p{M}\p{N}])(morning)(?![\p{L}\p{M}\p{N}])""", setOf(RegexOption.IGNORE_CASE)),
        "bareAfternoon" to Regex("""(?<![\p{L}\p{M}\p{N}])(afternoon)(?![\p{L}\p{M}\p{N}])""", setOf(RegexOption.IGNORE_CASE)),
        "bareEvening" to Regex("""(?<![\p{L}\p{M}\p{N}])(evening)(?![\p{L}\p{M}\p{N}])""", setOf(RegexOption.IGNORE_CASE)),
        "bareNight" to Regex("""(?<![\p{L}\p{M}\p{N}])(night)(?![\p{L}\p{M}\p{N}])""", setOf(RegexOption.IGNORE_CASE)),
    )
    val money: List<Regex> = listOf(
        Regex("""(?:₹|(?<![\p{L}\p{M}\p{N}])(?:rs\.?|inr|rupees?)\s*)\s*([0-9०-९૦-૯]{1,3}(?:,[0-9०-९૦-૯]{2,3})+|[0-9०-९૦-૯]+)(?:\.([0-9०-९૦-૯]{1,2}))?(?:\s*(k|thousand|lakh|lakhs|lac|lacs|crore|crores|cr|हज़ार|हजार|लाख|करोड़|હજાર|લાખ|કરોડ))?(?![\p{L}\p{M}\p{N}])""", setOf(RegexOption.IGNORE_CASE)),
        Regex("""(?<![\p{L}\p{M}\p{N}])([0-9०-९૦-૯]{1,3}(?:,[0-9०-९૦-૯]{2,3})+|[0-9०-९૦-૯]+)(?:\.([0-9०-९૦-૯]{1,2}))?(?:\s*(k|thousand|lakh|lakhs|lac|lacs|crore|crores|cr|हज़ार|हजार|लाख|करोड़|હજાર|લાખ|કરોડ))?\s*(?:rupees?|rs\.?|inr|रुपये|रुपए|रुपया|रु\.?|રૂપિયા|રૂ\.?)(?![\p{L}\p{M}])""", setOf(RegexOption.IGNORE_CASE)),
        Regex("""(?<![\p{L}\p{M}\p{N}])([0-9०-९૦-૯]{1,3}(?:,[0-9०-९૦-૯]{2,3})+|[0-9०-९૦-૯]+)(?:\.([0-9०-९૦-૯]{1,2}))?\s*\/-"""),
    )
    val upi = Regex("""(?<![\w.-])([A-Za-z0-9._-]{2,64}@[A-Za-z][A-Za-z0-9]{1,30})(?![\w@])""")
    val join = Regex("""^[\s,]*(?:(?:at|on|by|around|@|को|के|की|ના|ને|ની|-)[\s,]*)?${"$"}""", setOf(RegexOption.IGNORE_CASE))
}
