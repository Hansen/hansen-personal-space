"""Run in Blender background mode. Source .blend is opened but never saved."""
import bpy,math,json,sys
from pathlib import Path
from mathutils import Vector
root=Path(__file__).resolve().parents[1]
bpy.ops.wm.open_mainfile(filepath=str(root/'Meshy_AI_Bust_Portrait_Model_20261201_image-to-3d-texture.blend'),load_ui=False,use_scripts=False)
mesh=next(o for o in bpy.data.objects if o.type=='MESH')
bpy.ops.object.select_all(action='DESELECT');mesh.select_set(True);bpy.context.view_layer.objects.active=mesh
print('SOURCE_FACES',len(mesh.data.polygons),flush=True)
m=mesh.modifiers.new('Web surface','DECIMATE');m.ratio=800000/len(mesh.data.polygons);m.use_collapse_triangulate=True
bpy.ops.object.modifier_apply(modifier=m.name)
for p in mesh.data.polygons:p.use_smooth=True
mesh.data.validate();mesh.data.update()
print('DESKTOP_FACES',len(mesh.data.polygons),flush=True)
for mat in mesh.data.materials:
    for link in mat.node_tree.links:print('MATERIAL_LINK',link.from_node.name,link.from_socket.name,'->',link.to_node.name,link.to_socket.name,flush=True)
for im in bpy.data.images:
    if im.type=='IMAGE' and im.size[0]>0:
        if max(im.size)>2048:im.scale(2048,2048)
# Standard glTF PBR preserves the source base color, normal and roughness maps.
bpy.ops.export_scene.gltf(filepath=str(root/'dist/assets/hansen-portrait.glb'),export_format='GLB',export_draco_mesh_compression_enable=True,export_draco_mesh_compression_level=6,export_draco_position_quantization=16,export_draco_normal_quantization=12,export_draco_texcoord_quantization=14,use_selection=True,export_image_format='AUTO',export_yup=True,export_animations=False,export_cameras=False,export_lights=False)
print('DESKTOP_EXPORTED',flush=True)
m=mesh.modifiers.new('Mobile surface','DECIMATE');m.ratio=500000/len(mesh.data.polygons);m.use_collapse_triangulate=True;bpy.ops.object.modifier_apply(modifier=m.name)
mesh.data.validate();mesh.data.update()
for im in bpy.data.images:
    if im.type=='IMAGE' and im.size[0]>1024:im.scale(1024,1024)
bpy.ops.export_scene.gltf(filepath=str(root/'dist/assets/hansen-portrait-mobile.glb'),export_format='GLB',export_draco_mesh_compression_enable=True,export_draco_mesh_compression_level=6,export_draco_position_quantization=16,export_draco_normal_quantization=12,export_draco_texcoord_quantization=14,use_selection=True,export_image_format='AUTO',export_yup=True,export_animations=False,export_cameras=False,export_lights=False)
print('MOBILE_FACES',len(mesh.data.polygons),flush=True)
# Render the original surface for a faithful loading/WebGL fallback.
bpy.ops.wm.open_mainfile(filepath=str(root/'Meshy_AI_Bust_Portrait_Model_20261201_image-to-3d-texture.blend'),load_ui=False,use_scripts=False)
mesh=next(o for o in bpy.data.objects if o.type=='MESH')
for o in list(bpy.data.objects):
    if o!=mesh:bpy.data.objects.remove(o,do_unlink=True)
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=24;scene.cycles.use_denoising=True
scene.world.color=(.14,.14,.14)
def aim(o,pt):o.rotation_euler=(Vector(pt)-o.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(0,-3.65,.12));cam=bpy.context.object;aim(cam,(0,0,.03));cam.data.lens=52;scene.camera=cam
for name,loc,power,size,col in [('Key',(-2,-3,3),180,4,(1,.89,.8)),('Fill',(2,-2,1),95,3,(.8,.9,1)),('Rim',(1,2,2),200,3,(.86,.95,1))]:
    data=bpy.data.lights.new(name,'AREA');data.energy=power;data.shape='DISK';data.size=size;data.color=col;o=bpy.data.objects.new(name,data);scene.collection.objects.link(o);o.location=loc;aim(o,(0,0,.2))
scene.render.resolution_x=700;scene.render.resolution_y=900;scene.render.resolution_percentage=100;scene.render.image_settings.file_format='PNG';scene.render.film_transparent=True;scene.render.filepath=str(root/'dist/assets/hansen-portrait-poster.png');bpy.ops.render.render(write_still=True)
print('COMPLETE',flush=True)
