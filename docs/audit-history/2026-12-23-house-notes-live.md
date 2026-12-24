# House notes: live page and record handoff

Trevor approved the second House notes concept and explicitly requested live
implementation, connected Eames follow-through, and the existing fireball-juggling
Eames image. This implements that scope. The preceding
[discovery and real piano walkthrough](2026-12-23-notification-center-2-discovery.md)
remains the design/source history, not evidence of this deployment.

## Delivered behavior

The Alerts tab now presents House notes: With Eames, current attention, three
near-term dates, waiting confirmations, and a separate longer calendar. Native
buttons open calm detail sheets; completion actions retain explicit confirmation.
Routine completion receipts stay out of Recent. Action windows and actual due
dates remain separate, including current work whose deadline is further away.
Unrelated HA state updates no longer rebuild an open panel.

The Eames art is an unchanged pose from the established original sprite sheet,
fireball-juggling row 7, column 1. It is embedded locally; no new likeness or
external image dependency was generated. Small character placement supplies
personality without competing with the task list.

The [handoff contract](../house-records-handoff.md) owns the detailed interface.
Ames's existing canonical House filing completion now invokes source-bound HA
follow-through after committing and releasing the intake lock. Repeated completion
reconciles pending delivery. Original receipts are preserved; delivery has a
separate durable journal. Hash drift, older service dates, unavailable helpers,
unexpected due dates and failed display readback cannot produce a verified result.
The old record remains visibly pending/reviewable when a newer filing lacks an
updated summary. Multiple linked records are reconciled independently.

Only piano and dryer-vent maintenance have date-changing adapters, with fixed
helpers and the existing 365-day cadence. Other records are reviewed display
projections. No arbitrary service/entity, financial action or physical-device
operation is accepted. The adapter is enabled for supported canonical filing;
it is not general document interpretation or blanket future HA authority.

HA action receipts now return to canonical House history in bounded foreground
batches. Piano's explicit completion journals before changing its date and stops
if that journal write fails. Its returned report is attributed separately from
vendor documentation. Other action types remain attributed receipts and do not
silently rewrite financial/service facts. Acknowledgments preserve the original
HA journal and clear its pending count.

## Real evidence

- Existing piano source and canonical record: service September 11, 2026; annual
  reminder September 11, 2027. Repeated live reconciliation verified both dates
  and the displayed record without changing the helper. No new service or owner
  answer was invented and no completion action was invoked for testing.
- Alarm permit: payment confirmed; Town issuance remains unverified.
- Water-heater warranty: current manufacturer evidence confirms registration was
  processed and the letter mailed December 21. The paper letter and terms remain
  to file; check posting and the separate service-provider warranty remain
  unverified. This corrects the prototype's older waiting description.
- Fifty-two existing HA action events were preserved as attributed canonical
  receipts in sequential foreground batches of at most three, then acknowledged.
  Final pending count is zero. This was reconciliation, not replay of those actions.
- Private manifests, source hashes and exact receipts remain under House Manager's
  `migration/ha-house-notes/` and `migration/home-assistant-actions/`; originals and
  invoice details are outside this Git repository.

## Deployment and structural reliability

The existing SSH-only admin app is version 0.2.1, adding four bounded records
operations over its existing socket. No listener, credential or permission was
added. Backups preceded the app update. The existing action-status helper now
subtracts canonical acknowledgments from its pending count.

The original main configuration exceeded the repository's 300 KB fragility
threshold. Existing template entities/trigger blocks were moved semantically
unchanged into coherent `helpers/templates/` includes; their relative nested
includes were corrected. The main file is about 52 KB and the largest template
include about 114 KB. One new event-driven House Records sensor was added. Existing
independent work was preserved in live files and excluded from focused staging.

Deployments:

| Plan | Scope | Result |
| --- | --- | --- |
| `012b4e15adb44b3fbf8b2e5a7c2e74ae` | Templates, record projection, page and piano action | Applied; config valid; template/script reload completed |
| `639a422149a94ca5b68d0731312817d9` | Focus stability, detail styling, journal failure handling | Applied; config valid; script reload completed |
| `5aa38b78c07543a39492eb3606f89c3b` | Final record wording and resource version 50 | Applied; config valid; no domain reload needed |

