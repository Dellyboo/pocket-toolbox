"""Losslessly package PDF.js binary CMaps and standard fonts, preserving licenses.
Run with the unmodified pdfjs-dist assets under vendor/pdfjs. Browser requests
only the same-origin packs it needs; the generated manifest records original
file names, offsets, lengths and SHA-256 checksums.
"""
import hashlib,json,pathlib,sys
root=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else "vendor/pdfjs")
manifest={};maxsize=512*1024
for subkind,subdir in [('cMapUrl','cmaps'),('standardFontDataUrl','standard_fonts')]:
    entries={};data=bytearray();idx=0
    def flush():
        global idx,data
        if data:
            (root/f'pack-{subdir}-{idx}.bin').write_bytes(data)
            idx+=1;data=bytearray()
    for p in sorted((root/subdir).iterdir()):
        if not p.is_file() or p.name.upper().startswith('LICENSE'):continue
        b=p.read_bytes()
        if len(data)+len(b)>maxsize:flush()
        entries[p.name]={'pack':f'pack-{subdir}-{idx}.bin','offset':len(data),'length':len(b),'sha256':hashlib.sha256(b).hexdigest()}
        data.extend(b)
    flush();manifest[subkind]=entries
(root/'asset-index.json').write_text(json.dumps(manifest,separators=(',',':'))+'\n')
for kind,items in manifest.items():
    for name,e in items.items():
        b=(root/e['pack']).read_bytes()[e['offset']:e['offset']+e['length']]
        assert hashlib.sha256(b).hexdigest()==e['sha256'],name
print('Verified',sum(map(len,manifest.values())),'losslessly packed assets')
