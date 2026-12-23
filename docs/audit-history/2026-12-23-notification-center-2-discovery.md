# Notification Center 2.0 — discovery and proposed direction

## Request and recommendation

Trevor supplied four phone screenshots and asked for a deep understanding of the
page's purpose, sources and House Manager relationship before redesign. This is
a discovery/design brief, not approval or implementation of revised reminder
rules, sync, payments, vendor contact or a new dashboard.

Recommendation: make the page a concise household action view. Answer what needs
attention now, what can be handled soon, what is waiting on someone else, and
where the supporting record lives. Preserve a full future timeline behind an
intentional expansion. Separate operational warnings from maintenance/admin work
without forcing users into different apps to understand the next action.

## Evidence and scope

Read current project/shared instructions, operations map, visual guide, notice
surface rules, July due-boundary audit, action-stamp ledger, current local code,
and live admin readbacks of configuration.yaml, scripts.yaml and the notice card.
Read House Manager's instructions, STATUS, README, command center, follow-up review,
watchlist, piano record, garbage handoff and selected property-tax evidence.
House Manager route is local-records with no specialist thread ID; this was direct
source review, not a separate specialist opinion. No mailbox discovery performed.

Live hashes at review:

- configuration.yaml: c3dc74eb95415303c8c52782a932c5d456b35a067c5c40ac20bd09e119ec0437
- scripts.yaml: e93518910633b3b5396700e63194495135438c2cb86d9e9b631241d30b46e895
- www/house-notices-card.js: 86b74bd8c89bea61aa5ea41fda77220361bbc57509a0fb63672bc614213c0f98

These are file readbacks, not a fresh entity-state/trace audit. Screenshots supply
observed phone output. No full financial/legal deadline revalidation, live outbox
count, receiver acknowledgment, or rendered 2.0 prototype was performed.

## Current architecture

HA sensor inputs, date helpers and Jinja rules assemble house_notice_timeline.
The card reads its items, sorts by date, filters attention and a 365-day Upcoming
window, and renders actions pointing to canonical scripts. It also reads the
14-day house_notice_history event feed. That feed excludes routine completion
and snooze receipts unless explicitly opted in; empty Recent is not evidence
that the house had no events or that every notification was delivered.

| Family | Current source | Appropriate owner / treatment |
| --- | --- | --- |
| Water, Ting, away security, environment, batteries, wine conditions | HA sensors and alert logic | HA owns current operational condition; selected sustained issues may become reviewed House Manager follow-ups |
| Coffee, filters, cleaning | HA last-done helpers and recurrence; manuals/care evidence | Operational completion in HA; durable equipment/service context in House Manager |
| Piano, dryer vent, Robison, wine warranty | Imported/documented facts plus HA date calculations | House Manager owns source/service facts; HA is a derived reminder view |
| Garbage | Source-backed route/calendar handoff | Preserve actual exception dates and source coverage; don't extend a dated calendar by assumption |
| Property taxes | HA annual formulas/helpers; separate House Manager bill/portal records | House Manager owns documented bill/payment evidence; Tax retains tax treatment |
| LLC filings, passports, parking, renewals | HA helpers and individual deadline rules | Keep actual domain owner per item; don't move all personal/business facts into House Manager |
| Recent | Recorded HA notice events | Useful history, not the canonical service ledger or complete delivery proof |

House Manager already has selected active/waiting items and a sparse weekly
review. Its command center is a view over category records, not another task DB.
Do not clone all workstreams or historical next_action fields into HA, nor add a
duplicate review schedule. Existing records intake remains independently scoped.

## Findings ranked by effect on 2.0

1. **Confirmed source divergence:** screenshot shows School tax January 2027 due
   January 29. Live YAML calculates the last weekday, moving a Sunday backward.
   House Manager's property-tax record preserves the printed January 31 date and
   a December 20 portal check giving February 1. This is a conflict between a
   computed HA date and source-backed recorded evidence, not a newly performed
   portal/legal verification. Real deadline and an earlier personal target must
   be separate fields. No deadline was changed during discovery.