No Core restart. Final health reports API/config access and no interrupted recovery.
Final page SHA-256:
`14c97d3c188237797f98ea13a77c2b4a88d7603c68c210bd5e16847814fe318b`.

The active frontend Resources registry is storage-managed. Editing YAML alone
left the old card cached. The supported Resources UI was updated to version 50
and verified; no direct `.storage` edit. The obsolete `lovelace.reload_resources`
attempt correctly reported that only YAML resources can use that action.

## Validation and visual decisions

Local receiver/action tests cover date restrictions, replay, stale record and
helper preservation, failed delivery, display verification, action acknowledgments
and pending counts. Ames tests cover source changes, failure recovery, binding,
multi-record invalidation and attributed/deduplicated action import. Existing
intake and administrative MCP tests were also run. The frontend fixture verifies
attention/due windows, escaping, manual helper drift and relevant-state rendering.
Local YAML parsing, template equivalence, device inventory coverage and live HA
configuration checks passed. Recorder inventory was regenerated without a database
copy; no row-frequency or database-size claim is made.

Applied the [shared guide](/Users/ames/Projects/ames/foundation/VISUAL_STYLE.md):
Vignelli's economical hierarchy informs the short home list and separate calendar;
Butterick's consistent font roles and restrained emphasis inform serif titles,
sans-serif task text and faint dividers; Rutter's grouping/rhythm and Brown's
viewport-sensitive typesetting inform compact rows with natural wrapping. These
are design judgments, not expert endorsement of a particular CSS size.

Actual Safari inspection verified the live home list, Eames record, waiting
confirmation, final detail wording and neutral close control. A read-only harness
using the actual card implementation and live record projection was inspected at
390 and 320 CSS pixels: no horizontal overflow, long titles wrap, navigation and
details work. The harness's missing HA icon component was checked separately in
live HA. This is not a physical iPhone/app verification. User browser tabs were
restored and temporary QA windows closed.

## Remaining boundaries and recovery

Eames's existing native inbound local-task route remains qualified by its earlier
selected tests. A native Eames-initiated run of this newly connected hook has not
yet been witnessed. No supported contextual HA-to-Eames deep link or automatic
Eames wake was verified. Existing native mailbox arrival/background qualification
is unchanged. New HA actions await the next authorized foreground filing/review;
they do not wake Eames themselves. The UI uses the existing Eames conversation and
does not present copy/share as a sent message.

Dryer-vent date mapping has fixture coverage, not a new live service test. Piano
return-path mutation has fixture coverage; no false live completion was created.
No reboot/crash or physical phone test was performed. Correcting a service date
backward requires deliberate reconciliation rather than bypassing the stale-date
guard. Source changes and Stop continue to block the affected delivery.

Use the same filing/revision when retrying; inspect the local delivery journal
and `records_status` before acting. Deployment rollback must account for the new
sensor/template includes as a coherent set. Preserve the private record and
original action journals when rolling back UI or receiver code.

## Heading follow-up

Trevor requested that House notes look like the Home greeting. Matched its exact
Baskerville/Georgia italic role, weight 400, responsive 27–34 px size, 1.08 line
height, -0.015 em tracking and disabled synthetic font styles. This applies the
shared guide's consistent font-role rule using the existing approved Home style.
Deployed as plan `6bd1187dc1da47ddb158b34ad55661d4`; config check passed, no reload
or restart. Updated the active Resources entry to version 51 and verified the
italic heading in live Safari. Source files and unrelated dirty work preserved.

## Hello artwork follow-up

Trevor selected the original Hello wave from the Eames graphic options. Replaced
the embedded fireball pose in both the House notes entry and With Eames view with
that existing sprite (zero-based row 3, column 1); the original artwork remains
unchanged. Both alt texts now read “Eames waving hello.” The small existing image
sizes preserve the shared guide's restrained emphasis and the page's hierarchy.

