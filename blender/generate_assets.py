"""
Blender 5.1 procedural asset generator for the "Mâu Thuẫn Biện Chứng" 3D website.
Builds low/medium-poly PBR assets and exports each as an optimized GLB.

Run headless:
    blender --background --python blender/generate_assets.py

Output -> web/public/models/*.glb
Particle/shader FX (stars, galaxy, rainbow, grass, atmosphere glow, god rays)
are produced in React Three Fiber, not here.
"""

import bpy
import bmesh
import math
import os
import random
from mathutils import Vector

random.seed(7)

OUT = r"C:\FPT_Mine_G.L\FPT\FPT_KI_8\MLN111\Project_3D_Blender\web\public\models"
os.makedirs(OUT, exist_ok=True)

# --------------------------------------------------------------------------- #
# Helpers
# --------------------------------------------------------------------------- #

def clear_scene():
    if bpy.context.object and bpy.context.object.mode != 'OBJECT':
        bpy.ops.object.mode_set(mode='OBJECT')
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete()
    for coll in (bpy.data.meshes, bpy.data.materials, bpy.data.curves,
                 bpy.data.lights, bpy.data.cameras):
        for block in list(coll):
            if block.users == 0:
                coll.remove(block)


def material(name, base=(0.8, 0.8, 0.8, 1.0), metallic=0.0, roughness=0.6,
             emission=(0, 0, 0), emission_strength=0.0, alpha=1.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")

    def setv(key, val):
        s = bsdf.inputs.get(key)
        if s is not None:
            s.default_value = val

    if len(base) == 3:
        base = (base[0], base[1], base[2], 1.0)
    setv("Base Color", base)
    setv("Metallic", metallic)
    setv("Roughness", roughness)
    ecol = (emission[0], emission[1], emission[2], 1.0)
    if bsdf.inputs.get("Emission Color") is not None:
        setv("Emission Color", ecol)
        setv("Emission Strength", emission_strength)
    else:
        setv("Emission", ecol)
    setv("Alpha", alpha)
    if alpha < 1.0:
        try:
            mat.blend_method = 'BLEND'
        except Exception:
            pass
    return mat


def shade_smooth(obj, smooth=True):
    for p in obj.data.polygons:
        p.use_smooth = smooth


def set_mat(obj, mat):
    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return obj


def add_ico(radius=1.0, subdiv=2, location=(0, 0, 0)):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=subdiv, radius=radius,
                                           location=location)
    return bpy.context.active_object


def add_uv(radius=1.0, seg=24, ring=16, location=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=ring,
                                          radius=radius, location=location)
    return bpy.context.active_object


def add_cube(size=1.0, location=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=size, location=location)
    return bpy.context.active_object


def add_cyl(radius=0.5, depth=1.0, verts=16, location=(0, 0, 0), rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius,
                                         depth=depth, location=location,
                                         rotation=rot)
    return bpy.context.active_object


def add_cone(r1=0.5, r2=0.0, depth=1.0, verts=16, location=(0, 0, 0), rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2,
                                    depth=depth, location=location, rotation=rot)
    return bpy.context.active_object


def join(objs, name):
    objs = [o for o in objs if o is not None]
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1:
        bpy.ops.object.join()
    result = bpy.context.active_object
    result.name = name
    return result


def finalize(obj, name):
    obj.name = name
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    obj.location = (0, 0, 0)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY', center='BOUNDS')
    obj.location = (0, 0, 0)
    return obj


def export_glb(name):
    path = os.path.join(OUT, name + ".glb")
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format='GLB',
        use_selection=True,
        export_apply=True,
        export_yup=True,
    )
    print("EXPORTED:", path)


# --------------------------------------------------------------------------- #
# Materials palette
# --------------------------------------------------------------------------- #

def m_ocean():   return material("Ocean", (0.05, 0.30, 0.65, 1), roughness=0.35, metallic=0.0)
def m_land():    return material("Land", (0.16, 0.52, 0.22, 1), roughness=0.85)
def m_sand():    return material("Sand", (0.78, 0.66, 0.38, 1), roughness=0.9)
def m_ice():     return material("Ice", (0.92, 0.95, 0.98, 1), roughness=0.4)


# --------------------------------------------------------------------------- #
# Asset builders
# --------------------------------------------------------------------------- #

