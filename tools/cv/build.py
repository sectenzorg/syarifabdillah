"""Build static/Syarip_Muhammad_Abdillah_CV_ATS.pdf from tools/cv/cv.html.

Usage (from the repository root):  python tools/cv/build.py
Needs Google Chrome or Microsoft Edge, and pypdf (pip install pypdf) for the PDF metadata.
"""
import os
import pathlib
import shutil
import subprocess
import sys
import tempfile

from pypdf import PdfReader, PdfWriter

ROOT = pathlib.Path(__file__).resolve().parents[2]
SOURCE = ROOT / "tools" / "cv" / "cv.html"
TARGET = ROOT / "static" / "Syarip_Muhammad_Abdillah_CV_ATS.pdf"

METADATA = {
    "/Title": "Syarip Muhammad Abdillah - ATS CV",
    "/Author": "Syarip Muhammad Abdillah",
    "/Subject": "Lead System Engineer: Infrastructure & Platform Engineering, DevOps / SRE, Kubernetes, DevSecOps",
    "/Keywords": "Infrastructure, Platform Engineering, Kubernetes, DevOps, SRE, DevSecOps, CI/CD, "
                 "GitLab, Harbor, Observability, Prometheus, Grafana, Linux, GCP, AWS, High Availability",
    "/Creator": "tools/cv/build.py",
}


def find_browser() -> str:
    candidates = [
        os.environ.get("CHROME"),
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
        shutil.which("google-chrome"),
        shutil.which("chromium"),
        shutil.which("chrome"),
    ]
    for c in candidates:
        if c and pathlib.Path(c).exists():
            return c
    sys.exit("Chrome or Edge not found; set the CHROME environment variable to its path.")


def main() -> None:
    with tempfile.TemporaryDirectory() as tmp:
        raw = pathlib.Path(tmp) / "cv.pdf"
        subprocess.run(
            [find_browser(), "--headless=new", "--disable-gpu", "--no-pdf-header-footer",
             f"--user-data-dir={tmp}", f"--print-to-pdf={raw}", SOURCE.as_uri()],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
        writer = PdfWriter(clone_from=PdfReader(raw))
        writer.add_metadata(METADATA)
        with open(TARGET, "wb") as f:
            writer.write(f)
    print(f"Wrote {TARGET.relative_to(ROOT)} ({len(PdfReader(TARGET).pages)} pages)")


if __name__ == "__main__":
    main()
