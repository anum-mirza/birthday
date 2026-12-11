import bpy
import math
import os

# ==========================================
# CONFIGURATION
# ==========================================
# Change this to your React project's public/models folder
OUTPUT_DIR = "/Users/mubbashir/Desktop/development/Her birthday/birthday/public/models"
os.makedirs(OUTPUT_DIR, exist_ok=True)

COLORS = {
    "blush_pink": (0.96, 0.72, 0.78, 1.0),
    "cream": (1.0, 0.96, 0.91, 1.0),
    "warm_gold": (0.90, 0.72, 0.42, 1.0),
    "cat_fur": (0.92, 0.85, 0.76, 1.0),
    "cat_belly": (1.0, 0.98, 0.95, 1.0),
    "cat_nose": (0.95, 0.55, 0.62, 1.0),
    "eye_white": (1.0, 1.0, 1.0, 1.0),
    "eye_pupil": (0.04, 0.04, 0.06, 1.0),
    "flame": (1.0, 0.75, 0.20, 1.0),
}


def clear_scene():
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)
    for block in bpy.data.meshes:
        bpy.data.meshes.remove(block)
    for mat in bpy.data.materials:
        bpy.data.materials.remove(mat)


def make_mat(name, color, roughness=0.5, metallic=0.0, emission=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = color
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if emission > 0.0 and "Emission Strength" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = color
        bsdf.inputs["Emission Strength"].default_value = emission
    return mat


def set_smooth(obj):
    for poly in obj.data.polygons:
        poly.use_smooth = True


def export_objects(objects, filename):
    bpy.ops.object.select_all(action='DESELECT')
    for obj in objects:
        obj.select_set(True)
    filepath = os.path.join(OUTPUT_DIR, filename)
    bpy.ops.export_scene.gltf(
        filepath=filepath,
        export_format='GLB',
        use_selection=True,
        export_apply=True,
        export_yup=True,
    )
    print(f"Exported: {filepath}")


# ==========================================
# 1. BUILD ORIGINAL STANDING MEME CAT
# ==========================================
def build_cat():
    fur = make_mat("CatFur", COLORS["cat_fur"], roughness=0.75)
    belly = make_mat("CatBelly", COLORS["cat_belly"], roughness=0.8)
    nose_mat = make_mat("CatNose", COLORS["cat_nose"], roughness=0.4)
    white = make_mat("EyeWhite", COLORS["eye_white"], roughness=0.1)
    pupil = make_mat("EyePupil", COLORS["eye_pupil"], roughness=0.05)
    pink = make_mat("HatPink", COLORS["blush_pink"], roughness=0.5)
    gold = make_mat("HatGold", COLORS["warm_gold"], roughness=0.25, metallic=0.8)

    root = bpy.data.objects.new("CatRoot", None)
    bpy.context.collection.objects.link(root)
    parts = [root]

    # Upright pear-shaped meme body
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=14, radius=0.42, location=(0, 0, 0.62))
    body = bpy.context.active_object
    body.name = "CatBody"
    body.scale = (0.95, 0.85, 1.35)
    body.data.materials.append(fur)
    set_smooth(body)
    body.parent = root
    parts.append(body)

    # Belly patch
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=12, radius=0.32, location=(0, -0.16, 0.58))
    belly_obj = bpy.context.active_object
    belly_obj.name = "CatBellyPatch"
    belly_obj.scale = (0.8, 0.65, 1.15)
    belly_obj.data.materials.append(belly)
    set_smooth(belly_obj)
    belly_obj.parent = body
    parts.append(belly_obj)

    # Stubby standing legs
    for side, x in [("Left", -0.18), ("Right", 0.18)]:
        bpy.ops.mesh.primitive_cylinder_add(vertices=14, radius=0.11, depth=0.32, location=(x, 0, 0.16))
        leg = bpy.context.active_object
        leg.name = f"{side}Leg"
        leg.data.materials.append(fur)
        set_smooth(leg)
        leg.parent = root
        parts.append(leg)

    # Head pivot (animated in Three.js to track cursor)
    head_pivot = bpy.data.objects.new("CatHead", None)
    head_pivot.location = (0, 0, 1.18)
    bpy.context.collection.objects.link(head_pivot)
    head_pivot.parent = root
    parts.append(head_pivot)

    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=14, radius=0.36, location=(0, 0, 0.12))
    head = bpy.context.active_object
    head.name = "CatHeadMesh"
    head.scale = (1.12, 0.95, 0.96)
    head.data.materials.append(fur)
    set_smooth(head)
    head.parent = head_pivot
    parts.append(head)

    # Ears
    for side, x, rot_y in [("Left", -0.24, 0.35), ("Right", 0.24, -0.35)]:
        bpy.ops.mesh.primitive_cone_add(vertices=12, radius1=0.13, depth=0.28, location=(x, 0.02, 0.44))
        ear = bpy.context.active_object
        ear.name = f"{side}Ear"
        ear.rotation_euler = (0, rot_y, 0)
        ear.data.materials.append(fur)
        set_smooth(ear)
        ear.parent = head_pivot
        parts.append(ear)

    # Wide, slightly chaotic meme eyes
    for side, x, pupil_offset in [("Left", -0.14, 0.015), ("Right", 0.14, -0.015)]:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=14, ring_count=10, radius=0.095, location=(x, -0.29, 0.17))
        eye = bpy.context.active_object
        eye.name = f"{side}Eye"
        eye.data.materials.append(white)
        set_smooth(eye)
        eye.parent = head_pivot
        parts.append(eye)

        bpy.ops.mesh.primitive_uv_sphere_add(
            segments=12, ring_count=8, radius=0.055,
            location=(x + pupil_offset, -0.36, 0.175)
        )
        pup = bpy.context.active_object
        pup.name = f"{side}Pupil"
        pup.data.materials.append(pupil)
        set_smooth(pup)
        pup.parent = head_pivot
        parts.append(pup)

    # Pink nose
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.045, location=(0, -0.35, 0.08))
    nose = bpy.context.active_object
    nose.name = "CatNose"
    nose.scale = (1.2, 0.7, 0.8)
    nose.data.materials.append(nose_mat)
    set_smooth(nose)
    nose.parent = head_pivot
    parts.append(nose)

    # Tiny party hat (tilted for personality)
    bpy.ops.mesh.primitive_cone_add(vertices=16, radius1=0.14, depth=0.34, location=(0.06, 0, 0.58))
    hat = bpy.context.active_object
    hat.name = "PartyHat"
    hat.rotation_euler = (0.08, -0.22, 0)
    hat.data.materials.append(pink)
    set_smooth(hat)
    hat.parent = head_pivot
    parts.append(hat)

    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.055, location=(0.10, 0.01, 0.76))
    pom = bpy.context.active_object
    pom.name = "HatPom"
    pom.data.materials.append(gold)
    set_smooth(pom)
    pom.parent = head_pivot
    parts.append(pom)

    # Outstretched arms (for carrying/presenting cake)
    for side, x, rot_z in [("Left", -0.36, -0.35), ("Right", 0.36, 0.35)]:
        arm_pivot = bpy.data.objects.new(f"{side}Arm", None)
        arm_pivot.location = (x, -0.08, 0.88)
        bpy.context.collection.objects.link(arm_pivot)
        arm_pivot.parent = root
        parts.append(arm_pivot)

        bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.075, depth=0.36, location=(0, -0.16, 0))
        arm = bpy.context.active_object
        arm.name = f"{side}ArmMesh"
        arm.rotation_euler = (math.radians(80), 0, rot_z)
        arm.data.materials.append(fur)
        set_smooth(arm)
        arm.parent = arm_pivot
        parts.append(arm)

    # Curled tail
    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.055, depth=0.55, location=(0, 0.38, 0.45))
    tail = bpy.context.active_object
    tail.name = "CatTail"
    tail.rotation_euler = (math.radians(-45), 0, 0)
    tail.data.materials.append(fur)
    set_smooth(tail)
    tail.parent = root
    parts.append(tail)

    export_objects(parts, "cat.glb")


