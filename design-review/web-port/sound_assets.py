"""Resolve only existing ambience/foley. No music or extra media copied."""
from pathlib import Path
from hashlib import sha256
import json
CLIPS = {
    'wash': 'amb_waves_loop',
    'ocean': 'amb_sea_open_loop',
    'dock': 'amb_island_dock_lap_loop',
    'lake': 'amb_lake_loop',
    'brook': 'amb_meadow_river_loop',
    'birds': 'amb_meadow_birds_loop',
    'insects': 'amb_meadow_insects_loop',
    'wind': 'amb_wind_soft_loop',
    'mountain': 'amb_sky_air_loop',
    'falls': 'amb_sky_waterfall_loop',
    'sail': 'amb_sail_cruise',
    'gull': 'sfx_amb_gull_1',
    'gull2': 'sfx_amb_gull_3',
    'waterbird': 'sfx_lake_waterbird_2',
    'heron': 'sfx_lake_waterbird_1',
    'finch': 'sfx_meadow_bird_1',
    'wren': 'sfx_meadow_bird_3',
    'unfurl': 'sfx_sail_unfurl',
    'tinkle': 'sfx_meadow_windbell_1',
    'airbell': 'sfx_sky_chime_2',
    'wing': 'sfx_apron_flap',
}


def manifest(project):
    root = project / 'build/web-test'
    requested = set(CLIPS.values())
    index = {}
    for source in (project/'assets').rglob('*.mp3'):
        if source.stem not in requested:
            continue
        if source.stem in index or not source.stem.startswith(('amb_', 'sfx_')):
            raise ValueError('ambiguous clip '+source.name)
        index[source.stem] = (sha256(source.read_bytes()).hexdigest(),source.stat().st_size)
    missing = requested - index.keys()
    if missing:
        raise FileNotFoundError('missing sound sources '+', '.join(sorted(missing)))
    sizes = {item[1] for item in index.values()}
    native = {}
    for dst in (root/'assets').rglob('*.mp3'):
        if dst.stat().st_size in sizes:
            identity = sha256(dst.read_bytes()).hexdigest()
            native[identity] = dst.relative_to(root).as_posix()
    clips = {}
    for key, name in CLIPS.items():
        digest, length = index[name]
        if digest not in native:
            raise FileNotFoundError('missing in Creator build: '+name+' ('+digest[:12]+')')
        clips[key] = dict(path=native[digest], bytes=length, sha256=digest, asset=name)
    return clips


def inline(clips):
    urls = {key:v['path'] for key,v in clips.items()}
    return 'window.__windSamples='+json.dumps(urls,separators=(',',':'))+';'


if __name__ == '__main__':
    clips = manifest(Path('creator-build-project'))
    print(len(clips), 'references,', sum(c['bytes'] for c in clips.values()), 'bytes already bundled')
