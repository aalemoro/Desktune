from playwright.sync_api import sync_playwright
import json,os
from PIL import Image
S=json.load(open('songs.json'))
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':1000,'height':1000}); g.goto('file://'+os.path.abspath('covers.html'))
    for s in S:
        g.locator('#'+s['id']).screenshot(path='/tmp/c.png'); Image.open('/tmp/c.png').convert('RGB').save(s['id']+'.jpg',quality=86)
ims=[Image.open(s['id']+'.jpg').resize((400,400)) for s in S]
o=Image.new('RGB',(2000,400)); [o.paste(i,(400*k,0)) for k,i in enumerate(ims)]; o.save('/tmp/sheet.png')