JavaScript syntax validation passed. Deployment
`919e170ad40449e582aeaf962d68c2d8` applied with a successful configuration check,
no reload and no restart. Updated the active Resources entry to version 52 and
visually verified the wave in both live Safari views. Closed only the review tab
and restored the user's original tab. Record and reminder behavior is unchanged.

## Heading placement follow-up

Trevor reported that House notes was not in the same position as the Home
greeting. The earlier change matched typography but retained the notice card's
extra top margin and horizontal inset. Matched Home's 44 px title row, centered
alignment and combined 8 px top / 4 px side inset, including the smaller-screen
padding override. This applies the shared guide's consistent alignment rule;
the dimensions come from the existing Home layout. Trevor also accepted keeping
the name House notes after considering Estate manager and House journal.

JavaScript syntax and whitespace checks passed. Deployment
`3b6e150c6897480d968635f71cf56027` applied with valid configuration, no reload or
restart, and matching independent live file hashes. Updated the active Resources
entry to version 53. Compared both live headings by switching tabs in a narrow
Safari window at two zoom levels; their baseline and left inset now match.
This was browser verification, not a physical iPhone check. Restored normal
zoom and closed the temporary review window, preserving the user's original
window and tabs. Reminder behavior and the selected Hello artwork are unchanged.

## Notes from the desk naming decision

Trevor clarified that this page covers house, estate and entity matters, then
selected **Notes from the desk** as the heading and **Notes** as the navigation
tab. This supersedes the earlier House notes choice. Updated the configured and
default page title, mobile tab label, dashboard view title and three return links
(“‹ Notes”). Existing typography, placement, Hello artwork, routes and behavior
remain. Updated the current handoff document's display name.

Deployment `48a2b44ac19043eb983e69f11df8a35f` applied four scoped files from
verified live baselines. JavaScript syntax, dashboard YAML and whitespace checks
passed; live configuration was valid, with no reload or restart. Independent
readbacks matched all four prepared hashes. Active Resources now use notice card
v54 and navigation v12. Live Safari confirmed the heading, Notes tab and return
link. The temporary window was closed and normal zoom restored.

Trevor also requested icon options. Prepared conversation-only Folded note,
Notebook and Inbox previews with the selected labels. The existing navigation
paths and original Hello asset were reused; new icons use the same restrained
line weight and selected treatment, following the shared guide's consistency
and scarce-emphasis rules. Verified all three carousel variants in Safari.
These icon options have not been deployed; the live tab retains its bell until
a new icon is chosen. No physical iPhone verification was performed.

## Pen icon exploration

Trevor rejected the first quill drawing and requested more options, including
the classic pen tip. Prepared conversation-only Classic nib, Angled nib, Solid
nib, Fountain pen and Fine quill variants in `notes-pen-options.html`. These are
proposals, with no new selection or live icon deployment.

Applied the shared visual guide's economical vocabulary and restrained emphasis
(Vignelli), consistent alignment and actual-medium verification: preserved the
existing six-tab navigation, palette and heading, using a 24 px icon and 1.68 px
outline weight. The solid nib is a deliberate silhouette comparison. The simpler
classic nib is the assistant's design recommendation, not an expert endorsement.
Checked all five rendered variants and carousel navigation in Safari at the
390 px product width. No physical phone check. Closed both temporary review
windows and preserved the original user window and tabs.

## Quill and inkwell selection

Trevor supplied a quill-and-inkwell reference after rejecting the first feather
and reviewing the pen-tip options. Adapted that silhouette for the Notes tab:
curved feather, two quiet barbs and a small ink bottle. The assistant used a
1.4 px centerline before converting to the existing filled-path icon format;
the more open contours preserve legibility at 24 px. This follows the shared
guide's actual-medium verification and restrained-emphasis principles; the
shape comes from Trevor's reference rather than an expert-prescribed design.

