"""Replace GLB images with original Blender exports, preserving Draco geometry.
Usage: python3 scripts/upgrade-portrait-textures.py /tmp/hansen-original-textures
The folder contains Image_0.jpg (4096), Image_1.png (2048), Image_2.webp (4096, lossless RGB match).
"""
import json, struct, sys
from pathlib import Path
root=Path(__file__).resolve().parents[1]
path=root/'dist/assets/hansen-portrait.glb'
raw=path.read_bytes(); n=struct.unpack_from('<I',raw,12)[0]
doc=json.loads(raw[20:20+n]); old=raw[28+n:]
images={im['bufferView']:im for im in doc['images']}
binary=bytearray()
for index,view in enumerate(doc['bufferViews']):
    if index in images:
        im=images[index]; ext='jpg' if im['name']=='Image_0' else 'webp' if im['name']=='Image_2' else 'png'
        content=(Path(sys.argv[1])/(im['name']+'.'+ext)).read_bytes()
        im['mimeType']='image/jpeg' if ext=='jpg' else 'image/webp' if ext=='webp' else 'image/png'
        if ext=='webp':
            image_index=doc['images'].index(im)
            for texture in doc['textures']:
                if texture.get('source')==image_index:
                    texture.setdefault('extensions',{})['EXT_texture_webp']={'source':image_index};texture.pop('source')
            for key in ('extensionsUsed','extensionsRequired'):
                if 'EXT_texture_webp' not in doc.setdefault(key,[]):doc[key].append('EXT_texture_webp')
    else:
        start=view.get('byteOffset',0);content=old[start:start+view['byteLength']]
    binary.extend(b'\0'*((-len(binary))%4));view['byteOffset']=len(binary);view['byteLength']=len(content);binary.extend(content)
doc['buffers'][0]['byteLength']=len(binary);binary.extend(b'\0'*((-len(binary))%4))
header=json.dumps(doc,separators=(',',':')).encode();header+=b' '*((-len(header))%4)
path.write_bytes(struct.pack('<III',0x46546c67,2,28+len(header)+len(binary))+struct.pack('<II',len(header),0x4e4f534a)+header+struct.pack('<II',len(binary),0x004e4942)+binary)
print('High-resolution GLB:',path.stat().st_size,'bytes')
