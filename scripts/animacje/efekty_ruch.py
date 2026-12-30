"""Motion for projectiles and spell effects (backlog 126): Wan 2.2 through a running ComfyUI (docs/grafika/POTOK_ANIMACJI.md, "Animacje lokalne"), on black.
  ~/lokalne-wideo/venv/bin/python scripts/animacje/efekty_ruch.py [id ...] [seed ...]     .tmp/efekty/<id>/{pierwsza,ostatnia}.png -> .tmp/efekty/<id>/s<seed>/*.png (one that is there is not made again)"""
import json
import shutil
import sys
import time
import urllib.request

from lokalne import API, COMFY, ROOT, graph, post

OUT = ROOT / '.tmp/efekty'
SCREEN = 'Locked static camera, pure black background. Painted fantasy game effect, sharp details.'
BOLTS = {  # magia_<id> (the loop) and rozblysk_<id> (the burst): what the light is, what trails behind it, what flies out
    'przymierze': ('green and gold light', 'the leaves and sparks', 'small green leaves and golden sparks'),
    'horda': ('crimson and orange fire', 'the flames, smoke and embers', 'tongues of red fire, embers and dark smoke'),
    'umarli': ('turquoise ghost fire', 'the violet mist and wisps', 'wisps of violet mist and pale ghost fire'),
    'klany': ('molten gold', 'the sparks and runes', 'drops of molten gold, orange sparks and small glowing runes'),
    'mroz': ('ice blue and white light', 'the snow and splinters of ice', 'splinters of ice, snowflakes and white frost'),
    'stada': ('whirling amber wind', 'the gusts, feathers and grass', 'golden gusts of wind, brown feathers and blades of grass'),
    'kompania': ('violet and blue light', 'the light and raven feathers', 'dark raven feathers and violet sparks'),
    'piaski': ('whirling golden sand', 'the streams of sand', 'golden sand and turquoise glints'),
    'roj': ('yellow green spores', 'the spores and pollen', 'clouds of yellow green spores and pollen'),
    'przyplywy': ('sea green water', 'the water, drops and bubbles', 'splashes of sea green water, drops and white foam'),
    'burza': ('blue white lightning', 'the jagged lightning', 'short jagged bolts of blue white lightning and sparks'),
    'wrzatek': ('steaming amber acid', 'the drops and steam', 'orange drops and white steam'),
}
GROW = 'Quickly, out of nothing, in the middle of the picture:'
SPELLS = {  # from black to the finished picture; the sheet fades it out
    'korzenie': 'The ground cracks with green light, then thick thorny brown roots burst quickly out of the crack, grow upwards and curl inwards like the claws of a trap.',
    'sparkSwarm': f'{GROW} fiery sparks fly in from every side and whirl round and round like a swarm of angry bees.',
    'wrathEmber': f'{GROW} an ember lights up, glows red and bursts into fierce crimson flames that leap high.',
    'flameCry': f'{GROW} rings of golden flame spread outwards one after another like a loud shout.',
    'ashBrand': f'{GROW} glowing orange lines burn a round brand mark into the air, ash and embers fall from it.',
    'battleFever': f'{GROW} a red circle lights up on the ground and a pillar of hot crimson haze and sparks shoots up from it.',
    'sunWrath': f'{GROW} a golden sun flares up, its rays strike down in a broad blinding beam and a wave of fire spreads at the bottom.',
    'emberRebirth': f'{GROW} embers begin to glow and two great wings of flame rise out of them and spread wide.',
    'clearDew': f'{GROW} a drop falls and a round crown of clear water leaps up, its shining drops fly out and sparkle.',
    'rimeBreath': f'{GROW} a freezing breath blows in and curls into a cloud of snow, frost and ice needles.',
    'lakeMirror': f'{GROW} water rises, spreads into an upright round mirror, ripples run over it and it becomes still.',
    'renewRain': f'{GROW} soft shining turquoise rain begins to fall, its drops splash into rings of light at the bottom.',
    'iceShackles': f'{GROW} chains of blue ice shoot in from the sides, cross, snap tight and freeze over with frost.',
    'soulTide': f'{GROW} a wave of glowing teal water rises, grows tall and curls over with pale lights in its crest.',
    'deepFreeze': f'{GROW} huge sharp ice crystals burst out of the ground in every direction, snow is thrown up around them.',
    'lightStep': f'{GROW} pale air swirls near the ground and a pair of white feathery wings unfolds above it and beats once.',
    'windCall': f'{GROW} the air begins to spin and grows into a tall slim whirlwind that turns fast.',
    'sparkBeam': f'{GROW} a point of violet light flashes and three thin beams of lightning shoot out of it, flickering.',
    'chargeWind': f'{GROW} strong gusts of golden white wind rush from the left to the right in long streaks.',
    'tempest': f'{GROW} a dark storm cloud gathers at the top, then lightning bolts strike down one after another, flashing brightly.',
    'twinWinds': f'{GROW} a silver and a golden ribbon of wind fly in and wind round each other in a fast double spiral.',
    'stoneFeet': f'{GROW} rough grey stones rise out of the ground and close together in a low ring with a cloud of dust.',
    'crystalDust': f'{GROW} a cloud of pink and white crystal dust puffs up, spreads and glitters.',
    'groundTremor': f'{GROW} the ground shakes and splits, orange cracks open and slabs of earth and stones are thrown up.',
    'mountainHeart': f'{GROW} stones fly together into a big heart of granite and golden light begins to beat in its cracks.',
    'crystalCitadel': f'{GROW} tall crystal towers grow up out of the ground one after another and close into a ring, shining.',
    'rockVerdict': f'{GROW} a huge jagged rock falls straight down from above and slams into the ground, stones and dust fly to the sides.',
    'unweave': f'{GROW} a knot of glowing violet threads appears, comes undone and its loose ends curl away in sparks.',
    'manaDrain': f'{GROW} streams of deep blue light spin inwards in a spiral and are sucked into one bright point.',
}
CLIPS = {k: (33, [1], v) for k, v in SPELLS.items()}  # id: (frames, seeds, what moves)
for k, (light, tail, bits) in BOLTS.items():
    CLIPS[f'magia_{k}'] = (33, [1], f'A magic bolt of {light} hangs in the middle of the picture and burns wildly: the ball pulses and flickers, its tail ripples, '
                                    f'{tail} stream quickly backwards to the left and fade out. The bolt itself stays in its place.')
    CLIPS[f'rozblysk_{k}'] = (33, [1], f'The ball of {light} bursts: a quick bright flash, a ring of light, {bits} fly out in every direction, then everything thins out, fades and is gone. Empty black at the end.')
