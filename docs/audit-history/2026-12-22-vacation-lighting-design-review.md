# Vacation lighting: quieter controls and behavior review

December 22, 2026. **Night plan selected and deployed.** The initial proposal
review is retained below; the implementation section records the later decision
and verified rollout.

Trevor supplied the existing Vacation popup screenshot, called it too busy, and
requested several mockups rooted in the existing automations, purpose and first
principles, including functional suggestions and useful questions. The assistant
recommends **Quiet summary**: separate enabled mode from current routine, state
what comes next, and disclose the plan and room scope on request. **Night plan**
and **Rooms first** explore different information priorities.

## Evidence and scope

Reviewed the operations map and audit index; June 21 vacation-return/Wynn and
exterior-cleanup history; October 18 Office and overnight foyer changes; and
December 22 status/notification decisions. Read current repository scripts,
templates, automation definitions, lighting exclusions and popup. MCP read-only
file reads independently confirmed the relevant live implementation. No mode,
device, notification, reload, deployment or configuration setting was changed.

Live files at inspection:

| File | SHA-256 |
| --- | --- |
| `scripts.yaml` | `f05a2e39d6d911b801202a109f54cf318d4c2fe2421380ce6d99bca8b8c35ab3` |
| `configuration.yaml` | `5b24dd7db9844f9e2a11666adce14a458444d0cd92b97ef233d9df96e40f7acc` |
| `automations/10-lighting-security.yaml` | `6cfa41db717b88256a59f71db34a87bed0765381a290074e7d6289fc72386b89` |
| `dashboards/calm_mobile.yaml` | `ed51baa50a73e558255a66763f8660da815a72a93749f37d147bbea5b5664879` |
| `helpers/household_lighting.yaml` | `0825a1ccff87a2e13fde839d48694476507a9268eed2a02b766f8901d3ac2679` |

The worktree contained extensive unrelated changes before this assignment. Live
and repository versions are not interchangeable. For example, the repository's
return automation includes an additional Tempest darkness check that the live
return definition read today does not contain. This review does not deploy or
adjudicate that independent work.

## Existing behavior

| Routine | Admission and behavior |
| --- | --- |
| Evening activity | After noon, descending sun at or below 10 degrees, before 9:30 pm. Office main/uplights, three family main lights and great-room uplights, foyer chandelier, mudroom main/nook, Wynn chandelier/ceiling, yard/deck/patio and exterior mudroom stairs. |
| Late taper | Same evening window from 9:30 to 11:45 pm. Dimmer targets taper with the clock; uplight switches remain on. Wynn's two lights reach 1%. |
| Quiet period | The main simulated lights turn off. Foyer remains at 20% while the sun is below the horizon; exterior mudroom stairs defer to the door-light schedule. Other independent scheduled lights can remain on. |
| Dawn activity | Rising sun from -14 to +4 degrees; common rooms/exterior return, Wynn's room stays off. Most calculated dimmer targets **increase** through this window, then turn off with an eight-second transition. |
| Refresh | Five-minute sync, HA startup, mode activation and window state/attribute updates call the apply script while vacation is enabled. |
| Starting | Enables mode, clears selected lighting holds/guest override, switches off selected normal lights, then applies the current window. This is more than a passive toggle. |
| Ending | Clears simulation loads and hands foyer back to its normal schedule. Automatic ending occurs on Trevor/Casey person-home transitions, followed by the normal Evening script if the live return conditions admit it. Manual ending calls the cleanup script directly; it does not call the automatic return's Evening handoff. |

Brightness and Wynn bedtime timing vary deterministically by date. Most other
room actions occur together, rather than as independent randomized occupancy
events. No new security effectiveness claim follows from this lighting behavior.

Current user decisions remain controlling: retain the selected subtle Home
status row; retain vacation start/window status pushes; exempt only the
phase-appropriate intentionally simulated loads from away-light nags. Preserve
unrelated lighting, entry security, faults and explicit whole-house actions.
There is no guest/housekeeper pause condition in the vacation apply/sync path.
The separate House guests control is described elsewhere as motion-alert-only;
do not silently repurpose it.

## Findings and proposed choices

1. **Information hierarchy is the primary problem.** The popup repeats mode,
   technical status and generic explanation, then gives stopping an outsized
   treatment. Show mode enabled, current routine and next transition; keep the
   secondary plan expandable and the exit a labeled action with confirmation.
