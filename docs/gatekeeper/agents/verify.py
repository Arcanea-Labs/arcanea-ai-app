"""Operator-owned contract test. Re-read every allowed byte independently."""
import hashlib
import json
import os
from pathlib import Path
names = ["bellwater-gate.html", "bellwater.world.arcanea.json", "bellwater.json"]
rows = []
for name in names:
    data = Path(name).read_bytes()
    rows.append({"path": name, "bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()})
assert json.loads(Path("edition.json").read_bytes()) == {"version": 1, "files": rows}
world = json.loads(Path(names[1]).read_bytes())
realm = json.loads(Path(names[2]).read_bytes())
assert world["content"]["game"] == names[2] and world["slug"] == realm["namespace"]
print("EDITION-CHECKED", os.environ["STARLIGHT_ACCEPTANCE_NONCE"])
