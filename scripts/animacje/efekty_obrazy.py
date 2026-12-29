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

PICTURES = {
    'strzala': (WIDE, f'one wooden arrow flying to the right, a sharp steel arrowhead at the right end, a straight thin shaft, grey feathers at the left end, {OBJECT}'),
    'magia_przymierze': (WIDE, f'a magic bolt flying to the right: a bright ball of green and gold light at the right, a long tapering tail of light, small leaves and sparks trailing to the left, {LIGHT}'),
    'korzenie': (SQUARE, f'a ring of eight pointed thorny brown roots growing out of a small patch of cracked earth at the bottom, like the claws of a trap, curved inwards at the tips, an empty space in the middle with a faint green glow, no trunk, no tree, {LIGHT}'),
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