def build_earth():
    ocean = add_ico(1.0, 4)
    shade_smooth(ocean)
    set_mat(ocean, m_ocean())
    land_mat = m_land()
    sand_mat = m_sand()
    ice_mat = m_ice()
    parts = [ocean]
    # continents: clusters of bulging blobs on the surface
    clusters = [
        (Vector((0.6, 0.4, 0.5)), 4, 0.34),
        (Vector((-0.7, 0.2, 0.4)), 3, 0.30),
        (Vector((0.1, -0.8, 0.3)), 4, 0.32),
        (Vector((-0.4, -0.5, -0.6)), 3, 0.28),
        (Vector((0.5, 0.1, -0.7)), 3, 0.30),
    ]
    for center, count, base_r in clusters:
        center = center.normalized()
        for _ in range(count):
            jitter = Vector((random.uniform(-0.35, 0.35) for _ in range(3)))
            d = (center + jitter).normalized()
            r = base_r * random.uniform(0.7, 1.15)
            blob = add_ico(r, 2, location=d * 0.97)
            shade_smooth(blob)
            set_mat(blob, sand_mat if random.random() < 0.18 else land_mat)
            parts.append(blob)
    # polar ice caps
    for z in (1.0, -1.0):
        cap = add_ico(0.42, 2, location=(0, 0, z * 0.95))
        cap.scale = (1.0, 1.0, 0.45)
        shade_smooth(cap)
        set_mat(cap, ice_mat)
        parts.append(cap)
    earth = join(parts, "Earth")
    finalize(earth, "Earth")
    export_glb("earth")


def build_sun():
    core = add_ico(1.0, 4)
    shade_smooth(core)
    set_mat(core, material("SunCore", (1.0, 0.75, 0.25, 1),
                           emission=(1.0, 0.6, 0.15), emission_strength=6.0,
                           roughness=1.0))
    # subtle surface bumps for a roiling look
    halo = add_ico(1.18, 3)
    shade_smooth(halo)
    set_mat(halo, material("SunHalo", (1.0, 0.55, 0.1, 1),
                           emission=(1.0, 0.45, 0.1), emission_strength=3.0,
                           roughness=1.0, alpha=0.35))
    sun = join([core, halo], "Sun")
    finalize(sun, "Sun")
    export_glb("sun")


def build_moon():
    body = add_ico(1.0, 4)
    shade_smooth(body)
    set_mat(body, material("MoonRock", (0.78, 0.79, 0.82, 1), roughness=0.95))
    crater_mat = material("Crater", (0.55, 0.56, 0.60, 1), roughness=1.0)
    parts = [body]
    for _ in range(14):
        d = Vector((random.uniform(-1, 1) for _ in range(3)))
        if d.length == 0:
            continue
        d = d.normalized()
        r = random.uniform(0.08, 0.22)
        c = add_cyl(radius=r, depth=0.05, verts=12, location=d * 0.99)
        # orient disc to face outward
        c.rotation_mode = 'QUATERNION'
        c.rotation_quaternion = d.to_track_quat('Z', 'Y')
        shade_smooth(c, False)
        set_mat(c, crater_mat)
        parts.append(c)
    moon = join(parts, "Moon")
    finalize(moon, "Moon")
    export_glb("moon")


def _limb(parts, x0, z0, x1, z1, r, mat):
    """A smooth capsule (cylinder + sphere caps) between two points in the XZ plane."""
    dx, dz = x1 - x0, z1 - z0
    length = math.hypot(dx, dz)
    mid = ((x0 + x1) / 2.0, 0.0, (z0 + z1) / 2.0)
    c = add_cyl(r, length, 14, location=mid)
    c.rotation_euler = (0.0, math.atan2(dx, dz), 0.0)
    shade_smooth(c)
    set_mat(c, mat)
    parts.append(c)
    for (px, pz) in ((x0, z0), (x1, z1)):
        s = add_ico(r * 1.05, 2, location=(px, 0, pz))
        shade_smooth(s)
        set_mat(s, mat)
        parts.append(s)


