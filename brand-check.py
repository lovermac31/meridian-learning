"""Run python3 brand-check.py from the repository root. No network or application dependencies."""
from collections import Counter
from hashlib import sha256
from pathlib import Path
import json
import re
import subprocess
import sys

# Exceptions bind to the file, exact matching line bytes and occurrence count.
# Digests avoid copying private content into the exception manifest.
PATTERN = re.compile(rb"jurassic[ _-]?english", re.I)

def collect():
    files = subprocess.check_output(["git", "ls-files", "-z"]).split(b"\0")
    for name in files:
        if not name:
            continue
        path = Path(name.decode())
        if path.is_symlink():
            data = bytes(path.readlink())
        else:
            data = path.read_bytes()
        if not PATTERN.search(data):
            continue
        hits = Counter(sha256(line).hexdigest() for line in data.split(b"\n") if PATTERN.search(line))
        yield sha256(name).hexdigest(), dict(hits)

if __name__ == "__main__":
    allowed = json.loads(Path("brand-exceptions.json").read_text())
    actual = dict(collect())
    changed = [key for key in actual if actual[key] != allowed.get(key, {}).get("lines")]
    if changed:
        print("Review unexpected retired references in file IDs:", *changed)
        sys.exit(1)
    print("No new retired references. Reviewed files with exceptions:", len(actual))
