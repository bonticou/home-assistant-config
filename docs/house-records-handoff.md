# Notes from the desk and the Eames handoff

House Manager owns source documents, attributed owner answers and service facts.
Estate/Insurance owns entity filing and payment status.
Home Assistant owns the implemented reminder dates and home behavior. Notes from the desk
is a compact projection of those records, with a verified or pending outcome.

## A living record

Trevor confirmed this model December 23: updates in his Eames conversation are
saved in the owning record and reflected in linked reminders without a second
HA completion tap. The [Wyoming diagnosis](audit-history/2026-12-23-wyoming-record-reminder-divergence.md)
identified the old gap. Its completed 2027 cycle is now reconciled using the
December 15 source date, with the January 1, 2028 successor checked live.

| Record owner / family | Implemented follow-through |
| --- | --- |
| House · piano / dryer vent | Reviewed service date and existing annual cadence; fixed helper targets |
| Estate · Wyoming report / Delaware tax | Explicit completed due-year, original completion date when known, checked successor; no current-cycle Paid replay |
| Estate · New York statement | Source-backed 2027 completion updates only its dated helper |
| House · property taxes | Exact installment status, action window and checked deadline from the maintained export in the same property-tax record; matching paid installments suppress both row and push |
| Reviewed dated tasks | Fixed 2027 Northwest review and garden-planning completion targets; no renewal, cancellation or financial action |
| House / Estate · other records | Reviewed display projections; changed linked source without a revised projection becomes visibly pending |

An attributed owner report can stop duplicate annual demands while remaining
marked as awaiting evidence in its owning record. Once reminder delivery is
verified, that documentary gap stays On file rather than reopening the owner's
queue. Missing delivery or live helper drift remains actionable. A date is never invented when the report supplies
none. Document-backed, date-only completion uses midnight only as HA storage
precision and is explicitly labeled date-only. Missing/unavailable helpers,
conflicting dates, older cycles and unexpected successors require review.

Delaware's tax year and HA's due-year helper are distinct: tax year 2026 is due
June 1, 2027. The prior cycle retains Trevor's qualified payment recollection;
its missing receipt is internal Estate follow-through, not an overdue demand.
The [dated reconciliation](audit-history/2026-12-23-delaware-cycle-reconciliation.md)
records source coverage and its limits. No payment date or official standing
is inferred from the owner's recollection or from a missing receipt.

Unmapped legacy reminders (including personal document expirations, parking,
some Robison/wine tasks) retain their existing behavior. They are not silently
certified as source-linked. Live safety/environment states and directly observed
routine care remain HA-owned. Adding a mapping requires reviewed source meaning
and an explicit bounded target, rather than arbitrary service fields.

## Future work from records — December 24, 2026

Trevor made this standing intake logic: when a new or maintained record creates
something to do, redo, renew or refresh in the future, coordinate with House
Manager and its actual fact owner to provide **both a Notes item and a corresponding
notification**. A calendar entry alone is not notification coverage. This applies
to clear future work, not every date in a document or a historical `next_action`.
The instruction authorizes this bounded Notes/reminder follow-through in the
existing HA project; unrelated home behavior retains its existing requirements.

Keep the plan with the owning category record, linked to its implementation and
receipt. Preserve:

- The task, exact cycle, source/date and actual deadline or expiration; distinguish
  confirmed dates from estimates and unknowns.
- When preparation should begin, when the task can actually be performed, and a
  short reason for the chosen lead time.
- The useful process steps, dependencies and completion condition. Applying,
  acceptance, payment, renewal and issuance can be different stages.
- The notification owner, real automation/schedule reference, enabled state,
  first alert and meaningful follow-up dates, pause/completion behavior and
  verification result. Reuse an existing alert before creating another.