def build_farmer():
    # Styled after the reference: green tee, blue dungarees, brown boots,
    # round straw hat, black hair, cheerful face.
    skin = material("Skin", (0.98, 0.82, 0.66, 1), roughness=0.5)
    green = material("Tee", (0.27, 0.72, 0.34, 1), roughness=0.6)
    denim = material("Overalls", (0.16, 0.45, 0.86, 1), roughness=0.6)
    boots = material("Boots", (0.46, 0.27, 0.12, 1), roughness=0.6)
    straw = material("Straw", (0.93, 0.79, 0.33, 1), roughness=0.85)
    hair = material("Hair", (0.05, 0.05, 0.07, 1), roughness=0.85)
    dark = material("FaceDark", (0.10, 0.08, 0.08, 1), roughness=0.3)
    cheek = material("Cheek", (0.97, 0.58, 0.55, 1), roughness=0.6)
    parts = []

    # ---- brown boots (toe box + shaft up the shin) ----
    for sx in (-1, 1):
        foot = add_cube(0.22, location=(sx * 0.15, -0.06, 0.06))
        foot.scale = (0.82, 1.75, 0.55)
        shade_smooth(foot)
        set_mat(foot, boots)
        parts.append(foot)
        shaft = add_cyl(0.12, 0.44, 16, location=(sx * 0.15, 0.0, 0.28))
        shade_smooth(shaft)
        set_mat(shaft, boots)
        parts.append(shaft)
    # ---- blue overall legs ----
    for sx in (-1, 1):
        _limb(parts, sx * 0.15, 0.46, sx * 0.13, 0.92, 0.11, denim)
    # ---- hips (blue) ----
    hip = add_ico(0.22, 3, location=(0, 0, 0.95))
    hip.scale = (1.25, 0.82, 0.75)
    shade_smooth(hip)
    set_mat(hip, denim)
    parts.append(hip)
    # ---- green tee torso ----
    torso = add_cone(0.25, 0.30, 0.58, 20, location=(0, 0, 1.24))
    torso.scale = (1.0, 0.7, 1.0)
    shade_smooth(torso)
    set_mat(torso, green)
    parts.append(torso)
    # ---- shoulders (green) ----
    sh = add_ico(0.12, 3, location=(0, 0, 1.48))
    sh.scale = (2.5, 0.9, 0.9)
    shade_smooth(sh)
    set_mat(sh, green)
    parts.append(sh)
    # ---- blue dungaree belly + front bib + straps ----
    belly = add_ico(0.22, 3, location=(0, -0.04, 1.02))
    belly.scale = (1.18, 0.9, 0.72)
    shade_smooth(belly)
    set_mat(belly, denim)
    parts.append(belly)
    bib = add_cube(1.0, location=(0, -0.16, 1.18))
    bib.scale = (0.36, 0.07, 0.5)
    shade_smooth(bib)
    set_mat(bib, denim)
    parts.append(bib)
    for sx in (-1, 1):
        strap = add_cube(1.0, location=(sx * 0.12, -0.02, 1.45))
        strap.scale = (0.07, 0.46, 0.06)
        shade_smooth(strap)
        set_mat(strap, denim)
        parts.append(strap)
    # ---- neck ----
    neck = add_cyl(0.075, 0.12, 12, location=(0, 0, 1.55))
    shade_smooth(neck)
    set_mat(neck, skin)
    parts.append(neck)
    # ---- head ----
    head = add_uv(0.19, 30, 22, location=(0, 0, 1.74))
    head.scale = (1.0, 1.05, 1.08)
    shade_smooth(head)
    set_mat(head, skin)
    parts.append(head)
    # ---- black hair: back/top mass, fringe, sideburns ----
    hairmass = add_ico(0.205, 3, location=(0, 0.06, 1.8))
    hairmass.scale = (1.08, 1.0, 0.92)
    shade_smooth(hairmass)
    set_mat(hairmass, hair)
    parts.append(hairmass)
    fringe = add_ico(0.1, 2, location=(0, -0.13, 1.85))
    fringe.scale = (1.7, 0.6, 0.42)
    shade_smooth(fringe)
    set_mat(fringe, hair)
    parts.append(fringe)
    for sx in (-1, 1):
        sb = add_ico(0.07, 2, location=(sx * 0.185, 0.02, 1.74))
        sb.scale = (0.55, 1.05, 1.3)
        shade_smooth(sb)
        set_mat(sb, hair)
        parts.append(sb)
    # ---- face: big eyes, brows, rosy cheeks, nose, smile ----
    for sx in (-1, 1):
        eye = add_uv(0.042, 16, 12, location=(sx * 0.078, -0.165, 1.74))
        eye.scale = (0.8, 1.0, 1.1)
        shade_smooth(eye)
        set_mat(eye, dark)
        parts.append(eye)
        brow = add_cube(1.0, location=(sx * 0.078, -0.172, 1.81))
        brow.scale = (0.075, 0.02, 0.018)
        set_mat(brow, hair)
        parts.append(brow)
        ch = add_uv(0.046, 12, 10, location=(sx * 0.125, -0.15, 1.68))
        ch.scale = (1.0, 0.4, 0.8)
        shade_smooth(ch)
        set_mat(ch, cheek)
        parts.append(ch)
    nose = add_uv(0.03, 12, 10, location=(0, -0.185, 1.71))
    shade_smooth(nose)
    set_mat(nose, skin)
    parts.append(nose)
    # smile (five small dark dots forming a clear upward arc, set below the nose)
    for (mx, mz) in ((-0.058, 1.648), (-0.03, 1.634), (0.0, 1.628),
                     (0.03, 1.634), (0.058, 1.648)):
        m = add_uv(0.018, 10, 8, location=(mx, -0.182, mz))
        m.scale = (1.15, 0.45, 0.6)
        shade_smooth(m)
        set_mat(m, dark)
        parts.append(m)
    # ---- round straw hat: wide brim + domed crown ----
    brim = add_cyl(0.37, 0.045, 32, location=(0, 0, 1.91))
    shade_smooth(brim)
    set_mat(brim, straw)
    parts.append(brim)
    crown = add_uv(0.23, 28, 18, location=(0, 0, 1.97))
    crown.scale = (1.0, 1.0, 0.62)
    shade_smooth(crown)
    set_mat(crown, straw)
    parts.append(crown)
    # ---- arms: short green sleeve + skin forearm + hand, at the sides ----
    for sx in (-1, 1):
        _limb(parts, sx * 0.30, 1.46, sx * 0.32, 1.12, 0.075, green)
        _limb(parts, sx * 0.32, 1.12, sx * 0.33, 0.82, 0.058, skin)
        hand = add_ico(0.078, 2, location=(sx * 0.33, 0, 0.8))
        shade_smooth(hand)
        set_mat(hand, skin)
        parts.append(hand)

    farmer = join(parts, "Farmer")
    finalize(farmer, "Farmer")
    export_glb("farmer")


