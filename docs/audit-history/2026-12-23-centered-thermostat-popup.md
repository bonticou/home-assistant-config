# Centered thermostat popup — December 23, 2026

Trevor requested one smaller popup centered on the page, with space above and
below and no stock Home Assistant header. This supersedes the separate native
settings handoff retained by the [December 22 cleanup](2026-12-22-thermostat-glass-cleanup.md).

The two existing thermostat shortcuts now keep target, Mode, Fan and room
readings inside their shared glass sheet. Neither face contains a native
more-info/settings action. Main Floor and Master retain their existing entity
and sensor mappings; the Kitchen control sensor and floor-average distinction
remain intact.

## Findings and implementation

1. **Confirmed product mismatch:** closing the first face before opening native
   settings fixed the earlier overlap, but still exposed the large native page
   and its breadcrumb/history/settings header. Removing that route addresses
   Trevor's clarified request directly.
2. **Confirmed layout constraint:** the native phone dialog CSS resets its top
   and bottom margins. The shared popup now overrides those margins inside the
   existing scoped dialog style, centers the surface, and retains at least 32
   CSS pixels or the larger safe-area inset above and below. The sheet is at
   most 344 pixels wide, with 24-pixel side clearance on narrow screens. Tight
   heights use an internally scrollable body rather than a full-height page.
3. **Control preservation:** Mode and Fan choices come only from the device's
   reported supported values. Heat/cool mode exposes separate heating and
   cooling targets, preserves both endpoints and prevents crossing. All writes
   use the configured zone, device bounds/increments, one outstanding request,
   acknowledged readback and explicit error/timeout/offline handling. No schedule,
   hold, Vacation or climate automation policy was added.

Retained the frosted finish, italic room title and single inset close control.
Reduced the main reading from 80 to 72 pixels and replaced the settings row with
compact native selectors. Keyboard focus uses neutral fill or an underline.
Applied the [shared visual guide](../../../../ames/foundation/VISUAL_STYLE.md),
reusing the previously checked Butterick [hierarchy](https://practicaltypography.com/headings.html)
and [spacing](https://practicaltypography.com/space-above-and-below.html) passages:
one dominant reading, related controls grouped together and fewer competing
surfaces. Exact dimensions are implementation judgments, not expert prescriptions.

## Checks and deployment

- Six focused Node tests passed: bounds/increments and HVAC protection; exact
  zone routing and one outstanding request; supported Mode/Fan and acknowledged
  state; range preservation/crossing/missing values; offline/unavailable behavior;
  and error, timeout, external-mode-change and disconnection recovery.
- JavaScript syntax and full repository/deployment YAML parsing passed. Parsed
  comparison confirmed only the two thermostat popup definitions changed in the
  dashboard deployment; unrelated live and repository edits were preserved.
- Admin deployments `54c91a6f6198443ea4af12c351e6f055` and
  `5fabb3d3e591430aa92b6833cf208a7f` passed HA configuration validation and exact
  write verification. No Core restart or automation/script reload occurred.
- Updated the existing Resources entry to `/local/thermostat-face-card.js?v=4`
  through the connected native UI and read back the saved version. A fresh
  duplicated Safari tab displayed the new controls, the single Main Floor
  title, the centered bounded glass sheet and clear space above and below.
  Opened the supported mode menu without selecting a value. No real thermostat
  temperature, mode or fan setting was changed for testing.

Independent live readback: thermostat module
`c29ba6f836b7e698a96fcec96be8c58d84fb57a19b6c8902b7756cdddc453bdc`;
dashboard `ee7e1018318346a14a135665c9b6c2394831ab3c46872ba875f8071b46cf92ac`.

Fresh browser windows initially failed locally, while the remote route reached
HA but requested sign-in. Scoped vault authentication passed; the isolated
browser's password handoff substituted a redaction placeholder, so no password
was submitted. Reused a functioning authenticated Safari shell and a fresh
duplicate tab to finish the resource update and visual check. Credentials and
security settings were preserved; unused isolated login tabs were closed.

## Remaining limits and recovery

Updated physical iPhone rendering and gestures remain unverified. Live visual
acceptance covered Main Floor; Master uses the same component/style, with its
zone routing covered by tests and configuration comparison. Live write outcomes
were intentionally not exercised as part of this appearance change.

For recovery, inspect drift before using the two deployment backups, restore the
prior module/resource together, and preserve subsequent unrelated dashboard
changes. The prior separate native settings route is historical, not the
current design decision.