# ==========================================
# 2. BUILD BIRTHDAY CAKE
# ==========================================
def build_cake():
    cream = make_mat("CakeCream", COLORS["cream"], roughness=0.45)
    pink = make_mat("CakeFrosting", COLORS["blush_pink"], roughness=0.35)
    gold = make_mat("CakeGold", COLORS["warm_gold"], roughness=0.2, metallic=0.85)
    flame_mat = make_mat("CandleFlame", COLORS["flame"], roughness=0.2, emission=3.5)

    root = bpy.data.objects.new("CakeRoot", None)
    bpy.context.collection.objects.link(root)
    parts = [root]

    # Gold cake plate
    bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.52, depth=0.04, location=(0, 0, 0.02))
    plate = bpy.context.active_object
    plate.name = "CakePlate"
    plate.data.materials.append(gold)
    set_smooth(plate)
    plate.parent = root
    parts.append(plate)

    # Bottom tier
    bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.42, depth=0.26, location=(0, 0, 0.17))
    tier1 = bpy.context.active_object
    tier1.name = "CakeTier1"
    tier1.data.materials.append(cream)
    set_smooth(tier1)
    tier1.parent = root
    parts.append(tier1)

    # Pink frosting cap
    bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.435, depth=0.06, location=(0, 0, 0.29))
    frosting = bpy.context.active_object
    frosting.name = "CakeFrosting"
    frosting.data.materials.append(pink)
    set_smooth(frosting)
    frosting.parent = root
    parts.append(frosting)

    # Decorative gold pearls around base
    num_pearls = 16
    for i in range(num_pearls):
        angle = (2 * math.pi / num_pearls) * i
        x = math.cos(angle) * 0.43
        y = math.sin(angle) * 0.43
        bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=8, radius=0.032, location=(x, y, 0.06))
        pearl = bpy.context.active_object
        pearl.name = f"Pearl_{i}"
        pearl.data.materials.append(gold)
        set_smooth(pearl)
        pearl.parent = root
        parts.append(pearl)

    # 3 Candles + named Flames for Three.js animation
    candle_positions = [(-0.14, 0.10), (0.0, 0.14), (0.14, 0.10)]
    for idx, (cx, cy) in enumerate(candle_positions, start=1):
        bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.022, depth=0.20, location=(cx, cy, 0.42))
        candle = bpy.context.active_object
        candle.name = f"Candle_{idx}"
        candle.data.materials.append(pink if idx % 2 else cream)
        set_smooth(candle)
        candle.parent = root
        parts.append(candle)

        bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=8, radius=0.028, location=(cx, cy, 0.55))
        flame = bpy.context.active_object
        flame.name = f"Flame_{idx}"
        flame.scale = (0.7, 0.7, 1.6)
        flame.data.materials.append(flame_mat)
        set_smooth(flame)
        flame.parent = root
        parts.append(flame)

    export_objects(parts, "cake.glb")


