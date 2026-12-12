# art3d.py <kind> <id> <out_dir> : Parley's rendered artwork (Blender/Cycles), one picture per call.
#   icon  <id>   the app icon in a finish: a rounded tile with the 3D Parley mark on it (512 px, square, clear corners)
#   cover <id>   a ringtone's cover: an object that sounds like it, on a clear background with a soft contact shadow
#   perk  <id>   a Plus benefit's picture for its sheet, same treatment as the covers
import bpy, bmesh, math, sys, os, random, addon_utils
from mathutils import Vector, Euler

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
KIND, ID, OUT = argv[0], argv[1], argv[2]
ART = "/root/blender/art"
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.engine = "CYCLES"
S.cycles.device = "CPU"
S.cycles.samples = int(os.environ.get("SAMPLES", "80"))
S.cycles.use_denoising = True
S.cycles.max_bounces = 8
S.cycles.transmission_bounces = 8
S.render.film_transparent = True
SIZE = 512 if KIND == "icon" else 640
S.render.resolution_x = S.render.resolution_y = SIZE
S.render.image_settings.file_format = "PNG"
S.render.image_settings.color_mode = "RGBA"
S.view_settings.view_transform = "Standard"
S.view_settings.exposure = 0.0
random.seed(7)


def srgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


def link(o):
    S.collection.objects.link(o)
    return o


def smooth(o):
    if o.type == "MESH":
        for p in o.data.polygons:
            p.use_smooth = True


def mat(name, color, rough=0.35, coat=0.0, metal=0.0, sss=0.0, transmission=0.0, ior=1.45, emit=None, emit_strength=0.0, sheen=0.0, coat_rough=0.08, spec=0.5):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*(srgb(color) if isinstance(color, str) else color), 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Coat Roughness"].default_value = coat_rough
    b.inputs["IOR"].default_value = ior
    b.inputs["Specular IOR Level"].default_value = spec
    if sss:
        b.inputs["Subsurface Weight"].default_value = sss
        b.inputs["Subsurface Scale"].default_value = 0.05
    if transmission:
        b.inputs["Transmission Weight"].default_value = transmission
    if emit:
        b.inputs["Emission Color"].default_value = (*srgb(emit), 1)
        b.inputs["Emission Strength"].default_value = emit_strength
    if sheen:
        b.inputs["Sheen Weight"].default_value = sheen
        b.inputs["Sheen Roughness"].default_value = 0.4
    return m


def gradient_mat(name, stops, axis="Z", lo=-1.0, hi=1.0, rough=0.3, coat=0.4, metal=0.0, coord="Object"):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    N, L = m.node_tree.nodes, m.node_tree.links
    b = N["Principled BSDF"]
    tc = N.new("ShaderNodeTexCoord")
    sep = N.new("ShaderNodeSeparateXYZ")
    L.new(tc.outputs[coord], sep.inputs[0])
    mr = N.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value = lo
    mr.inputs["From Max"].default_value = hi
    L.new(sep.outputs[axis], mr.inputs["Value"])
    ramp = N.new("ShaderNodeValToRGB")
    els = ramp.color_ramp.elements
    els[0].position, els[0].color = stops[0][0], (*srgb(stops[0][1]), 1)
    els[1].position, els[1].color = stops[-1][0], (*srgb(stops[-1][1]), 1)
    for pos, col in stops[1:-1]:
        e = els.new(pos)
        e.color = (*srgb(col), 1)
    L.new(mr.outputs["Result"], ramp.inputs["Fac"])
    L.new(ramp.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rough
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Metallic"].default_value = metal
    return m, N, L, b, ramp


def rounded_box(name, sx, sy, sz, bevel, segs=8):
    bpy.ops.mesh.primitive_cube_add(size=1)
    o = bpy.context.active_object
    o.name = name
    o.scale = (sx, sy, sz)
    bpy.ops.object.transform_apply(scale=True)
    m = o.modifiers.new("Bev", "BEVEL")
    m.width = bevel
    m.segments = segs
    m.limit_method = "NONE"
    smooth(o)
    o.data.shade_smooth() if hasattr(o.data, "shade_smooth") else None
    return o


def sphere(name, r=1.0, loc=(0, 0, 0), seg=64, rings=40):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=r)
    bm.to_mesh(me)
    bm.free()
    o = link(bpy.data.objects.new(name, me))
    o.location = loc
    smooth(o)
    return o


def cylinder(name, r, depth, loc=(0, 0, 0), verts=96, bevel=0.0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=depth, location=loc)
    o = bpy.context.active_object
    o.name = name
    if bevel:
        m = o.modifiers.new("Bev", "BEVEL")
        m.width = bevel
        m.segments = 6
        m.limit_method = "ANGLE"
    smooth(o)
    return o


def mark(extrude=0.12, bevel=0.035, height=1.6, outline=False):
    addon_utils.enable("io_curve_svg", default_set=True)
    before = set(bpy.data.objects)
    bpy.ops.import_curve.svg(filepath=f"{ART}/mark.svg")
    parts = [o for o in bpy.data.objects if o not in before]
    # The importer's units: scale the mark to the height asked, centred on the origin.
    mins = Vector((1e9, 1e9, 0))
    maxs = Vector((-1e9, -1e9, 0))
    for o in parts:
        for sp in o.data.splines:
            for bp in sp.bezier_points:
                co = o.matrix_world @ bp.co
                mins.x, mins.y = min(mins.x, co.x), min(mins.y, co.y)
                maxs.x, maxs.y = max(maxs.x, co.x), max(maxs.y, co.y)
    k = height / (maxs.y - mins.y)
    centre = (mins + maxs) / 2
    root = link(bpy.data.objects.new("Mark", None))
    for o in parts:
        cu = o.data
        cu.dimensions = "2D"
        cu.fill_mode = "NONE" if outline else "BOTH"
        cu.extrude = extrude / k
        cu.bevel_depth = bevel / k
        cu.bevel_resolution = 6
        cu.resolution_u = 24
        cu.materials.clear()
        o.location = (o.location - centre)
        o.parent = root
    root.scale = (k, k, k)
    root.rotation_euler = (math.pi / 2, 0, 0)
    return root, parts


