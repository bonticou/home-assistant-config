# Environment overview: live readback and concept boundaries

Current display correction: **Master** replaces Primary Bedroom. Focus outlines,
the redundant Temperature & humidity heading and its divider/gap were removed.
See the [popup correction and live verification](2026-12-22-popup-focus-and-environment-spacing.md).

Room charts now support swipe navigation and scoped preloading through resource
v5; see [chart navigation and verification](2026-12-22-environment-chart-navigation.md).

## Scope and evidence

Trevor requested live verification of environmental entities, including cameras,
then broader, logically organized mockups. Read-only inspection used the live
Home Assistant template editor for current states and the pinned administrative
SSH route for filtered entity/device registry reads, including disabled entries.
The original template-editor content was restored. No device controls,
configuration, entity enablement, dashboard deployment or reload changed.

The live frontend reported December 22 during this readback. Values below are
snapshots, not historical stability or physical calibration evidence.

## Confirmed findings

- SensorPush temperature/humidity available: Primary Bedroom 60.34°F/33.4%,
  Main Floor 60.43°F/31.05%, Dining Room 60.26°F/31.02%, Garage 50.2°F/52.65%,
  Attic 42.65°F/45.3%, Mechanical Room 61.61°F/32.18%, Wine 54.9°F/66.6%.
- Basement Airthings available: 58.28°F, 32%, radon 65 Bq/m³ (about 1.8 pCi/L).
- Ecobee readings available: Kitchen remote 55.76°F; Dining Room thermostat
  55.76°F/38%; Primary thermostat 58.28°F/38%; Office remote 57.2°F and Office
  thermostat 57.02°F/38%. Current Office thermostat identifiers have the
  `office_office_current_` prefix. Old inventory identifiers are not authoritative.
- All nine Flo leak detectors reported temperature/humidity: island sink,
  kitchen sink, dishwasher, fridge, laundry sink, washing machine, electrical
  room, mechanical room and basement ejector. Fridge-area temperature was
  77.3°F while other kitchen locations ranged 57.1–62.1°F: keep these clearly
  local to placement, not a silent room average.
- Local Tempest reports outdoor temperature, humidity and illuminance, plus
  derived dew point, wet bulb and feels-like values. Generator outdoor
  temperature is also available. Charger, network-device and water temperatures
  are equipment/water measurements, not room temperature.
- Six G6 Instant cameras: Front Yard, Garage, Mechanical Room, Wynn's Room,
  Mudroom and Play Room. None has temperature, humidity or numeric illuminance
  registered, including disabled entities. All six have available Is dark
  states. At inspection Mudroom and Play Room were light; the other four dark.
- All six cameras have available binary smoke-alarm, CO-alarm, baby-cry,
  speaking and barking detection states. These are detection channels, not
  direct gas/smoke measurements or verified event-detection performance.
- Ring devices (two Doorbell Pro 2, Spotlight Cam Wired, Stick Up Cam 3rd Gen)
  have no registered temperature/humidity/lux channels. Their sensor entries
  concern battery, last activity and signal diagnostics.
- Casey's closet temperature/humidity/illuminance and the former Wynn room
  temperature entity are absent from the current registry. Do not populate
  mockups from those historical inventory entries. No cause for disappearance
  was established.
- No active CO₂, VOC or particulate measurement was found in the queried
  environmental classes. The 67 matching states included derived and retired
  unavailable helpers, so 67 is not a physical-sensor count.

## Design consequences

Two preview-only concepts: rooms first with a room detail, and conditions first
with temperature/humidity, air/cellar, camera light context and local readings.
Use a compact factual summary above both. No unsupported steady/healthy claims,
invented trends, camera temperature readings or sensor-disagreement alerts.
Retain the retirement of main-floor disagreement notifications.

Applied shared VISUAL_STYLE.md and previously consulted Butterick headings and
spacing guidance: consistent serif title/sans data roles, aligned numeric
columns, group spacing rather than repeated boxes, scarce emphasis. These are
assistant design choices informed by the sources, not expert endorsements.
Generated concepts are previews, not functional phone QA or deployment proof.

## Limits and next checks

