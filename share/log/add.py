#!/usr/bin/env python3
"""Add finished work to the Changelogs section of the share page. See README.md in this folder.

  python3 share/log/add.py ac --push <<'JSON'
  [{"area": "Studio", "title": "Trim a recording", "detail": "Drag either end and the captions follow.",
    "before": "A recording was used from start to finish.", "after": "Either end can be dragged in.",
    "before_image": "/tmp/before.png", "after_image": "/tmp/after.png"}]
  JSON

Entries are locked with the public key in pub.txt before they are written, so they can be added
without any password or key file, and can only be read on the share page after signing in.
"""
import argparse, base64, datetime as dt, io, json, os, re, subprocess, sys, tempfile, unicodedata
from zoneinfo import ZoneInfo

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
PROJECTS = {"ac": "Āyah Captions", "fq": "Furqan Institute", "md": "Madrasa Desk"}
PROOF = {"before", "after", "before_image", "after_image"}
KEYS = {"date", "time", "area", "title", "detail", "link", "status", "note"} | PROOF
LIMITS = {"area": 30, "title": 220, "detail": 400, "note": 80, "before": 300, "after": 300}
IMAGE_BYTES = 90_000


def slug(text):
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", text).strip("-")[:60] or "item"


def fail(msg):
    sys.exit("Nothing was added. " + msg)


def shrink(path):
    """A picture made small enough to keep for years, with anything hidden in the file left behind."""
    try:
        from PIL import Image
    except ImportError:
        fail("Run: pip install pillow")
    try:
        im = Image.open(path).convert("RGB")
    except OSError:
        fail(f"This picture can't be read: {path}")
    im.thumbnail((1280, 1800), Image.LANCZOS)
    while True:
        for quality in (82, 72, 62, 50):
            out = io.BytesIO()
            im.save(out, "WEBP", quality=quality, method=6)
            if out.tell() <= IMAGE_BYTES:
                return out.getvalue(), im.width, im.height
        im = im.resize((im.width * 4 // 5, im.height * 4 // 5), Image.LANCZOS)


def proof(e, images):
    """Swap picture paths for the names they are kept under, and keep the locked pictures to write."""
    for side in ("before", "after"):
        path = e.pop(side + "_image", None)
        if path:
            data, w, h = shrink(path)
            name = os.urandom(10).hex()
            images[name] = seal(data)
            e[side + "Shot"] = {"f": name, "w": w, "h": h}


def check(raw, now, adding=True):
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
    for k in ("area", "title", "before", "after") if adding else ("title",):
        if k not in e:
            fail(f"Every entry needs {k}." + (" Say in a sentence what it was like before and what it is like now, and add "
                 "before_image and after_image when it can be seen. See share/log/README.md." if k in PROOF else ""))
    if not adding and not PROOF & set(e):
        fail("There is no before or after to add.")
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
    if not adding:
        return {"op": "proof", "slug": slug(e["title"]), **{k: e[k] for k in PROOF | {"date"} if k in e}}
    if "date" not in e:
        e["date"] = now.strftime("%Y-%m-%d")
        e.setdefault("time", now.strftime("%H:%M"))
    if dt.date.fromisoformat(e["date"]) > now.date():
        fail("date is in the future.")
    e["status"] = e.get("status", "done")
    e["id"] = e["date"] + "/" + slug(e["title"])
    return e


def seal(body):
    """Lock some bytes so that only the signed-in page can open them."""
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
    return point + iv + AESGCM(key).encrypt(iv, body, None)


def write(repo, project, records, images):
    """One locked line per month touched. Lines are only ever added, so two runs can't clash."""
    months = {}
    for r in records:
        months.setdefault(r["month"] if "op" in r else r["date"][:7], []).append(r)
    for month, rs in sorted(months.items()):
        folder = os.path.join(repo, "share", "log", month)
        os.makedirs(folder, exist_ok=True)
        with open(os.path.join(folder, project + ".log"), "a") as f:
            body = [{k: v for k, v in r.items() if k != "month"} for r in rs]
            f.write(base64.b64encode(seal(json.dumps(body, ensure_ascii=False, separators=(",", ":")).encode())).decode() + "\n")
    for name, data in images.items():
        os.makedirs(os.path.join(repo, "share", "log", "img"), exist_ok=True)
        with open(os.path.join(repo, "share", "log", "img", name + ".bin"), "wb") as f:
            f.write(data)


def git(*a, cwd, ok=False):
    r = subprocess.run(["git", *a], cwd=cwd, capture_output=True, text=True)
    if r.returncode and not ok:
        sys.exit(f"git {a[0]} failed, so this is not on the page yet:\n{r.stderr.strip()}")
    return r


def push(project, records, images):
    """Publish from a small fresh copy of main, so nothing else in this checkout goes with it."""
    url = git("remote", "get-url", "origin", cwd=REPO).stdout.strip()
    who = [git("config", k, cwd=REPO, ok=True).stdout.strip() or v for k, v in
           (("user.name", "Claude"), ("user.email", "noreply@anthropic.com"))]
    for attempt in range(5):
        with tempfile.TemporaryDirectory() as t:
            git("clone", "-q", "--depth", "1", "--filter=blob:none", "--no-checkout", "--branch", "main", url, "main", cwd=t)
            copy = os.path.join(t, "main")
            git("sparse-checkout", "set", "--no-cone", "/share/log/*", "!/share/log/img/", cwd=copy)
            git("checkout", "-q", "main", cwd=copy)
            write(copy, project, records, images)
            git("add", "--sparse", "share/log", cwd=copy)
            git("-c", "user.name=" + who[0], "-c", "user.email=" + who[1], "commit", "-q", "-m", "Share page: changelog", cwd=copy)
            r = git("push", "-q", "origin", "HEAD:refs/heads/main", cwd=copy, ok=True)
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
    p.add_argument("--proof", action="store_true",
                   help="add a before and after to entries already on the page, matched by title (and date if given)")
    p.add_argument("--push", action="store_true", help="put it on the page now")
    a = p.parse_args()
    now = dt.datetime.now(ZoneInfo("Europe/London"))
    month, images = now.strftime("%Y-%m"), {}
    if a.live or a.remove:
        records = [{"month": month, "op": "live" if a.live else "remove", "slug": slug(a.live or a.remove),
                    "date": now.strftime("%Y-%m-%d"), "time": now.strftime("%H:%M")}]
    else:
        try:
            raw = json.load(sys.stdin)
        except ValueError as e:
            fail(f"The entries are not valid JSON: {e}")
        records = [check(r, now, not a.proof) for r in (raw if isinstance(raw, list) else [raw])]
        if not records:
            fail("There were no entries.")
        for r in records:
            proof(r, images)
            if a.proof:
                r["month"] = month
    if a.push:
        push(a.project, records, images)
    else:
        write(REPO, a.project, records, images)
    n = len(records)
    print(f"{PROJECTS[a.project]}: {n} {'entry' if n == 1 else 'entries'} "
          + ("sent. The page shows it in a minute or two." if a.push else "written here, not pushed."))
    bare = [r for r in records if r.get("op") not in ("live", "remove") and not (r.get("beforeShot") or r.get("afterShot"))]
    if bare and not a.proof:
        print(f"{len(bare)} without a picture. If it can be seen on a screen, add real before and after pictures with --proof.")


if __name__ == "__main__":
    main()
