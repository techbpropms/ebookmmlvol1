# Behind the WHEEL · Issue 01 ebook (https://mmlvol1.clpllp.in)

Public GitHub Pages site for the Marikar Group house magazine, Issue 01 (October–December 2026).
Owner: tech@bpropms.com (GitHub `techbpropms`). Custom domain via `CNAME`; DNS is a CNAME record
`mmlvol1.clpllp.in → techbpropms.github.io` in Hostinger.

## Until the launch at 9:30 IST on 2 January 2027
- `index.html` is the launch holding page ("Thank you for scanning… available from 2 January"), with a
  countdown to 9:30 IST. From 9:30 IST it sends visitors to `book.html` by itself.
- `book.html` is the page-turning flipbook. **Edit the flipbook in `book.html`, not `index.html`.**
- A scheduled task runs at 9:30 IST on 2 Jan 2027: it renames `index.html` → `soon.html`, `book.html` →
  `index.html`, and leaves a small `book.html` that redirects to `./`. After that, edit `index.html` again.

## Editor's decisions to keep
- Background music (`audio/mist.mp3`, code in `js/extras.js`) starts on **every opening**. Where the browser
  blocks sound, it starts on the reader's first tap/click/key. The reader can stop it or change the volume
  (♪ button, or N); the volume is remembered, the music starts again on each visit. Bump `extras.js?v=` in
  the flipbook when that file changes.
- Music is compulsory on every opening: where the browser holds the sound back, a "Turn on the music" pop-up
  covers the ebook until the first tap, which starts the music. A volume left below 20% opens at 60%.
- Page 3 has no "Adapted from Behind the WHEEL Vol. I and Vol. II…" source line.
- Cover and back-cover QR codes open https://mmlvol1.clpllp.in.

## Working on this repository
- More than one Claude session may work here. Always fetch and build on the newest `main`; push fast-forward
  only; never force-push or rewrite history.
- Test locally before pushing (`python3 -m http.server`, then open `/` and `/book.html`).

## Keeping every reader on the newest version
- `version.json` holds the build id; `book.html` and `index.html` carry the same id (`btw-build` meta and `var B=` in the
  first script). When you publish a change, set one new id in all three (and in the `?v=` of the js/css links): open
  tabs and saved copies then reload themselves once. GitHub Pages lets browsers keep a page for 10 minutes otherwise.
- After 9:30 IST on 2 Jan the holding page checks the live main address before redirecting, so a saved holding page
  cannot bounce between `./` and the `book.html` stub.

## Safari and iPhone (keep these)
- `html{-webkit-text-size-adjust:100%}` on every page: iPhones must not enlarge small text.
- Justified text must not use Safari's `text-wrap: pretty`: it re-balances whole paragraphs, opening wide word gaps
  and pushing text off the page. A first script adds class `wk` on Apple's engine and `html.wk .pg p, …` forces
  plain wrapping. Keep both if you restyle the text; Chrome keeps its own `pretty`.
- Links inside pages: `.pg a *, .pg button *{pointer-events:none}` lets taps reach the link, so the page-turn code
  does not swallow them (contents page, QR codes).

## Phones, tablets and Mac: check after every change (editor's standing instruction)
- Every change must also work as the mobile-friendly version. Test phone sizes as well as computers, in Safari's
  engine first (iPhone upright and sideways, iPad, Mac Safari), then Android Chrome, Windows Chrome and Firefox.
  Pass means: no sideways scrolling; the cover is still page 1 after the music tap; both toolbars fully on screen;
  the page sits between them; contents, Aa text view and zoom work; the holding page, Sudoku and Story Board fit.
  In the editor's workspace: `python3 /home/claude/btw/scripts/mobile_check.py [base-url]` (13 devices, report and
  contact sheet in /home/claude/btw/work/mobile/), and `scripts/audit_controls.py <url>` for every control.
- Music pop-up on phones: its `touchend` is cancelled and it fades out for 0.38 s, so the tap that starts the music
  cannot also turn the cover (phones send a click after the touch to whatever is underneath). Keep both.
- Phones upright: masthead and the five top tools share one row (keyboard help is hidden on touch screens).
  Sideways phones and short screens: one slim row of controls top and bottom. Full screen is hidden where the
  browser cannot do it (iPhone). These rules are at the end of `css/extras.css`.
- The text view (Aa) is the comfortable way to read on a phone; a tip points to it once per visit. It is built from
  the page text, so new pages appear there by themselves: check that new content reads well in it too.

## Story Board game: score entries (online only)
- `storyboard/index.html` invites players to "win exciting prizes" and lets them submit their score (optional):
  name, mobile (+91, 10 digits), email, location, Marikar Group member (Yes/No), and designation and
  branch/unit/division when Yes, plus a consent tick. Every field is checked before sending.
- Entries post (no-cors) to the Google Form "Drive Through 116 Years - score entries (form)" in tech@bpropms.com
  (form 1US0CYiGToRQHFKnsj_N5uggaw9yROP1qPTZC1SirMj0); answers land in the Google Sheet "Drive Through 116 Years -
  score entries" (1BfZmPmihAQYw61NzqgySDA6JCwQwZAO9V6LiMwpHfSk). The entry IDs are in `WIN.f` in the page script:
  if a question in the form is renamed, added or deleted, re-read the IDs from the form's FB_PUBLIC_LOAD_DATA_.
- The form must stay published to "Anyone with the link" with email collection off, or entries stop arriving.

## Sudoku (QR on page 31): participant details (online)
- `sudoku/index.html` keeps the printed rules (employees only; name, branch, designation, employee code; entry by
  WhatsApp) and adds mobile (+91, 10 digits), email, location and a consent tick, plus a "win exciting prizes" line.
- Each player sends a "Started" row when they register ("Details updated" when they correct their details) and one
  "Solved" row (time, hints, entry code) when they finish; `S.sentSolved` stops repeats, and a row that cannot be sent
  waits in `S.out` and goes when the phone is back online. Players saved before 31 Dec are asked for the new fields.
- Rows post (no-cors) to the Google Form "Sudoku Challenge - entries (form)" in tech@bpropms.com
  (form 1EDPutMhc0DXMiwNjZXeLK-eufY7IPpk8PaqLbTcKdVQ); answers land in the Google Sheet "Sudoku Challenge - entries"
  (1WoOISugTCR0jUzwbx6d3K0Ub9m12WgBu80fOT3L9pUw). Entry IDs are in `FORM.f` in the page script; same rules as the
  Story Board form (re-read IDs if questions change; keep it open to anyone with the link, email collection off).

## Downloads
- `downloads/` holds the high-resolution PDF and the print files for Issue 01 (linked from the editorial
  team's email). Replace these files when the magazine changes; keep the same file names.
