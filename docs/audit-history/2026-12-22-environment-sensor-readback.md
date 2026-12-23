# Environment overview: live readback and concept boundaries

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
