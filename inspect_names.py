import bpy
from pathlib import Path
R=Path(r'C:\Users\23242\Desktop\CarbonTwin_App')
for who in ['Business','City']:
 bpy.ops.wm.open_mainfile(filepath=str(R/f'public/models/characters-v10/CT_{who}_Explore_v108c.blend'),load_ui=False,use_scripts=False)
 root=next(o for o in bpy.context.scene.objects if o.name.startswith('CT_'))
 print('ROOT',who,root.name)
 for o in root.children_recursive:
  if o.type in {'ARMATURE','EMPTY'} or any(k in o.name.lower() for k in ['leg','hip','thigh','chair','head','arm','body','hand']): print(o.type,o.name,'parent',o.parent.name if o.parent else '')
