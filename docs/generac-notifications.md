# Generac notification recommendations

Date: 2026-10-19. Status: connected; four notification categories enabled and live execution verified.

## Verified capabilities

Generac Generator, model G0072610, connected through binarydev/ha-generac via HACS. HACS offered v0.5.4; its shipped manifest reports 0.5.3. The installed sensor implementation distinguishes Ready, Running, Exercising, Warning, Stopped, Communication Issue, Unknown, Online, and Offline. There are separate connection, warning, maintenance, battery-voltage, status-text, runtime, and last-seen entities. No dedicated utility voltage, transfer-switch position, oil-life, or fuel-level entity was exposed for this generator.

Initial observation: Ready / Ready to run, battery 14.1 V, connected, warning and maintenance clear. Cloud last-seen was approximately 12 hours old despite Connected; this timestamp is supplied by the vendor, not an integration poll timestamp. Do not use it as a short offline threshold without observing its normal update cadence. Signal strength was 14%; do not equate that field with a proven connectivity failure.

## Enabled notification behavior

| Event | Proposed treatment |
| --- | --- |
| Warning or Stopped persists for four minutes | Attention push, `⚠️ Generator needs attention`, quoting vendor status text. Stopped is not automatically a proven failed start. |
| Non-exercise Running persists across two polls | One push, `⚡ Generator is running`. Say only what is observed; no claim that utility power failed or the house transferred. |
| Running → Ready | One recovery summary, `✅ Generator ready again`, without an inferred outage duration. Do not describe it as utility restored without an independent power source. |
| Exercising → Ready | Internal history only by default. Warn if the state changes to Warning/Stopped. Do not invent a missed-exercise schedule until configured schedule/duration is known. |
| Maintenance alert becomes active | Daytime notice (9 AM–8 PM), `🔧 Generator maintenance due`, with available vendor explanation; once per incident until cleared. |
| Disconnected, Communication Issue, or integration unavailable for 30 minutes | One notice, `📡 Generator monitoring unavailable`, followed by recovery only if an outage notice was sent. Describe monitoring loss, not generator failure. |
| Battery voltage | Display initially. Enable low-voltage alerts only after model-specific guidance or a vendor battery warning establishes an appropriate threshold; do not interpret one voltage sample as battery health. |

## Implementation requirements

Use the existing central phone-notification script and notification-center conventions. Persistent timestamp/cycle helpers must suppress duplicates across HA restarts and reconnects. Stamp after successful notification dispatch, group/tag related notices, and suppress recovery claims when startup or missing data obscures the prior state. Unknown/unavailable must not be classified as Stopped. Avoid duplicating simultaneous warning/status alerts. Preserve the integration's default 120-second polling rather than increasing cloud load.

The cloud integration can lag or lose access if vendor APIs change. Keep the vendor's own alerts enabled. These rules are supplemental monitoring and do not start, stop, or exercise the generator.

Source: https://github.com/binarydev/ha-generac and the installed sensor implementation. Final mappings must use the registered entities in the device inventory.

## Exact notification previews

These are rendered examples, not real faults or test pushes. Vendor detail is appended to attention/maintenance messages when available.

**⚠️ Generator needs attention**

Generac reports stopped. Check Mobile Link for details.

**⚡ Generator is running**

Generac reports the generator is running, rather than exercising. This connection doesn't confirm whether the house has transferred to generator power.

**✅ Generator ready again**

Generac now reports Ready to run after the running alert. This connection doesn't confirm whether utility power has been restored.

**🔧 Generator reports maintenance due**

Generac has flagged maintenance. The connection hasn't provided the specific task. Check Mobile Link before arranging service.

**📡 Generator monitoring lost**

Home Assistant hasn't had a connected, usable generator status for 30 minutes. This means monitoring is unavailable; it does not confirm a generator fault. Check Mobile Link.

**✅ Generator monitoring restored**

Home Assistant is receiving generator status again. Current reported status: Ready.