def build_buffalo():
    hide = material("Hide", (0.20, 0.18, 0.20, 1), roughness=0.8)
    horn = material("Horn", (0.90, 0.88, 0.80, 1), roughness=0.5)
    dark = material("BufEye", (0.05, 0.04, 0.04, 1), roughness=0.3)
    hoof = material("Hoof", (0.09, 0.08, 0.08, 1), roughness=0.6)
    parts = []
    # barrel body
    body = add_ico(0.62, 3, location=(0, 0, 0.98))
    body.scale = (1.6, 0.85, 0.9)
    shade_smooth(body)
    set_mat(body, hide)
    parts.append(body)
    # shoulder hump (characteristic of buffalo)
    hump = add_ico(0.33, 3, location=(0.45, 0, 1.42))
    hump.scale = (1.1, 0.9, 0.8)
    shade_smooth(hump)
    set_mat(hump, hide)
    parts.append(hump)
    # neck
    neck = add_cyl(0.27, 0.5, 16, location=(0.9, 0, 1.15), rot=(0, 0.9, 0))
    shade_smooth(neck)
    set_mat(neck, hide)
    parts.append(neck)
    # head
    head = add_ico(0.3, 3, location=(1.22, 0, 1.05))
    head.scale = (1.2, 0.9, 0.85)
    shade_smooth(head)
    set_mat(head, hide)
    parts.append(head)
    # snout
    snout = add_ico(0.2, 2, location=(1.47, 0, 0.93))
    snout.scale = (0.95, 0.95, 0.7)
    shade_smooth(snout)
    set_mat(snout, hide)
    parts.append(snout)
    for sy in (-1, 1):
        # nostrils
        no = add_uv(0.03, 8, 6, location=(1.58, sy * 0.07, 0.9))
        set_mat(no, dark)
        parts.append(no)
        # eyes
        ey = add_uv(0.046, 12, 10, location=(1.3, sy * 0.16, 1.13))
        shade_smooth(ey)
        set_mat(ey, dark)
        parts.append(ey)
        # ears
        ear = add_ico(0.09, 2, location=(1.12, sy * 0.27, 1.2))
        ear.scale = (0.5, 1.3, 0.9)
        shade_smooth(ear)
        set_mat(ear, hide)
        parts.append(ear)
        # curved horns
        h = add_cone(0.06, 0.0, 0.46, 12, location=(1.16, sy * 0.22, 1.42),
                     rot=(sy * 1.1, 0, 0))
        shade_smooth(h)
        set_mat(h, horn)
        parts.append(h)
    # legs with hooves
    for x in (-0.55, 0.6):
        for sy in (-1, 1):
            leg = add_cyl(0.11, 0.7, 12, location=(x, sy * 0.3, 0.4))
            shade_smooth(leg)
            set_mat(leg, hide)
            parts.append(leg)
            hf = add_cyl(0.125, 0.13, 12, location=(x, sy * 0.3, 0.06))
            shade_smooth(hf)
            set_mat(hf, hoof)
            parts.append(hf)
    # tail with tuft
    tail = add_cyl(0.04, 0.55, 8, location=(-1.0, 0, 0.9), rot=(0.4, 0, 0))
    shade_smooth(tail)
    set_mat(tail, hide)
    parts.append(tail)
    tuft = add_ico(0.08, 2, location=(-1.12, 0, 0.55))
    shade_smooth(tuft)
    set_mat(tuft, dark)
    parts.append(tuft)
    buf = join(parts, "Buffalo")
    finalize(buf, "Buffalo")
    export_glb("buffalo")


