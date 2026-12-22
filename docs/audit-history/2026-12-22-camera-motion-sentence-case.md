# Camera motion sentence case — December 22, 2026

Trevor requested lowercase location words in the Home camera-motion summary,
using sentence case, and explicitly specified no period. The live card now reads
**Motion at the mud room door**.

## Scope and decision

The summary's seven location phrases in `dashboards/calm_mobile.yaml` used title
case. Changed those display phrases to sentence case, retaining the proper name
in **Motion in Wynn's room**, and lowercased the fallback location phrase. No
entity names, helpers, motion tracking, notifications, or camera tile titles
changed. This is dashboard wording rather than a push-notification policy change.

Applied the [shared visual style guide](../../../../ames/foundation/VISUAL_STYLE.md)
and consulted [Butterick on restrained emphasis](https://practicaltypography.com/bold-or-italic.html).
The casing follows Trevor's instruction; the implementation judgment was to
preserve the card's existing hierarchy, typography, spacing and appearance.

## Implementation and verification

- Read the live dashboard and exact hash before editing. Existing unrelated
  repository edits were preserved; the deployment was built from the live file.
- Parsed both repository and deployment YAML and rendered 24 focused cases:
  all seven locations, an unmapped location, invalid labels and a missing
  timestamp. Valid motion summaries have no terminal period.
- Reviewed and applied admin deployment `258ec646958c4b42802698ff1245eeac`.
  Home Assistant configuration validation passed. No reload or restart was
  needed for the YAML dashboard.
- Independent live readback matched the prepared SHA-256
  `327cffc2e9929af15f7e4a6783bf4b47276624b89c4b42c3fbb4d6e1276acfb0`.
- Refreshed the authenticated Safari dashboard and verified the accessibility
  text and screenshot show **Motion at the mud room door**, without clipping
  or a terminal period. Physical iPhone presentation was not checked.

Deployment is complete. No behavior changes or follow-ups are required.