def area(name, loc, energy, size, color=(1, 1, 1), target=(0, 0, 0)):
    l = bpy.data.lights.new(name, "AREA")
    l.energy = energy
    l.size = size
    l.color = color
    o = link(bpy.data.objects.new(name, l))
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o


def studio(strength=0.6, key=900, fill=260, rim=600, softbox=3.0):
    w = bpy.data.worlds.new("W")
    S.world = w
    w.use_nodes = True
    N, L = w.node_tree.nodes, w.node_tree.links
    bg = N["Background"]
    tc = N.new("ShaderNodeTexCoord")
    sep = N.new("ShaderNodeSeparateXYZ")
    L.new(tc.outputs["Generated"], sep.inputs[0])
    ramp = N.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (0.16, 0.14, 0.13, 1)
    ramp.color_ramp.elements[1].color = (1, 0.98, 0.95, 1)
    L.new(sep.outputs["Z"], ramp.inputs["Fac"])
    L.new(ramp.outputs["Color"], bg.inputs["Color"])
    bg.inputs["Strength"].default_value = strength
    area("Key", (-3.2, -4.2, 4.6), key, 3.4, (1.0, 0.97, 0.93))
    area("Fill", (4.6, -3.2, 0.8), fill, 4.0, (0.95, 0.97, 1.0))
    area("Rim", (1.8, 4.2, 3.4), rim, 2.6, (0.86, 0.92, 1.0))
    if softbox:
        bpy.ops.mesh.primitive_plane_add(size=1)
        sb = bpy.context.active_object
        sb.scale = (2.6, 1.7, 1)
        sb.location = (-2.8, -5.0, 3.6)
        sb.rotation_euler = (Vector((0, 0, 0)) - sb.location).to_track_quat("Z", "Y").to_euler()
        em = bpy.data.materials.new("SB")
        em.use_nodes = True
        N2 = em.node_tree.nodes
        N2.remove(N2["Principled BSDF"])
        e = N2.new("ShaderNodeEmission")
        e.inputs["Strength"].default_value = softbox
        em.node_tree.links.new(e.outputs[0], N2["Material Output"].inputs[0])
        sb.data.materials.append(em)
        sb.visible_camera = sb.visible_diffuse = sb.visible_shadow = False


def camera(target=(0, 0, 0), dist=9.0, lens=85, height=0.6, ortho=None, side=0.0):
    c = bpy.data.cameras.new("C")
    if ortho:
        c.type = "ORTHO"
        c.ortho_scale = ortho
    else:
        c.lens = lens
    o = link(bpy.data.objects.new("C", c))
    o.location = (target[0] + side, target[1] - dist, target[2] + height)
    o.rotation_euler = (Vector(target) - o.location).to_track_quat("-Z", "Y").to_euler()
    S.camera = o
    return o


class _NoGround:
    location = Vector((0, 0, 0))


def ground(z=-1.0):
    return _NoGround()


def glare(kind="FOG_GLOW", size=7, threshold=0.6, mix=0.0):
    # A soft bloom for glowing things (neon, embers, a lantern).
    S.use_nodes = True
    tree = S.compositing_node_group if hasattr(S, "compositing_node_group") and S.compositing_node_group else getattr(S, "node_tree", None)
    if tree is None:
        tree = bpy.data.node_groups.new("Comp", "CompositorNodeTree")
        S.compositing_node_group = tree
        rl = tree.nodes.new("CompositorNodeRLayers")
        out = tree.nodes.new("NodeGroupOutput")
        tree.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    else:
        rl = tree.nodes.get("Render Layers") or tree.nodes.new("CompositorNodeRLayers")
        out = tree.nodes.get("Composite") or tree.nodes.new("CompositorNodeComposite")
    g = tree.nodes.new("CompositorNodeGlare")
    for attr, val in (("glare_type", kind), ("size", size), ("threshold", threshold), ("mix", mix)):
        try:
            setattr(g, attr, val)
        except Exception:
            try:
                g.inputs[attr.replace("_", " ").title()].default_value = val
            except Exception:
                pass
    tree.links.new(rl.outputs["Image"], g.inputs[0])
    tree.links.new(g.outputs[0], out.inputs[0])


# =============================== icons ===============================
TILE = {
    "gloss": (["#1f6dff", "#5fb6ff"], "#ffffff", "ceramic"),
    "glitter": (["#2a1450", "#5b2bb0"], "#e9ecf2", "chrome"),
    "clay": (["#c9674a", "#e4916f"], "#f6eadb", "clay"),
    "neon": (["#0c0a12", "#1a1530"], "#ff4fd8", "neon"),
    "nebula": (["#120a2e", "#3b1d78"], "#ffffff", "ceramic"),
    "candy": (["#ff6fae", "#ffb3d4"], "#ffffff", "ceramic"),
    "velvet": (["#4a0618", "#8a1030"], "#f0cf86", "gold"),
    "sunset": (["#5a2ca8", "#ff6a5c", "#ffb24a"], "#ffffff", "ceramic"),
    "outline": (["#f4efe6", "#ffffff"], "#1f1d1a", "outline"),
    "mono": (["#0d0d0f", "#2a2a2e"], "#ffffff", "ceramic"),
    "tide": (["#0a6c7a", "#2fc3c9"], "#eafffb", "glass"),
    "ember": (["#141110", "#2b211c"], "#ff7a2f", "ember"),
    "dusk": (["#241a5e", "#7a52d6"], "#e8dcff", "ceramic"),
    "rose": (["#f2c6c0", "#fbe3dc"], "#c98a7c", "rosegold"),
    "fern": (["#1f6b45", "#4fb07a"], "#f3fff6", "ceramic"),
}


