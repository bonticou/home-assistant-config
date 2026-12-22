# Vacation lighting: quieter controls and behavior review

December 22, 2026. **Proposal only; no design selected or HA changes deployed.**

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