# ==========================================
# 3. BUILD MINIMAL STAGE PEDESTAL
# ==========================================
def build_stage():
    cream = make_mat("StageCream", COLORS["cream"], roughness=0.6)
    gold = make_mat("StageTrim", COLORS["warm_gold"], roughness=0.25, metallic=0.8)

    root = bpy.data.objects.new("StageRoot", None)
    bpy.context.collection.objects.link(root)
    parts = [root]

    bpy.ops.mesh.primitive_cylinder_add(vertices=36, radius=1.8, depth=0.18, location=(0, 0, -0.09))
    floor = bpy.context.active_object
    floor.name = "StageDisc"
    floor.data.materials.append(cream)
    set_smooth(floor)
    floor.parent = root
    parts.append(floor)

    bpy.ops.mesh.primitive_torus_add(major_radius=1.8, minor_radius=0.03, location=(0, 0, 0.0))
    rim = bpy.context.active_object
    rim.name = "StageRim"
    rim.data.materials.append(gold)
    set_smooth(rim)
    rim.parent = root
    parts.append(rim)

    export_objects(parts, "stage.glb")


if __name__ == "__main__":
    clear_scene()
    build_cat()
    clear_scene()
    build_cake()
    clear_scene()
    build_stage()
    print("All assets exported successfully!")