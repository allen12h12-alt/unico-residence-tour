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
pano.js rooms.js studio.js viewer.js model.bin textures.webp""".split()
def numbered(path, start, end):
    return {f'{path}{i}.webp' for i in range(start, end+1)}

BUNDLES = {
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
        elif name=='model.bin':
            raw=gzip.decompress(data)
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
    for k in ('index.html','site.css','app.js','viewer.js','lighting.js','angles.js','model.bin','textures.webp','i/34.webp','p/final/1.webp','doc/plan.webp','details/f0.webp'):
        expected=hashlib.sha256((OUT/k).read_bytes()).digest()
        url=base.rstrip('/')+'/'+('' if k=='index.html' else k)
        for attempt in range(6):
            try:
                req=urllib.request.Request(url,headers={'User-Agent':'residence-page-check/1.0','Cache-Control':'no-cache'})
                with urllib.request.urlopen(req,timeout=30) as res:
                    data=res.read()
                    if res.headers.get('Content-Encoding')=='gzip':data=gzip.decompress(data)
                    if k=='model.bin' and data[:2]!=b'\x1f\x8b':
                        expected=hashlib.sha256(gzip.decompress((OUT/k).read_bytes())).digest()
                    require(res.status==200 and hashlib.sha256(data).digest()==expected,'Incorrect resource '+k)
                print('Verified',k);break
            except (OSError,ValueError):
                if attempt==5:raise
                time.sleep(10)
if __name__=='__main__':
    build()
    if len(sys.argv)==2:verify(sys.argv[1])
