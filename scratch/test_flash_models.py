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
    "contents": [{"parts": [{"text": "Hello, 1+1=?"}]}]
}).encode("utf-8")

test_models = [
    "gemini-3.5-flash-lite",
    "gemini-3.5-flash",
    "gemini-3.6-flash",
    "gemini-3.7-flash",
    "gemini-3.8-flash",
    "gemini-flash-lite-latest",
    "gemini-flash-latest",
    "gemini-3.1-flash-lite"
]

for m in test_models:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent?key={key}"
    req = urllib.request.Request(url, data=payload, headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            cand = data.get("candidates", [{}])[0]
            text = cand.get("content", {}).get("parts", [{}])[0].get("text", "")
            print(f"[{m}] SUCCESS: {text.strip()[:60]}")
    except Exception as e:
        err = str(e)
        if hasattr(e, "read"):
            try:
                err_json = json.loads(e.read().decode("utf-8"))
                err = f"HTTP {e.code}: {err_json.get('error', {}).get('message', '')[:100]}"
            except Exception:
                pass
        print(f"[{m}] FAILED: {err}")