2. **Confirmed action-window mismatch:** live card's isAttentionItem accepts
   active items or due items with date today/past. Row/expanded completion actions
   use that same gate. The current project rule and operations map instead call
   for open action windows, even before deadline. The July audit deliberately
   installed the older behavior; the detail-surface guide still documents it.
   Reconcile policy deliberately rather than blindly undoing the prior fix.
3. **Completion is not proven reconciliation:** general ledger writes pending
   events; documentation explicitly leaves later House Manager sync separate.
   Eight generic stamp calls exist in live scripts. Property tax has a different
   path: helper changes first, logging uses continue_on_error, then notification
   clears. Thus a cleared reminder does not establish a saved canonical record.
   Local tax logger searches older hyphenated House Manager paths (or an explicit
   directory/environment override), falling back to an outbox. Runtime override,
   live files, pending events and ingestion acknowledgments remain unverified.
4. **Environment explanation lacks specificity:** live item aggregates room
   labels and repeats them in details; its static after-action/tracking copy is
   basement-humidity-specific even when only low temperatures are active. Its
   date is now_stamp, not a durable episode start. Low-temperature templates use
   a fixed below-60F condition for 45 minutes with 15-minute clearing delay;
   those templates themselves do not account for occupancy/vacation targets.
   This does not establish a false alert without current mode/setpoint evidence.
   The Kitchen alert reads main_floor_temperature, whereas the redesigned room
   view uses the dedicated kitchen source. Reconcile labels/source intent first.
   User-visible Bedroom should become Master; keep entity IDs stable.
5. **Some timeline entries are calendar hints, not tracked tasks:** Robison tune-up
   is always upcoming and rolls its March date forward after passing; it points
   at the price-check helper. Do not visually imply overdue/completed service
   tracking that isn't present. Review the underlying lifecycle before redesign.
6. **Visual cost exceeds information:** large emoji discs, pills on every row,
   repeated dates/descriptions, nested expansion followed by another Details
   action, generic Home destinations, and an empty Recent panel consume space.
   Expanding Upcoming exposes the whole year at equal prominence. The user's
   screenshots support this composition finding; no new phone QA was claimed.

## Proposed product structure

- **Now:** actionable operational exceptions with a specific location, measured
  condition, duration and useful next action. Severity before calendar sorting.
- **Next:** open work and near-term dates, grouped This week / This month. An
  action's readiness and deadline remain separate. Keep a quiet year-view link.
- **Waiting:** selected House Manager follow-ups with who/what is awaited and the
  next evidence/check trigger. Paid, submitted, posted, installed and accepted
  remain distinct; no generic Done that collapses those meanings.
- **History:** a compact secondary entry for meaningful changes. No empty card
  occupying the main view; routine receipts belong within the relevant item.

These are proposed sections, not four equal boxed cards. Use understated rows,
aligned dates, small selective icons/dots, short concrete titles and one line of
useful context. A row opens its designed detail directly; mutation remains on a
clearly labeled control with confirmation where appropriate. Preserve existing
Baskerville/sans roles, Master naming and neutral/underline keyboard focus.
Apply shared visual guide principles of information-first structure, scarce
emphasis and grouping through space; retain previous checked source guidance.
No new font selection or extra navigation tile is needed to solve this.

## Proposed House Manager contract

A selected reminder carries stable item ID, owning record/reference, source
revision and verified-at date, cycle ID, real deadline, optional personal target,
action-opens date, lifecycle state, next action and evidence requirements. UI
copy is derived from these facts. Selected HA guardrails remain HA-owned.

Source to HA: publish only reviewed, authorized reminder facts into the HA-owned
implementation. Do not make House Manager generate HA code or mirror inventories.
HA to source: durable completion event with event ID/cycle/action/actor/time and
any evidence reference; acknowledge only after canonical reconciliation. Retry
must be idempotent. An offline or failed receiver must not lose an action or
claim it was filed. Owner-reported payment is not independently verified posting.
Review is required before a sensor incident becomes a canonical project/task.
This is a proposed bridge, not an already working automatic integration.

## Implementation sequence and acceptance

1. Build a bounded per-item ownership/lifecycle map and reconcile the identified
   deadline, source and policy mismatches before altering rules.
