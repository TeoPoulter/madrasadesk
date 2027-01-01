# Changelogs on the share page

https://madrasadesk.co.uk/share#log shows everything finished on Āyah Captions (`ac`), Furqan Institute (`fq`) and Madrasa Desk (`md`). The owner's standing instruction, 1 January 2027: always update it with everything you do.

## Every run, in every project

When something is finished, add it straight away. You need this repository and nothing else: no password, no key file, no Mac.

```sh
cd madrasadesk && git fetch origin main && git checkout origin/main -- share/log
python3 share/log/add.py ac --push <<'JSON'
[{"area": "Studio", "title": "Trim a recording", "detail": "Drag either end on the timeline, and the captions follow.", "link": "https://ayahcaptions.com/studio",
  "before": "A recording was always used from start to finish.", "after": "Drag either end in to keep only the part you want.",
  "before_image": "/tmp/before.png", "after_image": "/tmp/after.png"}]
JSON
```

- `area`, `title`, `before` and `after` are needed. Tapping an entry opens its before and after. `detail`, `link`, `date` and `time` are optional; without a date it is stamped with the UK time now.
- Finished but not live: add `"status": "waiting"` and, if useful, `"note": "Going live tonight"`. When it goes live: `python3 share/log/add.py ac --live "Trim a recording" --push`, with the same title.
- Mistake: `--remove "Title"` takes the newest entry with that title away. Adding the same title again on the same day replaces it, so a repeated run does no harm.
- `--push` publishes from a clean copy of `main` and touches only `share/log`. Open pages pick it up by themselves within a minute of the site updating.

## Before and after

The owner asked for this on 1 January 2027: "before and after, ideally screenshots, just evidence of what you've changed", in all three projects.

- `before` and `after`: a short sentence each, up to 300 characters. What a person saw or had to do then, and what they see now.
- `before_image` and `after_image`: the path of a screenshot of each. Add them whenever the change can be seen on a screen. A new page or feature has nothing to show before, so give `after_image` alone and say in `before` what was missing. Run `pip install cryptography pillow` once.
- **Both pictures must be real.** Take the before picture while the old version is still up, before you put the change live. If it has gone, build the old version from the repository's history: `git worktree add /tmp/old <commit>^`, run it on this machine and take the same screen at the same size. Never draw one, edit one or use a picture of something else. If neither can be had, use words only.
- Show the part that changed, in the same place and at the same width both times: 390 by 760 for phones (at double sharpness), 1280 by 800 for computers. Look at both before sending them.
- **No private screens.** Use public pages, or an app on this machine with made-up data. Nothing from a signed-in or customer's area, and no name, photo, email address or number belonging to a customer, pupil, parent or member of staff.
- The tool shrinks and locks the pictures and removes hidden details. They go in `img/`.
- For an entry already on the page, use the same title: `add.py ac --proof --push` with `[{"title": "Trim a recording", "before": "…", "after": "…", "before_image": "…", "after_image": "…"}]`. Add `"date"` if the title was used on more than one day. Send several in one go.

## What to write

One entry for each thing the owner would notice, not one per commit. Plain English, a short title, then a sentence or two on what is different now. Only what really happened. Skip test runs, notes and logs.

Other people can open the share page. Leave out customers', prospects', pupils' and families' names, email addresses, money received, private staff matters, admin addresses, and anything secret.

## How it stays private

This repository is public, so entries are locked before they are written. `pub.txt` can only lock. The key that opens them is in `key.bin`, which is itself locked with the share page's own key, so entries can be read only after signing in. Entries are added as new lines in `<month>/<project>.log`; never edit or reorder those files by hand. Don't replace `pub.txt` or `key.bin`: everything already written would become unreadable.
