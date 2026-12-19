# Madrasa Desk project state

Production entry: https://madrasadesk.co.uk/
Source: https://github.com/TeoPoulter/madrasadesk
Baseline checked on 14 December 2026: main includes the integrations page, the rebuilt About page and the plan-card and hero updates. The live homepage, About and integrations pages matched main at that check on phone and laptop widths, with no console errors or broken internal links. Recheck the source and publishing settings when continuing the project.

## Current handoff

Use this section for a public-safe task being handed between maintainers. At setup there is no application feature change in this branch.

- Task and intended result: fix demo friction from a 13 Dec 2026 phone review (stale homework due date, whole classes seeded complete, toast covering content on phones, top nav cut off on phones, attendance drop-down clipped on the last rows).
- Working branch and most recent application commit: `fix/demo-phone-review-dec13`, rebuilt on main at 519a526 on 14 Dec (see pull request #1).
- What was changed and tested: studio.js (due date defaults to today + 7 by local calendar, editable, min today; seeded tasks dated by local calendar; about a third of each class seeded complete, first pupil incomplete), studio.css (phone nav wraps, toast at top on phones, last two attendance drop-downs open upwards), demo.html asset versions. Tested locally in headless Chrome at 390 px: six date cases, editing the date, default pupil incomplete, nav on screen, last-row attendance choices clickable, all four roles, no script errors.
- Preview or production URL and what was verified there: merged to main as ce6b97c on 14 Dec 2026 09:25 UK; GitHub Pages deployment created. Live studio.js and studio.css at madrasadesk.co.uk fetched on 14 Dec: contain the new due-date, seeding and phone rules; the old 2026-10-12 default is gone.
- Known blocker or next concrete step: check demo.html on a real phone (not yet done).

- 16 Dec 2026 (overnight): phone tap targets for the inline “Design your portal” and identity-card links raised to 44 px (style.css, asset version 20261216a). Checked locally and live at 390 px and 1440 px on index, service, demo, demo-guide, trust, about, privacy, the buyer’s guide and integrations: no horizontal overflow, no console errors. Live style.css matched main.
- 18 Dec 2026: every queued reel on the share page (36 Madrasa Desk, 52 Furqan) re-exported with a nasheed underneath and text kept clear of Instagram's buttons and caption area. Live share manifest matched main after deploy.
- 18 Dec 2026: price promise changed on service.html from "fixed for the first 12 months" to "never goes up while you stay on the same plan" (Teo's decision). Reels 16 and 17, carousel slides (Set up and run for you 3, Year one 5) and the Reel 42 caption updated the same day; live share manifest checked.
- 18 Dec 2026: 15 narrated reels re-voiced so "madrasa" is said the Arabic way; 9 reels (12, 14, 18, 36, 37, 41, 42, 44, 45) changed to nasheed and sound effects only. All replaced on the share page under the same keys and checked live. Next: Teo re-swipes the updated reels, then Instagram is connected to the server scheduler. A monthly task on the 25th prepares the next month's queue for approval.
- 18 Dec 2026: Teo approved all 45 queued Madrasa Desk posts. Posts dated 19 Dec 2026 to 16 Jan 2027 (29: 24 reels, 5 carousels) are scheduled natively in Meta Business Suite for @madrasadesk, one a day at 19:30 UK, checked in the Scheduled list. Meta allows 29 days ahead, so posts dated 17 Jan to 1 Feb 2027 are still to schedule. The share-page posting server is not connected to Instagram and must stay unconnected to avoid duplicates. Meta's Bulk upload reels tool silently failed; use the single Create reel composer.
- 19 Dec 2026: setup offer added (Teo's decision): one-time setup fee waived on any plan for the next five madrasas that accept a quote (changed the same morning from "first three"); monthly prices unchanged. Shown on index.html (pricing) and service.html; checked locally at 390 px and 1440 px, no overflow or console errors. Website enquiry form test submitted (reference MD-94BE1BEF2F); Teo to confirm it arrived at hello@madrasadesk.co.uk.
- 19 Dec 2026: offer.html added, a noindex landing page for outreach emails (setup offer, plans with £0 setup, steps, FAQs, the same enquiry form). Enquiries sent from it are prefixed "Offer: Setup offer (next five madrasas)" by app.js. demo-guide.html given description, canonical and Open Graph tags. Asset versions style.css 20261219b, app.js 20261219a. Checked locally and live at 390 px and 1440 px: no overflow, no console errors; form payload checked with the endpoint intercepted (nothing sent).
- 19 Dec 2026: demo dialogs (Assign homework, Add student) now have 22 px between the last field and Save/Cancel; on phones the Save button had been touching the Class picker. studio.css asset version 20261219a in demo.html. Checked locally at 390 px and 1440 px, no overflow or script errors. Three reels (51 Demo tour, 52 Make it yours, 53 Set homework) were filmed from the demo at phone size with sample data for the share page.

Keep this entry short. Fetch the latest remote branch and resolve any work in progress before starting a parallel edit.

## Unlisted area

`share/` is an unlisted, password-protected page for the owner's private files. Its files are encrypted in the browser, so the repository holds only unreadable `.bin` files. Do not link it from other pages, add it to the sitemap or index it. It is rebuilt with a tool kept in the owner's private workspace, not here. It also has an "Approve posts" view that previews queued social posts and records the owner's decisions in the browser.
