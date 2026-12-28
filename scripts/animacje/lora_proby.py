"""Attempts at the eight test poses with a pose LoRA on the distilled klein 4B (4 steps).
  python3 scripts/animacje/lora_proby.py <settings.yaml> <lora.safetensors> <name> <number of seeds>
Writes .tmp/lora-pozy3/<name>.yaml; run it with ~/lokalne-wideo/trenuj.sh. From the repo root."""
import glob
import os
import sys

import yaml

OUT = os.path.abspath('.tmp/lora-pozy3')
FAST = os.path.expanduser('~/lokalne-wideo/modele/hf/hub/models--black-forest-labs--FLUX.2-klein-4B/snapshots/*/flux-2-klein-4b.safetensors')

settings, lora, name, seeds = sys.argv[1:]
c = yaml.safe_load(open(settings))
c['config']['name'] = name
p = c['config']['process'][0]
p['training_folder'] = f'{OUT}/proby'
p['network']['pretrained_lora_path'] = os.path.abspath(lora)
p['model']['name_or_path'] = glob.glob(FAST)[0]
p['train'].update(steps=1, lr=1e-9, disable_sampling=False)
p['datasets'] = [dict(p['datasets'][-1], num_repeats=1)]  # the job needs one step of training; the smallest set is enough
p['sample'].update(sample_every=100000, sample_steps=4, guidance_scale=1,
                   samples=[dict(s, seed=n) for n in range(1, int(seeds) + 1) for s in p['sample']['samples']])
yaml.safe_dump(c, open(f'{OUT}/{name}.yaml', 'w'), allow_unicode=True)
