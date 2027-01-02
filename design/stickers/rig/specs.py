# Each sticker's anchors on its 1024 px working canvas (cut.py), and how it moves (moves.play).
F = (512, 900)
GOLD = (1.0, 0.8, 0.2)
SPECS = {}

def laughing(eyes, mouth, neck, head, foot=F):
    return dict(foot=foot,
        body=[("bounce", dict(beats=2, amp=26, squash=0.07, stretch=0.035)), ("sway", dict(deg=2.8, cycles=2))],
        parts=[("head", dict(neck=neck, deg=-6.5, beats=2)), ("mouth", dict(at=mouth, amount=0.17, cycles=4))],
        fx=[("tears_spray", dict(eyes=eyes, beats=2, per=3, size=24)), ("tears_well", dict(eyes=eyes, size=16)), ("lines", dict(head=head, beats=2))])

def waving(arm_pivot, arm_region, head, neck, sparkle_pts, foot=F, deg=16, rot=0.0):
    return dict(foot=foot,
        body=[("sway", dict(deg=2.2, cycles=1)), ("bounce", dict(beats=2, amp=6, squash=0.02))],
        parts=[("limb", dict(pivot=arm_pivot, region=arm_region, deg=deg, cycles=2, rot=rot, r0=30, r1=150)), ("head", dict(neck=neck, deg=3, cycles=1))],
        fx=[("sparkles", dict(points=sparkle_pts, cycles=2))])

def in_love(eyes, head, foot=F, box=None, cheeks=None):
    fx = [("hearts_rise", dict(box=box or (200, 80, 820, 560), n=5, size=34))]
    if cheeks: fx.insert(0, ("blush", dict(cheeks=cheeks, alpha=0.45)))
    return dict(foot=foot,
        body=[("pulse", dict(beats=2, amount=0.045)), ("sway", dict(deg=3, cycles=1))],
        parts=[("pop", dict(at=(e[0], e[1], 62, 58), beats=2, amount=0.2)) for e in eyes],
        fx=fx)

def hugging(arms, chest, head, foot=F):
    return dict(foot=foot,
        body=[("pulse", dict(beats=2, amount=0.035)), ("sway", dict(deg=2, cycles=1))],
        parts=[("squeeze", dict(arms=arms, beats=2))],
        fx=[("heart_pop", dict(at=(head[0], max(250, head[1] - int(head[2] * 0.8))), beats=2, per=2, size=32, dist=150, spread=1.3, delay=0.3, life=0.5))])

def crying(eyes, mouth, neck, foot=F, length=200):
    return dict(foot=foot,
        body=[("shake", dict(px=3.5, freq=8)), ("bounce", dict(beats=4, amp=7, squash=0.025))],
        parts=[("mouth", dict(at=mouth, amount=0.12, wide=0.05, cycles=8)), ("head", dict(neck=neck, deg=2.5, cycles=2))],
        fx=[("tear_streams", dict(eyes=eyes, length=length, rate=8))])

def sleeping(nose, zees, neck, foot=F):
    return dict(foot=foot,
        body=[("breathe", dict(amount=0.035, cycles=1))],
        parts=[("head", dict(neck=neck, deg=2.0, cycles=1))],
        fx=[("bubble", dict(at=nose, r=26, cycles=1)), ("zees", dict(at=zees, n=3, size=26, dx=120, rise=230))])

def party(horn_anchor, horn_region, burst_at, foot=F, hat=None):
    parts = [("stretch", dict(at=horn_region, anchor=horn_anchor, amount=0.28, beats=2))]
    if hat: parts.append(("prop", dict(pivot=hat[0], region=hat[1], deg=8, cycles=2, r0=10, r1=60)))
    return dict(foot=foot,
        body=[("bounce", dict(beats=2, amp=20, squash=0.05)), ("sway", dict(deg=2.5, cycles=1))],
        parts=parts,
        fx=[("burst", dict(at=burst_at, beats=2, per=7, angle=-0.7, spread=0.8, delay=0.22)), ("confetti", dict(box=(120, -60, 900, 980), n=12))])

def balloons(hand, balloons_region, sparkle_pts, foot=F):
    return dict(foot=foot,
        body=[("float", dict(amp=16, cycles=1)), ("sway", dict(deg=2.5, cycles=1, phase=0.25))],
        parts=[("prop", dict(pivot=hand, region=balloons_region, deg=7, cycles=1, r0=20, r1=120, feather=60))],
        fx=[("sparkles", dict(points=sparkle_pts, cycles=2))])

def shocked(head, sweat, foot=F):
    return dict(foot=foot,
        body=[("jolt", dict(at=0.14, width=0.2, amp=42)), ("shake", dict(px=4, freq=10, env=(0.2, 0.3, 0.82, 0.96)))],
        fx=[("shock", dict(head=head, cycles=4)), ("sweat", dict(at=sweat, slide=70, size=22))])

def cool(neck, lens_box, sparkle_pt, foot=F):
    return dict(foot=foot,
        body=[("sway", dict(deg=2, cycles=1)), ("bounce", dict(beats=2, amp=5, squash=0.015))],
        parts=[("head", dict(neck=neck, deg=4, beats=2))],
        glint=[dict(box=lens_box, at=0.45)],
        fx=[("sparkles", dict(points=[sparkle_pt], cycles=1, phases=[0.55], colour=(1, 1, 1)))])

def star_struck(eyes, head_top, foot=F):
    return dict(foot=foot,
        body=[("sway", dict(deg=3, cycles=1)), ("pulse", dict(beats=2, amount=0.03))],
        parts=[("pop", dict(at=(e[0], e[1], 60, 60), cycles=2, amount=0.2)) for e in eyes],
        fx=[("orbit", dict(center=head_top, rx=250, ry=56, n=4, size=28))])

def thumbs(pivot, region, tip, neck, foot=F, deg=-12):
    return dict(foot=foot,
        body=[("bounce", dict(beats=2, amp=8, squash=0.02))],
        parts=[("limb", dict(pivot=pivot, region=region, deg=deg, beats=2, r0=24, r1=120)), ("head", dict(neck=neck, deg=3, beats=2))],
        fx=[("sparkles", dict(points=[(tip[0] + 40, tip[1] - 40, 30), (tip[0] - 40, tip[1] - 70, 20)], cycles=2))])