2. **Make status truthful.** An enabled mode does not mean lights are currently
   on. Drop raw sun elevation from routine controls. The current `detail_phase`
   fallback labels all rising-sun off-window time daylight and all descending
   off-window time night, so neither label alone establishes actual day/night.
   A future implementation should derive daytime/overnight from actual daylight
   and active window conditions; unknown data must remain explicit. The mockups
   demonstrate example states, not measured device success.
3. **Correct the plan wording.** The routine can begin before sunset. The dawn
   brightness currently rises, despite copy promising a fade. Describe the
   existing behavior accurately; a real taper would be a separate functional
   change, not a copy-only claim.
4. **Prefer believable sequences over more controls.** If natural occupancy is
   the priority, stagger a small set of externally visible rooms, retain bounded
   timings and cleanup, and consider switching Wynn's ceiling lights off at
   simulated bedtime. Existing date variation and intentional 20% foyer glow
   should be preserved until Trevor chooses otherwise.
5. **Resolve visits and manual return.** A houseguest pause could protect a
   visitor from the five-minute reapplication, but needs an explicit independent
   policy and clear resume rule. Manual ending could offer a home-arrival handoff,
   but ending a trip remotely should not imply someone is home. Do not implement
   either assumption without the relevant decision.

Two preference questions were presented: prioritize natural occupancy versus
overnight foyer/exterior glow; and whether a houseguest should pause vacation
lighting. Suggested/default choices are not decisions. No answers had arrived
when this review was saved.

## Design reasoning and verification

