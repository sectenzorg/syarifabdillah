"""Build static/og-image.png (the default share image) from tools/og/og.html and assets/svg/stack.svg.

Usage (from the repository root):  python tools/og/build.py
Needs Google Chrome or Microsoft Edge.
"""
import pathlib
import subprocess
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools" / "cv"))
sys.dont_write_bytecode = True
from build import find_browser  # noqa: E402

TARGET = ROOT / "static" / "og-image.png"

HERE = ROOT / "tools" / "og"
page = HERE / "_render.html"  # next to og.html, so its relative font paths work
page.write_text((HERE / "og.html").read_text(encoding="utf8").replace(
    "<!--STACK-->", (ROOT / "assets" / "svg" / "stack.svg").read_text(encoding="utf8")), encoding="utf8")
try:
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
        subprocess.run(
            [find_browser(), "--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
             "--window-size=1200,630", "--virtual-time-budget=2000", f"--user-data-dir={tmp}",
             f"--screenshot={TARGET}", page.as_uri()],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
finally:
    page.unlink()
print(f"Wrote {TARGET.relative_to(ROOT)} ({TARGET.stat().st_size // 1024} KB)")
