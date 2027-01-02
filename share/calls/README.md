# Client calls on the share page

https://madrasadesk.co.uk/share#calls shows one call sheet for each client: pick a client at the top, and the whole sheet for that client appears.

- `calls.js` and `calls.css` draw the page. They hold nothing about any client.
- `all.bin` holds the words, links and pictures. It is locked the same way as the changelogs (see `../log/README.md`), so it opens only after signing in to the share page. Anyone who can sign in there can read it.
- This repository is public. Never put a client's name, details, prices or portal link in it unlocked: not in a file, a file name, a commit message or a pull request.

`doc.html` shows the call plans, notes and drafts from `docs.bin`, locked the same way, so nobody needs a Claude sign-in to read them.

To change a sheet or add a client: the words are kept in the owner's private source repository, under `owner-portal/app`. Edit them there, then run `owner-portal/share-calls.py` from that repository. It writes a new `all.bin`. Name every client that should be on the page, because the file is written afresh.
Every client has a `pitch`: the receipt at the top of their page (a short pitch, one line per item with its price, the total, and what else could be added).
