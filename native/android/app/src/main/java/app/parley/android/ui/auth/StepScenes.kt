package app.parley.android.ui.auth

// Written by scripts/step-scenes.py: the sign-up pictures as moving parts (StepArt.kt draws them; the website has the same in step-scenes.ts).

/** How far a part is from its place: before it has come in, or at the far end of what it goes on doing. */
internal class Move(val x: Float = 0f, val y: Float = 0f, val r: Float = 0f, val sx: Float = 0f, val sy: Float = 0f, val a: Float = 0f)

/** One shape: its path, its ink (I ink, T taupe, S sand, P paper, G the gap round a part, in what it stands on), and its line's width when it is drawn as a line. */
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
        "storage" to listOf(
            ScenePart(330f, 640f, 0, 540, Move(0f, 80f, 0f, -0.12f, -0.12f, 0f), null, 0, 0, false, 0f, listOf(Ink("M258 76h176a62 62 0 0 1 62 62v444a62 62 0 0 1 -62 62h-176a62 62 0 0 1 -62 -62v-444a62 62 0 0 1 62 -62z", 'I'), Ink("M262 106h168a36 36 0 0 1 36 36v436a36 36 0 0 1 -36 36h-168a36 36 0 0 1 -36 -36v-436a36 36 0 0 1 36 -36z", 'P'))),
            ScenePart(346f, 550f, 260, 420, Move(0f, -426f, 0f, 0f, 0f, -1f), null, 0, 0, false, 0f, listOf(Ink("M268 506h156a22 22 0 0 1 22 22v44a22 22 0 0 1 -22 22h-156a22 22 0 0 1 -22 -22v-44a22 22 0 0 1 22 -22z", 'T'))),
            ScenePart(346f, 450f, 390, 420, Move(0f, -326f, 0f, 0f, 0f, -1f), null, 0, 0, false, 0f, listOf(Ink("M268 406h156a22 22 0 0 1 22 22v44a22 22 0 0 1 -22 22h-156a22 22 0 0 1 -22 -22v-44a22 22 0 0 1 22 -22z", 'S'))),
            ScenePart(346f, 350f, 520, 420, Move(0f, -226f, 0f, 0f, 0f, -1f), null, 0, 0, false, 0f, listOf(Ink("M268 306h156a22 22 0 0 1 22 22v44a22 22 0 0 1 -22 22h-156a22 22 0 0 1 -22 -22v-44a22 22 0 0 1 22 -22z", 'T'))),
            ScenePart(346f, 250f, 650, 420, Move(0f, -126f, 0f, 0f, 0f, -1f), null, 0, 0, false, 0f, listOf(Ink("M268 206h156a22 22 0 0 1 22 22v44a22 22 0 0 1 -22 22h-156a22 22 0 0 1 -22 -22v-44a22 22 0 0 1 22 -22z", 'S'))),
            ScenePart(504f, 520f, 860, 460, Move(0f, 0f, -30f, -1f, -1f, 0f), Move(0f, 0f, 0f, 0.07f, 0.07f, 0f), 1300, 100, false, 0f, listOf(Ink("M386 520a118 118 0 1 0 236 0a118 118 0 1 0 -236 0z", 'G'), Ink("M408 520a96 96 0 1 0 192 0a96 96 0 1 0 -192 0z", 'I'), Ink("M504 470v52M504 566v1", 'P', 26f))),
        ),
        "shield" to listOf(
            ScenePart(360f, 600f, 0, 560, Move(0f, 40f, 0f, -0.5f, -0.5f, 0f), null, 0, 0, false, 0f, listOf(Ink("M360 78q104 78 214 86a30 30 0 0 1 28 30v150c0 144-98 236-242 290c-144-54-242-146-242-290v-150a30 30 0 0 1 28-30q110-8 214-86z", 'I'))),
            ScenePart(360f, 300f, 320, 460, Move(0f, 0f, -20f, -1f, -1f, 0f), null, 0, 0, false, 0f, listOf(Ink("M282 276l56 56l104-112", 'P', 44f))),
            ScenePart(360f, 478f, 480, 460, Move(0f, 0f, 0f, -1f, -1f, 0f), null, 0, 0, false, 0f, listOf(Ink("M248 396h224a82 82 0 0 1 82 82v0a82 82 0 0 1 -82 82h-224a82 82 0 0 1 -82 -82v0a82 82 0 0 1 82 -82z", 'G'), Ink("M248 418h224a60 60 0 0 1 60 60v0a60 60 0 0 1 -60 60h-224a60 60 0 0 1 -60 -60v0a60 60 0 0 1 60 -60z", 'S'))),
            ScenePart(264f, 478f, 640, 300, Move(0f, 0f, 0f, -1f, -1f, 0f), Move(0f, -14f, 0f, 0f, 0f, 0f), 1700, 300, false, 0f, listOf(Ink("M246 478a18 18 0 1 0 36 0a18 18 0 1 0 -36 0z", 'I'))),
            ScenePart(328f, 478f, 730, 300, Move(0f, 0f, 0f, -1f, -1f, 0f), Move(0f, -14f, 0f, 0f, 0f, 0f), 1700, 240, false, 0f, listOf(Ink("M310 478a18 18 0 1 0 36 0a18 18 0 1 0 -36 0z", 'I'))),
            ScenePart(392f, 478f, 820, 300, Move(0f, 0f, 0f, -1f, -1f, 0f), Move(0f, -14f, 0f, 0f, 0f, 0f), 1700, 180, false, 0f, listOf(Ink("M374 478a18 18 0 1 0 36 0a18 18 0 1 0 -36 0z", 'I'))),
            ScenePart(456f, 478f, 910, 300, Move(0f, 0f, 0f, -1f, -1f, 0f), Move(0f, -14f, 0f, 0f, 0f, 0f), 1700, 120, false, 0f, listOf(Ink("M438 478a18 18 0 1 0 36 0a18 18 0 1 0 -36 0z", 'I'))),
        ),
        "passkey" to listOf(
            ScenePart(360f, 360f, 0, 520, Move(0f, 0f, -8f, -0.3f, -0.3f, 0f), null, 0, 0, false, 0f, listOf(Ink("M240 108h240a132 132 0 0 1 132 132v240a132 132 0 0 1 -132 132h-240a132 132 0 0 1 -132 -132v-240a132 132 0 0 1 132 -132z", 'S'))),
            ScenePart(360f, 400f, 200, 420, Move(0f, 0f, 0f, -0.6f, -0.6f, -1f), Move(0f, 0f, 0f, 0.05f, 0.05f, 0f), 2000, 330, false, 0f, listOf(Ink("M360 372v52q0 44-14 84", 'I', 32f))),
            ScenePart(360f, 400f, 310, 420, Move(0f, 0f, 0f, -0.6f, -0.6f, -1f), Move(0f, 0f, 0f, 0.05f, 0.05f, 0f), 2000, 310, false, 0f, listOf(Ink("M292 470q8-34 8-72v-26a60 60 0 0 1 120 0v44q0 56-20 108", 'I', 32f))),
            ScenePart(360f, 400f, 420, 420, Move(0f, 0f, 0f, -0.6f, -0.6f, -1f), Move(0f, 0f, 0f, 0.05f, 0.05f, 0f), 2000, 290, false, 0f, listOf(Ink("M232 432q6-26 6-60a122 122 0 0 1 244 0v36q0 40-8 80", 'I', 32f))),
            ScenePart(360f, 400f, 530, 420, Move(0f, 0f, 0f, -0.6f, -0.6f, -1f), Move(0f, 0f, 0f, 0.05f, 0.05f, 0f), 2000, 270, false, 0f, listOf(Ink("M206 262a182 182 0 0 1 308 0", 'I', 32f))),
            ScenePart(524f, 532f, 760, 460, Move(0f, 0f, -40f, -1f, -1f, 0f), null, 0, 0, false, 0f, listOf(Ink("M422 532a102 102 0 1 0 204 0a102 102 0 1 0 -204 0z", 'G'), Ink("M442 532a82 82 0 1 0 164 0a82 82 0 1 0 -164 0z", 'I'), Ink("M486 534l28 28l50-56", 'P', 26f))),
        ),
        "account" to listOf(
            ScenePart(262f, 286f, 0, 540, Move(70f, 0f, 0f, -0.4f, -0.4f, -1f), Move(16f, 0f, 0f, 0f, 0f, 0f), 2600, 300, false, 0f, listOf(Ink("M96 286a166 166 0 1 0 332 0a166 166 0 1 0 -332 0z", 'S'), Ink("M216 246a46 46 0 1 0 92 0a46 46 0 1 0 -92 0z", 'T'), Ink("M178 378a84 84 0 0 1 168 0q0 14-14 14h-140q-14 0-14-14z", 'T'))),
            ScenePart(444f, 430f, 160, 560, Move(-70f, 0f, 0f, -0.4f, -0.4f, -1f), Move(-16f, 0f, 0f, 0f, 0f, 0f), 2600, 120, false, 0f, listOf(Ink("M252 430a192 192 0 1 0 384 0a192 192 0 1 0 -384 0z", 'G'), Ink("M274 430a170 170 0 1 0 340 0a170 170 0 1 0 -340 0z", 'I'), Ink("M398 390a46 46 0 1 0 92 0a46 46 0 1 0 -92 0z", 'P'), Ink("M360 522a84 84 0 0 1 168 0q0 14-14 14h-140q-14 0-14-14z", 'P'))),
            ScenePart(574f, 220f, 600, 420, Move(0f, 0f, -90f, -1f, -1f, 0f), null, 0, 0, false, 0f, listOf(Ink("M574 160v120M514 220h120", 'I', 34f))),
        ),
        "backup" to listOf(
            ScenePart(360f, 566f, 0, 580, Move(0f, 40f, 0f, -0.4f, -0.4f, 0f), null, 0, 0, false, 0f, listOf(Ink("M214 566a134 134 0 0 1-14-267a180 180 0 0 1 344-26a148 148 0 0 1-14 293z", 'I'))),
            ScenePart(360f, 440f, 320, 620, Move(0f, 240f, 0f, 0f, 0f, -1f), Move(0f, -22f, 0f, 0f, 0f, 0f), 2400, 200, false, 0f, listOf(Ink("M286 356h148a46 46 0 0 1 46 46v52a46 46 0 0 1-46 46h-62l-40 36a9 9 0 0 1-15-7v-29h-31a46 46 0 0 1-46-46v-52a46 46 0 0 1 46-46z", 'S'), Ink("M294 412h132M294 450h76", 'I', 18f))),
        ),
        "sync" to listOf(
            ScenePart(240f, 560f, 0, 540, Move(-70f, 0f, 0f, 0f, 0f, -1f), null, 0, 0, false, 0f, listOf(Ink("M116 268h292a40 40 0 0 1 40 40v170a40 40 0 0 1 -40 40h-292a40 40 0 0 1 -40 -40v-170a40 40 0 0 1 40 -40z", 'I'), Ink("M122 296h280a18 18 0 0 1 18 18v158a18 18 0 0 1 -18 18h-280a18 18 0 0 1 -18 -18v-158a18 18 0 0 1 18 -18z", 'P'), Ink("M62 530h400a22 22 0 0 1 22 22v0a22 22 0 0 1 -22 22h-400a22 22 0 0 1 -22 -22v0a22 22 0 0 1 22 -22z", 'I'))),
            ScenePart(560f, 574f, 140, 540, Move(70f, 0f, 0f, 0f, 0f, -1f), null, 0, 0, false, 0f, listOf(Ink("M510 226h114a56 56 0 0 1 56 56v258a56 56 0 0 1 -56 56h-114a56 56 0 0 1 -56 -56v-258a56 56 0 0 1 56 -56z", 'G'), Ink("M516 248h102a40 40 0 0 1 40 40v246a40 40 0 0 1 -40 40h-102a40 40 0 0 1 -40 -40v-246a40 40 0 0 1 40 -40z", 'S'), Ink("M546 268h42a6 6 0 0 1 6 6v0a6 6 0 0 1 -6 6h-42a6 6 0 0 1 -6 -6v0a6 6 0 0 1 6 -6z", 'T'))),
            ScenePart(236f, 190f, 420, 420, Move(-120f, 60f, 0f, -0.7f, -0.7f, -1f), Move(18f, -16f, 0f, 0f, 0f, 0f), 1900, 280, false, 0f, listOf(Ink("M192 156h88a24 24 0 0 1 24 24v20a24 24 0 0 1-24 24h-60l-24 22a5 5 0 0 1-8-4v-19a24 24 0 0 1-20-23v-20a24 24 0 0 1 24-24z", 'T'))),
            ScenePart(388f, 122f, 560, 420, Move(-120f, 60f, 0f, -0.7f, -0.7f, -1f), Move(18f, -16f, 0f, 0f, 0f, 0f), 1900, 260, false, 0f, listOf(Ink("M344 88h88a24 24 0 0 1 24 24v20a24 24 0 0 1-24 24h-60l-24 22a5 5 0 0 1-8-4v-19a24 24 0 0 1-20-23v-20a24 24 0 0 1 24-24z", 'I'))),
            ScenePart(552f, 166f, 700, 420, Move(-120f, 60f, 0f, -0.7f, -0.7f, -1f), Move(18f, -16f, 0f, 0f, 0f, 0f), 1900, 240, false, 0f, listOf(Ink("M508 132h88a24 24 0 0 1 24 24v20a24 24 0 0 1-24 24h-60l-24 22a5 5 0 0 1-8-4v-19a24 24 0 0 1-20-23v-20a24 24 0 0 1 24-24z", 'T'))),
        ),
    )
}
