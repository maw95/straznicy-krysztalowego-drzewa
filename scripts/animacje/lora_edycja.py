"""Pose edits of characters outside the training set, with and without the LoRA (one trainer run, 1 step)."""
import yaml, os
from PIL import Image
R='/home/maciek/WebstormProjects/straznicy-krysztalowego-drzewa/.tmp/'
P={'caveTroll':['raises the club high above and behind the head with both hands, leaning back','bends forward and smashes the club down to the ground in front, to the right'],
'hammerGuard':['raises the war hammer high above and behind the head with both hands, leaning back','bends forward and smashes the war hammer down to the ground in front, to the right'],
'tritonKing':['holds the trident level at the hip, prongs pointing right, pulled back, shield in front','lunges and thrusts the trident straight to the right with a fully stretched arm'],
'catFencer':['draws the rapier back to the hip, blade level and pointing right','lunges forward and thrusts the rapier straight to the right with a stretched arm']}
B=(100,200,924,1024)
s=[]
for u,ps in P.items():
    w=f'{R}lora-styl/wzorce/{u}.png'
    Image.open(f'{R}lokalne-wideo/{u}/kadr.png').convert('RGB').crop(B).resize((768,768),Image.LANCZOS).save(w)
    for p in ps:
        for m in (0.0,1.0):
            s.append(dict(prompt=f'gleamroot style, the same character, same clothes, same colours and same weapon, now {p}, full body, side view facing right, plain blue background',ctrl_img=w,network_multiplier=m))
c=yaml.safe_load(open('scripts/animacje/lora_styl.yaml'))
c['config']['name']='edycja'
p=c['config']['process'][0]
p['training_folder']=R+'lora-styl/wynik'
p['network']['pretrained_lora_path']=R+'lora-styl/wynik/gleamroot_styl_v1/gleamroot_styl_v1.safetensors'
p['train']['steps']=1
p['sample'].update(samples=s,sample_every=100000)
yaml.safe_dump(c,open(R+'lora-styl/edycja.yaml','w'),allow_unicode=True)
