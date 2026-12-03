"""Turn the raw captures in film/ into the film's screens/*.webp (crops and all).
   python3 make-screens.py      (needs Pillow with WebP)"""
from pathlib import Path
from PIL import Image

HERE = Path(__file__).parent
SRC, OUT = HERE / 'film', HERE.parent / 'screens'
OUT.mkdir(exist_ok=True)

def save(im, name, q=92):
    im.convert('RGB').save(OUT / f'{name}.webp', 'WEBP', quality=q, method=6)

def raw(name):
    return Image.open(SRC / f'{name}.png')

for n in ['start', 'assigned', 'done']:
    save(raw(f'sched-{n}'), f'office-scheduler-{n}')
    save(raw(f'tile-{n}-x8'), f'office-tile-{n}', 95)
# The scheduler hover card on Sam Reid's lane while the job is en route (2x px).
save(raw('sched-enroute-hover').crop((1600, 552, 2580, 1660)), 'office-live-status')
for n in ['run-assigned', 'run-enroute', 'run-onsite', 'run-done', 'signoff', 'sigpad-drv-signed', 'signoff-drv', 'sigpad-cus-signed', 'signoff-signed']:
    save(raw(f'ph-{n}'), f'driver-{n}')
# The Weigh Out dialog, and the WTN paper inside the PDF preview (2x px).
save(raw('wb-weighout').crop((992, 412, 1888, 1388)), 'yard-weighout')
save(raw('wb-weighout-filled').crop((992, 412, 1888, 1388)), 'yard-weighout-filled')
save(raw('wb-wtnpdf').crop((576, 184, 2304, 1640)), 'yard-wtn', 94)
print('wrote', len(list(OUT.glob('*.webp'))), 'screens to', OUT)