def rounded_rect(name, w, h, r, extrude=0.08, bevel=0.04, n=24):
    pts = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for k in range(n + 1):
            a = math.radians(a0 + 90 * k / n)
            # A squircle-ish corner: a superellipse, as app icons have.
            ca, sa = math.cos(a), math.sin(a)
            e = 0.6
            pts.append((cx + r * math.copysign(abs(ca) ** e, ca), cy + r * math.copysign(abs(sa) ** e, sa)))
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "2D"
    cu.fill_mode = "BOTH"
    cu.extrude = extrude
    cu.bevel_depth = bevel
    cu.bevel_resolution = 8
    sp = cu.splines.new("POLY")
    sp.points.add(len(pts) - 1)
    for p_, (x, y) in zip(sp.points, pts):
        p_.co = (x, y, 0, 1)
    sp.use_cyclic_u = True
    return link(bpy.data.objects.new(name, cu))


def build_icon(iid):
    cols, ink, finish = TILE[iid]
    tile = rounded_rect("Tile", 2.0 - 0.08, 2.0 - 0.08, 0.46, extrude=0.06, bevel=0.04)
    tile.rotation_euler = (math.pi / 2, 0, 0)
    stops = [(i / (len(cols) - 1), c) for i, c in enumerate(cols)]
    tm, N, L, b, ramp = gradient_mat("TileM", stops, axis="Y", lo=-1.0, hi=1.0, rough=0.32, coat=0.5)
    if iid == "glitter":
        vor = N.new("ShaderNodeTexVoronoi")
        vor.inputs["Scale"].default_value = 160
        tc = N.new("ShaderNodeTexCoord")
        L.new(tc.outputs["Object"], vor.inputs["Vector"])
        b.inputs["Metallic"].default_value = 0.7
        b.inputs["Roughness"].default_value = 0.18
        bump = N.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = 0.6
        L.new(vor.outputs["Distance"], bump.inputs["Height"])
        L.new(bump.outputs["Normal"], b.inputs["Normal"])
    if iid == "nebula":
        noise = N.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = 2.2
        noise.inputs["Detail"].default_value = 8
        tc = N.new("ShaderNodeTexCoord")
        L.new(tc.outputs["Object"], noise.inputs["Vector"])
        nr = N.new("ShaderNodeValToRGB")
        nr.color_ramp.elements[0].color = (*srgb("#140a35"), 1)
        nr.color_ramp.elements[1].color = (*srgb("#ff5fb8"), 1)
        e = nr.color_ramp.elements.new(0.5)
        e.color = (*srgb("#4b2bd6"), 1)
        L.new(noise.outputs["Fac"], nr.inputs["Fac"])
        stars = N.new("ShaderNodeTexVoronoi")
        stars.inputs["Scale"].default_value = 60
        L.new(tc.outputs["Object"], stars.inputs["Vector"])
        st = N.new("ShaderNodeMath")
        st.operation = "LESS_THAN"
        st.inputs[1].default_value = 0.035
        L.new(stars.outputs["Distance"], st.inputs[0])
        mx = N.new("ShaderNodeMix")
        mx.data_type = "RGBA"
        L.new(st.outputs[0], mx.inputs["Factor"])
        L.new(nr.outputs["Color"], mx.inputs[6])
        mx.inputs[7].default_value = (1, 1, 1, 1)
        L.new(mx.outputs[2], b.inputs["Base Color"])
        b.inputs["Emission Color"].default_value = (1, 1, 1, 1)
        L.new(st.outputs[0], b.inputs["Emission Strength"])
    if iid == "clay":
        b.inputs["Roughness"].default_value = 0.75
        b.inputs["Coat Weight"].default_value = 0.0
        noise = N.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = 30
        bump = N.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = 0.12
        L.new(noise.outputs["Fac"], bump.inputs["Height"])
        L.new(bump.outputs["Normal"], b.inputs["Normal"])
    if iid == "velvet":
        b.inputs["Roughness"].default_value = 0.9
        b.inputs["Coat Weight"].default_value = 0.0
        b.inputs["Specular IOR Level"].default_value = 0.2
        b.inputs["Sheen Weight"].default_value = 0.55
        b.inputs["Sheen Tint"].default_value = (*srgb("#ff6f8f"), 1)
    if iid in ("outline", "rose"):
        b.inputs["Roughness"].default_value = 0.5
        b.inputs["Coat Weight"].default_value = 0.2
    tile.data.materials.append(tm)
    root, parts = mark(extrude=0.05, bevel=0.012, height=1.16, outline=finish in ("outline", "neon"))
    root.location = (0.0, -0.12, 0.02)
    if finish in ("outline", "neon"):
        for o in parts:
            o.data.fill_mode = "FULL" if o.data.dimensions == "3D" else "NONE"
            o.data.dimensions = "3D"
            o.data.fill_mode = "FULL"
            o.data.extrude = 0
            o.data.bevel_depth = (0.028 if finish == "neon" else 0.03) / root.scale[0]
    finishes = {
        "ceramic": mat("Ink", ink, rough=0.18, coat=1.0, coat_rough=0.05, sss=0.05),
        "chrome": mat("Ink", ink, rough=0.06, metal=1.0),
        "clay": mat("Ink", ink, rough=0.8, sss=0.2),
        "gold": mat("Ink", ink, rough=0.2, metal=1.0),
        "rosegold": mat("Ink", ink, rough=0.18, metal=1.0),
        "glass": mat("Ink", ink, rough=0.02, transmission=1.0, ior=1.5, coat=1.0),
        "outline": mat("Ink", ink, rough=0.3, coat=0.6),
        "neon": mat("Ink", "#ffd6f6", rough=0.3, emit=ink, emit_strength=5.0),
        "ember": mat("Ink", "#3b1a0c", rough=0.6, emit=ink, emit_strength=2.6),
    }
    m = finishes[finish]
    for o in parts:
        o.data.materials.append(m)
    if finish == "neon":
        glare("FOG_GLOW", size=6, threshold=1.2)
    elif finish == "ember":
        glare("FOG_GLOW", size=4, threshold=1.6)
    studio(strength=0.95, key=700, fill=240, rim=420, softbox=2.4)
    camera(target=(0, 0, 0), dist=12, ortho=2.0, height=0.0)
    S.render.film_transparent = True