Replaced the navigation bell and registered the same path as `calm:notes` for
the dashboard view. Deployment `668e9c144da54765a041f455b66322ce` changed only
the navigation module and the Notes view's icon in a live-based dashboard.
JavaScript syntax, local YAML parsing, whitespace and live configuration checks
passed. Independent live hashes matched both prepared files. No reload or
restart. Updated and read back the active navigation resource as v13.

Live Safari showed the new icon in selected and unselected states, including
a phone-width layout, with the existing Notes label and heading. This is browser
verification, not a physical phone check. Restored normal zoom and closed only
the temporary review window. Preserved unrelated worktree and live changes.

## Folded-note alternatives

Trevor found the quill too complex at small size and requested a folded sticky
note with scribbles, then explicitly asked to see examples. Prepared three
conversation-only variants: Quiet note (two light handwritten strokes),
Handwritten (looped writing and a curled corner), and Loose note (slight tilt).
No replacement was deployed; selection is pending. Reused the existing 24 px
navigation size, 1.68 px outlines, palette and heading. This applies the shared
guide's economical vocabulary and actual-medium rule to Trevor's legibility
feedback. All three variants and carousel navigation were checked in Safari;
markup references and JavaScript syntax passed. No physical phone check.

## Loose note selected and deployed

Trevor selected option 3, Loose note. Converted the exact preview paths and
seven-degree tilt to the existing filled-path format, preserving its 24 px size
and 1.68 px stroke appearance. Deployment `2ebcee8a923d4cdea6705330235c922d`
changed only the Notes icon path and comment. JavaScript syntax and whitespace
checks passed; live configuration validation and independent hash readback
passed. No reload or restart. Updated the active navigation resource to v14 and
verified the selected and unselected icon in narrow live Safari. A temporary
frontend-loading timeout cleared; admin health remained reachable with no
pending recovery. Normal zoom and the original browser window were preserved.

## Calendar-date examples

Trevor requested square calendar-date treatments for the Coming up entries.
Prepared conversation-only Fine outline, Soft paper and Month band examples,
using the three screenshot entries and dates unchanged. The designs keep a
consistent 42-by-46 px date area, nearly square corners, aligned numerals and
the existing navy palette. Month band confines the warm accent to the month;
the other two remain neutral. This applies the shared guide's alignment and
scarce-emphasis rules while retaining Trevor's requested date containers.
All three renderings and carousel navigation were checked in Safari, including
the longer metadata lines; JavaScript syntax and markup checks passed. No live
date styling was changed and no physical phone verification was performed.

## Month-band calendar dates selected and deployed

Trevor selected option 3, Month band. Applied the selected 42-by-46 px treatment
to the existing shared date markers in Coming up and Further ahead: a muted
warm month strip above a larger sans-serif day, a fine border and 2 px corners.
Kept the existing row spacing and typography, widening only the date column
from 37 to 42 px. The shared visual guide's consistent alignment and scarce
emphasis principles inform the design; the dimensions are the approved preview's
implementation choices. Dates, ordering, source bindings and actions are unchanged.

Reconciled against the newer living-record frontend before editing. Deployment
`4867dde894744557bd38a0cfcc5812d9` changed only the frontend date treatment and
its resource reference. JavaScript syntax, YAML parsing and whitespace checks
passed; live configuration validation and independent hash readbacks passed.
No reload or restart was required. Updated the active Notes resource to v56
through the supported, hash-guarded admin operation.

Fresh live Safari confirmed the month/day styling in Coming up and Further ahead
at two narrow layouts, including roughly 384 CSS px, single- and double-digit
days, month changes and long metadata wrapping. Opening and closing an existing
dated item's details still worked. Restored normal zoom and closed only the
temporary review window. Physical iPhone verification remains unperformed.

## Larger Eames and centered Notes sheets

Trevor asked for a larger Eames in the entry row and for Notes popups to sit
centered or about a third down the page. Increased the entry image from 48-by-64
to 72-by-88 px, making the contained character about 50% larger. Reduced the
surrounding margins so the row retains its previous total vertical footprint;
the text stays centered beside him. The existing artwork is unchanged.

