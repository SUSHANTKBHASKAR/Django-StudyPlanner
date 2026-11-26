import urllib.request
import json
import os
from pathlib import Path

key = ""
env_path = Path(".env")
if env_path.exists():
    with open(env_path, "r", encoding="utf-8") as f:
        for line in f:
            if line.strip().startswith("GEMINI_API_KEY="):
                key = line.strip().split("=", 1)[1].strip().strip("'\"")

print("Key in .env:", key[:8] + "..." if key else "None")

models = [
    "gemini-2.0-flash",
    "gemini-2.0-flash-lite",
    "gemini-1.5-flash",
    "gemini-2.5-flash",
    "gemini-flash-latest"
]

payload = json.dumps({
    "contents": [{"parts": [{"text": "Hello, reply with only the word OK"}]}]
}).encode("utf-8")

success = False
for m in models:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent?key={key}"
    req = urllib.request.Request(url, data=payload, headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            cand = data.get("candidates", [{}])[0]
            text = cand.get("content", {}).get("parts", [{}])[0].get("text", "")
            print(f"Model {m} SUCCESS: {text.strip()}")
            success = True
            break
    except Exception as e:
        err_msg = str(e)
        if hasattr(e, "read"):
            try:
                err_msg += " " + e.read().decode("utf-8")[:200]
            except Exception:
                pass
        print(f"Model {m} FAILED: {err_msg}")

if not success:
    print("ALL MODELS FAILED")
