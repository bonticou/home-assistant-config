# Master Evening motion lighting — December 12, 2026

Trevor requested Office-style motion lighting for the Master lantern and sconces
when Evening mode is active and they are off. He changed the proposed quiet timer
to **30 minutes**. Deployed at the same **20% brightness** discussed for Office.
Both new rules are enabled; natural entry/physical output and the complete
30-minute quiet cycle are not yet observed.

## Behavior and ownership

Uses the registered Master thermostat `binary_sensor.master_motion_2`, with a
fresh off-to-on transition. The old remote-sensor motion ID is not in the current
registry; it is deliberately not used as a required quiet input. Evening means
`input_select.lighting_active_scene == Evening`, not simply sunset.

- Lantern: `light.master_bedroom_lantern` must be off before it is commanded.
- Sconces: both `light.master_bedroom_sconce_l` and
  `light.master_bedroom_sconce_r` must be off. Command the left as leader;
  the existing enabled bidirectional sync handles the right. Its live definition
  matched the inspected repository version and was preserved unchanged.
- Independent runs allow an off lantern to respond while the sconces are already
  on, and vice versa. Already-on targets are not dimmed or claimed.
- First acknowledged off-to-on transition must match the current run context and
  original off timestamp. Shutdown requires the same uninterrupted on cycle,
  approximately 20% brightness, Evening mode still active, and the motion sensor
  continuously off for 1,800 seconds. Motion restarts that clear interval.
- Ending Evening, running Bedtime/All Off, manual dimming or an off/on cycle
  relinquishes ownership. Bedtime and Sleep scripts remain authoritative. No
  new push notification, helper, thermostat command or Apple Home exposure.

Reviewed the Office motion rule, November 8 sconce replacement/synchronization,
and Master lantern policy. Bedroom lantern is distinct from the exterior
`switch.master_lantern`, which is unchanged. The sconce pair's existing
asynchronous physical reporting and follower latency limits remain relevant.

## Checks and deployment

Preserved all 191 existing live automation definitions and their monolithic
layout. Repository changes append only the two new rules to lighting/security.
Unrelated existing dirty files/hunks were not deployed or included in this commit.

- 18 production-template cases passed across the two rules: due/not due, active
  motion, unknown sensor, manual on cycle, manual brightness, mode exit,
  active Bedtime script and already-off state; also checked the remaining-time
  calculation and both-sconces-off admission/recheck guards.
- YAML parsed; inventory coverage passed for 181 active controls.
- Reviewed MCP plan and applied `9f82d3b3f9604716b541b6ed4a5dd936` with only
  automation reload. Real config validation passed; reload completed; no restart.
- Exact live readback matched SHA-256
  `ff9e025a5642ba976e52b439b74c0238d3a37d16d1788d75821a503fed021c01`.
- Both `automation.lights_master_evening_motion_lantern` and
  `automation.lights_master_evening_motion_sconces` reported on with null
  last_triggered and empty retained traces immediately after deployment.

## Limits and recovery

No motion or light action was synthesized for verification. The sensor's actual
entry detection and delay, Lutron acknowledgment context, paired follower and
30-minute physical shutdown require a natural Evening-mode cycle. A missed
acknowledgment, automation reload or Core restart relinquishes in-memory ownership
and may leave the light on; the existing house shutdown rules remain. Unreported
physical interventions cannot be detected. The 100 ms observer lead is not a
scheduling guarantee. Rollback uses the guarded deployment journal and an
automation reload; do not overwrite subsequent unrelated changes.

## Follow-up: brighter levels and five-second fade

Trevor observed the lantern working but no visible sconce output. Retained traces
at 23:34:27 UTC show the motion rule commanding left to 20%, left reporting on
at brightness 51, and the existing synchronization rule bringing right to the
same reported level. This confirms software acknowledgment, not visible bulb
output; a low-level bulb limitation remains a hypothesis.

Trevor then requested lantern 30%, sconces 50%, and explicitly a five-second
fade. Both motion commands now use those levels and transition 5. Ownership
checks use the corresponding brightness ranges and wait five seconds after the
first acknowledgment for the fade to settle. The sconce follower uses transition
5 only for an off-to-on event whose context matches the motion automation;
ordinary manual pairing and turn-off retain transition 0. Evening-only admission,
already-on protection, and the 30-minute quiet period remain unchanged.

18 motion-template cases and eight synchronization tests passed. Reviewed MCP
plan/deployment `7af84df5e6c8495ea264880c0d5aa198` applied with successful real
configuration validation and automation reload. Live readback SHA-256:
`bcf49a42ddecf978a1017d7f66c9d4eca9042ea9362d72eca6a5aca1d1ab2965`.
No lights were actuated for a test. Physical fade and visible output at the new
levels await the next natural entry. Reload drops any prior in-memory motion
ownership, so an already-running old cycle does not retain its shutdown timer;
existing house shutdown rules remain available.
