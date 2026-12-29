"""Pictures from a description alone with the style LoRA (campaign scenes, portraits, icons) on the distilled klein 4B (4 steps).
  python3 scripts/animacje/lora_szkice.py <name> <number of seeds> [base] [lora=<file>] [only=<from>-<to>]
Writes .tmp/lora-szkice/<name>.yaml; run it with ~/lokalne-wideo/trenuj.sh. `base` = the full model, 25 steps (slow); `only` = numbers of PICTURES from 0 (3-5 portraits, 6-11 icons). From the repo root."""
import glob
import os
import sys

import yaml

OUT = os.path.abspath('.tmp/lora-szkice')
FAST = os.path.expanduser('~/lokalne-wideo/modele/hf/hub/models--black-forest-labs--FLUX.2-klein-4B/snapshots/*/flux-2-klein-4b.safetensors')
LORA = os.path.expanduser('~/lokalne-wideo/modele/lora/gleamroot_styl_v1.safetensors')
MEDAL = 'a round medallion icon with an ornate gold ring rim, seen straight on, centred on a plain black background, inside the ring'
LOOSE = 'centred on a plain blue background, a single object, nothing else in the picture'
SCENE, CARD, ICON = (1344, 768), (1008, 704), (768, 768)

# All of these exist in the game (so there is something to compare with) and none was in the training set.
PICTURES = [
    (SCENE, 'a bearded sea king with a crown and a trident and a red-haired mermaid sit on a dark rock, a red sea serpent rears behind them, a dried-out sea bed with bleached corals to the horizon, heavy grey clouds'),
    (SCENE, 'an old skeleton king in a crown and a long grey cloak stands at night, behind him a row of skeleton guards with spears and glowing lanterns, a ruined stone bell tower, a full moon behind clouds, fog over the hills'),
    (SCENE, 'a huge black dragon with embers glowing between its scales lies curled up asleep in a dark cave around one small shining green-gold crystal drop'),
    (CARD, 'a frost witch with long silver hair, a pale grey gown and a white fur collar holds a swirling ball of snow and light between her hands, a cave of pale pink ice crystals behind her, half figure'),
    (CARD, 'a fox captain in a dark green hooded cloak and a brown leather jerkin, a quiver of arrows on the back, looking to the right, an autumn forest in golden light behind, half figure'),
    (CARD, 'a minotaur chief with large horns in heavy spiked black armour roaring and holding a great axe, a burning battlefield with lava behind, half figure'),
    (ICON, f'{MEDAL} a pair of brown leather sandals with white wings on a glowing blue background'),
    (ICON, f'{MEDAL} a clenched stone fist raised against a blue sky with flying rocks'),
    (ICON, f'{MEDAL} a white-bearded cloud face blowing wind and leaves over a pine forest'),
    (ICON, f'{MEDAL} a red heart with gold ornaments on a dark green background'),
    (ICON, f'an hourglass with a gold frame and pale sand, {LOOSE}'),
    (ICON, f'a brown stag beetle seen from above, {LOOSE}'),
]

if __name__ == '__main__':
    name, seeds, base = sys.argv[1], int(sys.argv[2]), 'base' in sys.argv[3:]
    named = dict(a.split('=', 1) for a in sys.argv[3:] if '=' in a)
    first, last = map(int, named.get('only', '0-11').split('-'))
    c = yaml.safe_load(open('scripts/animacje/lora_styl.yaml'))
    c['config']['name'] = name
    p = c['config']['process'][0]
    p['training_folder'] = OUT
    p['network']['pretrained_lora_path'] = os.path.abspath(named.get('lora', LORA))
    p['train'].update(steps=1, lr=1e-9, skip_first_sample=True, disable_sampling=False)  # the job needs one step of training; the pictures come at the end
    p['sample'].update(sample_every=100000, samples=[
        dict(prompt=f'gleamroot style, {t}', width=w, height=h, seed=n) for n in range(1, seeds + 1) for (w, h), t in PICTURES[first:last + 1]])
    if not base:
        p['model']['name_or_path'] = glob.glob(FAST)[0]
        p['sample'].update(sample_steps=4, guidance_scale=1)
    os.makedirs(OUT, exist_ok=True)
    yaml.safe_dump(c, open(f'{OUT}/{name}.yaml', 'w'), allow_unicode=True)
