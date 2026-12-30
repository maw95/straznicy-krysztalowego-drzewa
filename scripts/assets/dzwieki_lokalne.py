"""Sound effects made on the author's own computer: MOSS-SoundEffect v2.0 (OpenMOSS, Apache 2.0; ~/lokalne-wideo/pobierz-dzwieki.sh).
  ~/lokalne-wideo/dzwieki/venv/bin/python scripts/assets/dzwieki_lokalne.py make <out dir> <seeds> [name ...]    wav files <name>_<seed>.wav (the card must be free: about 8 GB)
  ... dzwieki_lokalne.py measure <out dir>                 where each sound begins, how long it lasts, how loud, how broken: to choose without listening to all
Then take the chosen ones as <id>_atak.mp3 / <id>_smierc.mp3 through scripts/assets/unit_sounds.py. From the repo root."""
import gc
import glob
import os
import sys

HOME = os.path.expanduser('~/lokalne-wideo')
DRY = 'Dry close-up fantasy game sound effect, a single event, no music, no speech, no ambience.'
SOUNDS = {  # name: (seconds, what is heard)
    'basilisk_atak': (3, 'A huge reptile hisses sharply and snaps its heavy jaws shut with a stony crunch.'),
    'basilisk_smierc': (4, 'A huge reptile gives a long rattling dying hiss, then a heavy stone body crashes to the ground.'),
    'drowner_atak': (3, 'A wet gurgling growl of a swamp monster, then a slap of a wet clawed hand and a splash of water.'),
    'drowner_smierc': (4, 'A swamp monster gurgles and chokes, bubbles rise, a wet body collapses into shallow water.'),
    'drownedMaid_atak': (3, 'A ghostly female whisper and wail rises quickly, then a sharp splash of cold water.'),
    'drownedMaid_smierc': (4, 'A ghostly female wail fades away into dripping water and a soft sigh.'),
    'courtPage_atak': (2, 'A bowstring is drawn with a light creak and released with a crisp twang, an icy arrow whooshes away with a faint crystal chime.'),
    'leshy_atak': (3, 'A giant tree creature groans deeply, wood creaks, then a massive wooden limb smashes down.'),
    'leshy_smierc': (4, 'A huge old tree cracks, groans and falls with a crash of breaking branches and rustling leaves.'),
    'bies_atak': (3, 'A big demonic bull snorts and roars, a few heavy hoof beats, then a brutal impact of horns.'),
    'bies_smierc': (4, 'A big demonic bull bellows in pain and falls heavily to the ground with a deep thud.'),
    'kikimora_atak': (3, 'An old witch cackles shortly, then quick claws scratch and tear cloth.'),
    'kikimora_smierc': (4, 'An old witch shrieks, coughs and collapses in dry twigs.'),
    'rarog_atak': (3, 'A falcon screeches sharply and dives with a rushing burst of flame.'),
    'rarog_smierc': (4, 'A falcon cries weakly, wings flutter, a flame goes out with a hiss.'),
    'lavaSnail_atak': (3, 'Thick bubbling lava, a heavy stone shell grinds, then a hot splash and a sizzle.'),
    'lavaSnail_smierc': (4, 'Lava hisses and cools with steam, a stone shell cracks and crumbles into rubble.'),
    'lightEater_atak': (3, 'A huge panther-like beast growls low, magical energy is sucked in, then a deep snap of jaws.'),
    'lightEater_smierc': (4, 'A huge beast roars and dissolves, crystals shatter and shimmering magical energy bursts out.'),
}


def make(out, seeds, names):
    os.environ.setdefault('TORCHDYNAMO_DISABLE', '1')
    sys.path.insert(0, f'{HOME}/dzwieki/kod')
    import soundfile
    import torch
    from moss_soundeffect_v2 import MossSoundEffectPipeline
    pipe = MossSoundEffectPipeline.from_pretrained(glob.glob(f'{HOME}/modele/hf/hub/models--OpenMOSS-Team--MOSS-SoundEffect-v2.0/snapshots/*')[0], torch_dtype=torch.bfloat16, device='cpu')
    for w in pipe.engine.dit.parameters():  # stored as float32 (5.7 GB): half of it, and the whole model fits next to the desktop
        w.data = w.data.to(torch.bfloat16)
    pipe.to('cuda')
    e, decode = pipe.engine, pipe.engine.vae.decode

    def alone(*args, **kw):  # the decoder wants the most memory: the other parts wait outside the card
        for m in (e.dit, e.text_encoder):
            m.to('cpu')
        torch.cuda.empty_cache()
        out = decode(*args, **kw)
        torch.cuda.empty_cache()
        for m in (e.dit, e.text_encoder):
            m.to('cuda')
        return out
    e.vae.decode = alone
    os.makedirs(out, exist_ok=True)
    for name in names or SOUNDS:
        seconds, text = SOUNDS[name]
        for seed in range(1, seeds + 1):
            f = f'{out}/{name}_{seed}.wav'
            if os.path.exists(f):
                continue
            with torch.autocast('cuda', torch.bfloat16):
                a = pipe(prompt=f'{text} {DRY}', seconds=seconds, num_inference_steps=60, cfg_scale=4.0, sigma_shift=5.0, seed=seed)
            soundfile.write(f, a[0].detach().float().cpu().numpy().T, pipe.sample_rate)
            del a
            gc.collect()
            torch.cuda.empty_cache()
        print(name, flush=True)


def measure(out):
    import numpy as np
    import soundfile
    for f in sorted(glob.glob(f'{out}/*.wav')):
        a, sr = soundfile.read(f)
        a = a.mean(1) if a.ndim > 1 else a
        n = sr // 50
        e = np.sqrt((a[:len(a) // n * n].reshape(-1, n) ** 2).mean(1) + 1e-12)
        db = 20 * np.log10(e / e.max())
        loud = np.where(db > -30)[0]
        bars = ''.join(' .:-=+*#%@'[int(np.clip((d + 40) / 4, 0, 9))] for d in db[::3])
        print(f'{os.path.basename(f)[:-4]:26} from {loud[0] / 50:4.2f} s to {loud[-1] / 50:4.2f} s, peak at {db.argmax() / 50:4.2f} s, top {np.abs(a).max():.2f}  |{bars}|')


if __name__ == '__main__':
    if sys.argv[1] == 'make':
        make(sys.argv[2], int(sys.argv[3]), sys.argv[4:])
    else:
        measure(sys.argv[2])