def build_plow():
    wood = material("Wood", (0.45, 0.30, 0.16, 1), roughness=0.9)
    metal = material("Metal", (0.6, 0.62, 0.66, 1), metallic=1.0, roughness=0.35)
    parts = []
    beam = add_cube(1.0, location=(0, 0, 0.6))
    beam.scale = (1.1, 0.08, 0.08)
    set_mat(beam, wood)
    parts.append(beam)
    handle = add_cyl(0.05, 1.0, 8, location=(-0.9, 0, 0.9), rot=(0, 0.5, 0))
    set_mat(handle, wood)
    parts.append(handle)
    post = add_cyl(0.06, 0.8, 8, location=(0.6, 0, 0.3))
    set_mat(post, wood)
    parts.append(post)
    blade = add_cone(0.3, 0.0, 0.5, 4, location=(0.6, 0, 0.0), rot=(0, 0, 0.785))
    shade_smooth(blade, False)
    set_mat(blade, metal)
    parts.append(blade)
    plow = join(parts, "Plow")
    finalize(plow, "Plow")
    export_glb("plow")


def build_owl():
    feather = material("Feather", (0.45, 0.32, 0.20, 1), roughness=0.9)
    belly = material("Belly", (0.80, 0.70, 0.55, 1), roughness=0.9)
    eyey = material("OwlEyeY", (0.95, 0.80, 0.20, 1),
                    emission=(0.9, 0.7, 0.1), emission_strength=1.5)
    eyeb = material("OwlEyeB", (0.05, 0.05, 0.05, 1), roughness=0.3)
    beakm = material("Beak", (0.85, 0.55, 0.15, 1), roughness=0.6)
    parts = []
    body = add_ico(0.4, 3, location=(0, 0, 0.4))
    body.scale = (1.0, 0.85, 1.2)
    shade_smooth(body)
    set_mat(body, feather)
    parts.append(body)
    front = add_ico(0.3, 2, location=(0, -0.22, 0.4))
    front.scale = (0.8, 0.5, 1.0)
    shade_smooth(front)
    set_mat(front, belly)
    parts.append(front)
    for sx in (-1, 1):
        tuft = add_cone(0.09, 0.0, 0.22, 6, location=(sx * 0.18, 0, 0.78))
        set_mat(tuft, feather)
        parts.append(tuft)
        ey = add_uv(0.13, 12, 8, location=(sx * 0.15, -0.30, 0.5))
        shade_smooth(ey)
        set_mat(ey, eyey)
        parts.append(ey)
        pu = add_uv(0.06, 10, 8, location=(sx * 0.15, -0.40, 0.5))
        shade_smooth(pu)
        set_mat(pu, eyeb)
        parts.append(pu)
    beak = add_cone(0.06, 0.0, 0.16, 6, location=(0, -0.38, 0.4), rot=(-1.57, 0, 0))
    set_mat(beak, beakm)
    parts.append(beak)
    owl = join(parts, "Owl")
    finalize(owl, "Owl")
    export_glb("owl")