# =============================== covers ===============================
def wood(name, tone="#c98a4b"):
    m, N, L, b, ramp = gradient_mat(name, [(0, tone), (1, tone)], rough=0.5, coat=0.3)
    wave = N.new("ShaderNodeTexWave")
    wave.inputs["Scale"].default_value = 3.0
    wave.inputs["Distortion"].default_value = 6
    wave.inputs["Detail"].default_value = 3
    tc = N.new("ShaderNodeTexCoord")
    L.new(tc.outputs["Object"], wave.inputs["Vector"])
    r2 = N.new("ShaderNodeValToRGB")
    r2.color_ramp.elements[0].color = (*srgb("#8a5428"), 1)
    r2.color_ramp.elements[1].color = (*srgb(tone), 1)
    L.new(wave.outputs["Fac"], r2.inputs["Fac"])
    L.new(r2.outputs["Color"], b.inputs["Base Color"])
    return m


def build_cover(cid):
    g = ground(-0.9)
    if cid == "classic":
        root, parts = mark(extrude=0.18, bevel=0.06, height=1.7)
        m = mat("Ink", "#efe7da", rough=0.16, coat=1.0, sss=0.05)
        for o in parts:
            o.data.materials.append(m)
        root.location = (0, 0, 0.0)
        root.rotation_euler = (math.pi / 2, 0, math.radians(-16))
        g.location.z = -0.9
    elif cid == "marimba":
        wd = wood("Wood")
        tones = ["#d9904f", "#c98245", "#d99a5c", "#c47a3e", "#d68f52", "#c98a4b"]
        for i in range(6):
            ln = 1.7 - i * 0.16
            bar = rounded_box(f"Bar{i}", 0.3, ln, 0.13, 0.05, 6)
            bar.location = (-0.95 + i * 0.38, 0, -0.55)
            bar.data.materials.append(wood(f"Wd{i}", tones[i]))
        rail = mat("Rail", "#2b2420", rough=0.4)
        for y in (-0.55, 0.55):
            r = cylinder("Rail", 0.05, 2.4, (0, y, -0.68))
            r.rotation_euler = (0, math.pi / 2, 0)
            r.data.materials.append(rail)
        for k, (x, ang) in enumerate(((-0.45, 24), (0.5, -20))):
            st = cylinder(f"Stick{k}", 0.03, 1.4, (x, -0.35, 0.05))
            st.rotation_euler = (math.radians(-35), math.radians(ang), 0)
            st.data.materials.append(wd)
            bpy.context.view_layer.update()
            head = sphere(f"Head{k}", 0.16)
            head.data.materials.append(mat(f"Yarn{k}", "#ff5a4f" if k == 0 else "#4f7dff", rough=0.75, sss=0.3))
            head.location = st.matrix_world @ Vector((0, 0, -0.72))
    elif cid == "harbour":
        # Ripples round the buoy, not a sheet of water: two thin rings that read as the sea at this size.
        for k, (r, tone) in enumerate(((0.78, "#59b6ff"), (1.12, "#a9dcff"))):
            bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=0.035 - k * 0.008, location=(0, 0, -0.52), major_segments=96, minor_segments=16)
            ring = bpy.context.active_object
            ring.scale = (1, 1, 0.6)
            smooth(ring)
            ring.data.materials.append(mat(f"Ripple{k}", tone, rough=0.15, coat=1.0))
        buoy = cylinder("Buoy", 0.42, 0.9, (0, 0, -0.1), bevel=0.08)
        buoy.data.materials.append(mat("Red", "#ff3b3b", rough=0.3, coat=0.8))
        band = cylinder("Band", 0.43, 0.22, (0, 0, -0.05))
        band.data.materials.append(mat("White", "#f6f2ea", rough=0.3, coat=0.8))
        bpy.ops.mesh.primitive_cone_add(vertices=64, radius1=0.3, radius2=0.04, depth=0.6, location=(0, 0, 0.65))
        top = bpy.context.active_object
        smooth(top)
        top.data.materials.append(mat("Red2", "#ff3b3b", rough=0.3, coat=0.8))
        bell = sphere("Bell", 0.18, (0, 0, 0.52))
        bell.scale = (1, 1, 0.8)
        bell.data.materials.append(mat("Brass", "#e0b34a", rough=0.2, metal=1.0))
    elif cid == "orbit":
        planet = sphere("Planet", 0.62, (0, 0, 0.05))
        pm, N, L, b, ramp = gradient_mat("P", [(0, "#ff7a59"), (0.5, "#ffb36b"), (1, "#ffd9a0")], axis="Z", lo=-0.62, hi=0.62, rough=0.45, coat=0.3)
        planet.data.materials.append(pm)
        bpy.ops.mesh.primitive_torus_add(major_radius=1.05, minor_radius=0.045, location=(0, 0, 0.05))
        ring = bpy.context.active_object
        ring.rotation_euler = (math.radians(72), math.radians(-14), 0)
        smooth(ring)
        ring.data.materials.append(mat("Ring", "#f3e6ff", rough=0.15, coat=1.0))
        for k, (a, r, c) in enumerate(((20, 0.12, "#7b5cff"), (200, 0.09, "#33c3ff"))):
            mo = sphere(f"Moon{k}", r)
            mo.location = (math.cos(math.radians(a)) * 1.05, math.sin(math.radians(a)) * 0.3, 0.05 + math.sin(math.radians(a)) * 0.32)
            mo.data.materials.append(mat(f"M{k}", c, rough=0.25, coat=0.8))
    elif cid == "pebbles":
        cols = ["#cfc6b8", "#9aa3a6", "#e6ddd0", "#7d8a8c"]
        z = -0.85
        for i, (w, h) in enumerate(((0.95, 0.34), (0.75, 0.3), (0.58, 0.27), (0.4, 0.24))):
            p = sphere(f"Peb{i}", 1.0)
            p.scale = (w, w * 0.85, h)
            z += h * (1.0 if i == 0 else 1.75)
            p.location = (0.04 * (i % 2 * 2 - 1), 0, z)
            z += h * 0.15
            p.rotation_euler = (0, math.radians(4 * (i % 2 * 2 - 1)), math.radians(i * 30))
            p.data.materials.append(mat(f"PM{i}", cols[i], rough=0.55, coat=0.25))
    elif cid == "lantern":
        body = sphere("Lantern", 0.8, (0, 0, 0.05), 96, 64)
        body.scale = (1, 1, 0.82)
        lm = mat("Paper", "#ff4a2a", rough=0.55, sss=0.5, emit="#ff7a3a", emit_strength=0.9)
        body.data.materials.append(lm)
        for i in range(10):
            bpy.ops.mesh.primitive_torus_add(major_radius=0.8 * math.cos(math.radians(-72 + i * 16)) + 0.005, minor_radius=0.012, location=(0, 0, 0.05 + 0.656 * math.sin(math.radians(-72 + i * 16))))
            rb = bpy.context.active_object
            rb.data.materials.append(mat(f"Rib{i}", "#7a1f12", rough=0.5))
        for z in (0.68, -0.6):
            cap = cylinder("Cap", 0.3, 0.12, (0, 0, z), bevel=0.03)
            cap.data.materials.append(mat("Gold", "#d9a63a", rough=0.25, metal=1.0))
        tas = cylinder("Tassel", 0.06, 0.35, (0, 0, -0.85))
        tas.data.materials.append(mat("Tas", "#ffcf3d", rough=0.8))
    elif cid == "parade":
        drum = cylinder("Drum", 0.75, 0.7, (0, 0, -0.35), bevel=0.04)
        drum.data.materials.append(mat("Shell", "#3c5bff", rough=0.25, coat=0.9))
        for z in (-0.02, -0.68):
            rim = cylinder("Rim", 0.78, 0.08, (0, 0, z), bevel=0.02)
            rim.data.materials.append(mat("Brass", "#e0b34a", rough=0.2, metal=1.0))
        skin = cylinder("Skin", 0.74, 0.02, (0, 0, 0.0))
        skin.data.materials.append(mat("Skin", "#f6efe2", rough=0.6, sss=0.2))
        for k, ang in enumerate((28, -28)):
            st = cylinder(f"Stick{k}", 0.035, 1.5, (0.25 * (1 if k else -1), -0.05, 0.5))
            st.rotation_euler = (math.radians(20), math.radians(ang), 0)
            st.data.materials.append(wood("W"))
            tip = sphere(f"Tip{k}", 0.07)
            tip.location = st.location + Vector((-math.sin(math.radians(ang)) * 0.75, -0.25, -0.7))
            tip.data.materials.append(mat("Tip", "#f6efe2", rough=0.4))
    elif cid == "kite":
        cu = bpy.data.curves.new("Kite", "CURVE")
        cu.dimensions = "2D"
        cu.fill_mode = "BOTH"
        cu.extrude = 0.02
        cu.bevel_depth = 0.02
        sp = cu.splines.new("POLY")
        pts = [(0, 1.0), (0.62, 0.2), (0, -0.95), (-0.62, 0.2)]
        sp.points.add(3)
        for p, (x, y) in zip(sp.points, pts):
            p.co = (x, y, 0, 1)
        sp.use_cyclic_u = True
        k = link(bpy.data.objects.new("Kite", cu))
        k.rotation_euler = (math.radians(80), math.radians(-18), math.radians(-12))
        k.location = (0.1, 0, 0.25)
        km, N, L, b, ramp = gradient_mat("KiteM", [(0, "#ff4f7b"), (0.5, "#ffcf3d"), (1, "#4fc3ff")], axis="X", lo=-0.62, hi=0.62, rough=0.4, coat=0.5)
        b.inputs["Subsurface Weight"].default_value = 0.3
        k.data.materials.append(km)
        tail = bpy.data.curves.new("Tail", "CURVE")
        tail.dimensions = "3D"
        tail.bevel_depth = 0.012
        sp = tail.splines.new("BEZIER")
        sp.bezier_points.add(3)
        for bp, co in zip(sp.bezier_points, ((0.25, 0.1, -0.65), (-0.2, 0, -0.9), (0.3, -0.1, -1.1), (-0.3, 0, -1.35))):
            bp.co = co
            bp.handle_left_type = bp.handle_right_type = "AUTO"
        t = link(bpy.data.objects.new("Tail", tail))
        t.data.materials.append(mat("Str", "#f2ede3", rough=0.6))
        for i, c in enumerate(("#ff4f7b", "#4fc3ff", "#ffcf3d")):
            bow = sphere(f"Bow{i}", 0.07)
            bow.scale = (1.6, 0.5, 0.8)
            bow.location = sp.bezier_points[i + 1].co
            bow.data.materials.append(mat(f"B{i}", c, rough=0.4, coat=0.5))
        g.location.z = -1.5
    elif cid == "carnival":
        tent = cylinder("Tent", 0.85, 0.7, (0, 0, -0.5), verts=128)
        bpy.ops.mesh.primitive_cone_add(vertices=128, radius1=1.0, radius2=0.03, depth=0.9, location=(0, 0, 0.3))
        roof = bpy.context.active_object
        smooth(roof)
        stripe = bpy.data.materials.new("Stripe")
        stripe.use_nodes = True
        N, L = stripe.node_tree.nodes, stripe.node_tree.links
        b = N["Principled BSDF"]
        tc = N.new("ShaderNodeTexCoord")
        sep = N.new("ShaderNodeSeparateXYZ")
        L.new(tc.outputs["Object"], sep.inputs[0])
        at = N.new("ShaderNodeMath")
        at.operation = "ARCTAN2"
        L.new(sep.outputs["Y"], at.inputs[0])
        L.new(sep.outputs["X"], at.inputs[1])
        mul = N.new("ShaderNodeMath")
        mul.operation = "MULTIPLY"
        mul.inputs[1].default_value = 12 / (2 * math.pi)
        L.new(at.outputs[0], mul.inputs[0])
        fr = N.new("ShaderNodeMath")
        fr.operation = "FRACT"
        L.new(mul.outputs[0], fr.inputs[0])
        rr = N.new("ShaderNodeValToRGB")
        rr.color_ramp.interpolation = "CONSTANT"
        rr.color_ramp.elements[0].color = (*srgb("#ff3b5c"), 1)
        rr.color_ramp.elements[1].position = 0.5
        rr.color_ramp.elements[1].color = (*srgb("#fff3e3"), 1)
        L.new(fr.outputs[0], rr.inputs["Fac"])
        L.new(rr.outputs["Color"], b.inputs["Base Color"])
        b.inputs["Roughness"].default_value = 0.4
        b.inputs["Sheen Weight"].default_value = 0.4
        for o in (tent, roof):
            o.data.materials.append(stripe)
        flag = cylinder("Pole", 0.02, 0.4, (0, 0, 0.9))
        flag.data.materials.append(mat("Pole", "#e0b34a", metal=1.0, rough=0.2))
        bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=0.15, depth=0.02, location=(0.12, 0, 1.02))
        f = bpy.context.active_object
        f.rotation_euler = (math.pi / 2, 0, math.pi / 2)
        f.data.materials.append(mat("Flag", "#ffcf3d", rough=0.4))
    elif cid == "murmur":
        cm = mat("Cloud", "#f3f1ff", rough=0.7, sss=0.5)
        for i, (x, z, r) in enumerate(((-0.55, -0.2, 0.45), (0.0, 0.05, 0.62), (0.55, -0.15, 0.48), (0.28, 0.35, 0.4), (-0.3, 0.25, 0.38))):
            c = sphere(f"Cl{i}", r, (x, 0, z))
            c.data.materials.append(cm)
        for i in range(3):
            bpy.ops.mesh.primitive_torus_add(major_radius=0.25 + i * 0.18, minor_radius=0.018, location=(1.15, -0.2, -0.05))
            arc = bpy.context.active_object
            arc.rotation_euler = (math.pi / 2, 0, 0)
            arc.data.materials.append(mat(f"A{i}", "#9b8cff", rough=0.3, coat=0.6))
        g.location.z = -0.75
    elif cid == "clockwork":
        brass = mat("Brass", "#d9a63a", rough=0.22, metal=1.0)
        steel = mat("Steel", "#b9c2cc", rough=0.2, metal=1.0)
        for k, (x, z, r, teeth, m_) in enumerate(((-0.35, -0.05, 0.62, 16, brass), (0.55, 0.42, 0.4, 11, steel), (0.55, -0.48, 0.3, 9, brass))):
            gear = cylinder(f"G{k}", r, 0.18, (x, 0, z), verts=128, bevel=0.02)
            gear.rotation_euler = (math.pi / 2, 0, 0)
            gear.data.materials.append(m_)
            for t in range(teeth):
                a = 2 * math.pi * t / teeth
                bpy.ops.mesh.primitive_cube_add(size=1)
                th = bpy.context.active_object
                th.scale = (0.11, 0.18, 0.12)
                th.location = (x + math.cos(a) * (r + 0.04), 0, z + math.sin(a) * (r + 0.04))
                th.rotation_euler = (0, -a, 0)
                b_ = th.modifiers.new("B", "BEVEL")
                b_.width = 0.02
                b_.segments = 3
                th.data.materials.append(m_)
            hub = cylinder(f"Hub{k}", r * 0.3, 0.26, (x, 0, z), bevel=0.02)
            hub.rotation_euler = (math.pi / 2, 0, 0)
            hub.data.materials.append(steel if m_ is brass else brass)
    studio(strength=0.55, key=950, fill=260, rim=650, softbox=3.0)
    camera(target=(0, 0, -0.05 if cid != "kite" else -0.2), dist=11, lens=85, height=2.6)