## Implementation and verification

`automations/35-generator-notifications.yaml` owns the rules. Four restored `input_text.generac_*_incident` JSON records retain candidate state/time and last notified state/time. Clear attention/maintenance cycles rearm silently; run and monitoring recovery require a previously sent active notice. Attention suppresses concurrent run-start and maintenance pushes. Unknown data breaks non-monitoring confirmation timers but preserves the notified incident. Poll evaluation is once per minute; cloud polling is unchanged.

Eight tests execute the actual YAML against mocked states/services, covering persistence, stale prior incidents, recovery, unavailable states, exercise silence, maintenance hours, and failed dispatch. Live reload trace finished successfully; all four helper values were inspected and contain valid JSON. No physical generator action or synthetic phone push was performed.

## December 22 dashboard review

Trevor asked for a clearer Generator popup and what the integration and
community projects could add. A read-only HA template confirmed Ready,
connected, 14.1 V, 1.0 lifetime engine hour, and clear warning and
maintenance flags. The vendor last-seen value is a separate report,
so the mockup shows it only in Service details. The installed entity set
still had no service countdown, missed-exercise, fault code, fuel,
utility-voltage, or transfer-position entity in the live state inventory.

Readiness, Run history, and Service details are three mockups. They use
an opaque midnight panel, a serif heading, the established Generator
mark, and one line for cloud connectivity. This follows the shared
visual guide’s hierarchy and restraint principles. The history example
is labeled sample data. Actual exercise and run entries would come from
recorded status changes, with gaps shown when the cloud misses a state.
Browser verification covered the 390-pixel layout, carousel, and sample
state changes, plus the offline panel at 320 pixels.

Community options reviewed:

