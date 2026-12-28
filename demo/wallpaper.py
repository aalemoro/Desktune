"""The wallpaper of the recordings: a quiet field of the icon's pixels."""
import math, random
from PIL import Image, ImageDraw
W, H, C = 2560, 1600, 40
random.seed(3)
im = Image.new("RGB", (W, H), "#2A2160"); d = ImageDraw.Draw(im)
A, B, D = (0x2F, 0x25, 0x72), (0x5B, 0x4B, 0xFF), (0xFF, 0x9C, 0xC2)
mix = lambda a, b, t: tuple(int(x + (y - x) * t) for x, y in zip(a, b))
for y in range(H // C):
    for x in range(W // C):
        u, v = x * C / W, y * C / H
        t = .5 + .5 * math.sin(3.2 * u + 2.1 * math.sin(2.6 * v + .6) + 1.2)
        k = max(0, min(1, t + random.uniform(-.12, .12)))
        c = mix(A, B, k * 1.5) if k < .66 else mix(B, D, (k - .66) * 2.4)
        s = C * (.42 + .24 * k); cx, cy = (x + .5) * C, (y + .5) * C
        d.rounded_rectangle((cx - s * .72, cy - s * .72, cx + s * .72, cy + s * .72), s * .22, fill=c)
im.save("wallpaper.jpg", quality=88)
