"""Verify exact deployable files, source byte identity and published digest."""
import hashlib
import pathlib
import re
import sys
import zipfile

root = pathlib.Path(__file__).resolve().parent.parent
expected = {"index.html", "style.css", "app.js", "engine.js", "data.js", "logo.svg"}
archive, digest_file = map(pathlib.Path, sys.argv[1:])
digest = digest_file.read_text(encoding="ascii").strip().split()
if len(digest) != 2 or digest[1] != archive.name or not re.fullmatch(r"[0-9a-fA-F]{64}", digest[0]):
    raise SystemExit("Invalid checksum manifest")
if hashlib.sha256(archive.read_bytes()).hexdigest() != digest[0].lower():
    raise SystemExit("Release checksum mismatch")
with zipfile.ZipFile(archive) as z:
    if len(z.namelist()) != len(expected) or set(z.namelist()) != expected:
        raise SystemExit("Unexpected release entries")
    for name in sorted(expected):
        info = z.getinfo(name)
        if not 0 < info.file_size <= 20 * 1024 * 1024:
            raise SystemExit("Invalid file size: " + name)
        if z.read(name) != (root / name).read_bytes():
            raise SystemExit("Packaged file differs from checked-out source: " + name)
print("Verified checksum and six exact production assets.")
