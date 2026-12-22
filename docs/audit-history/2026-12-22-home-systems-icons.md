# Home systems icons — December 22, 2026

Trevor confirmed **Low demitasse**, option one from the nine-icon refinement,
after exploring coffee bean alternatives. He then requested icons about 10%
larger throughout the six system tiles, slightly more space before their text,
and the heading **Home systems**.

## Implemented scope

In `dashboards/calm_mobile.yaml`:

- Replaced the Espresso tile's coffee-maker glyph with the two exact paths from
  the approved Low demitasse drawing, using its 1.7-unit rounded stroke.
- Scaled each `.home-system` icon wrapper by `1.1`, including the Security,
  Water, Wine cellar, Espresso, Generator and Irrigation glyphs.
- Increased the system tiles' icon-to-text gap from 8 to 12 pixels. The shared
  compact layout uses a CSS variable with its original 8-pixel fallback, so the
  Environment tiles retain their existing spacing.
- Renamed the section from House systems to Home systems.

Existing entity references, status/color logic and tap/hold actions were
preserved. No frontend module, device behavior or notification policy changed.
The [design notes](../lights-design-notes.md#low-demitasse-and-home-systems-rollout)
retain the selection and shared-style reasoning.

## Checks and deployment

Read live hashes before editing and built the deployment from the live
dashboard, preserving unrelated repository edits. Reviewed and applied admin
deployment `c038dc4cf68a4fd2a52b2db2559d7667`, with no domain reload or restart.
Home Assistant configuration validation passed. Independent live readback
matched SHA-256
`de36b6deedb0d3d7b5daa3dde4a4d612a9c1ea32432d5c930892470cf04ebdb0`.

Repository and proposed YAML parsed successfully. Focused comparison confirmed
all six entities, actions and status templates were preserved and every system
tile receives the scaling and gap rules. The two cup paths match the selected
preview exactly. Six JavaScript rendering cases preserved Espresso's severity
and colors across clean, water due, Cafiza due, snoozed, disabled and unknown
states.

Refreshed authenticated Safari and verified the Home systems heading, cup icon,
all six enlarged glyphs and readable text spacing. Live verification was on the
desktop layout; a native window resize did not alter its viewport, so this is
not a mobile-browser or physical iPhone rendering claim. The earlier concept
review remains separate phone-size evidence.

Deployment is complete. No behavioral follow-up is required.

## Follow-up: another 10% larger

Trevor requested another 10% icon enlargement. Increased the shared transform
from `scale(1.1)` to `scale(1.21)`, which is 10% above the previous size and 21%
above the original. The 12-pixel text gap and all other settings were retained.

Both YAML copies parsed, and the six system cards were checked for the new
scale. Reviewed deployment `d1c168eb6f164779a826dcb4ecf5f56c` changed only that
line. Home Assistant validation passed with no reload or restart, and exact
live readback matched
`ed51baa50a73e558255a66763f8660da815a72a93749f37d147bbea5b5664879`.
A fresh authenticated Safari tab showed the enlarged icons with clear spacing
and no clipping; the temporary check tab was closed. Physical iPhone
presentation remains untested.

## Follow-up: match the Water tab

Trevor requested the Home systems Water drop match the top navigation tab.
Replaced only that tile's stock drop with the exact `icons.water` path from
`www/calm-mobile-soft-line.js`, including its inner water line. Kept its
19-pixel base, shared 1.21 scale, status colors, flow text and actions.

Both YAML files parsed, the path matched the live and repository navigation
source, and four valve/flow rendering cases preserved severity and color.
Reviewed deployment `555e170dbac442e78e5dd1de41931b57` passed Home Assistant
validation without reload or restart. Independent live readback matched
`afcbc18c0ca56aa535a7bfa14c0245a92616564366536a1a510ebe7a4bab3e78`.
A fresh authenticated Safari tab showed the matching droplet shapes in the
navigation and tile; the temporary tab was closed. No valve action was invoked.
