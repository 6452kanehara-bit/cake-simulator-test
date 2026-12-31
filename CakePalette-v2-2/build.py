# 編集用ファイルからオフライン版とZIPを作ります（Python 3）。
from pathlib import Path
import os,base64,json,zipfile
os.chdir(Path(__file__).parent)
files=list(Path('images').glob('*.png'))
data={p.as_posix():'data:image/png;base64,'+base64.b64encode(p.read_bytes()).decode() for p in files}
s=Path('index.html').read_text(encoding='utf8')
s=s.replace('<link rel="stylesheet" href="style.css">','<style>'+Path('style.css').read_text(encoding='utf8')+'</style>')
for name in ['catalog.js','app.js']:
 s=s.replace('<script src="'+name+'"></script>','<script>'+Path(name).read_text(encoding='utf8')+'</script>')
s=s.replace('</header>','</header><script>window.embedded='+json.dumps(data)+'</script>')
out=Path('CakePalette-v2.html')
out.write_text(s,encoding='utf8')
with zipfile.ZipFile('CakePalette-v2.zip','w',zipfile.ZIP_DEFLATED) as z:
 for p in files+[out,'index.html','catalog.js','style.css','app.js','build.py','README.txt']:
  z.write(p)
