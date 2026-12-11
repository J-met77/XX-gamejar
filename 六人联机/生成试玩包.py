from pathlib import Path
import hashlib,base64,zipfile,re,json
base=Path(__file__).resolve().parent
web=base/'web'
release=base/'release'
release.mkdir(exist_ok=True)
def asset(f):
    return 'data:image/'+('jpeg' if f.suffix=='.jpg' else 'png')+';base64,'+base64.b64encode(f.read_bytes()).decode()
art=[asset(f) for f in sorted((web/'art').glob('*'))]
assert len(art)==6
html=(web/'index.html').read_text(encoding='utf8')
css=(web/'style.css').read_text(encoding='utf8').replace("url('art/0.png')","url('"+art[0]+"')")
html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
def script(m):
    name=m.group(1)
    body=(web/name).read_text(encoding='utf8')
    if name=='ui.js':
        body=body.replace("const art=a=>'art/'+a+(a===3?'.jpg':'.png');","const images="+json.dumps(['']+art[1:])+";const art=a=>images[a];")
        assert 'const images=' in body
    return '<script>'+body.replace('</script','<\\/script')+'</script>'
html=re.sub('<script src="([^"]+)"></script>',script,html)
(release/'接梗-单机排练.html').write_text(html,encoding='utf8')
target=release/'接梗-六人联机试玩包.zip'
with zipfile.ZipFile(target,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
    for f in list(web.rglob('*'))+[base/x for x in ['试玩说明.md','server.cjs','start-lan.cmd','一键排练.cmd','Caddyfile','Dockerfile','.dockerignore','compose.yaml','.env.example']]:
        if f.is_file():z.write(f,f.relative_to(base).as_posix())
    z.write(release/'JieGeng-Android.apk','JieGeng-Android.apk')
    z.writestr('先读我.txt','\ufeff'+(base/'试玩说明.md').read_text(encoding='utf8').replace('\n','\r\n').replace('打开“接梗-单机排练.html”','解压后打开“web/index.html”'))
with zipfile.ZipFile(target) as z:
    assert z.testzip() is None
    assert not any(x.endswith(('.p12','.keystore','.idsig')) for x in z.namelist())
with zipfile.ZipFile(release/'JieGeng-Android.apk') as apk:
    for f in web.rglob('*'):
        if f.is_file():assert apk.read('assets/'+f.relative_to(web).as_posix())==f.read_bytes(),f
for f in sorted(release.glob('*')):
    if f.suffix in ('.apk','.html','.zip'):print(f.name,f.stat().st_size,hashlib.sha256(f.read_bytes()).hexdigest()[:12])
