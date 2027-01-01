# Changelogs on the share page

https://madrasadesk.co.uk/share#log shows everything finished on Āyah Captions (`ac`), Furqan Institute (`fq`) and Madrasa Desk (`md`). The owner's standing instruction, 1 January 2027: always update it with everything you do.

## Every run, in every project

When something is finished, add it straight away. You need this repository and nothing else: no password, no key file, no Mac.

```sh
cd madrasadesk && git fetch origin main && git checkout origin/main -- share/log
python3 share/log/add.py ac --push <<'JSON'
[{"area": "Studio", "title": "Trim a recording", "detail": "Drag either end on the timeline, and the captions follow.", "link": "https://ayahcaptions.com/studio"}]
JSON
```

- `area` and `title` are needed. `detail`, `link`, `date` and `time` are optional; without a date it is stamped with the UK time now.
- Finished but not live: add `"status": "waiting"` and, if useful, `"note": "Going live tonight"`. When it goes live: `python3 share/log/add.py ac --live "Trim a recording" --push`, with the same title.
- Mistake: `--remove "Title"` takes the newest entry with that title away. Adding the same title again on the same day replaces it, so a repeated run does no harm.
- `--push` publishes from a clean copy of `main` and touches only `share/log`. Open pages pick it up by themselves within a minute of the site updating.

## What to write

One entry for each thing the owner would notice, not one per commit. Plain English, a short title, then a sentence or two on what is different now. Only what really happened. Skip test runs, notes and logs.

Other people can open the share page. Leave out customers', prospects', pupils' and families' names, email addresses, money received, private staff matters, admin addresses, and anything secret.

## How it stays private

This repository is public, so entries are locked before they are written. `pub.txt` can only lock. The key that opens them is in `key.bin`, which is itself locked with the share page's own key, so entries can be read only after signing in. Entries are added as new lines in `<month>/<project>.log`; never edit or reorder those files by hand. Don't replace `pub.txt` or `key.bin`: everything already written would become unreadable.