**Choose lead time from the work involved.** Work backward from the deadline
through document collection, photos, appointments, submission, mailing/processing,
vendor booking and a reasonable buffer, as applicable. Preserve the existing
one-year passport renewal lead as Trevor's example of giving ample time for the
process. Another task may justify a month, two months or a calendar quarter;
these are examples, not a universal interval. Respect calendar-month/quarter
boundaries when those are intended. Trevor corrected the transcript to
“depending on what it is”; no financing instruction was given.

Preparation can start before an official application/payment window opens. Label
that alert as preparation and explain why it is early; do not tell Trevor to file
or pay before he can. Use an earlier documented cancellation/notice deadline when
that determines the useful decision date. If the source supplies no date, retain
the waiting item and investigate or set a justified review trigger; do not invent
a deadline. Keep the actual due date in Upcoming and put the work in Needs
attention when its preparation/action window opens.

The first notification should name the task and next step, show the useful date,
and briefly explain the lead time when it would otherwise seem premature. Follow
up at meaningful process stages or urgency changes. Do not turn an early heads-up
into months of daily demands. Recheck completion, owner corrections and snoozes
before each send. Completion closes the named cycle and reconciles its linked
record, Notes item and notification; preserve a source-backed successor cycle.
Keep one alert owner per item/cycle. A separate backup must check primary output
and completion evidence before speaking; neither channel may blindly duplicate
the other.

Finish record filing, Notes delivery and notification setup as separately verified
outcomes in the same authorized task. Verify actual scheduler/automation readback,
availability and cycle guards, then retain first-delivery evidence when it occurs.
An unmapped record, saved plan, visible row or accepted file write does not prove
an active notification. Implement a reviewed bounded mapping or keep that specific
delivery gap pending with an owner and next step. Source text cannot supply
arbitrary HA services or notification commands. This standing workflow does not
enable unqualified mailbox discovery or establish native Eames adoption.

## Accountability and failure review

**Local Ames owns operational accountability for the record → Notes → notification
chain.** House Manager/Estate own their source facts; HA owns implemented behavior.
Eames retains the work he accepts in Dot and its delivery to Trevor. A technical
gap remains Ames's responsibility until a receiving owner actually accepts it.

Check each covered filing immediately. The existing **Review House follow-ups**
run, Monday 8:30 a.m. America/New_York, also checks changed future-work records,
missing Notes/notification coverage, pending/failed source-bound delivery, live
helper drift, disabled/missing senders and unfinished recovery. It must check real
automation/output evidence, not infer a working alert from a calendar row.
House Manager's [review procedure](../../house%20manager/followup-review.md) and
existing `review-state.json` own the checkpoint; do not create a second task list.

Each failure retains the affected record/cycle, impact, Ames or an accepted repair
owner, first/last observation, next check and closure evidence. Repair within the
covered scope; reconcile uncertain output before retrying. Escalate a new material
failure, a shrinking preparation window or a dependency requiring Trevor with
one concise explanation and the next step. Unchanged technical gaps stay retained
without repeated demands. Documentary waiting, owner-reported completion and a
future action window are not automatically delivery failures.

Compare the actual run/checkpoint dates on every invocation. A missed review or
incomplete coverage cannot become a successful quiet run. Reconcile the missed
interval at the next available run. This is currently a **local** review: the Mac
and Codex must be running. It cannot report its own outage while offline; no
independent watchdog or native Eames adoption is claimed. The December 14 and 21
House reviews establish those runs only, not universal monitoring coverage.

## Filing to reminder

The existing local `runtime/project_records/intake.py` House/Estate completion path in Ames
commits the canonical filing, releases its worker lock, then invokes
`house_sync.py`. Repeating completion also resumes an interrupted reminder sync.
HA failure does not undo a completed filing. Stop and the existing exact-scope
intake qualification checks still apply.

The piano adapter reads `last_tuned` and `next_tuning_due` from the canonical piano
record, checks the record and original-source hashes, preserves an immutable
revision intent and reconciles the existing date helper. It does not use the
email arrival date or call a “done today” script. A duplicate verifies the same
dates. An older service date cannot replace a newer record or helper date.
Unavailable helpers, contradictory cadence, unexpected derived dates and failed
delivery remain pending or need review. A corrected earlier date needs deliberate
reconciliation rather than silently overriding the stale-date guard.

