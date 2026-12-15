"""Package a static build and the two dependency-free SDKs for offline use."""
import argparse
from base64 import b64encode
from datetime import date
from hashlib import sha256
import json
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
ENTRY = '<script type="module" src="app.js"></script>'


def inline_module(page: Path, dependency: str, html: str) -> str:
    # file:// pages cannot reliably import sibling ES modules. Embed only the
    # known app modules, keeping device text outside executable code.
    app = (page.parent / "app.js").read_text(encoding="utf-8")
    module = (page.parent / dependency).read_bytes()
    ref = f"'{dependency}'" if dependency.startswith("../") else f"'./{dependency}'"
    if html.count(ENTRY) != 1 or app.count(ref) != 1 or "</script" in app.lower():
        raise ValueError(f"Unexpected module layout in {page}")
    uri = "data:text/javascript;base64," + b64encode(module).decode("ascii")
    script = app.replace(ref, f"'{uri}'")
    return html.replace(ENTRY, f'<script type="module">\n{script}\n</script>')


def page_bytes(page: Path) -> bytes:
    html = page.read_text(encoding="utf-8")
    for prefix in (".", ".."):
        html = html.replace(f'href="{prefix}/lab/"', f'href="{prefix}/lab/index.html"')
        html = html.replace(f'href="{prefix}/simulator/"', f'href="{prefix}/simulator/index.html"')
        html = html.replace(f'href="{prefix}/api/devices.json"', f'href="{prefix}/dist/api/devices.json"')
    if page == DIST / "index.html":
        html = inline_module(page, "compare.js", html)
    elif page == DIST / "lab/index.html":
        catalog = (DIST / "api/devices.json").read_text(encoding="utf-8")
        html = html.replace("<!-- offline snapshot -->",
                            '<script type="application/json" id="snapshot">' +
                            catalog.replace("<", r"\u003c") + "</script>")
        html = inline_module(page, "../compare.js", html)
    elif page == DIST / "simulator/index.html":
        html = html.replace('href="https://sonnypyo.github.io/caniglass/"', 'href="../index.html"')
        html = inline_module(page, "simulator.js", html)
    return html.encode("utf-8")


def extras(release: Path) -> dict[str, bytes]:
    # Read an explicit list of prebuilt artifacts. Never glob an upload folder.
    version = json.loads((ROOT / "package.json").read_text())["version"]
    hashes = {}
    for line in (release / "SHA256SUMS").read_text().splitlines():
        digest, filename = line.split()
        hashes[filename] = digest
    files = {}
    for name in [f"caniglass-{version}.jar", "caniglass.mcpb"]:
        payload = (release / name).read_bytes()
        if sha256(payload).hexdigest() != hashes.get(name):
            raise ValueError(f"Release checksum mismatch for {name}")
        files[f"extras/{name}"] = payload
    return files


def build(output: Path, release: Path | None = None) -> Path:
    snapshot = (DIST / "api/devices.json").read_bytes()
    files = {
        "dist/api/devices.json": snapshot,
        "caniglass/devices.json": snapshot,
        "caniglass/__init__.py": (ROOT / "python/src/caniglass/__init__.py").read_bytes(),
        "package.json": b'{"private":true,"type":"module"}\n',
        "README.txt": (ROOT / "docs/offline.txt").read_bytes(),
    }
    for name in ["LICENSE", "LICENSE-DATA.md", "sdk/index.js", "sdk/index.d.ts",
                 "sdk/compare.js", "sdk/cli.js", "sdk/simulator.js"]:
        files[name] = (ROOT / name).read_bytes()
    for name in ["style.css", "llms.txt", "schema/device.schema.json",
                 "simulator/style.css", "simulator/sample.json", "lab/style.css", "probe/index.html"]:
        files[name] = (DIST / name).read_bytes()
    for name in ["index.html", "help-wanted.html", "simulator/index.html", "lab/index.html"]:
        files[name] = page_bytes(DIST / name)
    catalog = json.loads(snapshot)
    for device in catalog["devices"]:
        page = DIST / "devices" / (device["id"] + ".html")
        files[f"devices/{page.name}"] = page_bytes(page)
    if release:
        files.update(extras(release))

    output.mkdir(parents=True, exist_ok=True)
    archive = output / "caniglass-offline.zip"
    timestamp = date.fromisoformat(catalog["generated"]).timetuple()[:6]
    with ZipFile(archive, "w") as bundle:
        for path, data in sorted(files.items()):
            entry = ZipInfo("caniglass-offline/" + path, timestamp)
            entry.external_attr = 0o100644 << 16
            bundle.writestr(entry, data, compress_type=ZIP_DEFLATED)
    digest = sha256(archive.read_bytes()).hexdigest()
    archive.with_suffix(".zip.sha256").write_text(f"{digest}  {archive.name}\n", encoding="ascii")
    return archive


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / "artifacts")
    parser.add_argument("--release", type=Path, help="Verified release directory with JAR, MCPB and SHA256SUMS")
    args = parser.parse_args()
    print(build(args.output, args.release))
