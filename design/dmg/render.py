"""Draws the disk image's window background (1x and 2x) from background.html."""
import os
from PIL import Image
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.abspath(__file__)))
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport={"width": 660, "height": 440}, device_scale_factor=2)
    g.goto("file://" + os.path.abspath("background.html")); g.evaluate("document.fonts.ready"); g.wait_for_timeout(300)
    g.screenshot(path="background@2x.png")
im = Image.open("background@2x.png").convert("RGB"); im.save("background@2x.png", dpi=(144, 144)); im.resize((660, 440), Image.LANCZOS).save("background.png", dpi=(72, 72))
