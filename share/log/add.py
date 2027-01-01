#!/usr/bin/env python3
"""Add finished work to the Changelogs section of the share page. See README.md in this folder.

  python3 share/log/add.py ac --push <<'JSON'
  [{"area": "Studio", "title": "Trim a recording", "detail": "Drag either end and the captions follow."}]
  JSON

Entries are locked with the public key in pub.txt before they are written, so they can be added
without any password or key file, and can only be read on the share page after signing in.
"""
import argparse, base64, datetime as dt, json, os, re, subprocess, sys, tempfile, unicodedata
from zoneinfo import ZoneInfo

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
PROJECTS = {"ac": "Āyah Captions", "fq": "Furqan Institute", "md": "Madrasa Desk"}
KEYS = {"date", "time", "area", "title", "detail", "link", "status", "note"}
LIMITS = {"area": 30, "title": 220, "detail": 400, "note": 80}


def slug(text):
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", text).strip("-")[:60] or "item"


def fail(msg):
    sys.exit("Nothing was added. " + msg)


def check(raw, now):
    """Turn one entry as written into the record the page reads, or stop with a clear reason."""
    if not isinstance(raw, dict):
        fail("Each entry must be an object with an area and a title.")
    extra = set(raw) - KEYS
    if extra:
        fail("Unknown field: " + ", ".join(sorted(extra)) + ". Use " + ", ".join(sorted(KEYS)) + ".")
    for k, v in raw.items():
        if v is not None and not isinstance(v, str):
            fail(f"{k} must be text.")
    e = {k: v.strip() for k, v in raw.items() if v and v.strip()}
    for k in ("area", "title"):
        if k not in e:
            fail(f"Every entry needs {k}.")
    for k, n in LIMITS.items():
        if len(e.get(k, "")) > n:
            fail(f"{k} is over {n} characters: {e[k][:50]}…")
    if "link" in e and not re.match(r"https://[^\s]+$", e["link"]):
        fail("link must start with https://")
    if e.get("status", "done") not in ("done", "waiting"):
        fail("status is done or waiting.")
    for k, f in (("date", "%Y-%m-%d"), ("time", "%H:%M")):
        if k in e:
            try:
                e[k] = dt.datetime.strptime(e[k], f).strftime(f)
            except ValueError:
                fail(f"{k} should look like {now.strftime(f)}.")
    if "date" not in e:
        e["date"] = now.strftime("%Y-%m-%d")
        e.setdefault("time", now.strftime("%H:%M"))
    if dt.date.fromisoformat(e["date"]) > now.date():
        fail("date is in the future.")
    e["status"] = e.get("status", "done")
    e["id"] = e["date"] + "/" + slug(e["title"])
    return e


def lock(records):
    try:
        from cryptography.hazmat.primitives import hashes, serialization
        from cryptography.hazmat.primitives.asymmetric import ec
        from cryptography.hazmat.primitives.ciphers.aead import AESGCM
        from cryptography.hazmat.primitives.kdf.hkdf import HKDF
    except ImportError:
        fail("Run: pip install cryptography")
    with open(os.path.join(HERE, "pub.txt")) as f:
        pub = serialization.load_der_public_key(base64.b64decode(f.read()))
    one = ec.generate_private_key(ec.SECP256R1())
    key = HKDF(hashes.SHA256(), 32, b"", b"madrasadesk-changelog-v1").derive(one.exchange(ec.ECDH(), pub))
    iv = os.urandom(12)
    point = one.public_key().public_bytes(serialization.Encoding.X962, serialization.PublicFormat.UncompressedPoint)
    body = json.dumps(records, ensure_ascii=False, separators=(",", ":")).encode()
    return base64.b64encode(point + iv + AESGCM(key).encrypt(iv, body, None)).decode()


def write(repo, project, records):
    """One locked line per month touched. Lines are only ever added, so two runs can't clash."""
    months = {}
    for r in records:
        months.setdefault(r["date"][:7], []).append(r)
    for month, rs in sorted(months.items()):
        folder = os.path.join(repo, "share", "log", month)
        os.makedirs(folder, exist_ok=True)
        with open(os.path.join(folder, project + ".log"), "a") as f:
            f.write(lock(rs) + "\n")


def git(*a, cwd=REPO, ok=False):
    r = subprocess.run(["git", *a], cwd=cwd, capture_output=True, text=True)
    if r.returncode and not ok:
        sys.exit(f"git {a[0]} failed, so this is not on the page yet:\n{r.stderr.strip()}")
    return r


def push(project, records):
    """Publish from a clean copy of main, so nothing else in this checkout goes with it."""
    for attempt in range(5):
        git("fetch", "-q", "origin", "main")
        with tempfile.TemporaryDirectory() as t:
            copy = os.path.join(t, "main")
            git("worktree", "add", "-q", "--detach", copy, "FETCH_HEAD")
            try:
                write(copy, project, records)
                git("add", "share/log", cwd=copy)
                git("commit", "-q", "-m", "Share page: changelog", cwd=copy)
                r = git("push", "-q", "origin", "HEAD:refs/heads/main", cwd=copy, ok=True)
            finally:
                git("worktree", "remove", "--force", copy, ok=True)
        if not r.returncode:
            return
        if not re.search(r"fetch first|non-fast-forward|cannot lock ref|failed to update ref", r.stderr):
            break
    sys.exit("The push was refused, so this is not on the page yet:\n" + r.stderr.strip())


def main():
    p = argparse.ArgumentParser(description="Add finished work to the share page's Changelogs section.")
    p.add_argument("project", choices=PROJECTS, help="ac Āyah Captions, fq Furqan Institute, md Madrasa Desk")
    p.add_argument("--live", metavar="TITLE", help="a waiting entry has gone live: same title as it was added with")
    p.add_argument("--remove", metavar="TITLE", help="take the newest entry with this title off the page")
    p.add_argument("--push", action="store_true", help="put it on the page now")
    a = p.parse_args()
    now = dt.datetime.now(ZoneInfo("Europe/London"))
    if a.live or a.remove:
        records = [{"op": "live" if a.live else "remove", "slug": slug(a.live or a.remove),
                    "date": now.strftime("%Y-%m-%d"), "time": now.strftime("%H:%M")}]
    else:
        try:
            raw = json.load(sys.stdin)
        except ValueError as e:
            fail(f"The entries are not valid JSON: {e}")
        records = [check(r, now) for r in (raw if isinstance(raw, list) else [raw])]
        if not records:
            fail("There were no entries.")
    if a.push:
        push(a.project, records)
    else:
        write(REPO, a.project, records)
    n = len(records)
    print(f"{PROJECTS[a.project]}: {n} {'entry' if n == 1 else 'entries'} "
          + ("sent. The page shows it in a minute or two." if a.push else "written here, not pushed."))


if __name__ == "__main__":
    main()