# ---------- Ziggy ----------
SPECS["ziggy-hi"] = waving((650, 585), (708, 505, 92, 128), (480, 400, 260), (512, 612), [(820, 380, 30), (860, 520, 20), (760, 300, 18)], rot=-0.5)
SPECS["ziggy-laughing"] = laughing([(366, 418), (656, 362)], (541, 494, 112, 92), (520, 612), (512, 420, 250))
SPECS["ziggy-inLove"] = in_love([(422, 450), (642, 380)], (512, 400, 250), cheeks=[(400, 540, 60, 36), (700, 480, 60, 36)])
SPECS["ziggy-hug"] = hugging([dict(pivot=(430, 540), region=(320, 550, 120, 70), deg=-22), dict(pivot=(660, 520), region=(760, 505, 120, 70), deg=22)], (540, 640), (512, 400, 250))
SPECS["ziggy-crying"] = crying([(340, 378), (646, 358)], (496, 496, 110, 80), (512, 600))
SPECS["ziggy-sleeping"] = sleeping((532, 478), (730, 330), (520, 600))
SPECS["ziggy-partyFace"] = party((580, 532), (690, 505, 125, 52), (805, 478), hat=((400, 330), (360, 270, 80, 90)))
SPECS["ziggy-balloon"] = balloons((646, 590), (740, 260, 170, 240), [(290, 260, 24), (880, 520, 18), (240, 560, 16)])
SPECS["ziggy-shocked"] = shocked((502, 430, 250), (700, 330))
SPECS["ziggy-cool"] = cool((512, 610), (330, 380, 730, 500), (700, 405, 34))
SPECS["ziggy-starStruck"] = star_struck([(426, 416), (636, 416)], (512, 250))
SPECS["ziggy-thumbsUp"] = thumbs((632, 620), (705, 570, 110, 92), (742, 500), (512, 612))

# ---------- Bao ----------
SPECS["bao-hi"] = waving((620, 640), (700, 560, 92, 125), (520, 380, 240), (512, 600), [(840, 420, 34), (870, 560, 24), (760, 330, 22)], rot=-0.6)
SPECS["bao-laughing"] = laughing([(336, 392), (650, 372)], (546, 490, 110, 95), (512, 600), (512, 380, 240))
SPECS["bao-inLove"] = in_love([(452, 420), (642, 400)], (532, 400, 230), cheeks=[(432, 540, 60, 36), (722, 470, 60, 36)])
SPECS["bao-hug"] = hugging([dict(pivot=(410, 476), region=(330, 326, 110, 170), deg=20), dict(pivot=(670, 466), region=(745, 321, 110, 170), deg=-20)], (540, 600), (530, 376, 240))
SPECS["bao-crying"] = crying([(326, 388), (656, 378)], (500, 516, 110, 80), (512, 620))
SPECS["bao-sleeping"] = sleeping((548, 478), (730, 300), (520, 620))
SPECS["bao-partyFace"] = party((655, 490), (735, 475, 108, 52), (828, 455), hat=((440, 330), (400, 280, 80, 90)))
SPECS["bao-balloon"] = balloons((676, 580), (690, 300, 185, 160), [(300, 300, 24), (900, 560, 18), (260, 600, 16)])
SPECS["bao-shocked"] = shocked((532, 470, 250), (752, 340))
SPECS["bao-cool"] = cool((512, 620), (360, 350, 750, 500), (720, 380, 34))
SPECS["bao-starStruck"] = star_struck([(476, 406), (666, 396)], (560, 230))
SPECS["bao-thumbsUp"] = thumbs((692, 636), (740, 600, 100, 92), (790, 500), (512, 620))

def thank_you(hands, head, foot=F):
    return dict(foot=foot,
        body=[("bow", dict(deg=-7, drop=10, a=0.08, b=0.32, c=0.62, d=0.88)), ("breathe", dict(amount=0.015, cycles=2))],
        fx=[("sparkles", dict(points=[(head[0] - head[2] - 40, head[1] - 80, 30), (head[0] + head[2] + 30, head[1] - 120, 26), (head[0] + head[2] + 10, head[1] + 120, 20)], cycles=1)),
            ("heart_pop", dict(at=(head[0], max(250, head[1] - int(head[2] * 0.8))), beats=1, per=3, size=28, dist=150, spread=1.2, delay=0.42, life=0.5))])

# ---------- Kiko ----------
SPECS["kiko-hi"] = waving((690, 660), (740, 590, 88, 118), (520, 400, 250), (512, 630), [(860, 430, 34), (890, 580, 24), (800, 350, 22)], rot=-0.5)
SPECS["kiko-laughing"] = laughing([(346, 382), (666, 372)], (536, 500, 110, 90), (512, 620), (512, 390, 250))
SPECS["kiko-inLove"] = in_love([(442, 460), (642, 400)], (530, 420, 250), cheeks=[(402, 540, 60, 36), (722, 460, 60, 36)])
SPECS["kiko-hug"] = hugging([dict(pivot=(420, 576), region=(330, 516, 115, 80), deg=20), dict(pivot=(680, 566), region=(740, 516, 115, 80), deg=-20)], (540, 650), (520, 400, 250))
SPECS["kiko-crying"] = crying([(346, 378), (626, 368)], (506, 526, 100, 70), (512, 640))
SPECS["kiko-sleeping"] = sleeping((612, 476), (760, 250), (512, 640))

# ---------- Mochi ----------
SPECS["mochi-hi"] = waving((670, 630), (735, 560, 85, 115), (520, 440, 240), (512, 640), [(860, 400, 34), (880, 560, 24), (780, 330, 22)], rot=-0.6)
SPECS["mochi-laughing"] = laughing([(356, 410), (666, 380)], (556, 500, 100, 90), (512, 640), (512, 400, 240))
SPECS["mochi-heartEyes"] = in_love([(452, 450), (672, 410)], (540, 420, 240), cheeks=[(402, 540, 60, 36), (752, 480, 60, 36)])
SPECS["mochi-thumbsUp"] = thumbs((660, 496), (700, 420, 80, 112), (740, 320), (512, 600))
SPECS["mochi-thankYou"] = thank_you((546, 496), (536, 356, 230))
SPECS["mochi-shocked"] = shocked((532, 376, 240), (752, 276))