2. Prototype the main view plus one live exception, one recurring care item and
   one source-backed deadline/waiting item. Include quiet, actionable, overdue,
   snoozed, waiting, missing-source and offline states using labeled sample data.
3. Implement presentation against the agreed data contract; migrate reminders
   in small groups, preserving canonical actions, durable cycles and push rules.
4. Qualify any record bridge separately; no background schedule is implied.

Regression checks: future action window appears without changing due date;
current-cycle completion does not hide next cycle; duplicate taps/replayed events
are idempotent; record-write failure is visible and retryable; submission doesn't
become posting; stale/unavailable readings don't become healthy; observed episode
start remains stable; snooze doesn't disable safety monitoring; long titles,
Master labels and accessible focus work on phone; expanded year remains available;
existing tax/House Manager reviews aren't duplicated; valid and expired source
calendars stay distinguishable. Use real iPhone rendering/touch verification.

## Disposition

Read-only research complete for this initial design brief. No live files,
helpers, automations, reminder dates, payments, records facts or schedules changed.
The next artifact should be a source-aware prototype, not a cosmetic reskin.

## Continued design — conversation as an entry point

Trevor endorsed continued discovery/prototyping and explained that many updates
arrive by texting Eames or sending a record. Treat that as a primary interaction,
not an add-on upload button. Preserve these two symmetric paths:

- From a reminder: open its context, Tell Eames, supply a short update or source.
- From the existing Eames conversation: send a record naturally; reconcile it to
  the existing item/cycle, file it, then update the derived reminder without a
  second user completion tap.

A contextual handoff needs stable item/cycle identity, canonical owner/reference,
source revision and last verified context, user's exact words and source attachment
references. Carry minimal relevant context, not whole household records. Preserve
source bytes, provenance, review requirements and current task identity. Don't
ask Trevor to choose a repository or remember which project owns a bill.

Proposed user-visible progression: draft / sent / needs clarification / recorded.
A delivery acknowledgment alone must not produce recorded, paid or complete.
A saved record can still leave a step waiting: alarm payment versus issuance,
water-heater packet delivery versus manufacturer activation, installed carpet
versus inspection/payment posting. Keep acknowledgment information within item
history; avoid a new noisy global receipt feed. A generic 'Tell Eames something'
entry should accept a new issue without forcing a premature category selection.
Simple recurring chores retain direct canonical completion where appropriate.

