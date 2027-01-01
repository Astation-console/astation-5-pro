import bpy, math
from mathutils import Vector

# IRON VANGUARD — Blender procedural armor generator
# Run in Blender 4.x: Scripting > Open > Run Script.
# Exports iron-vanguard-armor.glb next to this .blend file.

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
for datablocks in (bpy.data.meshes, bpy.data.curves, bpy.data.materials):
    pass

def material(name, color, metallic=0.65, roughness=0.28, emission=0.0):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*color, 1)
    m.use_nodes = True
    p = m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value = (*color, 1)
    p.inputs['Metallic'].default_value = metallic
    p.inputs['Roughness'].default_value = roughness
    if emission:
        p.inputs['Emission Color'].default_value = (*color, 1)
        p.inputs['Emission Strength'].default_value = emission
    return m

RED = material('Armor | deep crimson titanium', (0.32,0.018,0.026), .82, .24)
GOLD = material('Armor | brushed gold', (0.72,0.38,0.075), .84, .22)
DARK = material('Mechanical | graphite', (0.018,0.035,0.052), .72, .3)
GLOW = material('Energy | arc cyan', (0.08,0.72,1.0), .25, .18, 4.0)
SILVER = material('Mechanical | titanium', (.32,.42,.49), .85, .25)

root = bpy.data.objects.new('VANGUARD_ARMOR_ROOT', None)
bpy.context.collection.objects.link(root)

def finish(obj, name, mat, bevel=0.04):
    obj.name = name
    obj.data.materials.append(mat)
    if bevel and obj.type == 'MESH':
        mod = obj.modifiers.new('Precision edge bevel', 'BEVEL')
        mod.width = bevel
        mod.segments = 3
        mod2 = obj.modifiers.new('Weighted corner normals', 'WEIGHTED_NORMAL')
    obj.parent = root
    return obj

def cube(name, loc, scale, mat, bevel=.05):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o=bpy.context.object
    o.dimensions=scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(o,name,mat,bevel)

def uv(name, loc, scale, mat):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, location=loc)
    o=bpy.context.object
    o.scale=scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(o,name,mat,.025)

def cyl(name, loc, radius, depth, mat, axis='Z'):
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=radius, depth=depth, location=loc)
    o=bpy.context.object
    if axis=='Y': o.rotation_euler[0]=math.pi/2
    return finish(o,name,mat,.025)

# Torso and chest reactor
cube('Torso | armored core',(0,1.55,0),(.92,1.02,.48),RED,.13)
cube('Chest | gold perimeter',(0,1.62,.255),(.65,.72,.10),GOLD,.11)
uv('Arc reactor housing',(0,1.67,.33),(.19,.19,.075),DARK)
uv('Arc reactor lens',(0,1.67,.395),(.135,.135,.045),GLOW)
for s in (-1,1):
    uv('Chest pectoral',(s*.24,1.88,.18),(.25,.17,.22),RED)
    cube('Chest rib detail',(s*.34,1.48,.29),(.12,.42,.06),GOLD,.035)
cube('Abdominal center',(0,1.15,.02),(.48,.22,.42),DARK,.06)
for i in range(3):
    cube('Abdominal segmented plate',(0,1.29-i*.12,.25),(.44,.045,.055),GOLD,.018)
uv('Pelvis',(0,.92,0),(.43,.26,.3),DARK)
cube('Belt front',(0,.91,.26),(.55,.13,.09),GOLD,.035)

# Helmet, faceplate, eyes, jaw, side housings
uv('Helmet shell',(0,2.38,0),(.34,.40,.31),RED)
uv('Faceplate',(0,2.34,.235),(.255,.27,.12),GOLD)
cube('Face | mouth guard',(0,2.20,.335),(.24,.065,.035),DARK,.02)
for s in (-1,1):
    cube('Eye slit',(s*.105,2.405,.34),(.115,.035,.025),GLOW,.012)
    uv('Helmet ear actuator',(s*.34,2.38,-.005),(.07,.12,.10),GOLD)
    uv('Helmet cheek armor',(s*.21,2.23,.20),(.105,.16,.12),RED)

# Arms and legs assembled from plated components
for s, side in ((-1,'L'),(1,'R')):
    uv('Shoulder '+side,(s*.58,1.96,0),(.29,.27,.30),GOLD)
    uv('Upper arm '+side,(s*.65,1.62,0),(.20,.34,.21),RED)
    cube('Bicep outer plate '+side,(s*.65,1.66,.16),(.23,.32,.09),GOLD,.07)
    cyl('Elbow joint '+side,(s*.66,1.34,0),.14,.20,DARK,'Y')
    uv('Forearm '+side,(s*.67,1.10,0),(.22,.31,.23),RED)
    cube('Forearm gold shell '+side,(s*.67,1.12,.16),(.25,.34,.10),GOLD,.07)
    cube('Repulsor palm '+side,(s*.67,.83,.18),(.19,.12,.06),GLOW,.025)
    uv('Hip plate '+side,(s*.25,.88,0),(.23,.24,.29),GOLD)
    uv('Thigh armor '+side,(s*.27,.54,0),(.22,.34,.24),RED)
    cube('Thigh gold inset '+side,(s*.27,.56,.19),(.17,.34,.08),GOLD,.055)
    cyl('Knee joint '+side,(s*.27,.22,0),.16,.22,DARK,'Y')
    uv('Shin armor '+side,(s*.27,-.06,0),(.21,.32,.23),RED)
    cube('Shin plate '+side,(s*.27,-.06,.17),(.17,.31,.09),GOLD,.045)
    cube('Boot '+side,(s*.27,-.34,.09),(.30,.18,.48),DARK,.06)
    uv('Boot thruster '+side,(s*.27,-.35,.34),(.09,.07,.035),GLOW)

# Back power unit, exhausts, small mechanical fins
cube('Back power housing',(0,1.62,-.30),(.56,.68,.22),DARK,.08)
for s in (-1,1):
    uv('Flight pack',(s*.22,1.65,-.43),(.14,.28,.16),GOLD)
    cyl('Flight exhaust',(s*.22,1.45,-.52),.105,.18,GLOW)
    cube('Shoulder fin',(s*.48,2.12,-.08),(.10,.30,.18),GOLD,.035)

# Centered origin and a simple ground plane for preview
bpy.ops.mesh.primitive_plane_add(size=8, location=(0,0,-.55))
floor=bpy.context.object
floor.name='Preview floor'
floor.data.materials.append(DARK)

# Set origin at feet, select armor parts, export only the armor root and descendants.
bpy.ops.object.select_all(action='DESELECT')
for o in bpy.context.scene.objects:
    if o == root or o.parent == root:
        o.select_set(True)
bpy.context.view_layer.objects.active=root
root.location=(0,0,0)

out = bpy.path.abspath('//iron-vanguard-armor.glb')
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_apply=True)
print('Exported:', out)