def clapping(hands, pivots, regions, head, neck, foot=F, deg=13):
    return dict(foot=foot,
        body=[("bounce", dict(beats=4, amp=10, squash=0.025)), ("sway", dict(deg=2, cycles=1))],
        parts=[("limb", dict(pivot=pivots[0], region=regions[0], deg=deg, beats=4, sharp=0.8, r0=24, r1=110)),
               ("limb", dict(pivot=pivots[1], region=regions[1], deg=-deg, beats=4, sharp=0.8, r0=24, r1=110)),
               ("head", dict(neck=neck, deg=3, beats=2))],
        fx=[("clap", dict(at=hands, beats=4, r=240))])

def thinking(paw_pivot, paw_region, head, neck, cloud_at, foot=F):
    return dict(foot=foot,
        body=[("breathe", dict(amount=0.02, cycles=1)), ("sway", dict(deg=1.5, cycles=1))],
        parts=[("head", dict(neck=neck, deg=-4, cycles=1)), ("limb", dict(pivot=paw_pivot, region=paw_region, deg=6, cycles=4, r0=20, r1=90))],
        fx=[("thought", dict(at=cloud_at, dir=1, scale=1.35))])

def angry(head, vein, puffs, neck, foot=F):
    return dict(foot=foot,
        body=[("bounce", dict(beats=3, amp=10, squash=0.03)), ("shake", dict(px=2.5, freq=12))],
        parts=[("head", dict(neck=neck, deg=2.5, beats=3))],
        fx=[("anger", dict(at=vein, beats=3, size=30, puffs=puffs))])

# ---------- Kiko B ----------
SPECS["kiko-partyFace"] = party((600, 525), (705, 515, 112, 50), (812, 505), hat=((505, 330), (505, 250, 80, 90)))
SPECS["kiko-balloon"] = balloons((694, 598), (690, 270, 185, 135), [(300, 320, 24), (900, 560, 18), (250, 600, 16)])
SPECS["kiko-shocked"] = shocked((532, 470, 250), (740, 340))
SPECS["kiko-cool"] = cool((512, 640), (380, 350, 730, 460), (690, 385, 34))
SPECS["kiko-starStruck"] = star_struck([(436, 406), (636, 400)], (540, 230))
SPECS["kiko-thumbsUp"] = thumbs((690, 680), (770, 600, 90, 95), (790, 500), (512, 640))

# ---------- Mochi B ----------
SPECS["mochi-clapping"] = clapping((585, 650), [(430, 720), (700, 700)], [(530, 655, 70, 70), (640, 640, 70, 70)], (530, 420, 240), (512, 640))
SPECS["mochi-thinking"] = thinking((640, 720), (596, 600, 70, 60), (560, 420, 230), (512, 640), (720, 300))
SPECS["mochi-angry"] = angry((532, 440, 240), (650, 330), [(330, 400, -1), (740, 390, 1)], (512, 640))

def pleading(eyes, head, neck, foot=F):
    return dict(foot=foot,
        body=[("breathe", dict(amount=0.025, cycles=1)), ("sway", dict(deg=2.2, cycles=1))],
        parts=[("head", dict(neck=neck, deg=4, cycles=1))] + [("pop", dict(at=(e[0], e[1], 64, 60), cycles=2, amount=0.08)) for e in eyes],
        fx=[("tears_well", dict(eyes=[(e[0], e[1] + 42) for e in eyes], size=15, cycles=2, dx=[10, -10])),
            ("sparkles", dict(points=[(head[0] - head[2] - 30, head[1] - 90, 26), (head[0] + head[2] + 20, head[1] - 130, 22)], cycles=1, colour=(1, 1, 1)))])

def blushing(cheeks, head, neck, foot=F):
    return dict(foot=foot,
        body=[("sway", dict(deg=4, cycles=1)), ("breathe", dict(amount=0.02, cycles=2))],
        parts=[("head", dict(neck=neck, deg=-4, cycles=1, phase=0.25))],
        fx=[("blush", dict(cheeks=cheeks, alpha=0.6, cycles=2)),
            ("hearts_rise", dict(box=(head[0] + 40, head[1] - head[2] - 120, head[0] + head[2] + 60, head[1] - 60), n=3, size=26))])

def sick(neck, ice, therm, sweat, foot=F):
    return dict(foot=foot,
        body=[("sway", dict(deg=3, cycles=1)), ("breathe", dict(amount=0.02, cycles=1))],
        parts=[("head", dict(neck=neck, deg=-3, cycles=1, phase=0.25)),
               ("prop", dict(pivot=ice[0], region=ice[1], deg=6, cycles=1, phase=0.1, r0=10, r1=60)),
               ("prop", dict(pivot=therm[0], region=therm[1], deg=9, cycles=2, r0=10, r1=60))],
        fx=[("sweat", dict(at=sweat, slide=70, size=22))])

def popper(hand, region, tip, angle, foot=F):
    return dict(foot=foot,
        body=[("bounce", dict(beats=2, amp=18, squash=0.05)), ("sway", dict(deg=2.5, cycles=1))],
        parts=[("prop", dict(pivot=hand, region=region, deg=-9, beats=2, sharp=2.0, r0=10, r1=70))],
        fx=[("burst", dict(at=tip, beats=2, per=9, angle=angle, spread=0.55, delay=0.06)), ("confetti", dict(box=(100, -60, 920, 980), n=10))])

def cake(wick, cake_pivot, cake_region, eyes, foot=F):
    return dict(foot=foot,
        body=[("bounce", dict(beats=2, amp=10, squash=0.03)), ("sway", dict(deg=2, cycles=1))],
        parts=[("prop", dict(pivot=cake_pivot, region=cake_region, deg=3, cycles=2, r0=10, r1=60))] + [("pop", dict(at=(e[0], e[1], 64, 64), beats=2, amount=0.1)) for e in eyes],
        fx=[("flames", dict(points=[wick], size=24)), ("confetti", dict(box=(100, -60, 920, 980), n=8)),
            ("sparkles", dict(points=[(wick[0] - 120, wick[1] - 60, 26), (wick[0] + 140, wick[1] - 20, 22)], cycles=2))])

def cheers(glass_pivot, glass_region, rim, foot=F):
    return dict(foot=foot,
        body=[("sway", dict(deg=2.5, cycles=1)), ("bounce", dict(beats=2, amp=8, squash=0.02))],
        parts=[("prop", dict(pivot=glass_pivot, region=glass_region, deg=-10, beats=2, r0=10, r1=80))],
        fx=[("bubbles", dict(at=rim, n=6, rise=170)), ("sparkles", dict(points=[(rim[0] + 70, rim[1] - 40, 30), (rim[0] - 60, rim[1] - 80, 20)], cycles=2))])

