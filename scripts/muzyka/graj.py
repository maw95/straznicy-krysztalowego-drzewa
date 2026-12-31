"""Generates music with ACE-Step 1.5 (MIT) on the author's 12 GB card, 0 CU.
  ~/lokalna-muzyka/ACE-Step/.venv/bin/python scripts/muzyka/graj.py <plan.json> <out dir> [--model acestep-v15-xl-sft] [--lora dir] [--scale 1] [--seeds 1,2] [--steps 50] [--cfg 7] [--think]
plan.json: {"name": {"caption": "... (under 512 characters)", "bpm": 100, "key": "C minor", "metre": "4", "seconds": 120}}"""
import argparse
import json
import os
import shutil
import sys
import time
from pathlib import Path

ACE = Path.home() / 'lokalna-muzyka/ACE-Step'
p = argparse.ArgumentParser()
p.add_argument('plan'); p.add_argument('out'); p.add_argument('--model', default='acestep-v15-xl-sft'); p.add_argument('--lora'); p.add_argument('--scale', type=float, default=1)
p.add_argument('--seeds', default='1'); p.add_argument('--steps', type=int, default=50); p.add_argument('--cfg', type=float, default=7); p.add_argument('--shift', type=float, default=1)
p.add_argument('--think', action='store_true', help='let the language model plan the piece first'); p.add_argument('--lm', default='acestep-5Hz-lm-1.7B'); p.add_argument('--vae', default='official', help='official | scragvae'); p.add_argument('--ref', help='a recording whose timbre and mix to follow')
p.add_argument('--dcw', action='store_true'); p.add_argument('--adg', action='store_true'); p.add_argument('--heun', action='store_true'); p.add_argument('--tag', default=''); p.add_argument('--quant', default='int8_weight_only')
o = p.parse_args()
plan, out = json.loads(Path(o.plan).read_text()), Path(o.out).resolve()
out.mkdir(parents=True, exist_ok=True)
lora = str(Path(o.lora).resolve()) if o.lora else None
ref = str(Path(o.ref).resolve()) if o.ref else None
os.chdir(ACE)
sys.path.insert(0, str(ACE))
from acestep.handler import AceStepHandler  # noqa: E402
from acestep.inference import GenerationConfig, GenerationParams, generate_music  # noqa: E402
from acestep.llm_inference import LLMHandler  # noqa: E402

dit, llm = AceStepHandler(), LLMHandler()
# An adapter needs the plain weights (no quantization).
print(dit.initialize_service(str(ACE), o.model, device='cuda', offload_to_cpu=True, vae_checkpoint=o.vae, offload_dit_to_cpu=bool(lora) or o.think or o.quant == 'none', quantization=None if lora or o.quant == 'none' else o.quant)[0][-300:])
if o.think:
    print(llm.initialize(str(ACE / 'checkpoints'), o.lm, backend='pt', device='cuda', offload_to_cpu=True)[0][-200:])
if lora:
    print(dit.load_lora(lora), dit.set_lora_scale(o.scale))
    # Loading leaves the model on the card, where the planner then does not fit; the next step brings it back by itself.
    import torch
    dit.model.to('cpu')
    torch.cuda.empty_cache()
for name, t in plan.items():
    for seed in map(int, o.seeds.split(',')):
        t0 = time.time()
        r = generate_music(dit, llm, GenerationParams(caption=t['caption'], lyrics=t.get('lyrics', '[Instrumental]'), instrumental=True, bpm=t.get('bpm'), keyscale=t.get('key', ''), timesignature=t.get('metre', ''), duration=t.get('seconds', 120),
                           inference_steps=o.steps, guidance_scale=o.cfg, shift=o.shift, seed=seed, thinking=o.think, use_cot_caption=False, use_cot_metas=False, use_cot_language=False, reference_audio=ref,
                           dcw_enabled=o.dcw, use_adg=o.adg, sampler_mode='heun' if o.heun else 'euler'),
                           GenerationConfig(batch_size=1, use_random_seed=False, seeds=[seed], audio_format='wav'), save_dir=str(out))
        if not r.success:
            print(name, seed, 'ERROR', r.error)
            continue
        f = out / f'{name}_{o.tag}{seed}.wav'
        shutil.move(r.audios[0]['path'], f)
        print(f.name, round(time.time() - t0), 's', flush=True)