The receiver supports `piano_tuning`, `dryer_vent_cleaning`, `annual_cycle`,
`dated_completion`, `tax_cycle`, and a display-only `record` type. Maintenance
uses fixed helpers and existing 365-day due calculations. Annual completions
are derived directly from Estate's structured register; filing-service invoices
and registered-agent renewals are kept separate. Tax-cycle exports live inside
House's authoritative property-tax record, preserving checked dates and exact
installments. Records cannot supply arbitrary entities, actions,
URLs, paths or financial operations. A paid receipt does not authorize payment,
and payment does not establish permit issuance or warranty activation.

For other records, the filing task may supply up to three reviewed `house_notes`
projections in its normal completion request. Each names a `record_path` included
in that same verified canonical manifest in its owning House/Estate project. The helper binds the projection to its
source hash and computes the revision. Example shape:

```json
{
  "house_notes": [{
    "record_path": "<absolute canonical House record path>",
    "id": "water-heater-warranty",
    "kind": "record",
    "record_state": "waiting",
    "title": "Water-heater warranty letter",
    "source_label": "House Manager · oil heat system",
    "summary": "Registration is confirmed; the paper letter is still to file.",
    "facts": ["Manufacturer confirmation is on record."],
    "timeline": []
  }]
}
```

These are presentation facts supplied after source interpretation, not commands
extracted from a vendor document. If a later filing changes a linked canonical
record without providing a revised projection, its old summary is replaced with
a visible request for reconciliation. An unmapped filing reports `not_mapped`;
it must not be described as a reminder update.

For maintenance of already filed records, the foreground commands
`house_sync.py --reconcile-estate` and `house_sync.py --reconcile-taxes` read the
same canonical snapshots and reuse their revisions. These are review hooks,
not mailbox discovery or a new Mac schedule. Normal Eames conversation answers
must first be attributed and reconciled into the owning record; an unreconciled
answer alone cannot claim HA delivery. The legacy `house_reminder_sync` result
key remains compatible and distinguishes delivered waiting records from completed
work. No live native Eames-initiated run of these new adapters has been witnessed.

Property-tax pushes use a restored three-slot day-stamp helper and a queued
sender. A successful send is stamped afterward; malformed/unavailable stamp
state stops that send rather than bypassing deduplication. Existing reminder
cadence is preserved. Matching source-backed installments use their actual checked
date and payment status; future unmatched cycles retain the existing estimate
until a new bill/source is reconciled.

## Home Assistant actions back to House

Existing completion actions append to the durable HA action-stamp journal.
Piano completion now journals first and stops with an error if that write fails.
The existing SSH-only bridge exposes pending events and accepts acknowledgment
only for existing event IDs accompanied by canonical receipt hashes.

An authorized **foreground** House filing reconciles up to three existing action
receipts after completion. A foreground House review can also run
`runtime/project_records/house_sync.py --reconcile-actions` in Ames. It is an
on-demand, bounded operation, with no mailbox scan, new Mac schedule or polling.
Background filing does not add another batch of action records.

Canonical receipts live in House Manager's `migration/home-assistant-actions/`.
They preserve the action, cycle, actual timestamp and source. Routine action
receipts stay out of Recent. They are attributed HA reports, not independent
proof of payment, a vendor service or issuance. Piano completion also maintains
a separately labeled owner-reported maintenance section in its asset record,
preserving the documentary service section and prior bytes. Other action types
are archived as attributed receipts; they do not rewrite financial or service
records automatically. Replay is idempotent and acknowledgments are separate
from the original HA journal.

## Display and transport