def build_bird():
    bodym = material("BirdBody", (0.27, 0.33, 0.45, 1), roughness=0.55)
    bellym = material("BirdBelly", (0.95, 0.93, 0.9, 1), roughness=0.7)
    beakm = material("BirdBeak", (0.96, 0.66, 0.16, 1), roughness=0.5)
    eyem = material("BirdEye", (0.05, 0.04, 0.04, 1), roughness=0.3)
    parts = []
    # smooth tear-drop body
    body = add_ico(0.2, 3, location=(0, 0, 0))
    body.scale = (1.7, 0.95, 0.95)
    shade_smooth(body)
    set_mat(body, bodym)
    parts.append(body)
    # pale belly
    belly = add_ico(0.17, 2, location=(0.04, 0, -0.07))
    belly.scale = (1.45, 0.82, 0.7)
    shade_smooth(belly)
    set_mat(belly, bellym)
    parts.append(belly)
    # head
    head = add_uv(0.13, 20, 14, location=(0.3, 0, 0.08))
    shade_smooth(head)
    set_mat(head, bodym)
    parts.append(head)
    # pointed beak
    beak = add_cone(0.045, 0.0, 0.17, 12, location=(0.46, 0, 0.06), rot=(0, 1.57, 0))
    shade_smooth(beak)
    set_mat(beak, beakm)
    parts.append(beak)
    # eyes
    for sy in (-1, 1):
        e = add_uv(0.03, 12, 10, location=(0.37, sy * 0.09, 0.13))
        shade_smooth(e)
        set_mat(e, eyem)
        parts.append(e)
    # swept, raised wings
    for sy in (-1, 1):
        wing = add_ico(0.2, 2, location=(-0.02, sy * 0.34, 0.14))
        wing.scale = (0.62, 1.85, 0.09)
        wing.rotation_euler = (sy * 0.5, 0.0, 0.22)
        shade_smooth(wing)
        set_mat(wing, bodym)
        parts.append(wing)
    # fan tail, tilted up
    tail = add_ico(0.16, 2, location=(-0.34, 0, 0.08))
    tail.scale = (1.5, 1.2, 0.08)
    tail.rotation_euler = (0, 0.3, 0)
    shade_smooth(tail)
    set_mat(tail, bodym)
    parts.append(tail)
    bird = join(parts, "Bird")
    finalize(bird, "Bird")
    export_glb("bird")


def build_tree():
    bark = material("Bark", (0.36, 0.24, 0.14, 1), roughness=0.95)
    leaf = material("Leaf", (0.18, 0.50, 0.21, 1), roughness=0.8)
    leaf2 = material("Leaf2", (0.26, 0.62, 0.28, 1), roughness=0.8)
    parts = []
    # tapered trunk
    trunk = add_cone(0.2, 0.13, 1.7, 14, location=(0, 0, 0.85))
    shade_smooth(trunk)
    set_mat(trunk, bark)
    parts.append(trunk)
    # upper branches
    for sx in (-1, 1):
        br = add_cyl(0.06, 0.7, 8, location=(sx * 0.3, 0, 1.5), rot=(0, sx * 0.9, 0))
        shade_smooth(br)
        set_mat(br, bark)
        parts.append(br)
    # layered, well-defined foliage clusters (subdiv 3 -> rounder)
    clusters = [
        (0.0, 0.0, 2.25, 0.85, leaf),
        (0.5, 0.15, 1.98, 0.6, leaf2),
        (-0.5, -0.1, 1.98, 0.6, leaf2),
        (0.15, 0.45, 2.08, 0.55, leaf2),
        (-0.2, -0.4, 2.02, 0.5, leaf),
        (0.0, 0.0, 2.72, 0.55, leaf2),
    ]
    for (dx, dy, dz, r, mat) in clusters:
        f = add_ico(r, 3, location=(dx, dy, dz))
        shade_smooth(f)
        set_mat(f, mat)
        parts.append(f)
    # side branch for an owl to perch on
    branch = add_cyl(0.06, 1.0, 8, location=(0.55, 0, 1.55), rot=(0, 1.1, 0))
    shade_smooth(branch)
    set_mat(branch, bark)
    parts.append(branch)
    tree = join(parts, "Tree")
    finalize(tree, "Tree")
    export_glb("tree")


