"""Read the QR code on the last frame of every film in public/videos and fail if one opens the old domain.

It does not look at codes shown earlier in a film. Run after adding or replacing a film (needs ffmpeg, and Python with opencv-python):
    python3 scripts/check-film-end-cards.py
"""
import pathlib
import subprocess
import sys

import cv2
import numpy as np

NEW = "https://jurassiclearning.com/"
root = pathlib.Path(__file__).resolve().parent.parent / "public" / "videos"
detector = cv2.QRCodeDetector()
bad = 0
films = sorted(root.glob("*/video.mp4"))
for film in films:
    png = subprocess.run(
        ["ffmpeg", "-v", "error", "-sseof", "-1", "-i", str(film), "-frames:v", "1", "-f", "image2pipe", "-c:v", "png", "-"],
        capture_output=True, check=True,
    ).stdout
    frame = cv2.imdecode(np.frombuffer(png, np.uint8), cv2.IMREAD_COLOR)
    text = ""
    for scale in (1, 2, 3):
        text = detector.detectAndDecode(cv2.resize(frame, None, fx=scale, fy=scale))[0]
        if text:
            break
    if not text.startswith(NEW):
        bad += 1
        print(f"BAD  {film.parent.name}: {text or 'no QR code read'}")
print(f"{len(films) - bad} of {len(films)} films open {NEW}")
sys.exit(1 if bad else 0)
