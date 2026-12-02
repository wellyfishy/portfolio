# Newspaper clippings: sources and how they were made

The images in `public/images/clippings/` are made with `scripts/newsprint.py` (numpy, opencv-python, pillow).
None of the licenses below require credit; it is kept here so the sources stay traceable.

| Clipping | Source photo | License |
| --- | --- | --- |
| `welly-page.webp`, `welly-figure.webp` | `public/images/welly.webp` (own photo) | own work |
| `eagle-ripped.webp` | "Bald Eagle Colorado" by 420 Photography, [Flickr](https://www.flickr.com/photos/23399885@N06/51846876668) | CC0 |
| `karate-cutout.webp` | Karate front kick, [Unsplash](https://unsplash.com/photos/man-in-white-dress-shirt-js6cGb_SMKk) | Unsplash License |
| `camera-cutout.webp` | Video camera on a tripod by Ratul Hasan, [WordPress Photos](https://wordpress.org/photos/photo/18262964be/) | CC0 |
| `ship-cutout.webp` | Container ship, [rawpixel](https://www.rawpixel.com/image/4021464/photo-image-water-delivery) | CC0 |
| `piglet-cutout.webp` | Cute tiny piglet, [rawpixel](https://www.rawpixel.com/image/6033535/cute-tiny-piglet-free-public-domain-cc0-photo) | CC0 |
| `laptop-cutout.webp` | Laptop by Stanley Dai, [StockSnap](https://stocksnap.io/photo/laptop-apple-BUFBDV2NQW) | CC0 |

## Commands

```sh
python scripts/newsprint.py portrait public/images/welly.webp public/images/clippings/welly

python scripts/newsprint.py mask karate-front-kick.jpg karate.png --rect 160 40 1520 1870
python scripts/newsprint.py mask eagle-portrait.jpg eagle.png --key sky
python scripts/newsprint.py mask video-camera.jpg camera.png --rect 880 200 2048 1781
python scripts/newsprint.py mask container-ship.jpg ship.png --rect 330 40 840 520
python scripts/newsprint.py mask piglet.jpg piglet.png --rect 270 60 770 675
python scripts/newsprint.py mask laptop.jpg laptop.png --rect 200 80 700 640

python scripts/newsprint.py ripped eagle-portrait.jpg public/images/clippings/eagle --mask eagle.png --seed 702
python scripts/newsprint.py cutout karate-front-kick.jpg public/images/clippings/karate --mask karate.png --seed 701
python scripts/newsprint.py cutout video-camera.jpg public/images/clippings/camera --mask camera.png --seed 704 --size 760
python scripts/newsprint.py cutout container-ship.jpg public/images/clippings/ship --mask ship.png --seed 705 --size 760
python scripts/newsprint.py cutout piglet.jpg public/images/clippings/piglet --mask piglet.png --seed 706 --size 700
python scripts/newsprint.py cutout laptop.jpg public/images/clippings/laptop --mask laptop.png --seed 707 --size 700
```

Each command also writes a `*-preview.png` next to its output; those are not part of the site.
