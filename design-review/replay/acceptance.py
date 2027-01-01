# Input thresholds from this release, shared by the hosted and portable tests.
def assess(out):
    rules,scenes,tokens,roads=(out.get(n,{}) for n in ('rules','scenes','tokens','roads'))
    checks={};summary={}
    checks['roads'] = roads.get('totals') == dict(covered=120, endpoints=80, total=40, turns=196, terminals=7,bays=2,airPoses=301, launchFrames=7*231, berths=2, bell=5*161) and roads.get('issues') == []
    poses=[row.get('peel') for row in scenes.get('rows',[]) if row.get('region')=='bakehouse']
    summary['sharedPeels']=sum(bool(a and a==b) for a,b in zip(poses,poses[1:]))
    checks['sharedPeels']=len(poses)==5 and summary['sharedPeels']==4
    for kind in ('feed','feedNarrow'):
        feeds = [row.get(kind,{}) for row in scenes.get('rows',[])]
        summary[kind] = dict(verified=sum(bool(r.get('ok')) for r in feeds),critical=[r.get('number') for r in feeds if r.get('criticalClear') is False],
                              masked=[r.get('number') for r in feeds if r.get('ok') is False],
                              skipped=[r.get('number') for r in feeds if r.get('ok') is None])
        checks['scenes.'+kind] = len(feeds)==245 and all(r.get('criticalClear') is True and r.get('ok') is True for r in feeds)
    for key, expected in dict(stages=245, rejections=245, fixedRejections=222, seeds=784, regions=45, postcards=245, stamps=45, coldRestores=1029,
                              legacyUnchanged=True, numberedSeeds=784, numberedRestores=1029,
                              snapshotNumbers=list(range(19, 264))).items():
        checks['rules.' + key] = rules.get(key) == expected
    for key, expected in dict(stages=245, cells=12005, tokens=12005, centreHits=12005, cornerHits=48020, orbitTests=6860,orbitObstructions=0,
                              failures=[]).items():
        checks['scenes.' + key] = scenes.get(key) == expected
    checks['scenes.touch'] = (scenes.get('minTouch') or 0) >= 44
    desks = [row for row in scenes.get('rows', []) if row.get('region') in ('starcape', 'kilnyard', 'bakehouse', 'flowercart', 'cloudrail', 'steamer', 'darkroom', 'playhouse')]
    checks['scenes.workbench'] = [item['number'] for item in desks] == list(range(224,264)) and all(
        row.get('workbench',{}).get('cells') == 49 and row['workbench'].get('edges') == 28 for row in desks)
    checks['scenes.geometry'] = 0 < (scenes.get('maxPartVertices') or 0) <= 50000
    checks['scenes.motion'] = 0 < scenes.get('movingParts', 0) * 3 == scenes.get('transformsChecked')
    checks['scenes.localTokens'] = len(scenes.get('rows', [])) == 245 and all(
        row.get('regionGemCalls', 0) > 0 for row in scenes['rows'])
    for key, expected in dict(regions=50, islands=45, models=300, variants=1200, icons=300, lightSamples=300,
                              darkSamples=300, modelHashes=300, iconHashes=300, failures=[]).items():
        checks['tokens.' + key] = tokens.get(key) == expected
    checks['tokens.contrast'] = tokens.get('warnings') == []

    checks['tokens.opaqueMargin'] = (tokens.get('minMargin') or 0) > 0

    def group(k):return 'scenes' if k=='sharedPeels' else k.partition('.')[0]
    return [k for k,ok in checks.items() if group(k) in out and not ok]
