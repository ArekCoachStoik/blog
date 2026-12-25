"""Check the exact static output before publishing to the custom domain."""
from html.parser import HTMLParser
from pathlib import Path
import re
from urllib.parse import unquote, urljoin, urlsplit

ROOT = Path("public")
SITE = "https://wodatlenisen.site/"
missing = set()


class Links(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.page = path.relative_to(ROOT).as_posix()
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def check(self, url):
        target = urlsplit(urljoin(SITE + self.page, url))
        if target.hostname != urlsplit(SITE).hostname:
            return
        path = ROOT / unquote(target.path).lstrip("/")
        if not path.is_file() and not (path / "index.html").is_file():
            missing.add((self.page, target.path))

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        for key in ("src", "href"):
            if values.get(key):
                self.check(values[key])
        for url in re.findall(r"""url\(\s*['"]?(.+?)['"]?\s*\)""", values.get("style", "")):
            self.check(url)


for name in ("index.html", "contact/index.html", "admin/index.html", "index.xml", "sitemap.xml", "404.html"):
    if not (ROOT / name).is_file():
        raise SystemExit(f"Missing required file: {name}")
pages = list(ROOT.rglob("*.html"))
for page in pages:
    Links(page)
for source, dest in sorted(missing):
    print(f"{source} -> {dest}")
if missing:
    raise SystemExit(f"Found {len(missing)} missing local links")
print(f"Verified local links in {len(pages)} HTML files")