Read current Eames capability register, intake contract and Dot bridge. Official
[computer/app guidance](https://learn.chatgpt.com/docs/dots/computers-and-apps)
and [task/context guidance](https://learn.chatgpt.com/docs/dots/tasks-and-memory)
confirm separation of messaging, connected-computer access and selected task
context. Neither those pages nor checked project evidence establishes a supported
HA phone deep link carrying an item/attachment to Eames, or a returned completion
acknowledgment to HA. No direct outbound messaging or attachment API was qualified
here. No test message sent, no new transport, recurring job or automatic intake
activated. The first bridge qualification must use one explicit real item and
verify exact destination/context, source receipt, canonical filing, HA readback,
replay/idempotency and offline recovery. A copy/share draft is an interim option,
not equivalent to a verified one-tap conversation route.

Created an in-conversation interactive design study with an abbreviated attention
view, waiting examples, look-ahead view, contextual record/history, and Tell Eames
draft composer. It uses recorded examples, not live states. The draft can be
previewed/copied only; it never sends, marks done, uploads or mutates the house.
The theme retains navy, warm restrained accents and existing serif/sans roles.
Butterick's [headings](https://practicaltypography.com/headings.html) and
[spacing](https://practicaltypography.com/space-above-and-below.html) were read:
use fewer heading levels and grouping space rather than repeated card borders,
pills and emoji discs. This informs structure; it is not expert endorsement of
these exact measurements. Existing project font roles remain controlling.

Validation: literal fragment readback, inline JS syntax, eight example identities,
no network/HA mutation calls and standalone wrapper generation passed. In-app
browser creation failed with 'Browser is not available: iab'; visual rendering,
phone-width layout and touch interaction remain unverified. No claim of rendered
QA or working Eames integration. Preview server stopped after the failed check.
The prototype lives in this conversation's visualization directory and is not a
new live dashboard, canonical record store or deployed asset.

## Prototype evaluation requested by Trevor

Judgment: worthwhile direction and source discovery, but the current prototype
is not ready to implement as the final experience. It reduces decoration while
still carrying too much user work and too little demonstrated closure.

Rendered the existing standalone wrapper in native Safari and inspected the main
view, alarm detail, Tell Eames composer and prepared message. Entered synthetic
local-only review text ('The permit arrived.') to exercise message preview;
this is test input, NOT a statement from Trevor or new house evidence. Nothing
was sent/copied/filed or marked done. Closed only the newly opened preview tab.
This supersedes the earlier absence of all rendered checks; physical iPhone,
320/390px layout, touch and actual HA shell remain unverified.

Keep: quiet navy/type hierarchy, compact rows, dates at the right, actual-deadline
versus readiness separation, and distinct completed/payment/waiting facts.

Revise before implementation:

- Tell Eames adds item -> composer -> preview -> copy -> switch/paste steps.
  It must earn its place by carrying context with less friction than ordinary
  texting. Receiving an unsolicited receipt in the existing Eames conversation
  and reflecting the recorded outcome may provide more value than outbound HA
  composition. Don't make the unresolved deep-link route a prerequisite for all
  useful integration; qualify inbound-to-record-to-HA separately.
- The concept hides every item's useful action behind the same Tell Eames
  button. A water backflush needs simple completion, an operational alert needs
  readings/context/appropriate control, and a document issue needs conversation.
  The case-specific prompt fields are currently unused; produced context is
  generic text and lacks stable record/cycle IDs and source revision.
- 'In hand' implies ownership/follow-through that has not been established for
  every example. An unknown confirmation is not proof a third party is working
  on it. Show who/what is awaited and an evidenced next check when available;
  absent that, say status not yet checked. Keep passive waiting secondary.
- Six example rows already fill a long narrow surface. Large section gaps and
  explanatory introduction spend space without improving decisions. Prototype
  omits the real HA header/navigation, so phone scrolling cost is understated.
- Product copy contains design notes and implementation concerns ('existing
  reminder', 'source-backed date to reconcile', 'activation unverified'). The
  interface should state the user-relevant fact and next step; source conflicts
  need a specific, understandable status rather than design commentary.
- 'Cooler than usual' is unsupported by a historical baseline. Fixed threshold
  alerts need current readings, heating mode/target and observed duration before
  presenting urgency. Do not infer safety or suppress alerts from a mockup.
- The Eames draft repeats a large context paragraph. Details should summarize
  evidence cleanly; context can travel without requiring the user to reread it.
- No visible receipt attachment, acknowledgment, clarification, record-updated,
  cycle-advanced or retry/offline states are demonstrated. No direct canonical
  record link is functional. Draft is lost on reopening compose; history and
  browser-back behavior/focus restoration need design work before implementation.
- 'For your attention' makes the entire page feel like work; test a simpler page
  label and distinguish what needs Trevor from what the system tracks quietly.

Next proof: a single representative closed-loop scenario, starting either with
an existing reminder or an ordinary Eames receipt, with one canonical record and
its derived HA view. Explicitly demonstrate no duplicate completion, no false
payment/issuance equivalence, clear pending versus recorded outcome, and recovery
when either side is unavailable. In parallel, revise the interface around direct
chores, meaningful exceptions and quiet follow-through; do not add more visual
variants to compensate for unresolved behavior. No live changes during review.

## Real service reconciliation and second design study

Trevor asked to work the full flow through a real example, improve the page,
and include Eames's established appearance and some personality. Used the
already completed Steinway intake as the source-backed example, not a new
service or a fictitious incoming Eames message.

House Manager's piano asset, service ledger and original intake receipt agree:
September 11 service; original invoice received October 21; owner confirmed paid
and said “Yes. At least annually.” Payment date/method remain unspecified.
The service date is supported by the booked appointment and owner confirmation;
the invoice handwriting alone is uncertain. Original photo and email checksums
still match the intake record. Exactly one matching service ledger entry exists.
No original or canonical House Manager fact was changed during this review.

Fresh live administrative MCP reads of configuration and scripts confirm the
last-tuned helper has no stale `initial` override. The ordinary Done script still
stamps the current day: it is the wrong path for replaying this older invoice.
Fresh authenticated HA States UI readback showed:

| Entity | Observed state |
| --- | --- |
| `input_datetime.piano_last_tuned` | `2026-09-11` |
| `sensor.piano_next_tuning_due` | `2027-09-11` |
| `binary_sensor.piano_tuning_due` | `off` |
| `sensor.piano_care_status` | `Current` |
| `input_boolean.piano_care_enabled` | `on` |

The current Home view has no piano pill. Expanded live Notification Center
Upcoming explicitly shows “Due Sep 11, 2027 · based on Sep 11, 2026 tuning.”
The correct reconciliation result is no change. Did not call Done, set a helper,
create a second ledger entry, refile originals, reload, send a push or contact
Eames/vendor. Earlier implementation evidence remains in the
[October 21 piano audit](2026-10-21-piano-service-reminder.md).

This proves source/canonical/live/UI agreement for a real historically completed
manual flow. It does not prove a newly received native Eames attachment,
automatic matching, delivery acknowledgment, retry, crash recovery or automated
idempotent replay. The no-change conclusion is a comparison, not a re-ingestion
test. Those transport and recovery tests remain implementation gates.

The second in-conversation study is `house-notes-v2.html`, in this thread's
visualization directory. It is a preview, not a deployed HA resource. Main view:
existing house chrome, compact immediate actions, three near dates, quiet access
to waiting confirmations and the remaining calendar. The annual report can be
visible when ready before its due date; this is proposed presentation and does
not claim the live early-action-window defect is fixed. The school-tax source
conflict stays visibly unresolved instead of inventing a deadline.

“With Eames” opens the actual piano record, owner clarification, source context
and verified outcome. Eames's displayed words are proposed microcopy, explicitly
identified as such. The actual transparent shishito librarian artwork from Som's
maintained Melate assets is reused, with a small display-size derivative; no new
character, patched-on props or source-art overwrite. His landing-page presence
is small and useful, not a recurring completion banner or new Home piano pill.
The full invoice and financial details remain in their canonical private owner.

The study also demonstrates a direct water-backflush confirmation and undo,
without any live action or message. Optional receipt-outcome controls distinguish
recorded, one clarification, reminder pending and duplicate receipt. Historical
clarification state does not simultaneously show payment as confirmed. No generic
copy/paste composer or simulated successful send is presented.

Design reasoning follows the shared visual guide and the previously checked
Butterick passages: one editorial heading role; system sans for tasks, dates and
controls; scarce muted accent; aligned metadata; grouping by space with fewer
containers. These dimensions and the character placement are design judgments,
not prescriptions attributed to an expert. Calendar grouping preserves dates
without keeping a full year expanded on the landing page.

Validation: fragment size below 1 MiB, unique element IDs, all local navigation
targets and referenced element IDs resolved, inline JavaScript syntax passed,
no network/HA-write/clipboard calls. Rendered in native Safari at 390px and
320px widths, checking the main page, Eames record and wrapping; also exercised
record history, direct chore confirmation, local completion/undo, navigation,
calendar expansion and restored preview state. Source image renders with its
transparent background. Closed only the review's own browser tabs. This is
phone-width desktop rendering, not physical iPhone/touch or actual deployed HA
visual validation. Optional host-only outcome controls were not available in
the standalone Safari wrapper; their rendered interactive behavior remains
unverified. No production change or automatic bridge activation occurred.

Next implementation proof remains a genuinely received item with stable
source/service/cycle identity and source revision, followed by canonical filing,
scoped HA update and readback. Test duplicate arrival without advancing dates;
late-arriving historical service without stamping today; source correction
versus duplicate; canonical saved / HA offline; delivery acknowledged / record
not saved; restart retry; and payment versus permit/warranty issuance. A record
may be saved before its reminder is verified, so retain that distinction in both
machine state and the user-facing acknowledgment.
