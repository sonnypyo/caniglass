from html.parser import HTMLParser
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
from unittest import TestCase
from urllib.parse import urlsplit
from zipfile import ZipFile

from scripts.offline import build


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path = path
        self.missing = []

    def handle_starttag(self, tag, attrs):
        for attr, value in attrs:
            if attr not in ("href", "src") or not value:
                continue
            ref = urlsplit(value)
            if not ref.scheme and ref.path and not (self.path.parent / ref.path).is_file():
                self.missing.append((self.path.name, value))


class OfflineTest(TestCase):
    def test_extracted_kit(self):
        with TemporaryDirectory() as tmp:
            archive = build(Path(tmp))
            with ZipFile(archive) as bundle:
                self.assertIsNone(bundle.testzip())
                bundle.extractall(tmp)
            root = Path(tmp) / "caniglass-offline"
            for page in root.rglob("*.html"):
                parser = Page(page)
                parser.feed(page.read_text(encoding="utf-8"))
                self.assertEqual(parser.missing, [])
            self.assertIn('id="snapshot"', (root / "lab/index.html").read_text())
            for name in ["index.html", "simulator/index.html", "lab/index.html"]:
                source = (root / name).read_text(encoding="utf-8")
                self.assertIn("data:text/javascript;base64,", source)
                self.assertNotIn('src="app.js"', source)
            js = subprocess.check_output(
                ["node", "sdk/cli.js", "check", "--camera", "--display", "--json"], cwd=root
            )
            py = subprocess.check_output(
                [sys.executable, "-S", "-c", "import caniglass, json; "
                 "print(json.dumps(caniglass.compare_devices(['camera_frames', 'display_draw'])))"],
                cwd=root,
            )
            self.assertTrue(json.loads(js))
            self.assertEqual(json.loads(js), json.loads(py))

    def test_rejects_corrupted_extras(self):
        with TemporaryDirectory() as tmp:
            path = Path(tmp)
            version = json.loads(Path("package.json").read_text())["version"]
            jar = f"caniglass-{version}.jar"
            (path / jar).write_bytes(b"corrupt")
            (path / "SHA256SUMS").write_text("0" * 64 + "  " + jar + "\n")
            with self.assertRaisesRegex(ValueError, "checksum mismatch"):
                build(path, path)
            self.assertFalse((path / "caniglass-offline.zip").exists())
