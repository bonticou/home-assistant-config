# Office ecobee motion lighting — December 11, 2026

Trevor approved either Office ecobee motion sensor turning Office Main on to 20%
after dark, with shutoff after 15 minutes clear, only for an automation-started
cycle. Implemented and enabled; physical acceptance awaits natural motion.

## Bindings and behavior

- Thermostat motion: `binary_sensor.office_office_motion`.
- Remote sensor motion: `binary_sensor.office_motion_2`.
- Target: `light.office_office_main_lights`; uplights unchanged.
- Darkness: `sun.sun == below_horizon`; fresh off-to-on motion only.
- Already-on lights are untouched. First off-to-on light acknowledgement must
  match this run's context and original off timestamp. The uninterrupted on
  timestamp preserves ownership across subsequent motion; off/on, unavailable,
  or a brightness change away from approximately 20% releases shutoff.
- Both motion sensors must stay off for 900 seconds. New motion restarts the
  clear interval. Unknown/unavailable does not count as clear. The interval is
  never measured earlier than this run's acknowledged light-on time.
- No helpers or notifications. Restart/reload cancels the in-memory run and
  relinquishes shutoff; the light can then remain on. A missed acknowledgement
  also fails safe rather than claiming someone else's light cycle. The listener's
  100 ms lead is not a scheduling guarantee. Unreported physical interactions
  cannot be distinguished by HA. Existing vacation and whole-house rules remain.

## Verification and deployment

Reviewed prior Office vacation lighting and the November 19 Mudroom ownership
pattern. Preserved all 190 existing live automation definitions and live monolithic
layout; repository ownership stays in the lighting/security chunk. Unrelated dirty
repository changes were neither deployed nor staged.

Production-template checks cover quiet 15 minutes, not-yet-due, active motion,
unknown telemetry, manual off/on, manual brightness and an off light, plus the
remaining-time calculation. YAML parsing and inventory coverage (181 controls)
passed. Pairing inventory records the new motion IDs and current thermostat/sensor
readings separately; no thermostat setpoint was changed.

MCP deployment `8a9fb7c2b23b468c9021c4a75b98bd67` applied with config validation ok
and only automation reload, completed. Live readback SHA-256:
`272041c97f3dfeb83e44ec44c3d3d3fd307d636297e32fadaa8036d6c2d812da`.
Loaded `automation.lights_office_motion_after_dark` is on, last_triggered null,
with no retained traces immediately after deployment. No motion or physical light
command was synthesized. A natural after-dark turn-on and 15-minute clear period
remain the end-to-end acceptance check.
