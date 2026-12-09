"""Give the demo a second chance to wake up before selecting its source-code fallback."""
import json
import sys
import time
from pathlib import Path
from urllib.error import URLError
from urllib.request import Request, urlopen

URL = json.loads((Path(__file__).resolve().parents[1] / "lib/health-demo.json").read_text())["url"]

def responds():
    try:
        request = Request(URL, headers={"User-Agent": "Aagam-Portfolio-Demo-Check"})
        with urlopen(request, timeout=55) as response:
            body = response.read(131072).lower()
            markers = (b"healthai", b"health ai", b"health diagnosis", b"disease prediction")
            return response.status == 200 and any(marker in body for marker in markers)
    except (OSError, URLError, TimeoutError) as error:
        print(f"Probe failed: {error}", file=sys.stderr)
        return False

if __name__ == "__main__":
    available = responds()
    if not available:
        time.sleep(15)
        available = responds()
    Path(sys.argv[1]).write_text(json.dumps({"available": available}) + "\n", encoding="utf-8")
    print("Demo available" if available else "Two failed probes; visitors will see source code")

