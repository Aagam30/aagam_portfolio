"""Check internal links and required assets in the portfolio's static export."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1] / "out"

class PortfolioPage(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.links = []
        self.assets = []

    def handle_starttag(self, tag, attrs):
        node = dict(attrs)
        if node.get("id"):
            self.ids.add(node["id"])
        if tag == "a":
            self.links.append(node.get("href") or "")
        elif tag in {"img", "script"} and node.get("src"):
            self.assets.append(node["src"])
        elif tag == "link" and node.get("href"):
            self.assets.append(node["href"])

page = PortfolioPage()
page.feed((ROOT / "index.html").read_text(encoding="utf-8"))
errors = []
for value in page.links + page.assets:
    url = urlsplit(value)
    if url.scheme or url.netloc:
        continue
    if not value or value == "#":
        errors.append("Empty destination")
    if url.fragment and not url.path and unquote(url.fragment) not in page.ids:
        errors.append("Missing anchor " + value)
    if url.path and not (ROOT / unquote(url.path).lstrip("/")).exists():
        errors.append("Missing file " + value)

for asset in ["/aagam-studio.webp", "/Aagam-Jain-Resume.pdf"]:
    if asset not in page.links + page.assets:
        errors.append("Page does not reference " + asset)
if errors:
    raise SystemExit("\n".join(sorted(set(errors))))
print(f"Checked {len(page.links)} links and {len(page.assets)} asset references.")