def dancing(wing, foot_part, neck, notes_at, foot=F):
    return dict(foot=foot,
        body=[("sway", dict(deg=6, cycles=2)), ("bounce", dict(beats=4, amp=14, squash=0.035))],
        parts=[("limb", dict(pivot=wing[0], region=wing[1], deg=16, cycles=2, r0=20, r1=110)),
               ("limb", dict(pivot=foot_part[0], region=foot_part[1], deg=14, cycles=4, r0=16, r1=80)),
               ("head", dict(neck=neck, deg=-4, cycles=2))],
        fx=[("notes", dict(at=notes_at, n=3, rise=220, dx=110))])

def gift(box_pivot, box_region, box_c, foot=F):
    return dict(foot=foot,
        body=[("bounce", dict(beats=2, amp=10, squash=0.03))],
        parts=[("prop", dict(pivot=box_pivot, region=box_region, deg=4, cycles=4, r0=10, r1=60))],
        fx=[("lines", dict(head=(box_c[0], box_c[1], 150), beats=2, colour=(1.0, 0.78, 0.2))),
            ("sparkles", dict(points=[(box_c[0] - 190, box_c[1] - 120, 28), (box_c[0] + 190, box_c[1] - 60, 24), (box_c[0] + 150, box_c[1] + 140, 18)], cycles=2))])

def trophy(pivot, region, cup, foot=F):
    return dict(foot=foot,
        back=[("rays", dict(at=cup, n=12, r0=120, r1=470, alpha=0.4, attached=False))],
        body=[("bounce", dict(beats=2, amp=12, squash=0.03))],
        parts=[("prop", dict(pivot=pivot, region=region, deg=-6, beats=2, r0=10, r1=80))],
        fx=[("lines", dict(head=(cup[0], cup[1], 150), beats=2)),
            ("sparkles", dict(points=[(cup[0] - 170, cup[1] - 150, 28), (cup[0] + 170, cup[1] - 110, 24)], cycles=2))])

# ---------- Capy ----------
SPECS["capy-pleading"] = pleading([(416, 460), (674, 456)], (530, 440, 280), (512, 690))
SPECS["capy-crying"] = crying([(392, 452), (652, 452)], (533, 584, 95, 80), (512, 700), length=230)
SPECS["capy-blushing"] = blushing([(350, 560, 70, 40), (696, 528, 70, 40)], (520, 470, 280), (512, 690))
SPECS["capy-sleeping"] = sleeping((656, 470), (760, 300), (512, 690))
SPECS["capy-bigHug"] = hugging([dict(pivot=(400, 640), region=(300, 570, 105, 75), deg=20), dict(pivot=(650, 640), region=(760, 570, 105, 75), deg=-20)], (530, 640), (528, 420, 270))
SPECS["capy-sick"] = sick((512, 700), ((522, 380), (522, 300, 95, 75)), ((540, 596), (620, 632, 80, 45)), (715, 420))

# ---------- Pip ----------
SPECS["pip-partyPopper"] = popper((614, 720), (720, 600, 110, 130), (800, 505), -0.85)
SPECS["pip-birthdayCake"] = cake((646, 566), (520, 760), (653, 700, 150, 110), [(403, 493), (653, 448)])
SPECS["pip-cheers"] = cheers((750, 660), (760, 520, 75, 115), (752, 470))
SPECS["pip-dancing"] = dancing(((660, 600), (760, 520, 85, 110)), ((600, 730), (668, 770, 70, 60)), (512, 640), (820, 330))
SPECS["pip-gift"] = gift((600, 860), (602, 704, 135, 150), (602, 704))
SPECS["pip-trophy"] = trophy((560, 880), (614, 690, 150, 190), (614, 640))

def eye_roll(neck, mouth, foot=F):
    return dict(foot=foot,
        body=[("lean", dict(deg=-4, cycles=1)), ("breathe", dict(amount=0.03, cycles=1))],
        parts=[("head", dict(neck=neck, deg=-5, cycles=1, phase=0.0))],
        fx=[("dust", dict(at=mouth, dir=1, speed=1))])

def nervous(head, sweat, foot=F):
    return dict(foot=foot,
        body=[("shake", dict(px=3, freq=14)), ("breathe", dict(amount=0.02, cycles=2))],
        fx=[("sweat", dict(at=sweat, slide=80, size=24)), ("shock", dict(head=head, cycles=6, colour=(0.55, 0.66, 0.86)))])

def peeking(paw_pivot, paw_region, cheek, eye, foot=F):
    return dict(foot=foot,
        body=[("sway", dict(deg=3, cycles=1)), ("breathe", dict(amount=0.02, cycles=1))],
        parts=[("limb", dict(pivot=paw_pivot, region=paw_region, deg=-7, cycles=1, r0=30, r1=140))],
        fx=[("blush", dict(cheeks=[cheek], alpha=0.55, cycles=2)), ("sparkles", dict(points=[(eye[0] - 70, eye[1] - 90, 24)], cycles=2, colour=(1, 1, 1)))])

def hooray(wings, neck, foot=F):
    return dict(foot=foot,
        body=[("bounce", dict(beats=2, amp=34, squash=0.06, stretch=0.04))],
        parts=[("limb", dict(pivot=wings[0][0], region=wings[0][1], deg=-16, beats=4, r0=20, r1=120)),
               ("limb", dict(pivot=wings[1][0], region=wings[1][1], deg=16, beats=4, r0=20, r1=120)),
               ("head", dict(neck=neck, deg=-3, beats=2))],
        fx=[("confetti", dict(box=(80, -60, 940, 980), n=12)), ("lines", dict(head=(512, 470, 330), beats=2))])

def red_heart(heart, foot=F):
    return dict(foot=foot,
        body=[("sway", dict(deg=2.5, cycles=1)), ("pulse", dict(beats=2, amount=0.02))],
        parts=[("pop", dict(at=heart, beats=2, amount=0.16, feather=40))],
        fx=[("hearts_rise", dict(box=(170, 90, 860, 560), n=4, size=28))])