The shared detail renderer now centers sheets vertically on mobile, matching
the existing desktop placement. Safe-area margins and the viewport height limit
remain, with the body scrolling for longer or expanded content. This applies
across Notes detail sheets. The shared visual guide's meaningful spacing,
alignment and actual-medium checks inform these changes; the specific dimensions
are implementation choices, not an expert-prescribed scale.

Deployment `3924b73274ee46be8360f8646db669bf` contains only these presentation
changes and the resource version reference. The earlier Eames-only prepared plan
was not applied. JavaScript syntax, YAML parsing, whitespace, live configuration
validation and independent file-hash readbacks passed. The active Notes resource
was updated through the supported hash-guarded API and read back as v61. No Core
restart, domain reload or reminder/device action occurred.

Fresh live Safari verified the larger entry artwork at roughly 384 CSS px and
the school-tax sheet centered at two narrow widths. Expanded More details,
scrolled its body with the header/close control remaining visible, and closed
the sheet. Normal zoom was restored and only the temporary review window closed.
Physical iPhone safe-area and touch behavior remain unverified.


## Matching Eames placement and concise records introduction

Trevor requested an italic With Eames heading, less surrounding space, and the
same character position and size as the parent Notes page. He selected the copy:
“A record of what’s settled and what’s next.” The records view now reuses the
parent page's header footprint and 72-by-88 px image grid, with the image on the
left. The heading uses the existing Baskerville italic role. Reduced the intro's
upper margin while retaining separation before the record groups. This follows
the shared visual guide's consistent alignment, economical emphasis and
heading/content grouping; dimensions are implementation choices.

Applied deployment `2a93ac35d9f34084a3848c0d2c86b8f5` for the initial heading
adjustment, then `979bbe64b5d14c9e9eb6d9e32c63f5b6` for the selected copy and
shared placement. The intervening copy-only plan was not applied. JavaScript
syntax, YAML parsing, live config validation and independent live hash readbacks
passed. The active storage-managed resource was updated and read back as v62.
No reload, restart, notification send or device action occurred.

