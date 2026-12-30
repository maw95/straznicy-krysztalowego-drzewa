"""Still pictures for projectiles and spell effects (backlog 126): the distilled klein 4B with the style LoRA.
  python3 scripts/animacje/efekty_obrazy.py <run name> <number of seeds> [id ...]
Writes .tmp/efekty/<run>.yaml; run it with ~/lokalne-wideo/trenuj.sh. Samples: .tmp/efekty/<run>/samples/*_<(seed-1)*ids+index>.jpg. From the repo root."""
import glob
import os
import sys

import yaml

OUT = os.path.abspath('.tmp/efekty')
FAST = os.path.expanduser('~/lokalne-wideo/modele/hf/hub/models--black-forest-labs--FLUX.2-klein-4B/snapshots/*/flux-2-klein-4b.safetensors')
LORA = os.path.expanduser('~/lokalne-wideo/modele/lora/gleamroot_styl_v1.safetensors')
OBJECT = 'seen exactly from the side, horizontal, centred on a plain flat blue background, a single object, no shadow, nothing else in the picture'
LIGHT = 'on a pure black background, nothing else in the picture'
WIDE, SQUARE = (1024, 512), (768, 768)

GREEN = OBJECT.replace('blue background', 'green background')
BOLT = 'at the right, a long tapering tail trailing to the left'
SPELL = f'seen from the side, centred, no person, no creature, {LIGHT}'