- [ApexCharts](https://github.com/RomRider/apexcharts-card) is already used
  in the dashboard and can show a short recorded battery-voltage trend
  under Service details. Interpret it as voltage history.
- [HA Generac v0.6.0](https://github.com/binarydev/ha-generac/releases/tag/v0.6.0)
  adds a service countdown, missed-exercise tracking, fault codes when
  reported, and readiness blueprints. Review polling and duplicate
  notifications against the current live policy before an upgrade.
- [GenMon’s Power Zone 200 work](https://github.com/jgyates/genmon/discussions/1389)
  and its [HA integration](https://github.com/jgyates/genmon-ha) provide
  a candidate local telemetry path. The [Generac model spec](https://s1.img-b.com/build.com/mediabase/specifications/generac/2105100/generac-7260-specification-sheet.pdf)
  identifies the installed model’s controller family. Verify controller
  and transfer-switch readings and Mobile Link coexistence on this unit
  before relying on a specific signal. State proposals in this review
  remain preview-only.

### Daily check, storm check, and Ting power watch concepts

The next preview pairs the existing Generator mark with three layouts.
Daily check puts readiness above battery voltage and engine hours, with
an expandable sample voltage trend. Storm check focuses on one action
when the newer Generac integration reports a missed exercise. Power
watch places Ting outlet readings under a separate Generac engine status
and labels the house's power source unverified. Values in the storm and
power examples are illustrative.

The shared typography guide informed the serif popup title, the limited
status accent, and the unboxed alignment of comparable measurements.
Butterick's rules and borders guidance is reflected in the single outer
edge and dividers only between groups. Reviewed the preview in the
in-app browser at 390 and 320 pixels, including the carousel and the
battery chart disclosure. No HA configuration or device action changed.

The two existing Ting devices are inventoried with current, high, and low
voltage, hazard status, freeze risk, and learning state. The checked-in
Ting component has no power-source entity or alert event platform. HA
adds power-quality and offline watches. During this follow-up, the
dashboard session disconnected and the admin API returned HTTP 502, so
current readings and the active entity list could not be rechecked.

[Ting's app can report backup power in use and utility restoration](https://help.tingfire.com/hc/en-us/articles/41048074455827-I-have-a-built-in-backup-generator-Will-Ting-work-with-generator-power).
The [community Ting integration](https://github.com/simplytoast1/ha-whisker-ting#events)
documents outage and restore events. Its outage sensor also reacts to
the sensor being unplugged. A generator-specific event mapping and
delivery on these devices remain unverified. Voltage indicates power
at the monitored outlet when fresh. A house-source claim requires a
verified transfer signal or a validated Ting backup-power event.

### Combined status preview

The proposed popup gives the Generac verdict the strongest type and color,
with its reason immediately below. One Ting feeds the separate House power
line and appears as House voltage under Readings. Trevor asked for one
reading with a plain label. The popup uses an example value. The physical
source for live use remains to be selected. The disclosure also holds
starter battery voltage and lifetime runtime. This
applies the shared guide and Butterick's hierarchy, emphasis, and spacing
principles. The status and source groupings are design choices for review.

| Evidence | Popup treatment |
| --- | --- |
| Connected, Ready, warning and maintenance flags clear | Mint **Ready to run**, scoped to what Generac reports. |
| Generac Exercising or Running | Blue **Self-test running** or **Generator running**. During Running, state that the power source is unverified until a source signal confirms it. |
| Generac maintenance flag | Pale gold **Maintenance due**, with Mobile Link as the next action. A missed-exercise row requires an available, validated signal. |
| Connected, active Generac warning or Stopped status | Pale red attention treatment with the actual vendor status and a Mobile Link action. In a conflict, show the warning first. |
| Unavailable or disconnected Generac status | Neutral **Status unavailable**. Qualify preserved readings and prior status as last reported. |
| Ting voltage available and current | Show power at the monitored outlet independently of the generator state. Keep the single voltage value under Readings. |
| Ting reporting lost | Say that Ting voltage is unavailable. Maintain the generator verdict from Generac evidence. |

The preview sets no battery threshold. A battery-specific warning requires
a vendor warning or a model-appropriate rule validated against repeated
comparable readings. For the summary, unavailable required evidence gets
a neutral treatment before interpreting old flags as current. This is a
display proposal and reuses the existing alert meanings. Existing push
timing requires separate consideration from the immediate popup state.

The integrated preview uses sample values and covers Ready, Exercising,
Running, Maintenance due, Warning, Mobile Link lost, and Ting offline.
Checked its mobile rendering at 390 and 320 pixels, all seven selector
states at 320 pixels, collapsed and expanded readings, and close/reopen.
Rechecked the single voltage row on mobile in Ready, Running, and Ting offline.
These checks covered the preview before rollout.

### Generator popup rollout

Trevor approved deployment and asked for a one-line status subtitle in
each state. The live Home tile now opens the Generator popup with the
existing Generator mark, Somm header and frosted dismissal backdrop. The
short subtitles name the evidence or activity. The Readings disclosure
shows starter battery, lifetime runtime and a single row labeled House
voltage. The popup uses the first registered Electrical Room Ting. Both
Electrical Room devices had current readings in the live template check.
This fixed source avoids the voltage jumping between devices. An outlet
reading beyond five minutes since HA last updated it becomes unavailable
in the popup. This is a display freshness rule. An active engine report
and live outlet voltage still leave the power source unverified.

The Lovelace resource registry lists `/local/generator-status-card.js?v=1`.
Deployments `32c69272cbc743668565a997441e6782` (module) and
`4ef2b41d85554a42bfb2602188f48174` (dashboard) passed Home Assistant
configuration validation and exact file read-back. The YAML semantic
comparison isolated the popup and tile launch action. Node syntax and
device inventory coverage passed. All subtitles rendered on one line in
the 320-pixel browser fixture. The fixture also exercised stale and
unavailable Ting readings and preserved the open disclosure across state
updates. Live Safari verified Ready to run, the short subtitle, one changing
House voltage value, Mobile Link link target, close and tap-outside dismissal.
No device command, test push, restart, or automation reload was performed.
