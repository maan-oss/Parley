package app.parley.android.ui.auth

// Written by scripts/step-scenes.py: the sign-up pictures as moving parts (StepArt.kt draws them; the website has the same in step-scenes.ts).

/** How far a part is from its place: before it has come in, or at the far end of what it goes on doing. */
internal class Move(val x: Float = 0f, val y: Float = 0f, val r: Float = 0f, val sx: Float = 0f, val sy: Float = 0f, val a: Float = 0f)

/** One shape: its path, its ink (I ink, T taupe, S sand, P paper), and its line's width when it is drawn as a line. */
internal class Ink(val d: String, val ink: Char, val line: Float = 0f)

internal class ScenePart(val ox: Float, val oy: Float, val at: Int, val ms: Int, val from: Move, val idle: Move?, val every: Int, val after: Int, val sway: Boolean, val turn: Float, val shapes: List<Ink>)

internal val SCENES: Map<String, List<ScenePart>> by lazy {
    mapOf(
        "phone" to listOf(
            ScenePart(360f, 608f, 0, 560, Move(0f, 90f, 0f, -0.14f, -0.14f, 0f), null, 0, 0, false, 0f, listOf(Ink("M286 112h148a58 58 0 0 1 58 58v380a58 58 0 0 1 -58 58h-148a58 58 0 0 1 -58 -58v-380a58 58 0 0 1 58 -58z", 'I'), Ink("M326 146h68a8 8 0 0 1 8 8v0a8 8 0 0 1 -8 8h-68a8 8 0 0 1 -8 -8v0a8 8 0 0 1 8 -8z", 'T'), Ink("M342 520h36a20 20 0 0 1 20 20v0a20 20 0 0 1 -20 20h-36a20 20 0 0 1 -20 -20v0a20 20 0 0 1 20 -20z", 'T'))),
            ScenePart(294f, 338f, 180, 340, Move(0f, 0f, 0f, -1f, -1f, 0f), null, 0, 0, false, 0f, listOf(Ink("M273 338a21 21 0 1 0 42 0a21 21 0 1 0 -42 0z", 'P'))),
            ScenePart(360f, 338f, 215, 340, Move(0f, 0f, 0f, -1f, -1f, 0f), null, 0, 0, false, 0f, listOf(Ink("M339 338a21 21 0 1 0 42 0a21 21 0 1 0 -42 0z", 'P'))),
            ScenePart(426f, 338f, 250, 340, Move(0f, 0f, 0f, -1f, -1f, 0f), null, 0, 0, false, 0f, listOf(Ink("M405 338a21 21 0 1 0 42 0a21 21 0 1 0 -42 0z", 'P'))),
            ScenePart(294f, 404f, 285, 340, Move(0f, 0f, 0f, -1f, -1f, 0f), null, 0, 0, false, 0f, listOf(Ink("M273 404a21 21 0 1 0 42 0a21 21 0 1 0 -42 0z", 'P'))),
            ScenePart(360f, 404f, 320, 340, Move(0f, 0f, 0f, -1f, -1f, 0f), null, 0, 0, false, 0f, listOf(Ink("M339 404a21 21 0 1 0 42 0a21 21 0 1 0 -42 0z", 'P'))),
            ScenePart(426f, 404f, 355, 340, Move(0f, 0f, 0f, -1f, -1f, 0f), null, 0, 0, false, 0f, listOf(Ink("M405 404a21 21 0 1 0 42 0a21 21 0 1 0 -42 0z", 'P'))),
            ScenePart(294f, 470f, 390, 340, Move(0f, 0f, 0f, -1f, -1f, 0f), null, 0, 0, false, 0f, listOf(Ink("M273 470a21 21 0 1 0 42 0a21 21 0 1 0 -42 0z", 'P'))),
            ScenePart(360f, 470f, 425, 340, Move(0f, 0f, 0f, -1f, -1f, 0f), null, 0, 0, false, 0f, listOf(Ink("M339 470a21 21 0 1 0 42 0a21 21 0 1 0 -42 0z", 'P'))),
            ScenePart(426f, 470f, 460, 340, Move(0f, 0f, 0f, -1f, -1f, 0f), null, 0, 0, false, 0f, listOf(Ink("M405 470a21 21 0 1 0 42 0a21 21 0 1 0 -42 0z", 'P'))),
            ScenePart(400f, 250f, 470, 520, Move(0f, 0f, -16f, -1f, -1f, 0f), Move(0f, -14f, 3f, 0f, 0f, 0f), 2600, 0, false, 0f, listOf(Ink("M404 128h132a48 48 0 0 1 48 48v26a48 48 0 0 1-48 48h-78l-38 34a10 10 0 0 1-16-8v-26a48 48 0 0 1-48-48v-26a48 48 0 0 1 48-48z", 'S'), Ink("M470 156v66M437 189h66", 'I', 20f))),
        ),
        "code" to listOf(
            ScenePart(360f, 606f, 0, 520, Move(0f, 70f, 0f, -0.2f, -0.2f, 0f), null, 0, 0, false, 0f, listOf(Ink("M120 330L324 178a60 60 0 0 1 72 0L600 330v214a62 62 0 0 1-62 62H182a62 62 0 0 1-62-62z", 'T'))),
            ScenePart(360f, 300f, 260, 620, Move(0f, 112f, 0f, 0f, 0f, 0f), Move(0f, -12f, 0f, 0f, 0f, 0f), 2600, 500, false, 0f, listOf(Ink("M224 112h272a48 48 0 0 1 48 48v284a48 48 0 0 1 -48 48h-272a48 48 0 0 1 -48 -48v-284a48 48 0 0 1 48 -48z", 'S'))),
            ScenePart(256f, 232f, 620, 380, Move(0f, 0f, -120f, -1f, -1f, 0f), Move(0f, -12f, 0f, 0f, 0f, 0f), 2600, 402, false, 0f, listOf(Ink("M256 232l0 -34M256 232l32.3 -10.5M256 232l20 27.5M256 232l-20 27.5M256 232l-32.3 -10.5", 'I', 17f))),
            ScenePart(360f, 232f, 750, 380, Move(0f, 0f, -120f, -1f, -1f, 0f), Move(0f, -12f, 0f, 0f, 0f, 0f), 2600, 272, false, 0f, listOf(Ink("M360 232l0 -34M360 232l32.3 -10.5M360 232l20 27.5M360 232l-20 27.5M360 232l-32.3 -10.5", 'I', 17f))),
            ScenePart(464f, 232f, 880, 380, Move(0f, 0f, -120f, -1f, -1f, 0f), Move(0f, -12f, 0f, 0f, 0f, 0f), 2600, 142, false, 0f, listOf(Ink("M464 232l0 -34M464 232l32.3 -10.5M464 232l20 27.5M464 232l-20 27.5M464 232l-32.3 -10.5", 'I', 17f))),
            ScenePart(360f, 606f, 0, 520, Move(0f, 70f, 0f, -0.2f, -0.2f, 0f), null, 0, 0, false, 0f, listOf(Ink("M120 334l214 150a46 46 0 0 0 52 0l214-150v210a62 62 0 0 1-62 62H182a62 62 0 0 1-62-62z", 'I'))),
        ),
        "birthday" to listOf(
            ScenePart(360f, 586f, 0, 440, Move(0f, 0f, 0f, -0.7f, 0f, -1f), null, 0, 0, false, 0f, listOf(Ink("M88 586a272 34 0 1 0 544 0a272 34 0 1 0-544 0z", 'T'))),
            ScenePart(360f, 586f, 80, 520, Move(0f, -150f, 0f, 0f, 0f, -1f), null, 0, 0, false, 0f, listOf(Ink("M150 372h420v150c0 34-94 60-210 60s-210-26-210-60z", 'I'))),
            ScenePart(360f, 372f, 240, 520, Move(0f, -170f, 0f, 0f, 0f, -1f), null, 0, 0, false, 0f, listOf(Ink("M150 372V435.3a25 25 0 0 0 50 0V430a12 12 0 0 1 24 0V446.6a25 25 0 0 0 50 0V444a12 12 0 0 1 24 0V479a25 25 0 0 0 50 0V448a12 12 0 0 1 24 0V451a25 25 0 0 0 50 0V444a12 12 0 0 1 24 0V464.6a25 25 0 0 0 50 0V430a12 12 0 0 1 24 0V431.3a25 25 0 0 0 50 0V372z", 'S'), Ink("M150 372a210 62 0 1 0 420 0a210 62 0 1 0-420 0z", 'S'), Ink("M196 368a164 40 0 1 0 328 0a164 40 0 1 0-328 0z", 'T', 9f))),
            ScenePart(256f, 370f, 480, 400, Move(0f, 0f, 0f, -1f, -1f, 0f), null, 0, 0, false, 0f, listOf(Ink("M254 254h4a13 13 0 0 1 13 13v90a13 13 0 0 1 -13 13h-4a13 13 0 0 1 -13 -13v-90a13 13 0 0 1 13 -13z", 'I'))),
            ScenePart(360f, 382f, 590, 400, Move(0f, 0f, 0f, -1f, -1f, 0f), null, 0, 0, false, 0f, listOf(Ink("M358 232h4a13 13 0 0 1 13 13v124a13 13 0 0 1 -13 13h-4a13 13 0 0 1 -13 -13v-124a13 13 0 0 1 13 -13z", 'I'))),
            ScenePart(464f, 370f, 700, 400, Move(0f, 0f, 0f, -1f, -1f, 0f), null, 0, 0, false, 0f, listOf(Ink("M462 254h4a13 13 0 0 1 13 13v90a13 13 0 0 1 -13 13h-4a13 13 0 0 1 -13 -13v-90a13 13 0 0 1 13 -13z", 'I'))),
            ScenePart(256f, 246f, 800, 420, Move(0f, 0f, 0f, -1f, -1f, 0f), Move(0f, 0f, 7f, -0.08f, 0.1f, 0f), 900, 0, true, 0f, listOf(Ink("M256 162q28 34 28 56a28 28 0 0 1-56 0q0-22 28-56z", 'T'))),
            ScenePart(360f, 224f, 940, 420, Move(0f, 0f, 0f, -1f, -1f, 0f), Move(0f, 0f, -6f, -0.08f, 0.1f, 0f), 1040, 0, true, 0f, listOf(Ink("M360 140q28 34 28 56a28 28 0 0 1-56 0q0-22 28-56z", 'T'))),
            ScenePart(464f, 246f, 1080, 420, Move(0f, 0f, 0f, -1f, -1f, 0f), Move(0f, 0f, 7f, -0.08f, 0.1f, 0f), 820, 0, true, 0f, listOf(Ink("M464 162q28 34 28 56a28 28 0 0 1-56 0q0-22 28-56z", 'T'))),
        ),
        "username" to listOf(
            ScenePart(250f, 520f, 0, 540, Move(0f, 0f, 0f, -0.7f, -0.7f, 0f), null, 0, 0, false, 0f, listOf(Ink("M214 118h292a96 96 0 0 1 96 96v212a96 96 0 0 1-96 96h-150l-96 80a16 16 0 0 1-26-12v-68h-20a96 96 0 0 1-96-96v-212a96 96 0 0 1 96-96z", 'I'))),
            ScenePart(358f, 320f, 200, 700, Move(0f, 0f, -200f, -0.8f, -0.8f, 0f), Move(0f, 0f, 9f, 0f, 0f, 0f), 2800, 0, true, 0f, listOf(Ink("M296 320a56 56 0 1 0 112 0a56 56 0 1 0 -112 0z", 'P', 32f), Ink("M408 262v78a42 42 0 0 0 84 0v-20a140 140 0 1 0-62 116", 'P', 32f))),
        ),
        "password" to listOf(
            ScenePart(250f, 290f, 0, 700, Move(0f, 0f, -95f, -0.3f, -0.3f, 0f), Move(0f, 0f, -13f, 0f, 0f, 0f), 2400, 300, false, 0f, listOf(Ink("M124 290a126 126 0 1 0 252 0a126 126 0 1 0 -252 0z", 'I'), Ink("M342 376L548 582", 'I', 62f), Ink("M452 486l58-58M520 554l52-52", 'I', 50f), Ink("M200 290a50 50 0 1 0 100 0a50 50 0 1 0 -100 0z", 'P'))),
            ScenePart(410f, 240f, 360, 460, Move(0f, 0f, 0f, -1f, -1f, 0f), null, 0, 0, false, 0f, listOf(Ink("M446 150h110a50 50 0 0 1 50 50v0a50 50 0 0 1 -50 50h-110a50 50 0 0 1 -50 -50v0a50 50 0 0 1 50 -50z", 'S'))),
            ScenePart(452f, 200f, 560, 300, Move(0f, 0f, 0f, -1f, -1f, 0f), null, 0, 0, false, 0f, listOf(Ink("M437 200a15 15 0 1 0 30 0a15 15 0 1 0 -30 0z", 'I'))),
            ScenePart(501f, 200f, 670, 300, Move(0f, 0f, 0f, -1f, -1f, 0f), null, 0, 0, false, 0f, listOf(Ink("M486 200a15 15 0 1 0 30 0a15 15 0 1 0 -30 0z", 'I'))),
            ScenePart(550f, 200f, 780, 300, Move(0f, 0f, 0f, -1f, -1f, 0f), null, 0, 0, false, 0f, listOf(Ink("M535 200a15 15 0 1 0 30 0a15 15 0 1 0 -30 0z", 'I'))),
        ),
        "recovery" to listOf(
            ScenePart(360f, 360f, 0, 820, Move(-190f, 0f, -200f, 0f, 0f, -1f), Move(0f, -10f, 7f, 0f, 0f, 0f), 3000, 0, true, 0f, listOf(Ink("M188 360a172 172 0 1 0 344 0a172 172 0 1 0 -344 0z", 'I', 124f), Ink("M500 166.3A240 240 0 0 1 553.7 220L453.3 292.1A116 116 0 0 0 427.9 266.7z", 'S'), Ink("M553.7 500A240 240 0 0 1 500 553.7L427.9 453.3A116 116 0 0 0 453.3 427.9z", 'S'), Ink("M220 553.7A240 240 0 0 1 166.3 500L266.7 427.9A116 116 0 0 0 292.1 453.3z", 'S'), Ink("M166.3 220A240 240 0 0 1 220 166.3L292.1 266.7A116 116 0 0 0 266.7 292.1z", 'S'))),
        ),
        "signin" to listOf(
            ScenePart(346f, 360f, 0, 420, Move(0f, 0f, 0f, -0.1f, -0.1f, -1f), null, 0, 0, false, 0f, listOf(Ink("M240 104h212a44 44 0 0 1 44 44v424a44 44 0 0 1 -44 44h-212a44 44 0 0 1 -44 -44v-424a44 44 0 0 1 44 -44z", 'S'))),
            ScenePart(196f, 360f, 120, 760, Move(0f, 0f, 0f, 0.186f, 0f, -1f), null, 0, 0, false, 0f, listOf(Ink("M196 148a44 44 0 0 1 44-44h10l170 62a44 44 0 0 1 29 41v302a44 44 0 0 1-29 41l-170 62h-10a44 44 0 0 1-44-44z", 'I'), Ink("M378 362a20 20 0 1 0 40 0a20 20 0 1 0 -40 0z", 'P'))),
            ScenePart(560f, 360f, 480, 480, Move(130f, 0f, 0f, 0f, 0f, -1f), Move(-24f, 0f, 0f, 0f, 0f, 0f), 1500, 0, false, 0f, listOf(Ink("M640 360h-116M568 306l-54 54l54 54", 'T', 34f))),
        ),
        "welcome" to listOf(
            ScenePart(250f, 250f, 0, 700, Move(-60f, 50f, -22f, -0.4f, -0.4f, -1f), Move(0f, -8f, -2.5f, 0f, 0f, 0f), 3400, 0, true, -9f, listOf(Ink("M158 86h206a62 62 0 0 1 62 62v176a62 62 0 0 1 -62 62h-206a62 62 0 0 1 -62 -62v-176a62 62 0 0 1 62 -62z", 'T'), Ink("M136 330l84-96q18-20 36 0l46 52l24-24q16-16 32 0l36 38q14 30-20 40h-218q-26-2-20-10z", 'S'), Ink("M298 166a34 34 0 1 0 68 0a34 34 0 1 0 -68 0z", 'P'))),
            ScenePart(560f, 480f, 150, 620, Move(0f, 0f, 0f, -0.7f, -0.7f, -1f), null, 0, 0, false, 0f, listOf(Ink("M330 236h300a92 92 0 0 1 92 92v78a92 92 0 0 1-92 92h-46v62a16 16 0 0 1-27 11l-78-73h-149a92 92 0 0 1-92-92v-78a92 92 0 0 1 92-92z", 'I'))),
            ScenePart(306f, 334f, 480, 520, Move(0f, 0f, 0f, -1f, 0f, 0f), null, 0, 0, false, 0f, listOf(Ink("M322 318h298a16 16 0 0 1 16 16v0a16 16 0 0 1 -16 16h-298a16 16 0 0 1 -16 -16v0a16 16 0 0 1 16 -16z", 'P'))),
            ScenePart(306f, 400f, 600, 520, Move(0f, 0f, 0f, -1f, 0f, 0f), null, 0, 0, false, 0f, listOf(Ink("M322 384h184a16 16 0 0 1 16 16v0a16 16 0 0 1 -16 16h-184a16 16 0 0 1 -16 -16v0a16 16 0 0 1 16 -16z", 'T'))),
            ScenePart(190f, 610f, 340, 560, Move(0f, 0f, 0f, -0.8f, -0.8f, -1f), null, 0, 0, false, 0f, listOf(Ink("M150 470h210a72 72 0 0 1 0 144h-118l-66 56a14 14 0 0 1-23-11v-45h-3a72 72 0 0 1 0-144z", 'S'))),
            ScenePart(160f, 542f, 620, 360, Move(0f, 0f, 0f, -1f, -1f, 0f), Move(0f, 0f, 0f, 0f, -0.45f, 0f), 760, 0, true, 0f, listOf(Ink("M160 529h0a8 8 0 0 1 8 8v10a8 8 0 0 1 -8 8h0a8 8 0 0 1 -8 -8v-10a8 8 0 0 1 8 -8z", 'I'))),
            ScenePart(190f, 542f, 665, 360, Move(0f, 0f, 0f, -1f, -1f, 0f), Move(0f, 0f, 0f, 0f, 0.5f, 0f), 870, 60, true, 0f, listOf(Ink("M190 515h0a8 8 0 0 1 8 8v38a8 8 0 0 1 -8 8h0a8 8 0 0 1 -8 -8v-38a8 8 0 0 1 8 -8z", 'I'))),
            ScenePart(220f, 542f, 710, 360, Move(0f, 0f, 0f, -1f, -1f, 0f), Move(0f, 0f, 0f, 0f, -0.45f, 0f), 980, 120, true, 0f, listOf(Ink("M220 501h0a8 8 0 0 1 8 8v66a8 8 0 0 1 -8 8h0a8 8 0 0 1 -8 -8v-66a8 8 0 0 1 8 -8z", 'I'))),
            ScenePart(250f, 542f, 755, 360, Move(0f, 0f, 0f, -1f, -1f, 0f), Move(0f, 0f, 0f, 0f, 0.5f, 0f), 760, 180, true, 0f, listOf(Ink("M250 519h0a8 8 0 0 1 8 8v30a8 8 0 0 1 -8 8h0a8 8 0 0 1 -8 -8v-30a8 8 0 0 1 8 -8z", 'I'))),
            ScenePart(280f, 542f, 800, 360, Move(0f, 0f, 0f, -1f, -1f, 0f), Move(0f, 0f, 0f, 0f, -0.45f, 0f), 870, 240, true, 0f, listOf(Ink("M280 507h0a8 8 0 0 1 8 8v54a8 8 0 0 1 -8 8h0a8 8 0 0 1 -8 -8v-54a8 8 0 0 1 8 -8z", 'I'))),
            ScenePart(310f, 542f, 845, 360, Move(0f, 0f, 0f, -1f, -1f, 0f), Move(0f, 0f, 0f, 0f, 0.5f, 0f), 980, 300, true, 0f, listOf(Ink("M310 494h0a8 8 0 0 1 8 8v80a8 8 0 0 1 -8 8h0a8 8 0 0 1 -8 -8v-80a8 8 0 0 1 8 -8z", 'I'))),
            ScenePart(340f, 542f, 890, 360, Move(0f, 0f, 0f, -1f, -1f, 0f), Move(0f, 0f, 0f, 0f, -0.45f, 0f), 760, 360, true, 0f, listOf(Ink("M340 513h0a8 8 0 0 1 8 8v42a8 8 0 0 1 -8 8h0a8 8 0 0 1 -8 -8v-42a8 8 0 0 1 8 -8z", 'I'))),
            ScenePart(370f, 542f, 935, 360, Move(0f, 0f, 0f, -1f, -1f, 0f), Move(0f, 0f, 0f, 0f, 0.5f, 0f), 870, 420, true, 0f, listOf(Ink("M370 525h0a8 8 0 0 1 8 8v18a8 8 0 0 1 -8 8h0a8 8 0 0 1 -8 -8v-18a8 8 0 0 1 8 -8z", 'I'))),
            ScenePart(690f, 196f, 760, 560, Move(0f, 0f, -30f, -1f, -1f, 0f), Move(0f, 0f, 0f, 0.08f, 0.08f, 0f), 1200, 200, false, 0f, listOf(Ink("M612 196a78 78 0 1 0 156 0a78 78 0 1 0 -156 0z", 'S'), Ink("M690 232.6L651.5 194.1A23.9 23.9 0 0 1 690 165A23.9 23.9 0 0 1 728.5 194.1z", 'I'))),
        ),
    )
}
