# dmgbuild settings: what the window looks like when the disk image is opened.
import os.path
app = defines["app"]
here = defines["design"]
files = [app]
symlinks = {"Applications": "/Applications"}
icon = defines["icon"]
background = os.path.join(here, "background.png")
format = "UDZO"
window_rect = ((240, 180), (660, 440))
default_view = "icon-view"
show_status_bar = show_tab_view = show_toolbar = show_pathbar = show_sidebar = False
show_icon_preview = False
icon_size = 128
text_size = 13
icon_locations = {os.path.basename(app): (160, 206), "Applications": (500, 206)}
