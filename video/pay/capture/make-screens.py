"""Compress the captured office panels (film/*.png, 3x) into ../screens/*.webp for the film."""
from pathlib import Path
from PIL import Image
HERE = Path(__file__).parent
for p in sorted((HERE / 'film').glob('panel-*.png')):
    im = Image.open(p).convert('RGB')
    out = HERE.parent / 'screens' / (p.stem + '.webp')
    im.save(out, quality=92, method=6)
    print(out.name, im.size)
