"""Monta a página estática a partir das seções e componentes HTML."""
from hashlib import sha256
from pathlib import Path
from shutil import copytree
from string import Template

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "src"
OUTPUT = ROOT / "dist"


def build():
    fragments = {
        path.stem: path.read_text(encoding="utf-8").rstrip()
        for folder in ("components", "sections")
        for path in (SOURCE / folder).glob("*.html")
    }
    assets = {
        "base_css": "assets/css/base.css",
        "sections_css": "assets/css/sections.css",
        "navigation_js": "assets/js/navigation.js",
        "demo_js": "assets/js/demo.js",
    }
    for name, path in assets.items():
        version = sha256((SOURCE / path).read_bytes()).hexdigest()[:12]
        fragments[name] = f"{path}?v={version}"
    template = Template((SOURCE / "index.html").read_text(encoding="utf-8"))
    page = template.substitute(fragments)
    OUTPUT.mkdir(exist_ok=True)
    copytree(SOURCE / "assets", OUTPUT / "assets", dirs_exist_ok=True)
    (OUTPUT / "index.html").write_text(page, encoding="utf-8")
    # O endereço anterior continua aceitando links com âncoras.
    (OUTPUT / "Metria.html").write_text(page, encoding="utf-8")


if __name__ == "__main__":
    build()
