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

url = f"https://generativelanguage.googleapis.com/v1beta/models?key={key}"
req = urllib.request.Request(url)
try:
    with urllib.request.urlopen(req, timeout=10) as resp:
        data = json.loads(resp.read().decode("utf-8"))
        print("Available models:")
        for m in data.get("models", []):
            name = m.get("name", "")
            methods = m.get("supportedGenerationMethods", [])
            if "generateContent" in methods:
                print(" -", name)
except Exception as e:
    err = str(e)
    if hasattr(e, "read"):
        err += " " + e.read().decode("utf-8")
    print("FAILED to list models:", err)
