# Bug Finder on the share page

https://madrasadesk.co.uk/share#log/bugs, beside the changelogs. A separate Claude tests Āyah Captions (`ac`), Furqan Institute (`fq`) and Madrasa Desk (`md`) as a customer would and lists every fault here. It changes nothing else.

**If you work on one of the three projects:** the same list, in plain text, is in the owner's private `madrasadesk-source` repository under `bug-finder/open/`. Reproduce a fault before you change anything, fix it, then say so:

```sh
python3 share/bugs/bug.py mark AC-12 fixed "The button now fits on a small phone" --push
```

If it isn't a fault: `mark AC-12 no "Why" --push`. Bug Finder checks each one again and marks it `confirmed` or `back`. Only Bug Finder adds faults, confirms them and records passes. Add finished work to the changelog as usual.

Needs `pip install cryptography pillow`. Entries are locked like the changelog's (see `../log/README.md`), so this public repository shows nothing readable. Even so, never put in names, emails, customers' details, keys, or a way into something private: privacy and security faults go straight to the owner instead.
