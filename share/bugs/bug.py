#!/usr/bin/env python3
"""Bug Finder on the share page (https://madrasadesk.co.uk/share#log/bugs). See README.md in this folder.

  python3 share/bugs/bug.py add ac --push < faults.json       new faults (Bug Finder only)
  python3 share/bugs/bug.py mark AC-12 fixed "What changed" --push
  python3 share/bugs/bug.py pass ac "What was checked" --push   (Bug Finder only)

Statuses: fixed (the project says so), confirmed (Bug Finder checked it), back (it came back), no (not a fault).
Everything is locked with the changelog's public key, so it can only be read after signing in.
"""
import argparse, base64, datetime as dt, importlib.util, json, os, re, subprocess, sys, tempfile
from zoneinfo import ZoneInfo

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("changelog", os.path.join(os.path.dirname(HERE), "log", "add.py"))
log = importlib.util.module_from_spec(spec)
spec.loader.exec_module(log)
PROJECTS = log.PROJECTS
NEED = {"id": 12, "area": 40, "title": 160, "what": 500, "how": 500, "fix": 500, "level": 6}
MORE = {"link": 300, "image": 500}


def check(raw, project, now):
    if not isinstance(raw, dict) or set(raw) - set(NEED) - set(MORE):
        log.fail("Each fault needs " + ", ".join(NEED) + ", and may have " + ", ".join(MORE) + ".")
    e = {k: str(v).strip() for k, v in raw.items() if v}
    for k, n in NEED.items():
        if k not in e:
            log.fail(f"{raw.get('id', 'A fault')} has no {k}.")
    for k, n in {**NEED, **MORE}.items():
        if len(e.get(k, "")) > n:
            log.fail(f"{e['id']}: {k} is over {n} characters.")
    if not re.fullmatch(project.upper() + r"-\d{1,6}", e["id"]):
        log.fail(f"{e['id']} should look like {project.upper()}-12.")
    if e["level"] not in ("high", "medium", "low"):
        log.fail(f"{e['id']}: level is high, medium or low.")
    if "link" in e and not re.match(r"https://\S+$", e["link"]):
        log.fail(f"{e['id']}: link must start with https://")
    return {"op": "add", "at": now, **e}


def write(repo, project, month, ops, images):
    folder = os.path.join(repo, "share", "bugs", month)
    os.makedirs(folder, exist_ok=True)
    body = json.dumps(ops, ensure_ascii=False, separators=(",", ":")).encode()
    with open(os.path.join(folder, project + ".log"), "a") as f:
        f.write(base64.b64encode(log.seal(body)).decode() + "\n")
    for name, data in images.items():
        os.makedirs(os.path.join(repo, "share", "bugs", "img"), exist_ok=True)
        with open(os.path.join(repo, "share", "bugs", "img", name + ".bin"), "wb") as f:
            f.write(data)


def push(project, month, ops, images):
    """Publish from a small fresh copy of main, touching only share/bugs."""
    url = log.git("remote", "get-url", "origin", cwd=log.REPO).stdout.strip()
    err = ""
    for _ in range(6):
        with tempfile.TemporaryDirectory() as t:
            log.git("clone", "-q", "--depth", "1", "--filter=blob:none", "--no-checkout", "--branch", "main", url, "main", cwd=t)
            copy = os.path.join(t, "main")
            log.git("sparse-checkout", "set", "--no-cone", "/share/bugs/*", "!/share/bugs/img/", cwd=copy)
            log.git("checkout", "-q", "main", cwd=copy)
            write(copy, project, month, ops, images)
            log.git("add", "--sparse", "share/bugs", cwd=copy)
            log.git("-c", "user.name=Claude", "-c", "user.email=noreply@anthropic.com", "commit", "-q", "-m", "Share page: bug finder", cwd=copy)
            r = log.git("push", "-q", "origin", "HEAD:refs/heads/main", cwd=copy, ok=True)
        if not r.returncode:
            return
        err = r.stderr.strip()
        if not re.search(r"fetch first|non-fast-forward|cannot lock ref|failed to update ref", err):
            break
    sys.exit("The push was refused, so this is not on the page yet:\n" + err)


def main():
    p = argparse.ArgumentParser()
    s = p.add_subparsers(dest="do", required=True)
    a = s.add_parser("add"); a.add_argument("project", choices=PROJECTS)
    a = s.add_parser("pass"); a.add_argument("project", choices=PROJECTS); a.add_argument("note")
    a = s.add_parser("mark"); a.add_argument("id"); a.add_argument("to", choices=["fixed", "confirmed", "back", "no"]); a.add_argument("note", nargs="?", default="")
    for x in s.choices.values():
        x.add_argument("--push", action="store_true")
    a = p.parse_args()
    t = dt.datetime.now(ZoneInfo("Europe/London"))
    now, month, images = int(t.timestamp() * 1000), t.strftime("%Y-%m"), {}
    if a.do == "add":
        raw = json.load(sys.stdin)
        project, ops = a.project, [check(r, a.project, now) for r in raw]
        if not ops or len({o["id"] for o in ops}) != len(ops):
            log.fail("No faults, or the same number twice.")
        for o in ops:
            path = o.pop("image", None)
            if path:
                data, w, h = log.shrink(path)
                name = os.urandom(10).hex()
                images[name] = log.seal(data)
                o["shot"] = {"f": name, "w": w, "h": h}
    elif a.do == "pass":
        project, ops = a.project, [{"op": "pass", "at": now, "note": a.note[:300]}]
    else:
        m = re.fullmatch(r"(AC|FQ|MD)-\d{1,6}", a.id.upper())
        if not m:
            log.fail("The number should look like AC-12.")
        project, ops = m[1].lower(), [{"op": "mark", "at": now, "id": a.id.upper(), "to": a.to, "note": a.note[:300]}]
    push(project, month, ops, images) if a.push else write(log.REPO, project, month, ops, images)
    print(f"{PROJECTS[project]}: {len(ops)} saved" + (", on the page in a minute or two." if a.push else ", not pushed."))


if __name__ == "__main__":
    main()