# =============================== perks ===============================
def chat_bubble(name, w, h, color, tail_left=True, rough=0.2):
    b = rounded_box(name, w, 0.32, h, min(w, h) * 0.45, 10)
    b.data.materials.append(mat(name + "M", color, rough=rough, coat=0.9, sss=0.1))
    bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=0.14, radius2=0.0, depth=0.28)
    t = bpy.context.active_object
    t.rotation_euler = (0, math.radians(-140 if tail_left else 140), 0)
    t.location = (-w / 2 + 0.08 if tail_left else w / 2 - 0.08, 0, -h / 2 - 0.04)
    t.parent = b
    smooth(t)
    t.data.materials.append(b.data.materials[0])
    return b


def build_perk(pid):
    g = ground(-0.95)
    if pid == "colours":
        cols = ["#2f7bff", "#1e3a8a", "#6d4bd8", "#9b7bff", "#1aa6a6", "#169b62", "#4f7a2a", "#9a8f1e", "#f2c400",
                "#e8a317", "#d8b48a", "#7a4a2b", "#e8572a", "#ff7a5c", "#d61f3c", "#7a1335", "#e86fa0", "#4a4f57"]
        for i, c in enumerate(cols):
            a = math.radians(-160 + i * (320 / (len(cols) - 1)))
            r = 1.05
            s = sphere(f"S{i}", 0.2)
            s.location = (math.cos(a) * r, math.sin(a) * r * 0.55, -0.72 + 0.0)
            s.data.materials.append(mat(f"C{i}", c, rough=0.12, coat=1.0, coat_rough=0.03, sss=0.05))
        root, parts = mark(extrude=0.06, bevel=0.014, height=1.2)
        m = mat("Ink", "#2b2622", rough=0.15, coat=1.0)
        for o in parts:
            o.data.materials.append(m)
        root.location = (0, 0.15, -0.12)
        root.rotation_euler = (math.pi / 2, 0, math.radians(-12))
        cam = dict(target=(0, 0, -0.35), dist=11, height=3.2)
    elif pid == "lists":
        cols = [("#ffcf3d", "#f2b21c"), ("#4fc3ff", "#2a9df0"), ("#ff7a9e", "#f2557f")]
        for i, (front, back) in enumerate(cols):
            grp = link(bpy.data.objects.new(f"F{i}", None))
            bk = rounded_box(f"Back{i}", 1.6, 0.06, 1.1, 0.08, 6)
            bk.data.materials.append(mat(f"Bk{i}", back, rough=0.35, coat=0.5))
            bk.parent = grp
            tab = rounded_box(f"Tab{i}", 0.6, 0.06, 0.3, 0.08, 6)
            tab.location = (-0.45, 0, 0.6)
            tab.data.materials.append(bk.data.materials[0])
            tab.parent = grp
            fr = rounded_box(f"Front{i}", 1.6, 0.06, 0.95, 0.08, 6)
            fr.location = (0, -0.07, -0.07)
            fr.rotation_euler = (math.radians(-8), 0, 0)
            fr.data.materials.append(mat(f"Fr{i}", front, rough=0.3, coat=0.6))
            fr.parent = grp
            grp.location = (-0.35 + i * 0.35, 0.3 - i * 0.35, -0.3 + i * 0.12)
            grp.rotation_euler = (math.radians(-12), 0, math.radians(-8 + i * 8))
        cam = dict(target=(0.1, 0, 0.0), dist=11, height=2.2)
    elif pid == "pins":
        cols = ["#ff3b5c", "#2f7bff", "#ffcf3d", "#1aa6a6", "#9b7bff", "#ff7a3d"]
        for i in range(6):
            grp = link(bpy.data.objects.new(f"P{i}", None))
            head = sphere(f"H{i}", 0.26)
            head.scale = (1, 1, 0.75)
            head.parent = grp
            head.location = (0, 0, 0.55)
            head.data.materials.append(mat(f"HM{i}", cols[i], rough=0.12, coat=1.0, sss=0.1))
            neck = cylinder(f"N{i}", 0.09, 0.3, (0, 0, 0.32))
            neck.parent = grp
            neck.data.materials.append(head.data.materials[0])
            disc = cylinder(f"D{i}", 0.2, 0.06, (0, 0, 0.15), bevel=0.02)
            disc.parent = grp
            disc.data.materials.append(head.data.materials[0])
            needle = cylinder(f"Nd{i}", 0.018, 0.5, (0, 0, -0.1))
            needle.parent = grp
            needle.data.materials.append(mat("Steel", "#c7ced6", rough=0.15, metal=1.0))
            a = i * 60
            grp.location = (math.cos(math.radians(a)) * 0.75, math.sin(math.radians(a)) * 0.45, -0.55)
            grp.rotation_euler = (math.radians(random.uniform(-25, 25)), math.radians(random.uniform(-25, 25)), 0)
        cam = dict(target=(0, 0, -0.2), dist=11, height=3.4)
    elif pid == "bubbles":
        b1 = chat_bubble("B1", 1.5, 0.62, "#f4efe6", True)
        b1.location = (-0.35, 0.2, 0.45)
        b2 = chat_bubble("B2", 1.3, 0.56, "#6d4bd8", False)
        b2.location = (0.35, -0.2, -0.3)
        b3 = chat_bubble("B3", 0.8, 0.46, "#ff7a9e", False)
        b3.location = (0.55, -0.35, 0.95)
        cam = dict(target=(0, 0, 0.2), dist=11, height=1.0)
        g.location.z = -0.9
    elif pid == "wallpapers":
        frame = rounded_box("Frame", 1.6, 0.12, 2.0, 0.12, 8)
        frame.data.materials.append(mat("Fr", "#f4efe6", rough=0.3, coat=0.6))
        art, N, L, b, ramp = gradient_mat("Art", [(0, "#2f7bff"), (0.5, "#9b7bff"), (1, "#ffb36b")], axis="Z", lo=-0.9, hi=0.9, rough=0.25, coat=0.6)
        pane = rounded_box("Pane", 1.4, 0.02, 1.8, 0.08, 6)
        pane.location = (0, -0.06, 0)
        pane.data.materials.append(art)
        for i, (x, z, r) in enumerate(((-0.3, 0.45, 0.18), (0.35, -0.1, 0.24), (-0.1, -0.55, 0.14))):
            s = sphere(f"Orb{i}", r, (x, -0.15, z))
            s.data.materials.append(mat(f"O{i}", "#ffffff", rough=0.05, transmission=1.0, coat=1.0))
        frame.rotation_euler = (math.radians(-6), 0, math.radians(-14))
        pane.parent = frame
        cam = dict(target=(0, 0, 0.0), dist=11, height=0.8)
        g.location.z = -1.05
    elif pid == "looks":
        for i, (c1, c2) in enumerate((("#2f7bff", "#9b7bff"), ("#ff7a5c", "#ffcf3d"), ("#169b62", "#1aa6a6"))):
            card = rounded_box(f"Card{i}", 1.1, 0.06, 1.6, 0.14, 8)
            m, N, L, b, ramp = gradient_mat(f"L{i}", [(0, c1), (1, c2)], axis="Z", lo=-0.8, hi=0.8, rough=0.25, coat=0.8)
            card.data.materials.append(m)
            card.location = (-0.55 + i * 0.55, 0.3 - i * 0.3, -0.1 + i * 0.05)
            card.rotation_euler = (math.radians(-4), 0, math.radians(-16 + i * 16))
        cam = dict(target=(0, 0, 0.0), dist=11, height=1.2)
        g.location.z = -0.95
    elif pid == "portrait":
        face = sphere("Face", 0.62, (0, 0, 0.15))
        face.data.materials.append(mat("Skin", "#f2b48a", rough=0.5, sss=0.4))
        bpy.ops.mesh.primitive_torus_add(major_radius=0.78, minor_radius=0.06, location=(0, 0, 0.15))
        ring = bpy.context.active_object
        ring.rotation_euler = (math.pi / 2, 0, 0)
        ring.data.materials.append(mat("Ring", "#e8b84a", rough=0.15, metal=1.0))
        pill = rounded_box("Name", 1.3, 0.12, 0.34, 0.17, 10)
        pill.location = (0, -0.25, -0.75)
        pill.data.materials.append(mat("Pill", "#ffffff", rough=0.08, transmission=0.6, coat=1.0))
        cam = dict(target=(0, 0, -0.1), dist=11, height=0.8)
    elif pid == "moving":
        reel = cylinder("Reel", 0.85, 0.2, (0, 0, 0.0), verts=128, bevel=0.03)
        reel.rotation_euler = (math.pi / 2, 0, math.radians(-14))
        reel.data.materials.append(mat("Reel", "#2b2622", rough=0.3, coat=0.6))
        for i in range(6):
            a = math.radians(i * 60)
            h = cylinder(f"Hole{i}", 0.18, 0.24, (math.cos(a) * 0.48, 0, math.sin(a) * 0.48))
            h.rotation_euler = (math.pi / 2, 0, 0)
            h.data.materials.append(mat("Hole", "#e86fa0" if i % 2 else "#ffcf3d", rough=0.2, coat=0.8))
            h.parent = reel
        bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=0.32, depth=0.12, location=(0, -0.16, 0))
        play = bpy.context.active_object
        play.rotation_euler = (math.pi / 2, 0, math.radians(-90))
        play.data.materials.append(mat("Play", "#ffffff", rough=0.15, coat=1.0))
        play.parent = reel
        cam = dict(target=(0, 0, 0.0), dist=11, height=0.8)
        g.location.z = -0.9
    studio(strength=0.55, key=950, fill=260, rim=650, softbox=3.0)
    camera(lens=85, **cam)


