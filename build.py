"""Build the static residence showcase from a reviewed set of files."""
import gzip
import hashlib
from pathlib import Path
import re
import sys
import time
import urllib.request
import zipfile

ROOT = Path(__file__).resolve().parent
OUT = ROOT / '_site'
SOURCES = """index.html mark.svg site.css design.css tour.css angles.js app.js
catalog.js events.js finishes.js furniture.js lighting.js map.js motion.js
pano.js rooms.js studio.js viewer.js model.bin ceiling.bin daylight.bin contact.bin soft.bin textures.webp
walk.js walk.css circulation.js circulation.css cabinets.js cabinets.css
drawings.js drawings.css cost.js cost.css review.css products.js outlook.png""".split()
def numbered(path, start, end):
    return {f'{path}{i}.webp' for i in range(start, end+1)}

BUNDLES = {
    'panorama-hd-01.zip': numbered('p/hd/',1,6),
    'panorama-hd-02.zip': numbered('p/hd/',7,13),
    'sheets.zip': {f'sheets/{prefix}{section}{i:02}.webp' for prefix in ('','t')
        for section,a,b in [('G',2,5),('P',1,18),('E',1,15),('D',1,6)] for i in range(a,b+1)},
    'products.zip': {f'products/{i}.png' for i in range(11)},
    'interiors.zip': numbered('i/',1,35) | numbered('i/t',1,35)
      | numbered('data/r',99,101) | (numbered('doc/s',1,26)-{'doc/s3.webp'})
      | {'doc/iso.png','doc/mood.webp','doc/plan.webp'},
    'panoramas.zip': numbered('p/thumb/',1,13) | numbered('p/final/',1,13)
      | numbered('p/before/',1,12) | numbered('p/raw/',1,12),
    'samples.zip': numbered('details/f',0,113) | numbered('details/m',0,53)
      | numbered('tiles/',1,7)
}
def require(ok,msg):
    if not ok: raise ValueError(msg)
def build():
    names = set(SOURCES).union(*BUNDLES.values())
    require(not OUT.is_symlink(),'Unexpected output symlink')
    OUT.mkdir(exist_ok=True)
    require(all(not p.is_symlink() and (p.is_dir() or p.relative_to(OUT).as_posix() in names)
                for p in OUT.rglob('*')), 'Unlisted file in _site. Use a fresh output directory.')
    def write(name,data):
        if name.endswith('.webp'):
            require(data[:4]==b'RIFF' and data[8:12]==b'WEBP',name)
            require(b'EXIF' not in data and b'XMP ' not in data, 'Review image metadata in '+name)
        elif name.endswith('.png'):
            require(data.startswith(b'\x89PNG\r\n\x1a\n'),name)
        elif name in ('model.bin','ceiling.bin','daylight.bin','contact.bin','soft.bin'):
            raw=gzip.decompress(data)
            if name=='soft.bin':
                count=gzip.decompress((ROOT/'model.bin').read_bytes())[21::22].count(1)
                require(len(raw)==6*count,'Furniture normals do not match model.bin')
            elif name=='contact.bin':
                require(len(raw)==2560*1600,'Invalid floor visibility field')
            elif name=='daylight.bin':
                require(len(raw)==288*180*25*4,'Invalid daylight field')
            else:
                require(len(raw)>0 and len(raw)%22==0,'Invalid model buffer')
        else:
            text=data.decode('utf8')
            require(not re.search(r'(?:\bgh[pousr]_[\w]{15,}|github_pat_|BEGIN [A-Z ]*PRIVATE KEY|file://|[a-z]:\\Users\\|\.pdf\b|doc/(?:ref\d|dims|b\d|s3\.|empty)|data/files\.js)',text,re.I),'Review '+name)
        p=OUT/name
        p.parent.mkdir(exist_ok=True,parents=True)
        p.write_bytes(data)
    for name in SOURCES:
        write(name,(ROOT/name).read_bytes())
    for archive,allowed in BUNDLES.items():
        with zipfile.ZipFile(ROOT/archive) as z:
            require(set(z.namelist())==allowed and len(z.namelist())==len(allowed), 'Review asset list in '+archive)
            for name in sorted(allowed): write(name,z.read(name))
    size=sum((OUT/name).stat().st_size for name in names)
    require(size<1_000_000_000,'Too large for Pages')
    print(f'Built {len(names)} files, {size:,} bytes.')
def verify(base):
    require(base.startswith('https://'),'Use the deployed HTTPS address')
    for k in ('index.html','site.css','design.css','tour.css','app.js','events.js','catalog.js','rooms.js','pano.js',
              'ceiling.bin','daylight.bin','contact.bin','soft.bin','p/hd/1.webp','p/hd/13.webp',
              'viewer.js','lighting.js','angles.js','model.bin','textures.webp','i/34.webp','p/final/1.webp','doc/plan.webp','details/f0.webp','products/0.png','sheets/P01.webp','review.css','walk.js','drawings.js','circulation.js','cabinets.js','cost.js'):
        expected=hashlib.sha256((OUT/k).read_bytes()).digest()
        url=base.rstrip('/')+'/'+('' if k=='index.html' else k)
        for attempt in range(6):
            try:
                req=urllib.request.Request(url,headers={'User-Agent':'residence-page-check/1.0','Cache-Control':'no-cache'})
                with urllib.request.urlopen(req,timeout=30) as res:
                    data=res.read()
                    if res.headers.get('Content-Encoding')=='gzip':data=gzip.decompress(data)
                    if k.endswith('.bin') and data[:2]!=b'\x1f\x8b':
                        expected=hashlib.sha256(gzip.decompress((OUT/k).read_bytes())).digest()
                    require(res.status==200 and hashlib.sha256(data).digest()==expected,'Incorrect resource '+k)
                print('Verified',k);break
            except (OSError,ValueError):
                if attempt==5:raise
                time.sleep(10)
if __name__=='__main__':
    build()
    if len(sys.argv)==2:verify(sys.argv[1])
