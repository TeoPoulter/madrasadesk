# Live call helper

https://madrasadesk.co.uk/share/live/ listens to the other side of a call, writes what they say in English and shows the prepared answer. It is not linked from anywhere. It opens only in a browser already signed in to the share page.

- One screen: their words, and a box that pops up with the answer. Script, typing, history and help are under "More". H holds the big box; new subjects still appear as smaller boxes under it. `match.js` has the instant topics that fire on the raw Urdu or Hindi, before translation.
- The answers are the client call sheets (`../calls/all.bin`). Change them there and this page follows. Never put a client's name or details in these files: the repository is public.
- "Listen to the Meet tab" needs Chrome on a laptop. It hears only the shared tab, so headphones are fine. "Use microphone" hears the room, so the call must be on speakers.
- Speech goes to Google (Chrome's own speech recognition) and the text to Google Translate's free endpoint, which is unofficial and could stop without notice. Typing still finds answers if it does.
- Nothing is recorded or stored.