def frame_all(height_ratio=0.32, margin=1.12):
    # Fit the camera to what was built: its bounding sphere fills the picture; the ground goes under its lowest point.
    deps = bpy.context.evaluated_depsgraph_get()
    pts = []
    for o in S.objects:
        if o.type not in ("MESH", "CURVE", "FONT", "META") or o.name.startswith(("Plane", "Softbox")) or getattr(o, "is_shadow_catcher", False):
            continue
        oe = o.evaluated_get(deps)
        me = oe.to_mesh()
        vs = me.vertices
        step = max(1, len(vs) // 400)
        pts += [oe.matrix_world @ vs[i].co for i in range(0, len(vs), step)]
        oe.to_mesh_clear()
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    c = (lo + hi) / 2
    r = (hi - lo).length / 2
    cam = S.camera
    fov = 2 * math.atan(18 / cam.data.lens)
    d = r * margin / math.sin(fov / 2)
    direction = Vector((0, -1, height_ratio)).normalized()
    cam.location = c + direction * d
    cam.rotation_euler = (c - cam.location).to_track_quat("-Z", "Y").to_euler()
    for o in S.objects:
        if getattr(o, "is_shadow_catcher", False):
            o.location.z = lo.z


os.makedirs(OUT, exist_ok=True)
{"icon": build_icon, "cover": build_cover, "perk": build_perk}[KIND](ID)
if KIND != "icon":
    frame_all(0.3 if KIND == "cover" else 0.24, 1.08)
S.render.filepath = f"{OUT}/{ID}.png"
bpy.ops.render.render(write_still=True)