def build_bed():
    frame = material("BedFrame", (0.42, 0.28, 0.18, 1), roughness=0.85)
    sheet = material("Sheet", (0.92, 0.92, 0.96, 1), roughness=0.9)
    blanket = material("Blanket", (0.35, 0.35, 0.62, 1), roughness=0.9)
    pillowm = material("Pillow", (0.96, 0.96, 0.98, 1), roughness=0.95)
    skin = material("SleeperSkin", (0.85, 0.66, 0.52, 1), roughness=0.7)
    hair = material("Hair", (0.15, 0.10, 0.08, 1), roughness=0.9)
    parts = []
    # 4 legs first (so the frame box overlaps and welds them together)
    for sx in (-1, 1):
        for sy in (-1, 1):
            bl = add_cube(0.16, location=(sx * 0.95, sy * 0.45, 0.16))
            bl.scale = (1.0, 1.0, 2.0)  # z: 0.0 -> 0.32
            set_mat(bl, frame)
            parts.append(bl)
    # full-length frame box spanning the whole bed (overlaps the legs)
    base = add_cube(1.0, location=(0, 0, 0.34))
    base.scale = (2.2, 1.06, 0.2)  # x +/-1.1, y +/-0.53, z 0.24..0.44
    shade_smooth(base)
    set_mat(base, frame)
    parts.append(base)
    # mattress on top of the frame (overlaps frame top)
    mattress = add_cube(1.0, location=(0, 0, 0.52))
    mattress.scale = (2.1, 1.0, 0.16)  # z 0.44..0.60
    shade_smooth(mattress)
    set_mat(mattress, sheet)
    parts.append(mattress)
    # headboard / footboard (overlap the frame ends)
    headboard = add_cube(1.0, location=(-1.05, 0, 0.66))
    headboard.scale = (0.12, 1.06, 0.52)
    shade_smooth(headboard)
    set_mat(headboard, frame)
    parts.append(headboard)
    footboard = add_cube(1.0, location=(1.05, 0, 0.56))
    footboard.scale = (0.12, 1.06, 0.34)
    shade_smooth(footboard)
    set_mat(footboard, frame)
    parts.append(footboard)
    # pillow on the mattress at the head end
    pillow = add_cube(1.0, location=(-0.76, 0, 0.66))
    pillow.scale = (0.28, 0.9, 0.13)
    shade_smooth(pillow)
    set_mat(pillow, pillowm)
    parts.append(pillow)
    # blanket slab over the lower body (reaches the foot)
    blank = add_cube(1.0, location=(0.3, 0, 0.66))
    blank.scale = (1.6, 1.0, 0.14)
    shade_smooth(blank)
    set_mat(blank, blanket)
    parts.append(blank)
    # torso bump under the blanket
    torso = add_ico(0.4, 3, location=(0.1, 0, 0.72))
    torso.scale = (1.4, 0.6, 0.5)
    shade_smooth(torso)
    set_mat(torso, blanket)
    parts.append(torso)
    # feet bump near the footboard
    feet = add_ico(0.18, 2, location=(0.9, 0, 0.68))
    feet.scale = (0.6, 0.95, 0.7)
    shade_smooth(feet)
    set_mat(feet, blanket)
    parts.append(feet)
    # sleeper head resting on the pillow
    head = add_uv(0.19, 28, 20, location=(-0.72, 0, 0.8))
    head.scale = (1.05, 1.0, 1.05)
    shade_smooth(head)
    set_mat(head, skin)
    parts.append(head)
    haircap = add_ico(0.21, 3, location=(-0.8, 0, 0.86))
    haircap.scale = (0.9, 1.05, 0.95)
    shade_smooth(haircap)
    set_mat(haircap, hair)
    parts.append(haircap)
    # closed eyes + nose for a clearer sleeping face
    for sy in (-1, 1):
        e = add_cyl(0.025, 0.02, 10, location=(-0.57, sy * 0.07, 0.82), rot=(0, 1.57, 0))
        set_mat(e, hair)
        parts.append(e)
    nose = add_cone(0.03, 0.0, 0.06, 8, location=(-0.54, 0, 0.78), rot=(0, -1.2, 0))
    shade_smooth(nose)
    set_mat(nose, skin)
    parts.append(nose)
    bed = join(parts, "Bed")
    finalize(bed, "Bed")
    export_glb("bed")


