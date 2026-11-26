import urllib.request
import json
from pathlib import Path

key = ""
env_path = Path(".env")
if env_path.exists():
    with open(env_path, "r", encoding="utf-8") as f:
        for line in f:
            if line.strip().startswith("GEMINI_API_KEY="):
                key = line.strip().split("=", 1)[1].strip().strip("'\"")

payload = json.dumps({
    "contents": [{"parts": [{"text": "Explain in one sentence what is operating system?"}]}]
}).encode("utf-8")

for m in ["gemini-2.5-flash", "gemini-3.8-flash", "gemini-3.5-flash-lite", "gemini-2.5-flash-lite"]:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent?key={key}"
    req = urllib.request.Request(url, data=payload, headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            cand = data.get("candidates", [{}])[0]
            text = cand.get("content", {}).get("parts", [{}])[0].get("text", "")
            print(f"[{m}] SUCCESS:\n{text.strip()}\n")
    except Exception as e:
        err = str(e)
        if hasattr(e, "read"):
            err += " " + e.read().decode("utf-8")
        print(f"[{m}] FAILED: {err}\n")
