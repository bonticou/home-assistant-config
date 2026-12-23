# Desk notes as a living record

## Direction and prior evidence

Trevor identified Wyoming as an example of HA's old manual-confirmation model
and directed synchronization with House Manager and his Eames conversations.
He confirmed, “Yes a living record,” and asked to be told about material
questions or difficulties. This authorizes the bounded source/reminder setup;
it does not authorize payments, filings, new discovery schedules or unrelated
device actions.

The [earlier diagnosis](2026-12-23-wyoming-record-reminder-divergence.md),
[House notes deployment](2026-12-23-house-notes-live.md), notification reliability
patterns and historical HTTP-stall runbook informed the work. Estate's checked
register already closed the Wyoming 2027 cycle on December 15. House's checked
property-tax record already held installment payment status and a February 1,
2027 school-tax deadline. Their source checks were reused, not refreshed by this
HA work. Original documents and private identifiers remain in their owning projects.

## Findings and implementation

1. The House-only post-filing hook omitted Estate compliance. It now runs after
   committed House or Estate completion, with network work outside the intake
   lock and separate pending/verified HA delivery. Repeated completion and
   bounded existing-record review reuse the same source revision.
2. Named annual completion must carry the due-year and actual source date.
   Fixed Wyoming/Delaware adapters close only that cycle and verify its successor.
   Owner-reported completion can stop duplicate demands while evidence remains
   waiting, without inventing a payment date. The named 2027 New York statement,
   Northwest review and garden-planning tasks have separate fixed targets.
3. Property-tax reminders now consume an exact-cycle export maintained in the
   same owning House record. Matching source status controls timeline visibility
   and the sender guard; checked due dates override calendar estimates. Paid
   installments do not suppress future years. Linked installments no longer ask
   for a second Paid tap; their details and push copy direct updates to Eames.
4. The property-tax sender now queues work and uses restored daily stamps in
   one bounded text helper. Unknown/empty is initialized only for the loaded,
   typed helper; malformed or unavailable state blocks the send. It stamps only
   after notification delivery returns. No test push was sent.
5. The fixed record-frontend operation supports exact-hash-guarded helper reload
   and Notes resource version updates through supported HA APIs. It cannot
   accept arbitrary URLs, services or entities and does not edit raw `.storage`.
   This allowed completion when fresh Safari local and Remote UI pages stalled.

No listener, credential or permission changed. There was no Core restart,
payment, state filing, new mailbox scan or new schedule. The only phone operation
was clearing the already-completed Wyoming reminder through its existing fixed
clear script. Unrelated repository/live edits were retained through scoped merges.

## Live results and deployment

- Wyoming: completed cycle `2027`, source date `2026-12-15` (date-only; midnight
  is HA storage precision), next deadline `2028-01-01`. Replay did not advance it.
- The live timeline no longer contains the Wyoming 2027 demand.
- The school-tax item is Upcoming on `2027-02-01`. The paid September school
  and town/county 2026 installments are absent. Future unmatched 2027 installments
  remain; they were not marked paid or represented as newly source-verified bills.
- Existing piano date/reminder remained unchanged and verified. Alarm issuance,
  water-heater letter and existing Delaware evidence reconciliation remain waiting.
- The notification helper is loaded with max 255 and has no invented prior-send
  stamp. Active Notes resource registration is version 55, checked through HA.

| Deployment | Outcome |
| --- | --- |
| `eac6b2b0c6d24761999abdd6755c33f1` | Six scoped files, real config validation, script/template reloads completed |
| `cc5b4910e9c3449182575721389743cc` | Daily-stamp validation and resource reference, config valid, script reload completed |

The admin app is 0.2.7. Source backups preceded updates; final code/source hashes
were checked. The new helper loaded via `input_text.reload`, without resetting
the verified Wyoming cycle. All six final deployed file hashes match their
reviewed candidates. Core/API 2026.12.3 reports configuration access and no
pending deployment recovery. Foreground Estate and tax replay receipts are
verified independently of canonical filing and native result delivery.

## Checks and evidence limits

Seventy-six relevant Python tests passed: receiver/cycle/replay guards, source
bindings, actual tax timeline/date/sender templates, admin scope/recovery and
existing intake behavior. The frontend rendering/drift harness passed. YAML
parsing, Estate register validation, 183-reference device inventory coverage and
diff checks passed. Device/Recorder inventories were maintained; Recorder was
regenerated without a database copy, so row/frequency measurements remain absent.
Existing Environment/record-projection documentation was preserved after regeneration.

The required Ames maintenance check ran once and retained its existing unrelated
Somm December 18 missed-hour finding. Its coverage does not certify all HA or
native execution. An unrelated source-protection fixture result was retained
privately and was not used as acceptance evidence for this change.

The source manifest, exact replays, frontend finalization, local runtime hashes
and readbacks are retained in the existing private House-notes qualification
area. Public reports omit originals, invoice details, private URLs and raw logs.

## Remaining coverage

- Native Eames initiation/adoption of the new adapters has not been witnessed.
  The current Setup capability review found no addressable outbound Eames route
  and native app inspection was blocked. Do not retry the known failed identifier,
  use a retired relay or imply automatic conversation/mailbox events are enabled.
  The next supported Eames-originated record update must verify source saving,
  HA follow-through and actual native result reading in the same task.
- Fresh Safari local and Remote UI loads stalled while admin APIs remained
  healthy. Served data, resource registration and the rendering harness are
  verified; final connected-browser/physical-phone visual QA remains open.
  Existing hierarchy and styling were retained under the shared visual guide;
  no new layout or focus treatment was introduced.
- Personal document expirations, parking and some Robison/wine reminders remain
  unmapped. The [handoff contract](../house-records-handoff.md) lists actual scope;
  they are not labeled source-linked. Future bills and other corrections must
  update their canonical facts/export before a scoped mapping is applied.
- Natural scheduled phone delivery and the first real use of each additional
  completion adapter remain unobserved. No real alert or device action was fired
  merely to manufacture test evidence.
