# Thermostat glass cleanup — December 22, 2026

Trevor supplied a phone screenshot of the native thermostat dial overlapping the
Main Floor face. He asked for a frosted-glass device feel, clarified that it was
mostly good, and requested cleanup to harmonize the existing design. This is a
refinement of both existing thermostat faces and the shared native-dialog theme.

## Evidence and findings

1. **Confirmed:** Thermostat settings opened native more-info without closing
   Browser Mod. Live Safari reproduced the screenshot's two overlapping sheets.
2. **Confirmed:** After removing the underlying face, native settings still let
   dashboard text and cameras show through sharply. The active `liquid_glass`
   theme supplied a translucent card fallback but no current native-dialog
   surface or scrim-filter settings. Live theme reload and visual checks verified
   the explicit replacements.
3. **Design judgment:** The existing hierarchy, italic popup title and compact
   temperature face were suitable. Small changes to control surfaces, dividers
   and spacing fit the requested scope. No climate logic change was needed.

Prior context: [climate notes](../climate-notes.md) record the approved December
21 face and settings routing. The earlier return-to-expanded-face behavior is
superseded by the single-sheet handoff below. Sensor-comparison retirement and
the wider Ecobee/Vacation work remain as previously recorded.

## Changes and design reasoning

- Both settings actions now run a browser-local sequence: close the face, then
  open native more-info for that zone with popup interception disabled. Closing
  native settings returns to Home; the shortcut reopens the face.
- The shared face retains its reading, target, sensor disclosure and settings
  row. Added translucent control wells, softer borders, aligned row insets,
  tabular figures, touch handling and visible keyboard focus on target buttons.
  The minimum target-button hit area remains 44 pixels. All JavaScript behavior
  outside the style block is byte-identical to the prior module.
- The two popup shells share a restrained translucent gradient, rounded edge,
  22-pixel surface frost and subtle inset highlight. The theme gives native
  dialogs a 94%-opaque navy fallback and 6-pixel scrim blur. Surface filtering
  stays off at theme level so custom sheets can own their rounded glass layer.
  This theme change also harmonizes other native dialogs using `liquid_glass`.
- Applied the [shared visual guide](../../../../ames/foundation/VISUAL_STYLE.md).
  Butterick's [heading guidance](https://practicaltypography.com/headings.html)
  supports keeping a small hierarchy with restrained emphasis; his
  [spacing guidance](https://practicaltypography.com/space-above-and-below.html)
  supports using group spacing instead of extra decoration. These principles
  informed preserving one large reading and making the two disclosure rows
  consistent. Exact dimensions and glass values are implementation judgments.
- Confirmed the native dialog's documented theme variables against the
  [Home Assistant frontend source](https://github.com/home-assistant/frontend/blob/dev/src/components/ha-dialog.ts),
  then verified their effect in the installed frontend.

## Validation and deployment

Full repository/deployment YAML parsing and JavaScript syntax checks passed.
Parsed comparison confirmed only the two thermostat popup definitions changed
in the dashboard deployment. Existing live/repository differences were preserved
by patching a fresh exact-live copy. The native-control sequences were checked
for order, popup bypass and correct per-zone destinations.

Admin deployments `900ecbaad7cb439b92653989c4cc0338` (face/dashboard),
`70bb77aa1d9144c6b2893370f0d00726` (native theme), and
`54e4329eab984c66981e04202d4886cb` (filter refinement) passed actual HA validation
and write verification. No Core restart or automation/script reload occurred.
Reloaded themes through the native Actions UI. Updated only the existing
thermostat resource to `/local/thermostat-face-card.js?v=3` through Resources.

Independent final live readback:

| File | SHA-256 |
| --- | --- |
| Thermostat module | `9b9eb885c0ff09648ed047130aec7fedbf38f0be2d3eb3609390b662a4ed6c44` |
| Dashboard | `5a5bae092c5b43df68e0218691f7bd32f02d987dfbf013bab6819fbd2a22632e` |
| Glass theme | `725c24522f7789bca41a862800d94333a0bbe56d07a232cd1b50d01a227d4417` |

Fresh live Safari verified both matching faces, both sensor disclosures,
correct Dining/Master native settings, readable settled glass, the removed
overlap, Escape/close handling and a neighboring Lights sheet. Actual thermostat
setpoints, HVAC modes and fan modes were not changed. Temporary tabs were closed
and the starting browser tab was restored.

## Remaining verification and recovery

Updated physical iPhone rendering and gestures remain unverified. The user's
original screenshot remains evidence of the prior defect. A missing bedroom
Ecobee room sensor still displays Unavailable; it was not changed by this work.

Recover the face/dashboard through the first deployment's backup and the theme
through its original deployment backup after checking drift. Reload themes and
restore the previous resource version when rolling back the module. Preserve
later unrelated changes rather than restoring whole files blindly.