Fresh live Safari at roughly 384 CSS px confirmed the italic heading, short copy,
and identical character bounds on the parent and records pages. Normal zoom was
restored and only the review window closed. Physical iPhone verification remains
unperformed. The Message/Call request has been researched but no shortcut buttons
have been installed: official ChatGPT Dot documentation supports the iOS Open
your dot shortcut in Messaging and Call modes; actual named shortcuts and phone
launch behavior still need setup/verification. Sources:
[Dot channels](https://learn.chatgpt.com/docs/dots/channels) and
[Apple shortcut URLs](https://support.apple.com/en-ie/guide/shortcuts/apd624386f42/10.0/ios/27).

## Separate monthly MTA pass

Trevor clarified that the monthly train ticket should be its own item named
**MTA pass**, on the same reminder timeline as NWP parking. Added an independent
train-ticket entry, with its own expiration, handled-cycle ledger, renewal
stamp and snooze. Initial expiration is December 31, 2026, matching the existing
parking timeline at Trevor's direction; this is not evidence of a ticket purchase.
The reminder window opens December 26 and sends at 7:30 AM, five days before
expiration, then each morning until renewed or snoozed.

Renewed advances only the train ticket, by one calendar month; it cannot select
three months. Completion and push-snooze actions carry the exact expiration
cycle, so duplicate taps and old notifications cannot change a newer cycle.
Month ends, year changes and leap years are handled. An overdue renewal catches
up to the current ticket month. The NWP reminder, saved values and 1-/3-month
choices are unchanged. Each item has its own notification tag. No purchase,
completion, snooze or test push was performed during deployment.

The Notes row uses the existing date treatment and shared detail sheet, with
short ticket-specific copy and optional reminder mechanics under More details.
No self-link is shown as an Open page action. Shared visual-guide rules applied:
stable date/title alignment, consistent type roles and restrained emphasis.

Deployment `fb1e21f93e214b47acfc02484fc74e2e` added the separate item, followed by
`f0f7966f426b4bdbb1b8ca32f2521fd1` for wording that also fits an overdue ticket.
Live configuration validation and independent file-hash readbacks passed.
Script/template/automation reloads completed; input-datetime and input-text
helpers were reloaded through the supported YAML controls. No Core restart.
The two automations read back on, the completion script is loaded, the expiration
reads December 31 and reminder-open date December 26, with the due sensor off.
The active frontend uses v64.

Six focused production-template tests passed: monthly/year/leap rollover,
duplicate/stale/missing-cycle handling, five-day and 7:30 boundaries, missing
helper guards, restored snooze/daily idempotence, DST-local snoozes and separate
timeline/action data. JavaScript syntax, YAML parsing, inventory coverage and
whitespace checks passed. Existing scripts, helper definitions and live
monolithic automations were compared semantically and preserved. Inventory
records the 13 new YAML entities; Recorder inventory was regenerated without a
database copy, retaining the earlier Environment and House notes commentary.
Recording policy is unchanged.

Live Safari at about 384 CSS px showed MTA pass and NWP parking pass as separate
December 31 rows and opened/closed the MTA detail sheet without clipping. The
final wording-only adjustment was verified by live content readback. Physical
phone gestures and the next eligible scheduled push remain naturally untested.
These are HA-owned reminder controls; a new source-record/Eames adapter was not
added or represented as qualified.


### TrainTime and Pango app links

Trevor requested app links for the separate MTA pass and NWP parking pass
reminders. MTA now shows **Open TrainTime**, targeting the ticket wallet at
`https://traintime.mta.info/wallet`. MTA's public Apple association metadata
explicitly registers `/wallet` for its TrainTime app. See the [official app
guide](https://www.mta.info/traintime) and [association
metadata](https://traintime.mta.info/.well-known/apple-app-site-association).

NWP now shows **Pango app**, targeting the [official U.S. Pango Parking App Store
page](https://apps.apple.com/us/app/pango-parking/id1155906621), by Mobile Smart
City. This is the app linked by [Pango's download
page](https://www.mypango.com/download-app/). A direct Pango launch URL was not
verified; the implemented destination is the App Store page and may require an
additional Open tap. No invented URL scheme or phone shortcut was introduced.

Deployment `5f985a25af4a4f0083da0df9399a2055` changed only the two timeline URLs
and their labels, preserving the live baseline and independent Notes review.
HA configuration validation and template reload passed; exact live SHA-256
readback matched the prepared result. No frontend, helper, script, automation,
expiry, completion, snooze or notification-state change was needed. The existing
named-destination renderer consumes the labels.

Local YAML parsing, JavaScript syntax, six monthly-pass tests and the existing
Notes rendering/action-window checks passed. Live Safari showed both labels in
the shared detail sheet with readable, unclipped buttons; Pango's button opened
the exact App Store URL. TrainTime's destination was checked through template
readback and first-party association metadata. Actual iPhone app handoff remains
unverified. No purchase, ticket activation, replacement or renewal was performed.

Visual guidance: reused the shared action-button typography and spacing,
following the shared guide's consistent roles, grouping and restrained emphasis.
No new visual treatment was added. Physical phone rendering was not inspected.


### Pango direct-launch correction — pending phone setup

Trevor rejected the App Store detour and wants the NWP button to open Pango
itself. Additional public checks did not verify a direct U.S. Pango URL scheme
or universal link. Apple's public app lookup identifies the correct app as
`com.mobydom.pango4`; this bundle identifier is not a launch URL. The checked
Pango website association files and Apple's cached association endpoints for
its main and account domains returned 404. This does not prove that no launch
link exists on another domain.

[Apple's supported shortcut URL
route](https://support.apple.com/guide/shortcuts/run-a-shortcut-from-a-url-apd624386f42/ios)
can invoke a saved shortcut named Open Pango, containing only Open App → Pango.
Trevor was asked whether to use that one-time iPhone setup or supply a working
direct link. The request is pending. No guessed scheme, uninstalled shortcut
reference or additional live change was deployed; the existing App Store link
remains an interim implementation, not completion of this corrected request.
