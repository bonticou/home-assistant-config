# Climate Notes

Durable notes for climate behavior, labels, and future tuning.

## Dining Room Thermostat Control Sensor

- The Dining Room thermostat is governed by the Kitchen/main-floor Ecobee sensor, serial `RQN8`.
- When the home page chip is summarizing the controlling thermostat signal, label it as `Kitchen`, even though the HA thermostat entity is `climate.dining_room`.
- The Dining Room Ecobee entities remain useful HVAC context, but they should not make the controlling chip read as `Dining`.

## Future Comfort Logic

- Consider smarter downstairs climate logic that blends SensorPush readings and averaging rather than relying on one control sensor alone.
- Good candidates: `sensor.downstairs_temp_avg`, room-level SensorPush readings, humidity recovery trends, thermostat runtime, and open-window advantage.

## Main-floor sensor comparison retired — October 26, 2026

Trevor explicitly does not want the Kitchen and Dining Room SensorPush readings
compared for spread monitoring or notifications. Do not recreate Main Floor Temp
Spread, Main Floor Temp Spread High, or Environment — Main Floor Sensor Spread
Watch. Preserve both sensors, ordinary temperature/humidity readings, averages,
HVAC control and unrelated room alerts. The separate Dining Room SensorPush versus
Ecobee checks were outside that initial change; the October 31 correction below
also retires them.

Live configuration and loaded state already had the spread feature removed; this
change removes stale repository definitions that could otherwise restore it. See
[verification and recovery evidence](audit-history/2026-10-26-main-floor-spread-retirement.md).

## Correction: all main-floor disagreement alerts retired — October 31, 2026

Trevor's “I thought we killed this” screenshot identified the separate Dining Room
SensorPush–Ecobee comparison missed on October 26. Do not track or notify on either
temperature or humidity disagreement, including reintroducing equivalent sender
branches or comparison helpers. Ordinary temperature/humidity limits, sensor
availability, batteries, radon, physical readings, averages and HVAC remain intact.
See [the corrective deployment evidence](audit-history/2026-10-31-dining-disagreement-retirement.md).

## Main Floor popup and house climate modes — December 21, 2026

Trevor chose Thermostat face for the Main Floor popup and asked for smarter
Ecobee behavior, including a whole-house Vacation. The proposed face has
a labeled measured average, room readings, and direct target adjustment.
The current live popup shows readings and a target, with the real
thermostat controls behind More. The mock adjustment is simulated.

### What the house can do today

- Live Home Assistant exposed Main Floor, Primary Bedroom, and Office
  thermostats with heat, cool, heat/cool and off. The inventory identifies
  the thermostat integration as HomeKit Device.
- The live Ecobee profile selectors offered Home, Sleep and Away. Main
  Floor and Primary Bedroom reported an unknown profile during inspection.
  Office reported Home. These selectors cannot be treated as proof of an
  active home schedule or completed override without further verification.
- Readback of the active Vacation start and end scripts showed lighting
  and lighting-override actions. The household return automation ends
  Vacation lighting on a home transition. No thermostat write or schedule
  resume was verified as part of that flow.
- The current Main Floor away watch can recommend a profile check. Its
  logic is advisory. Kitchen remains the control sensor and the floor
  average is display context.

### Proposed control behavior

| Action | Scope | Return behavior |
| --- | --- | --- |
| Adjust target | One zone. Show the accepted target and the hold end when available. In heat/cool mode expose both targets. | Use the device's normal schedule after a verified expiry or explicit resume. |
| Away for now | Confirm after the household has been away for a sustained period. | Resume on verified arrival. Keep this independent of a planned trip. |
| Vacation | One confirmed Home action, with return date and time and a summary of lighting and participating zone targets. | Resume each participating thermostat's own schedule at the confirmed end. Offer End early and later, an optional pre-return warm-up. |
| Sleep | Use each participating zone's own Sleep profile. | Follow the device schedule at the next transition. |

Build target editing and reliable schedule recovery on Main Floor before
extending writes to Primary Bedroom or Office. Verify the command, reported
state, expiry, and resume on actual equipment. For a whole-house rollout,
track requested and verified state per zone and show an explicit partial
result when a thermostat is offline. Test early return, a restart during
Vacation, and repeated requests. If the HomeKit path cannot verify holds
or resume the schedule, the [documented Ecobee integration](https://www.home-assistant.io/integrations/ecobee/#list-of-actions)
offers a native resume action and is a candidate for a controlled pilot.
No thermostat writes or account changes were made during this review.

### Thermostat face deployed

Trevor approved option 1 for both Main Floor and Master Bedroom and deferred
Vacation and the wider Ecobee changes. Both shortcuts open the same visual
layout with the respective measured reading, equipment activity, native
target, room sensor disclosure and Thermostat settings. Main Floor adjusts
Dining Room Ecobee and Master Bedroom adjusts Master Ecobee. In a heat/cool
range mode, use the native settings page for separate heating and cooling
targets. The face shows an acknowledged target value and waits for the
device to report a change before re-enabling another request.

Deployments `cd8fc888c4eb43e78fb83045693d1fb6` and
`b45f526616be45908d9405d2c50ffa5c` passed configuration validation and
exact readback. The dashboard resource registry loads
`/local/thermostat-face-card.js?v=1`. Safari at 390 CSS pixels confirmed
both live faces, the correct native settings destinations, and sensor
disclosures. The additional bedroom Ecobee room sensor reported
unavailable during the check. Mocked service checks confirmed target
bounds, one outstanding request, HVAC mode protection and per-zone
routing. No actual thermostat setpoint was changed during verification.

### Room sensors focus after Settings

On December 21, 2026, the shared face replaced the browser outline on the
Room sensors disclosure with a text underline for visible keyboard focus.
Deployment `88e9c2b8d4b84d1bb1c78788f276d676` passed live file verification
and Home Assistant configuration validation. The live resource registry
loads `/local/thermostat-face-card.js?v=2`. Closing native Thermostat settings
with its X in Safari returned to both faces without the blue outline. The
Main Floor disclosure stayed expanded, and the Master Bedroom disclosure
stayed collapsed during the respective checks.

### Frosted glass and single-sheet settings — December 22, 2026

Trevor asked to refine the mostly-good design and harmonize its glass finish.
Both faces now share translucent controls, softer dividers and consistent row
spacing. Thermostat settings closes the face before opening that zone's native
controls, removing the overlapping dial pictured on his phone. Closing native
settings returns to Home; the shortcut opens the face again. The active glass
theme now supplies a readable native-dialog surface and a frosted backdrop.

Deployed and checked in live Safari with resource version 3. Configuration
validation and exact live readback passed. No thermostat setting changed during
verification. Updated physical-phone rendering remains unverified. See the
[cleanup and deployment record](audit-history/2026-12-22-thermostat-glass-cleanup.md).

### One centered popup — December 23, 2026

Trevor clarified that the thermostat should be one compact centered sheet with
headroom and no stock header. This supersedes the separate native-settings
handoff above. Both faces now include Mode and Fan alongside the target; heat/cool
mode exposes both targets within the same sheet. Room sensors remain a disclosure.
The dialog stays bounded and centers again as content height changes.

Deployed with resource version 4, HA validation and exact readback. Six focused
control tests passed. A fresh live Safari tab verified Main Floor's new controls
and centered header-free layout without changing equipment settings. Physical
iPhone rendering remains unverified. See the [implementation and recovery record](audit-history/2026-12-23-centered-thermostat-popup.md).
