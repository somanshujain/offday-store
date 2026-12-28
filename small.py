# Run after adding pictures: python small.py
# Makes the light copies in img/s that lists and thumbnails use.
from pathlib import Path
from PIL import Image
out = Path(__file__).parent / 'img' / 's'
out.mkdir(exist_ok=True)
for f in sorted(out.parent.glob('*.jpg')):
    im = Image.open(f).convert('RGB')
    im.thumbnail((480, 960), Image.LANCZOS)
    im.save(out / (f.stem + '.webp'), quality=72, method=6)
print('Light copies ready')
