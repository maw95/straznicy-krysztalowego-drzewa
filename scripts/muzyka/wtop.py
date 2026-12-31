"""Merges a trained adapter into a copy of the ACE-Step model (10 GB, half precision): the planner and an adapter do not fit on a 12 GB card together, a merged model does.
  ~/lokalna-muzyka/ACE-Step/.venv/bin/python scripts/muzyka/wtop.py <adapter dir> <name of the new model> [scale]      then: graj.py --model <name> --quant none --think"""
import json
import shutil
import sys
from pathlib import Path

import torch
from safetensors import safe_open
from safetensors.torch import load_file, save_file

C = Path.home() / 'lokalna-muzyka/ACE-Step/checkpoints'
src, dst = C / 'acestep-v15-xl-sft', C / sys.argv[2]
scale = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
cfg = json.loads((Path(sys.argv[1]) / 'adapter_config.json').read_text())
k = cfg['lora_alpha'] / cfg['r'] * scale
lora = load_file(Path(sys.argv[1]) / 'adapter_model.safetensors')
dst.mkdir(exist_ok=True)
for f in src.iterdir():
    if f.is_file() and f.suffix != '.safetensors':
        shutil.copy(f, dst / f.name)
used = 0
for f in sorted(src.glob('*.safetensors')):
    out = {}
    with safe_open(f, 'pt') as s:
        for n in s.keys():
            w = s.get_tensor(n)
            a = 'base_model.model.' + n.removeprefix('decoder.').removesuffix('.weight')
            if n.startswith('decoder.') and a + '.lora_A.weight' in lora:
                w = w.float() + k * (lora[a + '.lora_B.weight'].float() @ lora[a + '.lora_A.weight'].float())
                used += 1
            out[n] = w.to(torch.bfloat16).contiguous() if w.is_floating_point() else w
    save_file(out, dst / f.name, metadata={'format': 'pt'})
print('merged', used, 'of', len(lora) // 2)
