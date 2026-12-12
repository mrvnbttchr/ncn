"""Rendert tools/v2/share.html mit Chrome (headless) zu v2/share.jpg (1200×630)."""
import subprocess, tempfile
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parents[2]
chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
with tempfile.TemporaryDirectory() as tmp:
    png = Path(tmp) / "share.png"
    subprocess.run([chrome, "--headless=new", "--disable-gpu", "--hide-scrollbars", f"--user-data-dir={tmp}/profile",
                    "--window-size=1200,630", "--force-device-scale-factor=1", "--virtual-time-budget=3000",
                    f"--screenshot={png}", (root / "tools/v2/share.html").as_uri()], check=True, capture_output=True)
    Image.open(png).convert("RGB").crop((0, 0, 1200, 630)).save(root / "v2/share.jpg", quality=88, optimize=True, progressive=True)
print("ok", root / "v2/share.jpg")
