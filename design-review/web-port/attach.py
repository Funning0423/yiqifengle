"""Attach the checked-in journey to an existing Cocos Creator 3.8.8 mobile Web build."""
from pathlib import Path
import hashlib, json, shutil, sys
from sound_assets import manifest, inline

ROOT=Path(__file__).resolve().parents[2]
PORT=ROOT/'design-review/web-port'
PROJECT=ROOT/'creator-build-project'
BUILD=PROJECT/'build/web-test'
SOURCE=PROJECT/'build-templates/web-mobile/wind'
def attach(page):
    if page.count('<body>')!=1 or page.count('</body>')!=1 or '__windAtlas' in page:
        raise ValueError('Use a fresh mobile build, with the original <body> and boot script')
    page=page.replace('Cocos Creator | ForestWorldR5Task21UI','咦，起风了')
    page=page.replace('<body>', '<body>\n<script>window.__windAtlas=true;'+inline(manifest(PROJECT))+'</script>')
    page=page.replace('<body>', '<body>\n'+(PORT/'fitting.html').read_text(),1)
    seq=json.loads((PORT/'load.json').read_text())
    if set(seq)!={q.name for q in SOURCE.glob('*.js')} or len(set(seq))!=len(seq):
        raise ValueError('Journey script inventory')
    pack=''.join('<script src="wind/'+q+'"></script>\n' for q in seq)
    page=page.replace('</body>','<link rel="stylesheet" href="wind/wind.css">'+pack+'</body>')
    shaft=PORT/'seated-arc.bin'
    digest=hashlib.sha256(shaft.read_bytes()).hexdigest()
    if digest!=json.loads((PORT/'seated-support.json').read_text())['data']:
        raise ValueError('Seat data does not match the fitting room')
    entry="System.import('./index.js')"
    if page.count(entry)!=1:raise ValueError('Creator entry')
    return page.replace(entry,"(window.__windApricot ? window.__readHem('"+digest+"').then(function(){return "+entry+"}) : "+entry+")")
def main():
    preview=sys.argv[1:]==['--check']
    if not preview and sys.argv[1:]!=['--attach']:
        raise SystemExit('Select --check for an existing integration or --attach for a fresh export')
    start=(BUILD/'index.html').read_bytes()
    shell=(PORT/'frame.html').read_bytes()
    if preview:
        assert (BUILD/'game.html').read_bytes()==attach((PORT/'boot.html').read_text()).encode()
        assert shell==start
        for f in SOURCE.iterdir():
            if f.suffix in ('.js','.css'):assert f.read_bytes()==(BUILD/'wind'/f.name).read_bytes(),f
        assert (BUILD/'seated-arc.bin').read_bytes()==(PORT/'seated-arc.bin').read_bytes()
        print('Matched game, viewport, seat and all journey modules')
        return
    if (BUILD/'game.html').exists() or start==shell:raise SystemExit('Already integrated. Rebuild in an empty output directory first.')
    page=attach(start.decode())
    for d in ['wind','windlight','startup-art']:
        shutil.copytree(SOURCE.parent/d,BUILD/d,dirs_exist_ok=True)
    shutil.copyfile(PORT/'seated-arc.bin',BUILD/'seated-arc.bin')
    (BUILD/'game.html').write_text(page)
    (BUILD/'index.html').write_bytes(shell)
if __name__=='__main__': main()
