# Madrasa Desk project state

Production entry: https://madrasadesk.co.uk/
Source: https://github.com/TeoPoulter/madrasadesk
Baseline checked on 14 December 2026: main includes the integrations page, the rebuilt About page and the plan-card and hero updates. The live homepage, About and integrations pages matched main at that check on phone and laptop widths, with no console errors or broken internal links. Recheck the source and publishing settings when continuing the project.

## Current handoff

16 December review on `review/academy-enquiries-dec16` against main `a909753`. The branch combines the family homework example and printable, plan comparison, narrow navigation and enquiry recovery. The public website still requires a separate deployment. No change to plan prices or the receiving service.

Tested locally in Chromium at phone and desktop widths. The sample exercise switches from pupil to parent, the plan link carries the choice to the form, and a lost acknowledgement can be retried. The same answers reuse the last request key. Changed answers after an uncertain submission create a new request, so both versions may be present. After release check the family link, PDF, prices and contact form on a phone. An allowed preflight response does not establish enquiry delivery.

The enquiry message step has editable topic shortcuts for attendance, homework and pricing. On short screens, advancing or going back brings a hidden step heading below the fixed navigation. Check the message, consent and retry flow after publishing.

The sample pupil switcher uses record IDs and distinguishes repeated names by class and roster number. Local Chromium checks at 320, 390 and 1366 px covered three matching names, including two in the same class. Only the selected pupil received the completion mark. After publishing, check the last pupil in a long list on a physical phone. This change only affects the fictional preview.

The homepage footer now links to free editable homework cards. Teachers can edit three plain-text prompts locally, copy the result or print two cards on A4. No sign-up or application storage. Reloading clears edits and the fictional portal example remains separate. Local Chrome checks covered editing at 320, 390, 768 and 1366 px, Arabic and literal markup, cancellation, blank fields, print preview and no network requests during editing. Sample and long test PDFs each fit one A4 page. The tablet header now keeps the enquiry button in view. Draft only, pending release and live checks.

The pricing guide now separates exactly 30 pupils from smaller groups. Exactly 30 still qualifies for the solo standard Teacher plan and maps to the existing 30–75 enquiry band. Explicit choices carry via fixed URL codes into editable fields. Untouched defaults do not assert pupil counts or staffing. Tested 45 combinations across five widths and 15 intercepted form submissions at 320, 390 and 1366 px. Live receipt still needs checking after release.

The preview now links to plan comparison in a separate tab. A written quote shortcut adds an editable request for scope, costs and earliest start. No order or payment is placed. Checked the preview to plan to enquiry route at 320, 375, 390 and 1366 px. An isolated local receiver stored the plan and request together and reused the reference after a lost response. No production submission.

The homepage and demo guide link to a sample lesson via demo.html#try-lesson. The teacher, family and pupil views share one fictional practice record. Standard setup also offers a skip button. Removed the small software label above the home headline. Local tests at 320, 390, 768 and 1366 px covered completion, return to teacher and enquiry access. Confirm these paths after release.

## Earlier website checks

- Task and intended result: fix demo friction from a 13 Dec 2026 phone review (stale homework due date, whole classes seeded complete, toast covering content on phones, top nav cut off on phones, attendance drop-down clipped on the last rows).
- Working branch and most recent application commit: `fix/demo-phone-review-dec13`, rebuilt on main at 519a526 on 14 Dec (see pull request #1).
- What was changed and tested: studio.js (due date defaults to today + 7 by local calendar, editable, min today; seeded tasks dated by local calendar; about a third of each class seeded complete, first pupil incomplete), studio.css (phone nav wraps, toast at top on phones, last two attendance drop-downs open upwards), demo.html asset versions. Tested locally in headless Chrome at 390 px: six date cases, editing the date, default pupil incomplete, nav on screen, last-row attendance choices clickable, all four roles, no script errors.
- Preview or production URL and what was verified there: merged to main as ce6b97c on 14 Dec 2026 09:25 UK; GitHub Pages deployment created. Live studio.js and studio.css at madrasadesk.co.uk fetched on 14 Dec: contain the new due-date, seeding and phone rules; the old 2026-10-12 default is gone.
- Known blocker or next concrete step: check demo.html on a real phone (not yet done).

- 16 Dec 2026 (overnight): phone tap targets for the inline “Design your portal” and identity-card links raised to 44 px (style.css, asset version 20261216a). Checked locally and live at 390 px and 1440 px on index, service, demo, demo-guide, trust, about, privacy, the buyer’s guide and integrations: no horizontal overflow, no console errors. Live style.css matched main.

Keep this entry short. Fetch the latest remote branch and resolve any work in progress before starting a parallel edit.

## Unlisted area

`share/` is an unlisted, password-protected page for the owner's private files. Its files are encrypted in the browser, so the repository holds only unreadable `.bin` files. Do not link it from other pages, add it to the sitemap or index it. It is rebuilt with a tool kept in the owner's private workspace, not here. It also has an "Approve posts" view that previews queued social posts and records the owner's decisions in the browser.

- 16 Dec review branch. Both demo enquiry links now target the form directly. The first field fits at 320, 390, 768 and 1366 px. Tested consent and retry against a simulated receiver at 360, 390 and 1366 px. Production still uses the section link.

- 17 Dec review branch. Visitors arriving directly at demo.html can open a sample lesson from step one or choose Dashboard. Tested both routes, keyboard activation, reload, back within setup, role changes and enquiry arrival at 320, 390, 768 and 1366 px. No deployment.
