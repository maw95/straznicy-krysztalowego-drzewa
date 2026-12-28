"""Many attempts at each test pose with the pose LoRA: the distilled klein 4B (4 steps, 6.5 s a picture) and the base model.
Writes .tmp/lora-pozy/proby_szybkie.yaml and proby_dokladne.yaml; run each with ~/lokalne-wideo/trenuj.sh. From the repo root."""
import yaml,os,glob
R='/home/maciek/WebstormProjects/straznicy-krysztalowego-drzewa/.tmp/';H=os.path.expanduser('~/lokalne-wideo/')
fast=glob.glob(H+'modele/hf/hub/models--black-forest-labs--FLUX.2-klein-4B/snapshots/*/flux-2-klein-4b.safetensors')[0]
def make(name,seeds,**kw):
    c=yaml.safe_load(open('scripts/animacje/lora_pozy.yaml'));p=c['config']['process'][0];c['config']['name']=name
    p['network']['pretrained_lora_path']=H+'modele/lora/gleamroot_pozy_v1_000001000.safetensors'
    p['train'].update(steps=1,lr=1e-9)
    if 'model' in kw: p['model']['name_or_path']=kw['model']
    base=p['sample']['samples']
    p['sample'].update(sample_every=100000,samples=[dict(s,seed=x) for x in seeds for s in base],**kw.get('sample',{}))
    yaml.safe_dump(c,open(f'{R}lora-pozy/{name}.yaml','w'),allow_unicode=True)
make('proby_szybkie',range(1,9),model=fast,sample=dict(sample_steps=4,guidance_scale=1))
make('proby_dokladne',(1,2,3))