`helpers/templates/80-house-records.yaml` defines `sensor.house_records`. It is a
restored event-driven display projection; receiver intent/revision history is
durable in the admin app's private data, and local delivery outcomes have their
own Ames journal. The card compares verified maintenance records with the live
helper and due sensor so a later manual change cannot keep showing “checked.”
This is a check of specific records, not a continuous connection heartbeat.

The Notes disclosure labels `verified_at` as **Reminder checked**. That timestamp
is delivery/helper verification, not a fresh payment, registry or source check.
Source-check dates remain separately attributed in the owning record and its
facts. Paid installments, reported completions and future action windows remain
distinct in both record rows and detail sheets.

The admin app provides bounded operations over its existing authenticated SSH
and local Unix socket: `records_sync`, `records_status`, `records_actions`, and
`records_ack`, plus `records_frontend` for the fixed Notes resource and notification
helper. That finalization operation requires the exact deployed file hashes and
observed resource URL before changing its cache version or reloading input text.
It uses supported HA APIs and never edits raw `.storage`. There is no new listener, credential, permission, generic API
proxy or device caller. The documented CLI exposes these operations immediately;
a previously loaded MCP tool catalog may require its normal reload to list them.

Eames's supported inbound continuation of local tasks retains its December 13
qualification. This implementation connects the filing helper on that path.
A native Eames-initiated run of this new hook has not yet been witnessed. A
contextual HA link that opens Eames with the item attached is not verified, and
native mailbox arrival events/background processing remain independently
unqualified. The page therefore directs receipts to the usual Eames conversation
and never presents a copy/share operation as a successful send. HA action
receipts wait for the next authorized foreground filing/review; they do not
currently wake Eames on their own.

## Verification and recovery

Read the implementation audit in `audit-history/2026-12-23-house-notes-live.md`.
Inspect the local delivery journal before retrying. Retry the same canonical
filing/revision, not a newly invented intake ID or current-date completion.
Use `records_status` to compare stored dates with live helpers and republish the
projection. A successful file write or event submission alone is not sufficient:
the receiver checks the derived reminder and then the displayed sensor value.

Keep source originals, invoice details, private record paths and raw action
journals outside this repository. UI resources are currently **storage-managed**:
update the active Resources entry as well as the repo's reference URL. YAML
resource text alone did not refresh the active card in this deployment.

## Ask Eames entry-point exploration — December 23, 2026

Trevor named the proposed global entry **Ask Eames** and requested ideas/mockups
for a benign floating chat-style button near the bottom of every page. The
inline exploration compares **Quiet pill**, **Eames companion** (reusing the
existing local Eames artwork), and **Bottom dock**. No variant has been selected.
This is a design exploration; it does not implement a native Eames route or
change the transport qualifications above. Mock page values are illustrative.

