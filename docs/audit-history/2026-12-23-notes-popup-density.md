# Brief, human Notes popups

Trevor's phone screenshot showed a dense Delaware sheet: repeated deadlines,
recordkeeping language, a quote plus its administrative interpretation, multiple
stock headings and two Close controls. He rejected the report-like feel and
directed the correction across these popups. Earlier desktop verification of
record synchronization did not establish a good phone reading experience.

The existing House notes, living-record and Delaware reconciliation audits,
detail-surface rules and shared visual guide were reviewed before this change.
The screenshot remains evidence of the delivered problem; it is not dismissed
as client caching. Previously corrected source/cycle semantics are preserved.

## Design and implementation

All detail sheets in `house-notices-card.js` now open with the useful date, a
brief explanation and the relevant action. Named maintenance, filing, renewal
and routine-care tasks have concise instructions; live conditions and source
facts still supply dates, status and amounts. Annual record notes retain the
difference between documented completion and an owner recollection, including
when reminder delivery is still pending. No summary is cut off at an arbitrary
word count.

Original quotes, source-check dates, extra facts, reminder mechanics and useful
history sit under a closed More details disclosure. Repeated date-only facts
and future-date timeline entries are omitted when the header already gives the
same date. Material uncertainty remains in the first view. Safety notes, named
fees, copyable destination identifiers and explicitly declared essential facts
also remain visible. Actions retain their original service/index, confirmation
and action-window behavior; no action was invoked during visual testing.

Removed mandatory report headings, per-fact rules and the extra bottom Close
button. The remaining close target is 44 CSS pixels with a neutral focus fill.
The title uses the existing Baskerville role at 26 pixels on narrow screens;
body copy stays readable at 15 pixels. Containers fit content and retain a
scrollable body for genuinely long supporting detail. Disclosure state survives
relevant live rerenders; reopening a different item starts brief again.

## Source-to-design reasoning

The [shared visual guide](/Users/ames/Projects/ames/foundation/VISUAL_STYLE.md)
requires organizing information before adjusting type. Butterick's
[headings](https://practicaltypography.com/headings.html) passage supports fewer
levels and restrained emphasis: the main sheet has no stock report headings.
His [rules and borders](https://practicaltypography.com/rules-and-borders.html)
passage favors spacing over unnecessary lines: facts form a small group, with
one boundary for optional detail. These sources inform the hierarchy; the
specific dimensions are project judgment checked in the rendered component,
not measurements prescribed by an expert.

Baskerville and system sans-serif font files are available on the review Mac.
Seven actual-component previews were inspected in a 393 × 852 iframe: Delaware,
piano, warranty, New York statement, garbage, parking and a representative Ting
hazard. The first four reuse saved record payloads; the other three are labeled
test fixtures. Source attribution/uncertainty remains reachable, and safety
guidance and relevant actions stay visible. This is browser rendering at phone
width, not a claim of physical iPhone/Companion verification.

## Checks and live delivery

The Node syntax check and rendering regression harness pass. Coverage includes
brief/disclosed content, a qualified report during pending delivery, repeated
dates, copyable identifiers and fees, unopened future-cycle actions, visible
safety warnings, explicit essential facts, escaping, live drift and disclosure
state. No device/helper/automation/source-record change is part of this slice.

Deployment plan `97592d2b741d463e9519384a47dab420` contains only the shared frontend
and a Notes resource reference change from version 58 to 59. A subsequent
review found that HA could consume Escape after focus moved outside a sheet.
The keyboard handler now captures Escape only while this card has an open
sheet, and unregisters when the card disconnects. The regression verifies
that it leaves ordinary keyboard input alone. Follow-up plan
`ba9a699672fc469c80d7c076973a10a6` contains only this dismissal fix and
the resource reference from version 59 to 60. Because the
prepared diff exceeded its output limit, the complete diff was reconstructed
from the exact live before-content and proposed files, with both hashes checked
against the plan, before application. Unrelated live and repository edits were
preserved. No Core restart or domain reload is needed for these frontend changes.

Both plans applied with valid HA configuration and exact file readback. The
active resource is version 60. Fresh live Safari showed the compact Delaware,
piano and garbage sheets; More details retained the original owner quote and
source attribution. The close target left no perimeter outline. Escape failed
in the earlier version and then closed the live popup in version 60, including
when focus was outside the sheet. No completion/device action was invoked.
The private `popup-clarity` receipt retains hashes and delivery/verification
evidence. Physical phone readback remains a separate acceptance check.