def blowing_kiss(beak, wing, foot=F):
    return dict(foot=foot,
        body=[("lean", dict(deg=4, cycles=1)), ("bounce", dict(beats=1, amp=8, squash=0.02))],
        parts=[("limb", dict(pivot=wing[0], region=wing[1], deg=22, beats=1, sharp=1.5, r0=20, r1=110))],
        fx=[("kiss", dict(at=beak, dir=1, at_phase=0.35, life=0.6)), ("blush", dict(cheeks=[(445, 578, 64, 38), (790, 536, 50, 34)], alpha=0.45, cycles=1))])

SPECS["capy-eyeRoll"] = eye_roll((512, 700), (700, 600))
SPECS["capy-nervous"] = nervous((530, 470, 290), (720, 390))
SPECS["capy-peeking"] = peeking((660, 760), (640, 540, 110, 150), (500, 625, 60, 36), (448, 474))
SPECS["pip-hooray"] = hooray((((422, 640), (256, 560, 110, 90)), ((666, 640), (794, 550, 110, 90))), (512, 660))
SPECS["pip-redHeart"] = red_heart((576, 704, 180, 140))
SPECS["pip-blowingKiss"] = blowing_kiss((640, 522), ((660, 720), (720, 640, 75, 90)))


# ---------- Chai ----------
# Every cup steams from the chai in it, the steam the drawing leaves out.
def steam(points, height=170):
    return ("steam", dict(points=points, height=height, wisps=1, speed=1))

def chai_morning(steam_pts, mouth, fists, sun, foot=F):
    return dict(foot=foot,
        body=[("bounce", dict(beats=1, amp=14, squash=0.03, stretch=0.05)), ("sway", dict(deg=2, cycles=1))],
        parts=[("limb", dict(pivot=fists[0][0], region=fists[0][1], deg=-9, beats=1, r0=20, r1=110)),
               ("limb", dict(pivot=fists[1][0], region=fists[1][1], deg=9, beats=1, r0=20, r1=110)),
               ("mouth", dict(at=mouth, amount=0.16, cycles=1))],
        back=[("rays", dict(at=sun, n=10, r0=70, r1=260, alpha=0.35, attached=False))],
        fx=[steam(steam_pts), ("sun", dict(at=sun, r=68))])

def chai_sip(steam_pts, cup_pivot, cup_region, cheeks, foot=F):
    return dict(foot=foot,
        body=[("breathe", dict(amount=0.03, cycles=1)), ("bow", dict(deg=-3, drop=6, a=0.1, b=0.3, c=0.6, d=0.85))],
        parts=[("prop", dict(pivot=cup_pivot, region=cup_region, deg=-6, cycles=1, r0=10, r1=70))],
        fx=[steam(steam_pts), ("blush", dict(cheeks=cheeks, alpha=0.5, cycles=1)),
            ("hearts_rise", dict(box=(640, 120, 900, 420), n=2, size=24))])

def chai_night(cap_pivot, cap_region, moon, stars, foot=F):
    return dict(foot=foot,
        body=[("breathe", dict(amount=0.03, cycles=1)), ("sway", dict(deg=1.6, cycles=1))],
        parts=[("prop", dict(pivot=cap_pivot, region=cap_region, deg=6, cycles=1, r0=20, r1=120, feather=60))],
        fx=[("moon", dict(at=moon, r=74)), ("sparkles", dict(points=stars, cycles=2, colour=(1.0, 0.9, 0.55)))])

def chai_run(steam_pts, leg, arm, speed_box, dust_at, foot=F):
    return dict(foot=foot,
        body=[("bounce", dict(beats=4, amp=16, squash=0.04)), ("sway", dict(deg=2.5, cycles=2))],
        parts=[("limb", dict(pivot=leg[0], region=leg[1], deg=14, cycles=4, r0=20, r1=120)),
               ("limb", dict(pivot=arm[0], region=arm[1], deg=-16, cycles=4, r0=20, r1=110))],
        fx=[steam(steam_pts, 140), ("speed", dict(box=speed_box, n=4, speed=3)), ("dust", dict(at=dust_at, dir=1, speed=4))])

def chai_work(steam_pts, hands, neck, screen, foot=F):
    return dict(foot=foot,
        body=[("bounce", dict(beats=8, amp=3, squash=0.01))],
        parts=[("limb", dict(pivot=hands[0][0], region=hands[0][1], deg=6, cycles=8, r0=16, r1=80)),
               ("limb", dict(pivot=hands[1][0], region=hands[1][1], deg=-6, cycles=8, phase=0.5, r0=16, r1=80)),
               ("head", dict(neck=neck, deg=1.5, cycles=2))],
        fx=[steam(steam_pts), ("sparkles", dict(points=[(screen[0] - 60, screen[1] - 110, 26), (screen[0] + 90, screen[1] - 80, 20)], cycles=2))])

def chai_call(steam_pts, hand, ring_at, wink, foot=F):
    return dict(foot=foot,
        body=[("sway", dict(deg=2.5, cycles=1)), ("bounce", dict(beats=2, amp=6, squash=0.02))],
        parts=[("limb", dict(pivot=hand[0], region=hand[1], deg=10, cycles=4, r0=24, r1=130))],
        fx=[steam(steam_pts), ("rings", dict(at=ring_at, speed=3)), ("sparkles", dict(points=[wink], cycles=2))])

SPECS["chai-goodMorning"] = chai_morning([(470, 300), (575, 300)], (531, 538, 50, 80), (((294, 666), (179, 474, 72, 82)), ((730, 640), (845, 448, 72, 82))), (190, 175))
SPECS["chai-chai"] = chai_sip([(450, 300), (600, 300)], (518, 770), (518, 660, 70, 70), [(334, 586, 60, 36), (700, 586, 60, 36)])
SPECS["chai-goodNight"] = chai_night((300, 300), (210, 450, 95, 135), (860, 170), [(150, 210, 24), (950, 380, 20), (690, 110, 18)])
SPECS["chai-onMyWay"] = chai_run([(470, 300), (580, 300)], ((512, 640), (384, 742, 100, 90)), ((330, 620), (230, 560, 80, 90)), (790, 380, 1010, 700), (760, 860))
SPECS["chai-working"] = chai_work([(480, 300), (600, 300)], (((430, 800), (435, 717, 60, 50)), ((700, 800), (704, 717, 60, 50))), (512, 700), (300, 800))
SPECS["chai-callMe"] = chai_call([(480, 300), (600, 300)], ((422, 717), (320, 630, 100, 110)), (300, 560), (760, 400, 26))