Registry reads verify exposed capabilities; state reads verify current values.
They do not prove freshness over time, calibration, physical placement, disabled
camera event configuration or detection accuracy. Before implementation, map
canonical room sources, verify recent history and stale-state handling, resolve
historical inventory drift and check real phone wrapping/tap targets. Keep
unavailable readings explicit rather than converting them to zero.

## Approved implementation and final refinements

Trevor chose the conditions-first layout with room details and subtle trend
lines. Subsequent instructions remove cameras, wine cellar and basement radon
from this Environment surface. Basement temperature/humidity remain. Existing
standalone cellar/radon surfaces and automations are outside this UI change.

Final entry is `Indoor conditions · [living-space temperature range]`, directly
beneath the unchanged six-tile Home systems grid, tucked under its buttons. It matches
Vacation's 3px muted dot, faint horizontal rule and compact spacing. Both lines
now use 12px text/20px line height, increased from Vacation's previous 11px/18px.
The former bottom Environment tiles/section are removed.

`www/environment-overview-card.js` owns the read-only overview and native dialog
room details. Active UI-managed resource is `/local/environment-overview-card.js?v=3`.
Nine room temperatures get 24-hour sparkline history only when opened. Nine Flo
locations are collapsed by default and load history on demand. Room detail
supports temperature/humidity selection and 24h/7d/30d history. Five-minute cache,
request deduplication and failure throttling limit Recorder work. Missing values
remain explicit; unavailable history breaks paths. Pixel-bucket simplification
retains real minima/maxima. Temperature sparkline scale has a 4°F minimum span
to avoid exaggerating tiny fluctuations. Humidity detail uses a 10-point minimum.

Verification: JS syntax, five focused Node tests (missing data/units, history
gaps, extrema preservation, bounded/deduplicated requests and failure handling),
YAML parse, control inventory coverage (181 references), and HA config checks
passed. Recorder inventory regenerated without a database copy; policy unchanged.
Live Safari verified launcher placement/style, overview opening, all trend rows,
Primary Bedroom humidity chart, Kitchen 24h/7d/30d windows, Flo fridge history,
local disclosure, nested room close back to overview, and final close to Home.
Kitchen observed ranges: 24h 55.6–65.7°F; 7d 55.6–70.9°F; 30d 54.3–72.7°F.
Primary humidity: 31.7–33.9%; Flo fridge 24h: 69.1–81.6°F. Rendered axes exceeded
those extrema. Browser window resizing did not produce a verified phone viewport;
actual iPhone touch and narrow-client layout remain unverified.

Final placement deployment `b8c522286d82433dbd1083f658973a6b` passed configuration validation
with no reloads/restart. Live hashes independently read back:

- dashboard: `cc6e84dfcc4fdd5ea1c14adc6e3c52df7851b7b3db19bf6c390ce88c0bdf8e79`
- frontend: `444b32ca5d67a482610503f2acbd4ca9bc1308346c6824fba03d3e2aeab25617`

Earlier staged deployments in this same task: `cff26da3d1bd4da0865c5a4615c8def7`,
`e809b8970cbc4ee79d2de67c9ffa3244`, `e4607e2f60c94cbbafb58ea0aed77ccb`,
`3ef9d3631dee46b7b53e967d46919a63`.
Unrelated pre-existing worktree edits are preserved; only this feature's hunks
belong in its commit.

## Overview footer removal

Trevor crossed out the Air & cellar and Local sensor readings footer in his phone
screenshot. Removed both overview footer sections, leaving the list ending at
Basement. Existing room-detail local readings remain available in their context.
This applies the shared visual guide's information grouping and scarce-emphasis
rules: no empty heading or extra disclosure after the primary room list.

Reviewed deployment `cce2b69ebb8e4112aad94ac019fb2788` applied with HA validation
passing and no reload/restart. Independent frontend readback matched SHA-256
`8db985d764fbe153d382a9ea5c8cfcdb4ec003f1e1df2884e8d5701e4483c9dc`.
JS syntax and all five existing history/data tests passed. Updated phone rendering
has not been verified; an already-open client may need a refresh to load the JS.
