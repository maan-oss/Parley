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
        "lock" to listOf(
            ScenePart(360f, 360f, 0, 480, Move(0f, 0f, -6f, -0.28f, -0.28f, 0f), null, 0, 0, false, 0f, listOf(Ink("M234 96h252a138 138 0 0 1 138 138v252a138 138 0 0 1 -138 138h-252a138 138 0 0 1 -138 -138v-252a138 138 0 0 1 138 -138z", 'S'))),
            ScenePart(360f, 330f, 260, 520, Move(0f, -64f, 0f, 0f, 0f, 0f), null, 0, 0, false, 0f, listOf(Ink("M280 340v-56a80 80 0 0 1 160 0v56", 'I', 40f))),
            ScenePart(360f, 520f, 140, 460, Move(0f, 0f, 0f, -0.5f, -0.5f, -1f), null, 0, 0, false, 0f, listOf(Ink("M276 320h168a58 58 0 0 1 58 58v96a58 58 0 0 1 -58 58h-168a58 58 0 0 1 -58 -58v-96a58 58 0 0 1 58 -58z", 'I'))),
            ScenePart(296f, 426f, 480, 300, Move(0f, 0f, 0f, -1f, -1f, 0f), Move(0f, -12f, 0f, 0f, 0f, 0f), 1700, 300, false, 0f, listOf(Ink("M277 426a19 19 0 1 0 38 0a19 19 0 1 0 -38 0z", 'S'))),
            ScenePart(360f, 426f, 570, 300, Move(0f, 0f, 0f, -1f, -1f, 0f), Move(0f, -12f, 0f, 0f, 0f, 0f), 1700, 210, false, 0f, listOf(Ink("M341 426a19 19 0 1 0 38 0a19 19 0 1 0 -38 0z", 'S'))),
            ScenePart(424f, 426f, 660, 300, Move(0f, 0f, 0f, -1f, -1f, 0f), Move(0f, -12f, 0f, 0f, 0f, 0f), 1700, 120, false, 0f, listOf(Ink("M405 426a19 19 0 1 0 38 0a19 19 0 1 0 -38 0z", 'S'))),
            ScenePart(548f, 548f, 760, 440, Move(0f, 0f, -40f, -1f, -1f, 0f), null, 0, 0, false, 0f, listOf(Ink("M444 548a104 104 0 1 0 208 0a104 104 0 1 0 -208 0z", 'G'), Ink("M466 548a82 82 0 1 0 164 0a82 82 0 1 0 -164 0z", 'I'), Ink("M510 550l28 28l50-56", 'P', 26f))),
        ),
        "storage" to listOf(
            ScenePart(360f, 360f, 0, 480, Move(0f, 0f, -6f, -0.28f, -0.28f, 0f), null, 0, 0, false, 0f, listOf(Ink("M234 96h252a138 138 0 0 1 138 138v252a138 138 0 0 1 -138 138h-252a138 138 0 0 1 -138 -138v-252a138 138 0 0 1 138 -138z", 'S'))),
            ScenePart(360f, 540f, 140, 480, Move(0f, 0f, 0f, -0.4f, -0.4f, -1f), null, 0, 0, false, 0f, listOf(Ink("M300 168h120a54 54 0 0 1 54 54v276a54 54 0 0 1 -54 54h-120a54 54 0 0 1 -54 -54v-276a54 54 0 0 1 54 -54z", 'I'))),
            ScenePart(360f, 492f, 300, 380, Move(0f, -312f, 0f, 0f, 0f, -1f), null, 0, 0, false, 0f, listOf(Ink("M292 462h136a16 16 0 0 1 16 16v28a16 16 0 0 1 -16 16h-136a16 16 0 0 1 -16 -16v-28a16 16 0 0 1 16 -16z", 'P'))),
            ScenePart(360f, 422f, 410, 380, Move(0f, -242f, 0f, 0f, 0f, -1f), null, 0, 0, false, 0f, listOf(Ink("M292 392h136a16 16 0 0 1 16 16v28a16 16 0 0 1 -16 16h-136a16 16 0 0 1 -16 -16v-28a16 16 0 0 1 16 -16z", 'S'))),
            ScenePart(360f, 352f, 520, 380, Move(0f, -172f, 0f, 0f, 0f, -1f), null, 0, 0, false, 0f, listOf(Ink("M292 322h136a16 16 0 0 1 16 16v28a16 16 0 0 1 -16 16h-136a16 16 0 0 1 -16 -16v-28a16 16 0 0 1 16 -16z", 'P'))),
            ScenePart(360f, 282f, 630, 380, Move(0f, -102f, 0f, 0f, 0f, -1f), null, 0, 0, false, 0f, listOf(Ink("M292 252h136a16 16 0 0 1 16 16v28a16 16 0 0 1 -16 16h-136a16 16 0 0 1 -16 -16v-28a16 16 0 0 1 16 -16z", 'S'))),
            ScenePart(548f, 548f, 800, 440, Move(0f, 0f, -40f, -1f, -1f, 0f), null, 0, 0, false, 0f, listOf(Ink("M444 548a104 104 0 1 0 208 0a104 104 0 1 0 -208 0z", 'G'), Ink("M466 548a82 82 0 1 0 164 0a82 82 0 1 0 -164 0z", 'I'), Ink("M548 506v46M548 590v1", 'P', 26f))),
        ),
        "passkey" to listOf(
            ScenePart(360f, 360f, 0, 480, Move(0f, 0f, -6f, -0.28f, -0.28f, 0f), null, 0, 0, false, 0f, listOf(Ink("M234 96h252a138 138 0 0 1 138 138v252a138 138 0 0 1 -138 138h-252a138 138 0 0 1 -138 -138v-252a138 138 0 0 1 138 -138z", 'S'))),
            ScenePart(360f, 390f, 200, 420, Move(0f, 0f, 0f, -0.6f, -0.6f, -1f), Move(0f, 0f, 0f, 0.05f, 0.05f, 0f), 2000, 330, false, 0f, listOf(Ink("M360 372v52q0 44-14 84", 'I', 32f))),
            ScenePart(360f, 390f, 310, 420, Move(0f, 0f, 0f, -0.6f, -0.6f, -1f), Move(0f, 0f, 0f, 0.05f, 0.05f, 0f), 2000, 310, false, 0f, listOf(Ink("M292 470q8-34 8-72v-26a60 60 0 0 1 120 0v44q0 56-20 108", 'I', 32f))),
            ScenePart(360f, 390f, 420, 420, Move(0f, 0f, 0f, -0.6f, -0.6f, -1f), Move(0f, 0f, 0f, 0.05f, 0.05f, 0f), 2000, 290, false, 0f, listOf(Ink("M232 432q6-26 6-60a122 122 0 0 1 244 0v36q0 40-8 80", 'I', 32f))),
            ScenePart(360f, 390f, 530, 420, Move(0f, 0f, 0f, -0.6f, -0.6f, -1f), Move(0f, 0f, 0f, 0.05f, 0.05f, 0f), 2000, 270, false, 0f, listOf(Ink("M206 262a182 182 0 0 1 308 0", 'I', 32f))),
            ScenePart(548f, 548f, 760, 440, Move(0f, 0f, -40f, -1f, -1f, 0f), null, 0, 0, false, 0f, listOf(Ink("M444 548a104 104 0 1 0 208 0a104 104 0 1 0 -208 0z", 'G'), Ink("M466 548a82 82 0 1 0 164 0a82 82 0 1 0 -164 0z", 'I'), Ink("M510 550l28 28l50-56", 'P', 26f))),
        ),
        "account" to listOf(
            ScenePart(360f, 360f, 0, 480, Move(0f, 0f, -6f, -0.28f, -0.28f, 0f), null, 0, 0, false, 0f, listOf(Ink("M234 96h252a138 138 0 0 1 138 138v252a138 138 0 0 1 -138 138h-252a138 138 0 0 1 -138 -138v-252a138 138 0 0 1 138 -138z", 'S'))),
            ScenePart(436f, 330f, 160, 480, Move(60f, 0f, 0f, -0.4f, -0.4f, -1f), Move(-10f, 0f, 0f, 0f, 0f, 0f), 2600, 300, false, 0f, listOf(Ink("M390.2 275.7a47.8 47.8 0 1 0 95.7 0a47.8 47.8 0 1 0 -95.7 0z", 'T'), Ink("M351.5 410a86.5 86.5 0 0 1 173 0q0 14.7-14.7 14.7h-143.5q-14.7 0-14.7-14.7z", 'T'))),
            ScenePart(308f, 380f, 300, 500, Move(-60f, 0f, 0f, -0.4f, -0.4f, -1f), Move(10f, 0f, 0f, 0f, 0f, 0f), 2600, 120, false, 0f, listOf(Ink("M233 322a73 73 0 1 0 146 0a73 73 0 1 0 -146 0z", 'S'), Ink("M178 508a128 128 0 0 1 256 0z", 'S'), Ink("M247.8 320.5a58.2 58.2 0 1 0 116.5 0a58.2 58.2 0 1 0 -116.5 0z", 'I'), Ink("M200.7 484a105.3 105.3 0 0 1 210.6 0q0 17.9-17.9 17.9h-174.7q-17.9 0-17.9-17.9z", 'I'))),
            ScenePart(548f, 548f, 700, 440, Move(0f, 0f, -40f, -1f, -1f, 0f), null, 0, 0, false, 0f, listOf(Ink("M444 548a104 104 0 1 0 208 0a104 104 0 1 0 -208 0z", 'G'), Ink("M466 548a82 82 0 1 0 164 0a82 82 0 1 0 -164 0z", 'I'), Ink("M548 510v76M510 548h76", 'P', 26f))),
        ),
        "backup" to listOf(
            ScenePart(360f, 360f, 0, 480, Move(0f, 0f, -6f, -0.28f, -0.28f, 0f), null, 0, 0, false, 0f, listOf(Ink("M234 96h252a138 138 0 0 1 138 138v252a138 138 0 0 1 -138 138h-252a138 138 0 0 1 -138 -138v-252a138 138 0 0 1 138 -138z", 'S'))),
            ScenePart(360f, 470f, 160, 520, Move(0f, 30f, 0f, -0.5f, -0.5f, 0f), null, 0, 0, false, 0f, listOf(Ink("M254 486a86 86 0 0 1-8-172a118 118 0 0 1 226-17a95 95 0 0 1-9 189z", 'I'))),
            ScenePart(360f, 400f, 440, 420, Move(-40f, 0f, 0f, 0f, 0f, -1f), null, 0, 0, false, 0f, listOf(Ink("M306 372h108M306 414h66", 'S', 24f))),
            ScenePart(548f, 548f, 700, 440, Move(0f, 0f, -40f, -1f, -1f, 0f), null, 0, 0, false, 0f, listOf(Ink("M444 548a104 104 0 1 0 208 0a104 104 0 1 0 -208 0z", 'G'), Ink("M466 548a82 82 0 1 0 164 0a82 82 0 1 0 -164 0z", 'I'), Ink("M548 588v-78M514 544l34-34l34 34", 'P', 26f))),
        ),
        "import" to listOf(
            ScenePart(250f, 250f, 300, 620, Move(0f, -200f, -14f, 0f, 0f, -1f), Move(0f, -12f, 0f, 0f, 0f, 0f), 2200, 260, false, -6f, listOf(Ink("M189.2 196h101.7a49.2 49.2 0 0 1 49.2 49.2v19.7a49.2 49.2 0 0 1 -49.2 49.2h-101.7a49.2 49.2 0 0 1 -49.2 -49.2v-19.7a49.2 49.2 0 0 1 49.2 -49.2z", 'T'), Ink("M166 308l-6 38a6 6 0 0 0 10 5l40 -38z", 'T'))),
            ScenePart(470f, 220f, 440, 620, Move(0f, -200f, 14f, 0f, 0f, -1f), Move(0f, -14f, 0f, 0f, 0f, 0f), 2200, 60, false, 5f, listOf(Ink("M433.2 150h101.7a49.2 49.2 0 0 1 49.2 49.2v19.7a49.2 49.2 0 0 1 -49.2 49.2h-101.7a49.2 49.2 0 0 1 -49.2 -49.2v-19.7a49.2 49.2 0 0 1 49.2 -49.2z", 'S'), Ink("M558 262l6 38a6 6 0 0 0 -10 5l-40 -38z", 'S'), Ink("M430 194h108M430 226h60", 'I', 16f))),
            ScenePart(360f, 300f, 600, 620, Move(0f, -260f, 0f, 0f, 0f, -1f), Move(0f, -10f, 0f, 0f, 0f, 0f), 2200, 420, false, 0f, listOf(Ink("M308.7 286h102.7a46.7 46.7 0 0 1 46.7 46.7v18.7a46.7 46.7 0 0 1 -46.7 46.7h-102.7a46.7 46.7 0 0 1 -46.7 -46.7v-18.7a46.7 46.7 0 0 1 46.7 -46.7z", 'S'), Ink("M288 392l-6 38a6 6 0 0 0 10 5l40 -38z", 'S'), Ink("M306 342h1M360 342h1M414 342h1", 'I', 26f))),
            ScenePart(360f, 600f, 0, 520, Move(0f, 60f, 0f, -0.15f, -0.15f, 0f), null, 0, 0, false, 0f, listOf(Ink("M104 424a30 30 0 0 1 30-30h112a30 30 0 0 1 27 17l24 48a30 30 0 0 0 27 17h72a30 30 0 0 0 27-17l24-48a30 30 0 0 1 27-17h112a30 30 0 0 1 30 30v122a74 74 0 0 1-74 74H178a74 74 0 0 1-74-74z", 'I'))),
        ),
        "enjoy" to listOf(
            ScenePart(360f, 620f, 0, 560, Move(0f, 90f, 0f, -0.14f, -0.14f, 0f), null, 0, 0, false, 0f, listOf(Ink("M270 76h180a66 66 0 0 1 66 66v428a66 66 0 0 1 -66 66h-180a66 66 0 0 1 -66 -66v-428a66 66 0 0 1 66 -66z", 'I'), Ink("M274 104h172a42 42 0 0 1 42 42v420a42 42 0 0 1 -42 42h-172a42 42 0 0 1 -42 -42v-420a42 42 0 0 1 42 -42z", 'P'), Ink("M330 122h60a6 6 0 0 1 6 6v0a6 6 0 0 1 -6 6h-60a6 6 0 0 1 -6 -6v0a6 6 0 0 1 6 -6z", 'I'))),
            ScenePart(250f, 193f, 420, 360, Move(0f, 0f, 0f, -1f, -1f, 0f), null, 0, 0, false, 0f, listOf(Ink("M277 166h98a27 27 0 0 1 27 27v0a27 27 0 0 1 -27 27h-98a27 27 0 0 1 -27 -27v0a27 27 0 0 1 27 -27z", 'S'))),
            ScenePart(470f, 265f, 590, 360, Move(0f, 0f, 0f, -1f, -1f, 0f), null, 0, 0, false, 0f, listOf(Ink("M355 238h88a27 27 0 0 1 27 27v0a27 27 0 0 1 -27 27h-88a27 27 0 0 1 -27 -27v0a27 27 0 0 1 27 -27z", 'I'))),
            ScenePart(250f, 337f, 760, 360, Move(0f, 0f, 0f, -1f, -1f, 0f), null, 0, 0, false, 0f, listOf(Ink("M277 310h130a27 27 0 0 1 27 27v0a27 27 0 0 1 -27 27h-130a27 27 0 0 1 -27 -27v0a27 27 0 0 1 27 -27z", 'S'))),
            ScenePart(470f, 409f, 930, 360, Move(0f, 0f, 0f, -1f, -1f, 0f), null, 0, 0, false, 0f, listOf(Ink("M319 382h124a27 27 0 0 1 27 27v0a27 27 0 0 1 -27 27h-124a27 27 0 0 1 -27 -27v0a27 27 0 0 1 27 -27z", 'I'))),
            ScenePart(250f, 481f, 1100, 360, Move(0f, 0f, 0f, -1f, -1f, 0f), null, 0, 0, false, 0f, listOf(Ink("M277 454h72a27 27 0 0 1 27 27v0a27 27 0 0 1 -27 27h-72a27 27 0 0 1 -27 -27v0a27 27 0 0 1 27 -27z", 'S'))),
            ScenePart(146f, 400f, 900, 520, Move(0f, 0f, 20f, -1f, -1f, 0f), Move(0f, -14f, -3f, 0f, 0f, 0f), 2400, 0, false, 0f, listOf(Ink("M80 306h94a56 56 0 0 1 56 56v30a56 56 0 0 1 -56 56h-94a56 56 0 0 1 -56 -56v-30a56 56 0 0 1 56 -56z", 'S'), Ink("M50 442l-6 38a6 6 0 0 0 10 5l40 -38z", 'S'), Ink("M127 420l-42-41a25 25 0 0 1 42-29a25 25 0 0 1 42 29z", 'I'))),
            ScenePart(584f, 250f, 1080, 520, Move(0f, 0f, -20f, -1f, -1f, 0f), Move(0f, -12f, 3f, 0f, 0f, 0f), 2400, 300, false, 0f, listOf(Ink("M536 156h106a58 58 0 0 1 58 58v36a58 58 0 0 1 -58 58h-106a58 58 0 0 1 -58 -58v-36a58 58 0 0 1 58 -58z", 'G'), Ink("M542 168h94a52 52 0 0 1 52 52v24a52 52 0 0 1 -52 52h-94a52 52 0 0 1 -52 -52v-24a52 52 0 0 1 52 -52z", 'T'), Ink("M662 290l6 38a6 6 0 0 0 -10 5l-40 -38z", 'T'), Ink("M554 214v4M624 214v4", 'P', 20f), Ink("M550 244q39 30 78 0", 'P', 14f))),
            ScenePart(126f, 196f, 1260, 420, Move(0f, 0f, -90f, -1f, -1f, 0f), Move(0f, 0f, 0f, -0.3f, -0.3f, 0f), 1600, 0, false, 0f, listOf(Ink("M126 152q7 37 44 44q-37 7 -44 44q-7 -37 -44 -44q37 -7 44 -44z", 'T'))),
            ScenePart(612f, 470f, 1360, 420, Move(0f, 0f, -90f, -1f, -1f, 0f), Move(0f, 0f, 0f, -0.3f, -0.3f, 0f), 1600, 300, false, 0f, listOf(Ink("M612 414q9 47 56 56q-47 9 -56 56q-9 -47 -56 -56q47 -9 56 -56z", 'I'))),
            ScenePart(104f, 540f, 1460, 420, Move(0f, 0f, -90f, -1f, -1f, 0f), Move(0f, 0f, 0f, -0.3f, -0.3f, 0f), 1600, 600, false, 0f, listOf(Ink("M104 514q4.2 21.8 26 26q-21.8 4.2 -26 26q-4.2 -21.8 -26 -26q21.8 -4.2 26 -26z", 'I'))),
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
