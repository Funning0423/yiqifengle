"""Offline replay. Only bundled inputs and Node are used. No login, server or saved game."""
from pathlib import Path
import argparse, hashlib, json, subprocess, tempfile
from acceptance import assess

HERE=Path(__file__).resolve().parent
ROOT=HERE.parent.parent
scripts={'rules':'verify-all.cjs','tokens':'tokencheck.cjs','roads':'road-rays.cjs','scenes':'scenecheck.cjs'}

def require(ok,reason):
    if not ok:raise ValueError(reason)

def verify(folder,data):
    for name,digest in data['inputs'].items():
        file=ROOT/name
        require(file.resolve()==file and file.is_relative_to(ROOT) and file.is_file(),name)
        dest=folder/file.name
        require(not dest.exists() and file.suffix in ('.json','.js','.cjs'),name)
        buf=file.read_bytes()
        require(hashlib.sha256(buf).hexdigest()==digest,'Changed input '+name)
        dest.write_bytes(buf)
    require(len(data['inputs'])>=len(scripts) and all((folder/n).is_file() for n in scripts.values()),'Missing replay program')

def run(key,ref):
    with tempfile.TemporaryDirectory(prefix='wind-check-') as tmp:
        tmp=Path(tmp)
        verify(tmp,ref)
        print('Verified inputs',len(ref['inputs']),flush=True)
        if key=='manifest':return
        groups=list(scripts) if key=='all' else [key]
        out={}
        for k in groups:
            args=['node','--max-old-space-size=192',scripts[k]]
            if k=='tokens':args.append('--swatches')
            print('Checking',k,flush=True)
            result=subprocess.run(args,cwd=tmp,stdout=subprocess.PIPE,check=True)
            out[k]=json.loads(result.stdout)
            if k=='tokens':
                raw=tmp/'icons.rgb'
                require(raw.exists() and raw.stat().st_size==576*48*3*out[k]['regions'],'Missing swatches')
        failed=assess(out)
        require(not failed,'Check failed '+str(failed))
        print('Passed',' '.join(groups))

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('group',default='all',nargs='?',choices=['all','manifest',*scripts])
    args=parser.parse_args()
    release=json.loads((HERE/'inputs.json').read_text())
    run(args.group,release)