def build_cloud():
    white = material("Cloud", (0.97, 0.98, 1.0, 1), roughness=1.0)
    parts = []
    for (dx, dy, dz, r) in [(0, 0, 0, 0.6), (0.6, 0.1, -0.05, 0.45),
                            (-0.55, -0.05, 0, 0.5), (0.25, -0.1, 0.15, 0.4),
                            (-0.2, 0.15, 0.12, 0.42)]:
        puff = add_ico(r, 2, location=(dx, dy, dz))
        shade_smooth(puff)
        set_mat(puff, white)
        parts.append(puff)
    cloud = join(parts, "Cloud")
    finalize(cloud, "Cloud")
    export_glb("cloud")


def build_flower():
    stem_m = material("Stem", (0.20, 0.52, 0.22, 1), roughness=0.85)
    petal_m = material("Petal", (0.96, 0.34, 0.56, 1), roughness=0.55)
    center_m = material("FlowerCenter", (0.99, 0.83, 0.26, 1),
                        emission=(0.7, 0.55, 0.12), emission_strength=0.8)
    leaf_m = material("FLeaf", (0.24, 0.56, 0.24, 1), roughness=0.8)
    parts = []
    stem = add_cyl(0.028, 0.66, 8, location=(0, 0, 0.33))
    shade_smooth(stem)
    set_mat(stem, stem_m)
    parts.append(stem)
    # leaves on the stem
    for (sx, zz) in ((1, 0.3), (-1, 0.22)):
        lf = add_ico(0.1, 2, location=(sx * 0.1, 0, zz))
        lf.scale = (1.5, 0.5, 0.6)
        lf.rotation_euler = (0, 0, sx * 0.5)
        shade_smooth(lf)
        set_mat(lf, leaf_m)
        parts.append(lf)
    # center
    center = add_uv(0.1, 16, 12, location=(0, 0, 0.7))
    shade_smooth(center)
    set_mat(center, center_m)
    parts.append(center)
    # eight flat petals arranged radially -> a crisper bloom
    for i in range(8):
        a = i * math.pi / 4.0
        petal = add_ico(0.1, 2, location=(math.cos(a) * 0.16, math.sin(a) * 0.16, 0.71))
        petal.scale = (1.7, 0.7, 0.28)
        petal.rotation_euler = (0, 0, a)
        shade_smooth(petal)
        set_mat(petal, petal_m)
        parts.append(petal)
    flower = join(parts, "Flower")
    finalize(flower, "Flower")
    export_glb("flower")


def build_rice():
    blade_m = material("RiceBlade", (0.35, 0.62, 0.25, 1), roughness=0.9)
    grain_m = material("RiceGrain", (0.92, 0.82, 0.35, 1), roughness=0.8)
    parts = []
    for i in range(5):
        a = random.uniform(0, math.tau)
        lean = random.uniform(0.05, 0.18)
        blade = add_cone(0.02, 0.005, 0.7, 4,
                         location=(math.cos(a) * 0.05, math.sin(a) * 0.05, 0.35),
                         rot=(lean * math.sin(a), lean * math.cos(a), 0))
        set_mat(blade, blade_m)
        parts.append(blade)
    top = add_ico(0.09, 1, location=(0, 0, 0.72))
    top.scale = (0.6, 0.6, 1.4)
    shade_smooth(top)
    set_mat(top, grain_m)
    parts.append(top)
    rice = join(parts, "Rice")
    finalize(rice, "Rice")
    export_glb("rice")


# --------------------------------------------------------------------------- #
# Run
# --------------------------------------------------------------------------- #

BUILDERS = [
    build_earth, build_sun, build_moon, build_farmer, build_buffalo,
    build_plow, build_owl, build_bird, build_tree, build_bed,
    build_cloud, build_flower, build_rice,
]

for fn in BUILDERS:
    clear_scene()
    try:
        fn()
    except Exception as e:
        import traceback
        print("ERROR in", fn.__name__, ":", e)
        traceback.print_exc()

print("ALL DONE. Output dir:", OUT)