def chai_wait(steam_pts, glass, finger, foot=F):
    return dict(foot=foot,
        body=[("breathe", dict(amount=0.02, cycles=1)), ("sway", dict(deg=1.8, cycles=1))],
        parts=[("prop", dict(pivot=glass[0], region=glass[1], deg=10, cycles=1, r0=16, r1=90)),
               ("limb", dict(pivot=finger[0], region=finger[1], deg=12, cycles=4, r0=16, r1=90))],
        fx=[steam(steam_pts), ("sparkles", dict(points=[(glass[1][0] + 90, glass[1][1] - 120, 26), (glass[1][0] - 80, glass[1][1] - 150, 20)], cycles=2))])

def chai_food(steam_pts, plate_steam, spoon, fork, mouth, foot=F):
    return dict(foot=foot,
        body=[("bounce", dict(beats=4, amp=8, squash=0.02))],
        parts=[("limb", dict(pivot=spoon[0], region=spoon[1], deg=-10, cycles=2, r0=20, r1=110)),
               ("limb", dict(pivot=fork[0], region=fork[1], deg=10, cycles=2, phase=0.5, r0=20, r1=110)),
               ("mouth", dict(at=mouth, amount=0.14, cycles=4))],
        fx=[steam(steam_pts), steam(plate_steam, 120), ("sparkles", dict(points=[(250, 760, 24), (800, 740, 22)], cycles=2))])

def chai_study(steam_pts, book_pivot, book_region, neck, glints, foot=F):
    return dict(foot=foot,
        body=[("breathe", dict(amount=0.02, cycles=1))],
        parts=[("head", dict(neck=neck, deg=2, cycles=2)), ("prop", dict(pivot=book_pivot, region=book_region, deg=3, cycles=1, r0=20, r1=120, feather=60))],
        fx=[steam(steam_pts), ("sparkles", dict(points=glints, cycles=2, colour=(1, 1, 1)))])

SPECS["chai-wait"] = chai_wait([(450, 290), (580, 290)], ((762, 690), (762, 550, 72, 112)), ((330, 700), (294, 585, 50, 85)))
SPECS["chai-foodTime"] = chai_food([(450, 290), (580, 290)], [(470, 735), (575, 735)], ((243, 640), (185, 480, 60, 115)), ((768, 640), (835, 450, 62, 115)), (512, 570, 52, 46))
SPECS["chai-studying"] = chai_study([(450, 285), (580, 285)], (538, 880), (538, 730, 220, 110), (512, 700), [(455, 465, 22), (700, 465, 22)])


# ================= The second four: Biscuit, Boo, Waddle and Avo =================
def sp(*pts, **k): return ("sparkles", dict(points=list(pts), cycles=k.pop("cycles", 2), **k))
def limb(pivot, region, deg=12, **k): return ("limb", dict(pivot=pivot, region=region, deg=deg, r0=k.pop("r0", 22), r1=k.pop("r1", 115), **k))
def prop(pivot, region, deg=5, **k): return ("prop", dict(pivot=pivot, region=region, deg=deg, r0=k.pop("r0", 10), r1=k.pop("r1", 70), **k))
def head(neck=(512, 600), deg=3, **k): return ("head", dict(neck=neck, deg=deg, **k))
def spec(body, parts=(), fx=(), back=(), foot=F, **k): return dict(foot=foot, body=list(body), parts=list(parts), fx=list(fx), back=list(back), **k)
def b(kind, **k): return (kind, k)

# ---------- Biscuit ----------
SPECS["biscuit-hi"] = waving((372, 660), (283, 530, 88, 110), (505, 400, 260), (512, 600), [(150, 400, 32), (130, 620, 22), (230, 300, 20)], rot=0.4)
SPECS["biscuit-laughing"] = laughing([(403, 408), (632, 414)], (506, 510, 100, 88), (512, 590), (505, 400, 260))
SPECS["biscuit-crying"] = crying([(403, 402), (617, 402)], (508, 500, 110, 88), (512, 600), length=230)
SPECS["biscuit-sorry"] = pleading([(397, 458), (606, 458)], (505, 420, 270), (512, 610))
SPECS["biscuit-angry"] = angry((508, 420, 250), (665, 300), [(210, 330, -1), (800, 330, 1)], (512, 610))
SPECS["biscuit-bigHug"] = red_heart((515, 655, 180, 160))
SPECS["biscuit-sleeping"] = sleeping((545, 490), (790, 260), (512, 620))
SPECS["biscuit-thumbsUp"] = thumbs((385, 680), (283, 560, 85, 105), (262, 470), (512, 610), deg=12)
SPECS["biscuit-missYou"] = spec([b("sway", deg=2.5), b("breathe", amount=0.025)], [head(deg=-3.5), prop((534, 780), (534, 650, 150, 110), 4, cycles=1)],
    [("heart_pop", dict(at=(820, 330), beats=1, per=3, size=30, dist=170, spread=0.7, delay=0.15, life=0.75)), sp((860, 250, 22), (160, 330, 20), cycles=1)])
SPECS["biscuit-foodTime"] = spec([b("bounce", beats=4, amp=12, squash=0.03)], [("mouth", dict(at=(515, 525, 45, 50), amount=0.16, cycles=4)), head(deg=2.5, cycles=2), prop((515, 790), (515, 660, 170, 110), 3, cycles=4)],
    [("steam", dict(points=[(450, 590), (575, 590)], height=120, wisps=1, speed=1)), sp((270, 640, 26), (770, 620, 24))])
SPECS["biscuit-selfie"] = spec([b("sway", deg=2.5), b("bounce", beats=2, amp=6, squash=0.02)], [limb((300, 590), (255, 390, 130, 150), 6, cycles=1), head(deg=4, cycles=1)],
    [("sparkles", dict(points=[(262, 250, 70)], cycles=1, phases=[0.0], colour=(1, 1, 1))), sp((880, 300, 26), (830, 200, 18)), ("heart_pop", dict(at=(700, 260), beats=1, per=2, size=26, dist=140, spread=0.8, delay=0.5, life=0.45))])
SPECS["biscuit-thankYou"] = thank_you((512, 600), (505, 400, 260))