CLIPS['wybuch'] = (33, [1], 'A cannonball explodes: a quick blinding flash, a ball of orange fire swells, sparks and dark smoke fly out in every direction, then it thins out, fades and is gone. Empty black at the end.')
CLIPS['opary'] = (33, [1], 'A glass flask shatters: splinters and drops fly out, a cloud of yellow green vapour swells and curls, then it thins out, fades and is gone. Empty black at the end.')
CLIPS['pole_lawa'] = (33, [1], 'A round pool of molten lava lies still. The glow in its cracks pulses, flowing slowly, bright bubbles swell and burst, small flames flicker at the rim. The pool itself stays in its place.')
only = [a for a in sys.argv[1:] if not a.isdigit()]
extra = [int(a) for a in sys.argv[1:] if a.isdigit()]  # other seeds: a second try

for uid in only or CLIPS:
    length, seeds, text = CLIPS[uid]
    if extra:
        seeds = extra
    names = []
    for e in ('pierwsza', 'ostatnia'):
        names.append(f'efekt_{uid}_{e}.png')
        shutil.copy(OUT / uid / f'{e}.png', COMFY / 'input' / names[-1])
    for s in seeds:
        if (OUT / uid / f's{s}').is_dir():
            continue
        tag, t0 = f'efekt_{uid}_{s}_{int(time.time())}', time.time()
        pid = post(graph(*names, f'{SCREEN} {text}', s, length, tag))
        while not (h := json.load(urllib.request.urlopen(f'{API}/history/{pid}')).get(pid)):
            time.sleep(1)
        if h['status']['status_str'] != 'success':
            print('FAILED', uid, s, json.dumps(h['status'])[-600:], flush=True)
            continue
        shutil.rmtree(OUT / uid / f's{s}', ignore_errors=True)
        shutil.move(COMFY / 'output' / tag, OUT / uid / f's{s}')
        print(time.strftime('%H:%M'), uid, s, f'{time.time() - t0:.0f} s', flush=True)