PICTURES = {
    # Things that fly: cut out of the plain background (the ones of ice from black), turned in code.
    'strzala': (WIDE, f'one wooden arrow flying to the right, a sharp steel arrowhead at the right end, a straight thin shaft, grey feathers at the left end, {OBJECT}'),
    'belt': (WIDE, f'one short thick crossbow bolt flying to the right, a heavy square steel tip at the right end, a stout dark wooden shaft, two short leather vanes at the left end, {OBJECT}'),
    'kamien': (SQUARE, f'one round grey sling stone the size of a fist, chipped, with a crude red goblin mark painted on it, {OBJECT}'),
    'kula': (SQUARE, f'one round black iron cannonball, dented, a warm glint of fire on its rim, {OBJECT}'),
    'grad': (SQUARE, f'one big rough ball of ice, a giant hailstone, white and pale blue, frosted, with cracks, {LIGHT}'),
    'harpun': (WIDE, f'one harpoon flying to the right, a barbed bronze head at the right end, a long straight driftwood shaft with a wrap of rope at the left end, {OBJECT}'),
    'sopel': (WIDE, f'one long sharp icicle flying to the right like a dart, its point at the right end, clear pale blue ice, white frost at the left end, {LIGHT}'),
    'flakon': (SQUARE, f'one small round glass flask with a cork, full of bubbling yellow liquid, a cord round its neck, {OBJECT}'),
    'odlamek': (WIDE, f'one sharp shard of brown rock flying to the right, its point at the right end, glowing amber cracks in it, {OBJECT}'),
    'atrament': (WIDE, f'a glossy black blob of ink flying to the right, round {BOLT}, small black drops, {GREEN}'),
    # Magic in the colours of the factions: on black, a looped clip and a burst.
    'magia_przymierze': (WIDE, f'a magic bolt flying to the right: a bright ball of green and gold light at the right, a long tapering tail of light, small leaves and sparks trailing to the left, {LIGHT}'),
    'magia_horda': (WIDE, f'a magic bolt flying to the right: a bright ball of crimson and orange fire {BOLT} of red flame, dark smoke and embers, {LIGHT}'),
    'magia_umarli': (WIDE, f'a magic bolt flying to the right: a bright ball of pale turquoise ghost fire {BOLT} of violet mist and thin wisps of souls, {LIGHT}'),
    'magia_klany': (WIDE, f'a magic bolt flying to the right: a bright ball of molten gold {BOLT} of orange sparks and small glowing square dwarven runes, {LIGHT}'),
    'magia_mroz': (WIDE, f'a magic bolt flying to the right: a bright ball of ice blue and white light {BOLT} of snowflakes, frost and small splinters of ice, {LIGHT}'),
    'magia_stada': (WIDE, f'a magic bolt flying to the right: a bright ball of whirling amber wind {BOLT} of curling golden gusts, brown feathers and blades of dry grass, {LIGHT}'),
    'magia_kompania': (WIDE, f'a magic bolt flying to the right: a bright ball of violet and blue light {BOLT} of purple light and dark raven feathers with bright rims, {LIGHT}'),
    'magia_piaski': (WIDE, f'a magic bolt flying to the right: a bright ball of whirling golden sand {BOLT} of streaming sand with turquoise glints, {LIGHT}'),
    'magia_roj': (WIDE, f'a magic bolt flying to the right: a bright ball of yellow green glowing spores {BOLT} of floating spores and pollen like fireflies, {LIGHT}'),
    'magia_przyplywy': (WIDE, f'a magic bolt flying to the right: a bright ball of sea green water with white foam {BOLT} of splashing water, drops and bubbles, {LIGHT}'),
    'magia_burza': (WIDE, f'a magic bolt flying to the right: a bright ball of blue white lightning {BOLT} of crackling jagged lightning, {LIGHT}'),
    'magia_wrzatek': (WIDE, f'a jet of boiling liquid flying to the right: a bright ball of steaming amber acid {BOLT} of orange drops and white steam, {LIGHT}'),
    'ogien': (SQUARE, f'a small bright explosion, a ball of yellow and orange fire with sparks, {LIGHT}'),
    'opary': (SQUARE, f'a small burst of yellow green vapour with splinters of broken glass and drops, {LIGHT}'),
    # Spells of the elements: the effect at its fullest.
    'korzenie': (SQUARE, f'a ring of eight pointed thorny brown roots growing out of a small patch of cracked earth at the bottom, like the claws of a trap, curved inwards at the tips, an empty space in the middle with a faint green glow, no trunk, no tree, {LIGHT}'),
    'sparkSwarm': (SQUARE, f'a dense swarm of many small fiery sparks like burning bees whirling in a loose cloud, orange and yellow, short trails of light, {SPELL}'),
    'wrathEmber': (SQUARE, f'one big glowing red ember of coal burning fiercely, wreathed in angry crimson flames that rise high, {SPELL}'),
    'flameCry': (SQUARE, f'three rings of golden flame one inside the other, spreading outwards like a shout, tongues of fire on their rims, {SPELL}'),
    'ashBrand': (SQUARE, f'a round burning brand mark of a flame drawn in glowing orange lines, grey ash and embers falling from it, {SPELL}'),
    'battleFever': (SQUARE, f'a pillar of hot red haze rising from a glowing circle on the ground, streaks of crimson light and sparks going up, {SPELL}'),
    'sunWrath': (SQUARE, f'a blazing golden sun with long sharp rays striking down in a broad beam of light, a wave of fire at the bottom, {SPELL}'),
    'emberRebirth': (SQUARE, f'a pair of open wings made of golden and orange flame rising from a heap of glowing embers, {SPELL}'),
    'clearDew': (SQUARE, f'a round crown splash of clear water seen from slightly above, a ring of water rising with many shining drops leaping from its rim, pale blue light and sparkles, fine spray, {SPELL}'),
    'rimeBreath': (SQUARE, f'a broad curling cloud of freezing breath, white and pale blue, full of small ice needles and snowflakes, {SPELL}'),
    'lakeMirror': (SQUARE, f'an upright round mirror of still blue water with a thin silver rim of ripples, a soft reflection of light on it, {SPELL}'),
    'renewRain': (SQUARE, f'soft shining turquoise rain falling in long bright streaks, small splashes and rings of light at the bottom, {SPELL}'),
    'iceShackles': (SQUARE, f'heavy chains of clear blue ice crossed over an empty space, thick frosted links, icicles hanging from them, {SPELL}'),
    'soulTide': (SQUARE, f'a tall curling wave of glowing teal water with pale lights of souls in its crest, white foam, {SPELL}'),
    'deepFreeze': (SQUARE, f'a wide star of huge sharp blue ice crystals bursting out of the ground in every direction, frost and snow around, {SPELL}'),
    'lightStep': (SQUARE, f'a small pair of white feathery wings made of wind over a swirl of pale air near the ground, a few loose feathers, {SPELL}'),
    'windCall': (SQUARE, f'a tall slim whirlwind of white and silver air, spiral bands of wind, a few leaves in it, {SPELL}'),
    'sparkBeam': (SQUARE, f'three thin bright beams of violet and white lightning spreading from one shining point, small sparks, {SPELL}'),
    'chargeWind': (SQUARE, f'strong horizontal gusts of golden white wind rushing to the right like galloping horses, long streaks of air and dust, {SPELL}'),
    'tempest': (SQUARE, f'a dark blue storm cloud at the top with many jagged bright lightning bolts striking down to the ground, flashes at the bottom, {SPELL}'),
    'twinWinds': (SQUARE, f'two twisting ribbons of wind, one silver and one golden, winding round each other in a double spiral, bright stars between them, {SPELL}'),
    'stoneFeet': (SQUARE, f'a low ring of rough grey boulders and stone slabs closed together on the ground, dust around them, an empty space in the middle, {SPELL}'),
    'crystalDust': (SQUARE, f'a glittering cloud of fine pink and white crystal dust with small sharp sparkles, {SPELL}'),
    'groundTremor': (SQUARE, f'a wide patch of ground split by deep cracks glowing orange, slabs of earth and stones thrown up, dust, {SPELL}'),
    'mountainHeart': (SQUARE, f'a big heart shaped stone of dark granite with a warm golden light glowing through its cracks, small stones floating around it, {SPELL}'),
    'crystalCitadel': (SQUARE, f'a ring of tall rose and white crystal towers like the walls of a fortress, light shining from within, {SPELL}'),
    'rockVerdict': (SQUARE, f'one huge jagged pointed rock falling straight down onto cracked ground, stones and dust flying to the sides, {SPELL}'),
    'unweave': (SQUARE, f'glowing violet threads of magic in a round woven knot coming apart, loose ends curling away and turning to sparks, {SPELL}'),
    'manaDrain': (SQUARE, f'a spiral whirlpool of deep blue magic light being sucked into one small bright point in the middle, {SPELL}'),
}

if __name__ == '__main__':
    run, seeds, ids = sys.argv[1], int(sys.argv[2]), sys.argv[3:] or list(PICTURES)
    c = yaml.safe_load(open('scripts/animacje/lora_styl.yaml'))
    c['config']['name'] = run
    p = c['config']['process'][0]
    p['training_folder'] = OUT
    p['network']['pretrained_lora_path'] = LORA
    p['train'].update(steps=1, lr=1e-9, skip_first_sample=True, disable_sampling=False)  # one empty step; the pictures come at the end
    p['model']['name_or_path'] = glob.glob(FAST)[0]
    p['sample'].update(sample_every=100000, sample_steps=4, guidance_scale=1, samples=[
        dict(prompt=f'gleamroot style, {PICTURES[i][1]}', width=PICTURES[i][0][0], height=PICTURES[i][0][1], seed=n) for n in range(1, seeds + 1) for i in ids])
    os.makedirs(OUT, exist_ok=True)
    yaml.safe_dump(c, open(f'{OUT}/{run}.yaml', 'w'), allow_unicode=True)