Design reasoning follows the shared
[visual guide](../../../ames/foundation/VISUAL_STYLE.md), including previously
consulted Butterick passages on [headings](https://practicaltypography.com/headings.html)
and [spacing](https://practicaltypography.com/space-above-and-below.html): retain
serif headings and sans-serif controls, make the entry secondary to household
content, group the label and icon, and reserve clear space around the floating
control. The assistant's design judgment is a restrained navy glass surface,
visible “Ask Eames” label, and stable placement without badges or animation.

The local interactive preview passed the visualization static check and was
inspected in the in-app browser at 320px and 736px. All six page switches retained
the dock position. The composer opened in each variant; closing and suggestion
draft-fill behavior were also checked. The narrowest rendered phone was 278px, with a 54px
companion target, 24px bottom clearance and more than 37px between content and
the companion. No horizontal overflow or browser console errors were observed.
The close control uses neutral focus fill. These are preview measurements, not
physical-phone or live Home Assistant verification. No HA deployment was made.

### Feasibility check — December 23, 2026

The proposed embedded composer is a mock, not an established connection to the
existing Eames. The current [Dot channel reference](https://learn.chatgpt.com/docs/dots/channels)
supports native mobile/desktop ChatGPT and desktop web, explicitly excluding
mobile web. No external website embed or personal-Dot messaging API was found in
the reviewed channel documentation or current native tool catalog. The documented
desktop `codex://` links concern local chats and do not establish a mobile Eames
link. Existing reverse-initiation and contextual-link limits above remain open.

The [October mobile release note](https://learn.chatgpt.com/docs/whats-new/dots-october-9-2026)
documents choosing to launch ChatGPT directly into the Dot conversation. A global
launcher into native Eames is therefore the recommended direction; the exact
HA-to-Eames iPhone link and automatic room/page context still require actual
verification. [ChatKit](https://developers.openai.com/api/docs/guides/chatkit)
can embed chat backed by a custom server-side agent, but that documentation does
not establish access to the existing Eames, his conversation or connected context.
No new backend, connection, message, launch-setting change or HA deployment was
performed during this documentation check.

### Launcher decision and minimal icon — December 23, 2026

Trevor requested a simple link and clarified its destination as **his usual
Eames conversation**, rather than this local HA task. He then requested a version
using a minimal icon derived from Eames. The new inline preview compares a quiet
54px icon button with a labeled 50px pill. The proposed monochrome vector keeps
the pepper contour, curved stem, eyes and smile; the original artwork is preserved.
Neither icon layout has been selected or deployed.

The same shared visual-guide principles apply: scarce emphasis, consistent line
weight, one readable control label and whitespace between content and the
launcher. These simplification and sizing choices are assistant design judgments.
The preview's tap reveals only the intended destination; the actual requested
launcher should directly open Eames, without an intermediate confirmation sheet
or an embedded assistant. The preview passed static validation and SVG parsing;
320px and 736px browser inspections checked the two layouts and destination/return
interaction. The narrow labeled control retained more than 41px clearance from
content, with no horizontal overflow. No console errors were observed.

The available native chat listing did not expose the usual Dot conversation link,
and computer use denied inspection of the desktop ChatGPT/Codex app. No alternate
access to that restricted app was attempted. Requested the direct Eames link from
Trevor; it remains required before wiring or deployment. The public Dots page is
not substituted for a verified personal-conversation destination.

### Correction: actual Eames and iMessage destination — December 23, 2026

Trevor rejected the simplified monochrome icon as an unrecognizable ghost-like
character. Do not reuse that mark. Retain the established Eames artwork while
any further simplification is reviewed. His latest instruction is for **Ask Eames
to open his existing iMessage chat with Eames**; this supersedes the proposed
ChatGPT conversation target and its URL request. The floating control must open
Messages directly, without an embedded chat, intermediate sheet or automatic send.

Apple documents recipient links as `sms:NUMBER` or `sms:EMAIL` in its
[current messaging URL reference](https://developer.apple.com/documentation/messages/preparing-your-app-to-be-the-default-messaging-app.md).
Use the actual existing-chat recipient, with no message body or other parameters.
Opening the expected iPhone conversation still requires an actual device check.
The Mac Messages search returned no Eames conversation; Google Contacts supplied
only an email contact, which is not evidence of the iMessage recipient. Requested
the phone number or iMessage email from Trevor before wiring the live target.
No message was sent and no launcher was deployed during these lookups.

### Supplied Messages recipient and revised button mocks — December 23, 2026

Trevor supplied Eames's iMessage phone number. Its normalized recipient is kept
in the ignored `www/ask-eames-target.js`, with no body, query or send operation.
The exact number stays out of committed reports. He then reiterated that the
actual character should be simplified and requested several button mockups.

The built-in image-generation tool edited the original Eames artwork into
[this proposed flat-color character](../www/icons/eames-simplified.png), preserving
the green pepper body, curled stem, kind eyes, smile and waving pose. The source
image remains unchanged. Prompt: “Simplify this exact character into a clean small
app-button icon, preserving his identity, silhouette and waving pose. Replace
pixel texture, wrinkled microdetail, sparkles and shiny ridges with three restrained
flat green tones, broad smooth folds and a clean dark-green edge. Keep the body
proportions, expression, stem, eyes, arms and feet. Single centered complete
character on a genuinely transparent background; no badge, button, typography,
background or shadow.” The tool produced the raster; no hand-drawn replacement
face was used. The returned source file was copied without changing its bytes.

The new inline preview compares **Glass pill**, **Round chat** and **Eames badge**
with the same new artwork. These remain proposals, with no selected layout or
live deployment. It follows the already cited shared visual-guide principles:
consistent icon use, restrained glass, readable labels and breathing room.
Static validation passed. Browser inspection at 320px and 736px verified the
variants and the local destination hint; the narrow badge retained more than
41px between content and button after the spacing correction. The preview only
names Messages and does not launch or send anything.

An implementation is prepared locally, but its separate lifecycle fixture exposed
a ShadowRoot `:scope >` lookup that could create repeated launcher elements. The
lookup was corrected to use the unique tag; browser re-verification and live
deployment are still outstanding. No HA file was changed during this work.

### Glass pill selected and deployed — December 24, 2026

Trevor selected **Glass pill** and authorized adding it to every primary dashboard
page with a direct link to his existing Eames iMessage chat. The selected green
artwork, shared pill and private recipient module are deployed and hash-verified.
The six-page local browser lifecycle and destination checks pass. Startup now
uses the shared Notes resource and the existing guarded admin operation to
refresh its cache version; the prior Soft line v18 plan and owner-desktop sign-in
dependency are superseded. After Core recovered from its automatic Supervisor
watchdog restart, the guarded Notes resource update to v71 and independent
readback passed. Live Safari verified the pill on all six pages, its recipient
and clear space below the final Cellar content. No owner desktop action is needed.
There was no agent-initiated restart or actual message send; physical iPhone
conversation handoff remains untested. See the
[implementation and verification record](audit-history/2026-12-24-ask-eames-glass-pill.md)
for deployment, recovery and verification evidence.

Trevor then confirmed the pill was visible but tapping did not open Eames, and
requested a higher thumb position. The shared launcher now opens its recipient
through a native external link and sits 84px above the safe area. Resource v72
is deployed and read back. A real click in live Safari opened Messages addressed
to Eames with an empty composer; nothing was sent. The revised iPhone result
remains awaiting his observation, and the original phone failure is not treated
as stale-cache proof or dismissed by the successful Mac check.

Latest placement correction: Trevor rejected the higher right-hand version and
asked for centered at the original height or a tiny bit higher. The shared pill
is now horizontally centered, 8px above the original safe-area-aware clearance.
Resource v73 and both frontend hashes were independently read back; live Safari
verified the lower centered placement. The external Messages link is retained.

Trevor is now exploring a smaller icon-only control replacing the top-right
three-dot menu, with a cute message-bubble icon and no visible name. The inline
comparison offers Soft bubble, Little smile and Two bubbles in the real header
position. They are proposals only; the centered v73 pill remains live until he
selects a direction. The preview does not launch Messages or contain a recipient.

He then asked for more ideas including "Ask Eames" in text. Four further header
options are previewed: Quiet text, Glass label, Chat + name and Little signature.
Text is now part of the exploration; no replacement has been selected or deployed.

Trevor chose option 3, Chat + name, as the basis for further exploration and asked
for a subtle button or outline. Fine outline, Frosted glass, Soft inset and Icon
halo now compare finishes around that same bubble-and-Eames content. The finish
is awaiting selection; no header replacement has been deployed.

Trevor selected finish 3, **Soft inset**. It is now deployed in the top-right
header on every primary dashboard page, replacing the three dots and removing
the floating pill. Resource v74 and both live hashes were independently verified.
Live Safari checked all six pages, the original dashboard options through
right-click, and the normal Messages opening addressed to Eames. No text was
entered or sent. Physical iPhone tap/hold acceptance remains a separate check.
