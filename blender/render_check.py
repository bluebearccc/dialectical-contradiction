"""Quick Workbench renders of exported GLBs to visually verify geometry."""
import bpy
import mathutils
import os

OUT = r"C:\FPT_Mine_G.L\FPT\FPT_KI_8\MLN111\Project_3D_Blender\blender"
MODELS = r"C:\FPT_Mine_G.L\FPT\FPT_KI_8\MLN111\Project_3D_Blender\web\public\models"


def render_glb(name, cam_loc, look, out_png):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=os.path.join(MODELS, name + ".glb"))
    cam_data = bpy.data.cameras.new("Cam")
    cam = bpy.data.objects.new("Cam", cam_data)
    bpy.context.scene.collection.objects.link(cam)
    cam.location = cam_loc
    d = mathutils.Vector(look) - mathutils.Vector(cam_loc)
    cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.camera = cam
    sc = bpy.context.scene
    sc.render.engine = 'BLENDER_WORKBENCH'
    try:
        sc.display.shading.light = 'STUDIO'
        sc.display.shading.color_type = 'MATERIAL'
        sc.display.shading.show_shadows = True
        sc.display.shading.show_cavity = True
    except Exception as e:
        print("shading cfg warn:", e)
    sc.render.resolution_x = 700
    sc.render.resolution_y = 900
    sc.render.filepath = os.path.join(OUT, out_png)
    sc.render.image_settings.file_format = 'PNG'
    bpy.ops.render.render(write_still=True)
    print("RENDERED", out_png)


# Farmer: front view + 3/4 view (face is toward -Y)
render_glb("farmer", (0.0, -3.4, 1.25), (0, 0, 1.05), "check_farmer_front.png")
render_glb("farmer", (2.3, -2.6, 1.5), (0, 0, 1.05), "check_farmer_34.png")
print("DONE")