# ---------- Boo ---------- (a ghost floats: no feet on the ground)
FL = b("float", amp=16, cycles=1)
SPECS["boo-peeking"] = spec([FL, b("sway", deg=2.5)], [limb((620, 770), (520, 620, 110, 110), 7, cycles=1, r1=150)], [("blush", dict(cheeks=[(622, 580, 60, 36)], alpha=0.55)), sp((790, 330, 26), (200, 380, 20), cycles=1)])
SPECS["boo-dead"] = spec([b("breathe", amount=0.02), b("sway", deg=1.5)], [("mouth", dict(at=(470, 575, 55, 45), amount=0.12, cycles=2))], [("orbit", dict(center=(450, 330), rx=230, ry=50, n=4, size=30))])
SPECS["boo-shush"] = spec([FL, b("lean", deg=3)], [limb((470, 770), (455, 635, 90, 90), 5, cycles=2)], [("lines", dict(head=(450, 560, 190), beats=2, colour=(0.62, 0.66, 0.95))), sp((800, 330, 26), cycles=1)])
SPECS["boo-sneaky"] = spec([b("breathe", amount=0.03, cycles=2), b("sway", deg=2)], [limb((310, 700), (414, 660, 120, 70), 7, cycles=4, r1=90), limb((650, 720), (540, 670, 120, 70), -7, cycles=4, r1=90)], [sp((650, 430, 34), (200, 300, 18), cycles=1)])
SPECS["boo-mindBlown"] = spec([b("shake", px=4, freq=10), b("bounce", beats=2, amp=10, squash=0.03)], [("pop", dict(at=(497, 255, 170, 110), beats=2, amount=0.14)), prop((620, 330), (720, 240, 120, 130), 8, beats=2), ("mouth", dict(at=(503, 592, 40, 42), amount=0.15, cycles=4))],
    [("burst", dict(at=(497, 200), beats=2, per=6, angle=-1.57, spread=1.0, delay=0.05)), ("lines", dict(head=(497, 560, 330), beats=2))])
SPECS["boo-facepalm"] = spec([b("bow", deg=-5, drop=12, a=0.05, b=0.3, c=0.65, d=0.92), b("breathe", amount=0.02)], [], [("dust", dict(at=(690, 600), dir=1, speed=1)), ("sweat", dict(at=(700, 330), slide=80, size=24))])
SPECS["boo-shrug"] = spec([FL, b("sway", deg=2)], [limb((330, 650), (215, 575, 95, 80), 15, beats=2), limb((690, 650), (795, 570, 95, 80), -15, beats=2), head(deg=5, cycles=1)], [sp((170, 400, 24), (860, 390, 24), cycles=1)])
SPECS["boo-no"] = spec([b("shake", px=14, deg=2.5, freq=3), b("breathe", amount=0.015)], [], [("lines", dict(head=(512, 480, 330), beats=3, colour=(1.0, 0.33, 0.36)))])
SPECS["boo-cool"] = cool((512, 640), (290, 380, 740, 540), (740, 370, 38))
SPECS["boo-melting"] = spec([b("breathe", amount=-0.07), b("sway", deg=1.2)], [], [("sweat", dict(at=(760, 500), slide=90, size=24)), ("sweat", dict(at=(250, 560), slide=70, size=18, cycles=1)), ("steam", dict(points=[(380, 300), (600, 290)], height=130, wisps=1, speed=1))], foot=(512, 890))
SPECS["boo-eyeRoll"] = eye_roll((512, 640), (660, 560))
SPECS["boo-laughing"] = laughing([(400, 400), (620, 430)], (497, 510, 90, 80), (512, 610), (505, 420, 280))

# ---------- Waddle ----------
SPECS["waddle-popcorn"] = spec([b("bounce", beats=4, amp=8, squash=0.02)], [("mouth", dict(at=(484, 500, 45, 42), amount=0.2, cycles=4)), ("pop", dict(at=(392, 440, 60, 60), beats=2, amount=0.1)), ("pop", dict(at=(587, 440, 60, 60), beats=2, amount=0.1)), limb((300, 690), (350, 610, 110, 90), 5, cycles=2)], [("popcorn", dict(at=(510, 570)))])
SPECS["waddle-coffee"] = spec([b("breathe", amount=0.03), b("sway", deg=2.5)], [head((512, 560), -2.5, cycles=1)], [("steam", dict(points=[(465, 530), (555, 530)], height=170, wisps=1, speed=1)), ("blush", dict(cheeks=[(360, 505, 60, 36), (655, 505, 60, 36)], alpha=0.5, cycles=1)), ("hearts_rise", dict(box=(700, 130, 880, 420), n=2, size=26))])
SPECS["waddle-gaming"] = spec([b("sway", deg=3.5, cycles=2), b("bounce", beats=4, amp=6, squash=0.02)], [prop((506, 860), (506, 670, 190, 90), 6, cycles=2, r0=40, r1=160), head((512, 580), -2.5, cycles=2)], [("lines", dict(head=(512, 420, 320), beats=4)), sp((850, 560, 26), (170, 520, 22))])
SPECS["waddle-music"] = spec([b("sway", deg=5, cycles=2), b("bounce", beats=4, amp=12, squash=0.03)], [head((512, 600), -3.5, cycles=2), ("mouth", dict(at=(493, 528, 42, 38), amount=0.14, cycles=4))], [("notes", dict(at=(800, 300), n=3, rise=220, dx=90)), ("notes", dict(at=(210, 320), n=2, rise=200, dx=-80))])
SPECS["waddle-workout"] = spec([b("bounce", beats=2, amp=10, squash=0.05), b("shake", px=2.5, freq=12)], [limb((350, 660), (300, 490, 190, 170), 13, beats=2, r1=170)], [("sweat", dict(at=(760, 330), slide=90, size=26)), ("sweat", dict(at=(690, 250), slide=60, size=18)), ("lines", dict(head=(260, 430, 190), beats=2))])
SPECS["waddle-cold"] = spec([b("shake", px=7, freq=14), b("breathe", amount=0.015)], [("mouth", dict(at=(507, 545, 60, 24), amount=0.2, cycles=8))], [("snow", dict(box=(90, 40, 940, 900), n=9))])
SPECS["waddle-rainy"] = spec([b("sway", deg=3), b("bounce", beats=2, amp=8, squash=0.02)], [prop((455, 660), (330, 300, 300, 220), 2.5, cycles=1, r0=40, r1=200, feather=80)], [], [("rain", dict(box=(60, 0, 980, 900), n=14, size=22))])
SPECS["waddle-shopping"] = spec([b("bounce", beats=2, amp=22, squash=0.05)], [prop((250, 590), (233, 745, 120, 130), 9, cycles=2), prop((768, 585), (785, 745, 120, 130), -9, cycles=2), ("mouth", dict(at=(505, 585, 42, 45), amount=0.14, cycles=2))], [sp((140, 480, 30), (900, 470, 28), (840, 330, 20))])
SPECS["waddle-cooking"] = spec([b("sway", deg=2), b("bounce", beats=2, amp=8, squash=0.02)], [prop((590, 690), (770, 565, 170, 120), -8, beats=2), prop((360, 360), (330, 230, 170, 120), 3, cycles=1, feather=60)], [("steam", dict(points=[(715, 490), (820, 490)], height=180, wisps=1, speed=1)), sp((900, 430, 26), (620, 420, 20))])
SPECS["waddle-travelling"] = spec([b("bounce", beats=4, amp=16, squash=0.035), b("sway", deg=3, cycles=2)], [prop((330, 560), (270, 740, 150, 150), 4, cycles=2), limb((720, 650), (840, 620, 70, 70), -14, cycles=4), limb((560, 740), (530, 800, 70, 65), 12, cycles=4, r1=80)], [("speed", dict(box=(20, 420, 200, 620), n=3, speed=3)), ("dust", dict(at=(170, 880), dir=-1, speed=3))])
SPECS["waddle-working"] = spec([b("bounce", beats=8, amp=3, squash=0.01)], [head((512, 660), 2, cycles=2), limb((720, 760), (600, 790, 80, 60), 6, cycles=8, r1=80)], [sp((200, 540, 28), (150, 690, 20)), ("sweat", dict(at=(790, 380), slide=70, size=20))])
SPECS["waddle-dancing"] = spec([b("sway", deg=7, cycles=2), b("bounce", beats=4, amp=18, squash=0.04)], [limb((330, 650), (240, 570, 95, 95), 15, cycles=2), limb((690, 660), (770, 590, 95, 95), 15, cycles=2), limb((440, 730), (370, 790, 75, 75), 14, cycles=4, r1=80)], [("notes", dict(at=(840, 330), n=3, rise=220, dx=90)), ("notes", dict(at=(190, 360), n=2, rise=200, dx=-70))])