Followed the [shared visual guide](../../../../ames/foundation/VISUAL_STYLE.md).
Consulted [Butterick on headings](https://practicaltypography.com/headings.html)
and [spacing](https://practicaltypography.com/space-above-and-below.html): fewer
levels and scarce emphasis lead to one state headline, regular supporting text,
space between groups and one optional detail disclosure. Consulted
[Tim Brown on flexible typesetting](https://alistapart.com/article/flexible-typesetting/):
font size, measure and spacing must work together in the actual viewport.
Consequences: one system UI font, opaque calm HA surfaces, natural wrapping,
44-pixel action targets and browser checks at phone widths. Exact dimensions,
colors and the recommendation are the assistant's judgment, not expert approval.

The editable inline concept source is
`.tmp/ha-home-design/vacation-lighting-concepts.html` (uncommitted preview).
Three named variants, optional example-routine/corner controls, expandable plans
and room details, and local start/end confirmation demonstrate the proposals.
They have no live connection. Static fragment validation passed. In-app browser
inspection covered all three at a 390 CSS-pixel viewport, plus summary and
expanded room/confirmation states at 320 pixels. Measured root/sheet scroll widths
matched their visible widths in the inspected narrow states. Carousel, disclosure,
cancel/confirm and local off/start state changes worked. No browser warning/error
was captured. Physical iPhone, light appearance, HA service behavior and optional
host Tweak controls were not verified by these browser checks.

No deployment or rollback is needed. Reconcile current live files again if
Trevor selects a design or authorizes behavior changes. Natural return, room
visibility, phase transitions and phone notification delivery remain separate
functional verification work; no physical actions were used for this review.

## Selected Night plan and implementation

December 23 follow-through: Trevor added occasional short garage visits to the
same daily plan. See [garage behavior and deployment evidence](2026-12-23-vacation-garage-visits.md).

Trevor selected option two, **Night plan**, and requested quiet left-side
iconography, especially sunrise and sunset. He confirmed natural occupancy
activity **and** the overnight glow, plus a pause for houseguests. He then
requested small timing variation and several coherent formulations using more
sophisticated randomness. These explicit decisions supersede the open questions
and the assistant's initial Quiet summary recommendation.

### Behavior delivered

- A separate daily `sensor.vacation_lighting_plan` owns the plan. The existing
  Vacation Activity Window entity retains its identity in the same coherent
  helper include. No physical light/device was added or renamed.
- Home Assistant's documented [seeded shuffle](https://www.home-assistant.io/template-functions/shuffle/)
  produces reproducible draws from the full local date and independent named
  seeds. Weighted family-evening, office-evening and early-night patterns combine
  a shared early/late pace with independent bounded variation. Refresh/restart
  does not pick a new schedule; the next date gets a new plan.
- Evening solar admission varies between 9 and 11 degrees. Lead/second-room
  admission is staggered; office and family room finish separately. One room
  briefly rests while activity shifts elsewhere. Mudroom visits are short.
  Wynn's existing bedtime taper varies and now ends with the room off, remaining
  excluded at dawn. Night quiet stays within 11:25–11:55 pm; wind-down stays
  within 9:10–9:50 pm. Both clock and solar timing vary.
- The quiet-period foyer target remains 20%. Exterior mudroom stairs preserve
  their scheduled ownership. Dawn rooms start at different solar positions and
  their dimmer targets now fade toward daylight.
- No sleeping scripts or delayed random on-jobs accumulate. The sync reconciles
  the present plan on room/window changes and at the existing five-minute
  refresh. It isolates unavailable lights and preserves the patio's binary
  service payload. Mode, known return and guest guards protect each room step;
  ending cancels an in-flight apply script.
- The existing Houseguests control now also pauses vacation writes. It leaves
  current lights alone, including starting/ending vacation during a guest pause.
  Turning it off resumes the present plan. This deliberately extends the prior
  motion-only policy in the scope Trevor requested. Timed motion snoozes and
  housekeeper windows do not implicitly pause lighting. Entry and other security
  conditions remain independent.
- Away-light exclusions now match planned-on rooms. A houseguest pause grants no
  additional exemptions. A 20-second settling grace on lighting-only issue
  changes avoids a nag during the eight-second off transition; actual entry
  issues bypass it, with facts read again after the grace.
- Requested vacation status pushes remain. They do not announce window changes
  while houseguests have paused the lighting. The existing return handoff remains.

### Interface delivered

The compact opaque sheet uses one status inset and a four-stage timeline with
subdued sunset, moon, lamp and sunrise icons in its left column. It shows the
actual plan's wind-down/quiet times, not hardcoded daily times. The existing
Home status row is retained with a houseguest-pause label and corrected actual
daylight/overnight semantics. Houseguests is explicit and both its toggle and
the end/start actions require confirmation. Other popup content and parsed
styles, including Overrides' former shared style alias, were verified unchanged.

The earlier checked Butterick hierarchy/spacing and Brown typesetting passages
continue to apply. Exact icon scale, stroke vocabulary, spacing and color are
implementation judgments within the selected design, not expert endorsements.

### Checks, rollout and limits

Local checks passed: 12 vacation tests (including the seven-phase exclusion
matrix), 120 generated dates with timing bounds and stable plans, eight existing
away-light/action tests, 1,199 parsed production Jinja templates, YAML structure
and 181-reference physical inventory coverage. Tests exercise guest/unknown
pause, start/end while paused, stale plan and absent sun, return guard, Wynn dawn
exclusion, steady overnight targets, binary patio payload, unavailable Office
isolation, dawn taper and the entry-safe light settling grace.

The device inventory adds only the derived plan sensor. Recorder inventories
were regenerated; no Recorder database copy was available, so actual row/write
frequency remains unmeasured. The schedule dictionary stays stable within a
local date and room metadata changes only at relevant boundaries.

The first deployment preparation refused an independently changed live main
configuration. Refreshed all affected baselines and applied the scoped patch to
the new versions without losing the other update. Prepared deployment
`9c2e201664d6445d976b928230d8ec2b` applied successfully: HA validation OK,
script/template/automation reloads completed, no restart. Full local diffs
supplemented the MCP's truncated large-removal previews. One semantic-scope
assertion expected an unchanged description to be counted as a change; the apply
call followed that failed assertion in the same orchestration cell. Corrected
the expected set and completed scope verification immediately afterward: four
scripts, three automation IDs and only the Vacation popup changed semantically.
No unexpected implementation change was found. Future apply calls must be in a
separate cell after all prerequisite checks succeed.

Independent readback matched scripts, automation, dashboard and both helper
hashes. The main configuration changed again through an independent frontend
resource update after rollout; its new hash differed, but readback confirmed the
new helper include present and the old inline window definition absent. Preserve
that concurrent update; do not restore an entire main configuration from this
deployment's snapshot.

Read-only live discovery confirmed all three Vacation automations on. An initial
apply during template reload stopped at the missing-plan guard; subsequent runs
completed. Retained script trace `db6c34f5b9fc0bb1b1879f34917c8c06` showed today's
family-evening plan, window `off`, and foyer/entry scheduled ownership, with no
script error. Bounded logs contained no vacation-template match; unrelated
irrigation template errors and notification-concurrency warnings were present
and are not diagnosed or repaired by this scoped change.

A fresh Safari tab verified the live sheet, all four icons and today's **9:37 pm**
wind-down / **11:43 pm** quiet period. End and Houseguests confirmations opened
and were cancelled; vacation remained Enabled and Houseguests Off. The actual
390-pixel sheet fit without clipped copy in the desktop composition. Physical
iPhone appearance, a real guest pause/resume, the full evening/morning sequence,
physical output and handset pushes remain natural-use checks. No mode toggles,
test pushes, scene execution or staged physical sequence were used for QA.

Rollback remains guarded by live hashes. Because the main file has concurrent
changes, reconcile the current file before any rollback; do not overwrite it
with the old whole-file backup. The original prototype remains an exploration,
not the authoritative implementation.

## Phone feedback: shared popup styling and dismissal

Trevor's phone screenshot exposed the duplicate native title above the sheet
and icons centered within their time columns. He requested the shared recent
popup style, the regular italic title at the same shared scale, icons aligned
with their time labels, a frosty background and matching close mechanics.

Reused the existing Home/Lights/Casey/Generator heading specification: real
Baskerville/Georgia italic, weight 400, `clamp(27px, 8.6vw, 34px)`, 1.08 leading,
-.015em tracking and no synthesized cuts. Removed the outer native title/header
and gave Vacation its own classic popup style. The shared 44px inset close
button now sits at the upper right; Enabled moves into the status inset to
reserve that space. Explicit 18px icon boxes remove the full-column centering.
The shared mild 6px backdrop frost and a translucent dark glass sheet retain
the existing palette. Outside tapping and Escape use normal popup dismissal.

Applied the shared visual guide's consistent font-role/alignment principles and
the previously consulted Butterick hierarchy/spacing passages. This corrects
the initial sheet's failure to follow the established popup treatment; the
earlier opaque surface recommendation is superseded by Trevor's frost request.

Only the Vacation popup was patched into a fresh exact-live dashboard copy.
YAML parsing, action-card and read-only-behavior comparisons passed; no lighting,
notification or guest policy changed. Deployment
`7b8298d81b9d445d99ba32e602b85991` passed HA validation, with no reload or restart.
Independent readback exactly matched
`86c87d46fb42e12aa4ab8355dbdcc12893eeea597fee1613cdfcba7a1818644d`.
Fresh Safari verified one italic title, left-aligned icons, the frosted backdrop
and glass sheet, and successful closing via the inset X, outside tap and Escape.
No mode or guest setting was changed. Actual updated iPhone rendering remains
unverified; the user's screenshot remains the source for the corrected defects.

## Purposeful status and On/Off controls

Trevor's next phone screenshot identified Enabled as hanging text, then marked
the entire lower return-note/Houseguests/End area as an afterthought. He requested
a subtle, deliberately aligned tag and clean, purposeful On/Off controls.

Enabled is now a restrained outline tag immediately beside the current phase,
with shared vertical alignment and wrapping when needed. The footer is one
compact native control group: Vacation lighting and Houseguests. Removed the
loose return sentence and separate Start/End action links. Their former
confirmation-button presentation is superseded by Trevor's direct-toggle choice;
only the labelled switches change state. The automatic household-return policy
remains implemented even though its redundant caption is removed.

Two derived template switch controls mirror the existing boolean states and
call the existing start/end and guest-start/resume scripts. This preserves
lighting cleanup, guest-safe behavior and motion-alert handoff; toggling raw
booleans would have bypassed those action owners. Unknown underlying state
disables the relevant control. Added these UI proxies to the device inventory;
the physical light inventory and historical global totals remain unchanged.

Applied the shared guide's grouping, alignment and scarce-emphasis principles,
reusing the previously checked Butterick hierarchy/spacing passages. YAML and
toggle-to-script routing checks passed, all 11 plan regressions passed, and
inventory coverage passed for 183 active control references. Existing daily
plan/sensor templates were checked unchanged.

Deployment `219088eda3ef421d968a562da0ed5dc6` passed HA validation and template
reload without restart. Exact independent readback matched helper
`f8f92340b83839665f5b3b3f936efc7a34e8202976af31eb4e1aabfc3951814d`
and dashboard
`b72bfe4e1b150240701ce3a9fbc1958d9c50fc8c2bdaa5c3e7350452ed45b667`.
Fresh live Safari showed Winding down with its adjacent Enabled tag and native
Vacation lighting On / Houseguests Off switches, with no unavailable entities or
clipped copy. Escape still closed the sheet. No mode or guest switch was flipped
for testing. Actual updated phone rendering and natural switch use remain
unverified; script routing and reflected live states are confirmed separately.
