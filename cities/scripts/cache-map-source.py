"""Extract the pinned official 2026 GeoPackage; no GIS native dependency required."""
import argparse, hashlib, json, pathlib, sqlite3, struct, urllib.request, zipfile
parser=argparse.ArgumentParser();parser.add_argument('--cache-dir',required=True);parser.add_argument('--archive');args=parser.parse_args()
cache=pathlib.Path(args.cache_dir);cache.mkdir(parents=True,exist_ok=True)
url='https://data.geo.admin.ch/ch.swisstopo.swissboundaries3d/swissboundaries3d_2026-01/swissboundaries3d_2026-01_2056_5728.gpkg.zip'
archive=pathlib.Path(args.archive) if args.archive else cache/'source-2026.zip'
if not archive.exists():urllib.request.urlretrieve(url,archive)
gpkg=cache/'source-2026.gpkg'
if not gpkg.exists():
 with zipfile.ZipFile(archive) as z:
  name=next(n for n in z.namelist() if n.endswith('.gpkg'))
  with z.open(name) as src,gpkg.open('wb') as dst:
   while block:=src.read(1048576):dst.write(block)
def decode(blob):
 if blob[:2]!=b'GP':raise ValueError('Not a GeoPackage geometry')
 envelope=(blob[3]>>1)&7;offset=8+{0:0,1:32,2:48,3:48,4:64}[envelope]
 def geometry(pos):
  endian='<' if blob[pos]==1 else '>';kind=struct.unpack_from(endian+'I',blob,pos+1)[0];pos+=5
  dimensions=2+(kind//1000 in (1,3))+(kind//1000 in (2,3));kind%=1000
  def uint(pos):return struct.unpack_from(endian+'I',blob,pos)[0],pos+4
  if kind==3:
   count,pos=uint(pos);rings=[]
   for _ in range(count):
    size,pos=uint(pos);ring=[]
    for _ in range(size):
     coord=struct.unpack_from(endian+'d'*dimensions,blob,pos);pos+=dimensions*8;ring.append(list(coord[:2]))
    rings.append(ring)
   return {'type':'Polygon','coordinates':rings},pos
  if kind==6:
   count,pos=uint(pos);polygons=[]
   for _ in range(count):child,pos=geometry(pos);polygons.append(child['coordinates'])
   return {'type':'MultiPolygon','coordinates':polygons},pos
  raise ValueError('Unexpected WKB type '+str(kind))
 return geometry(offset)[0]
root=pathlib.Path(__file__).resolve().parents[1]
ids={int(row['id']) for row in json.loads((root/'public/data/swiss-map-v1.json').read_text())['municipalities']}
connection=sqlite3.connect(f'file:{gpkg}?mode=ro',uri=True)
found=set()
for identifier,blob in connection.execute("select bfs_nummer,geom from tlm_hoheitsgebiet where objektart='Gemeindegebiet'"):
 if identifier not in ids:continue
 if identifier in found:raise ValueError('Duplicate OFS '+str(identifier))
 (cache/f'g-{identifier}.json').write_text(json.dumps(decode(blob),separators=(',',':')));found.add(identifier)
if ids!=found:raise ValueError('Missing OFS '+str(ids-found))
cantons=0
for identifier,blob in connection.execute("select kantonsnummer,geom from tlm_kantonsgebiet where objektart='Kanton'"):
 (cache/f'k-{identifier}.json').write_text(json.dumps(decode(blob),separators=(',',':')));cantons+=1
if cantons!=26:raise ValueError('Expected 26 cantons')
manifest={'referenceYear':2026,'source':url,'sha256':hashlib.sha256(archive.read_bytes()).hexdigest(),'municipalities':len(found),'cantons':cantons}
(cache/'source-manifest.json').write_text(json.dumps(manifest));print(json.dumps(manifest))