# ---------- Avo ----------
SPECS["avo-congrats"] = hooray((((310, 590), (245, 500, 80, 95)), ((700, 590), (765, 510, 80, 95))), (512, 620))
SPECS["avo-goodLuck"] = spec([b("sway", deg=2.5), b("breathe", amount=0.02)], [prop((345, 580), (314, 370, 170, 170), 7, cycles=1, r0=30, r1=140)], [sp((120, 230, 32), (470, 180, 26), (150, 520, 22), (900, 400, 20))])
SPECS["avo-birthdayCake"] = cake((499, 528), (500, 760), (505, 640, 190, 130), [(422, 433), (600, 433)])
SPECS["avo-cheers"] = spec([b("sway", deg=2.5), b("bounce", beats=2, amp=8, squash=0.02)], [limb((310, 620), (272, 400, 110, 190), 9, beats=2)], [("bubbles", dict(at=(272, 300), n=6, rise=170)), sp((370, 220, 30), (160, 260, 22))])
SPECS["avo-gift"] = gift((497, 780), (497, 620, 160, 160), (497, 610))
SPECS["avo-money"] = spec([b("bounce", beats=2, amp=14, squash=0.035)], [prop((501, 800), (501, 620, 190, 130), 5, cycles=2), ("pop", dict(at=(414, 430, 62, 62), beats=2, amount=0.22)), ("pop", dict(at=(597, 430, 62, 62), beats=2, amount=0.22))], [sp((190, 400, 34), (830, 380, 30), (880, 620, 22), (140, 640, 22))])
SPECS["avo-fire"] = spec([b("pulse", beats=2, amount=0.03), b("shake", px=2, freq=10)], [prop((480, 330), (480, 170, 130, 130), 7, cycles=3, feather=60), prop((270, 620), (190, 470, 90, 160), 5, cycles=3, phase=0.5), prop((730, 620), (800, 470, 90, 160), -5, cycles=3, phase=0.5)], [("embers", dict(box=(110, 0, 900, 560), n=9))])
SPECS["avo-blowingKiss"] = spec([b("lean", deg=4), b("bounce", beats=1, amp=8, squash=0.02)], [limb((430, 690), (370, 585, 100, 85), -12, beats=1, sharp=1.5)], [("kiss", dict(at=(470, 490), dir=1, at_phase=0.35, life=0.6)), ("blush", dict(cheeks=[(340, 505, 60, 36), (585, 475, 60, 36)], alpha=0.45, cycles=1))])
SPECS["avo-goodMorning"] = spec([b("bounce", beats=1, amp=14, squash=0.03, stretch=0.06), b("sway", deg=2)], [limb((300, 590), (240, 440, 90, 120), -9, beats=1), limb((715, 590), (785, 440, 90, 120), 9, beats=1), ("mouth", dict(at=(521, 475, 52, 55), amount=0.18, cycles=1))], [("sun", dict(at=(860, 160), r=66))], [("rays", dict(at=(860, 160), n=10, r0=70, r1=260, alpha=0.35, attached=False))])
SPECS["avo-goodNight"] = spec([b("breathe", amount=0.03), b("sway", deg=1.6)], [prop((350, 340), (229, 440, 110, 120), 7, cycles=1, r0=20, r1=130, feather=60)], [("moon", dict(at=(880, 170), r=72)), sp((140, 200, 24), (950, 400, 20), (740, 100, 16), colour=(1.0, 0.9, 0.55))])
SPECS["avo-relaxing"] = spec([b("breathe", amount=0.025), b("sway", deg=1.2)], [limb((270, 660), (235, 490, 120, 120), 5, cycles=1)], [("sun", dict(at=(150, 150), r=60)), sp((880, 250, 24), cycles=1)], [("rays", dict(at=(150, 150), n=10, r0=70, r1=250, alpha=0.35, attached=False))], glint=[dict(box=(325, 325, 660, 470), at=0.45)])
SPECS["avo-heartEyes"] = in_love([(414, 432), (593, 436)], (505, 420, 250), cheeks=[(360, 490, 55, 34), (650, 500, 55, 34)])
NEW = [k for k in SPECS if k.split("-")[0] in ("biscuit", "boo", "waddle", "avo")]
