# Loose coil Lights icon — December 23, 2026

Trevor chose option three, **Loose coil**, for both the top Lights tab and the
Home Lights shortcut. Both now show the selected round globe and curled
filament. Existing shortcut actions and amber/grey state colors are retained.

## Implementation

- Saved the exact approved stroke drawing as
  `www/icons/lights-loose-coil.svg`: 1.7-unit outline and 1.35-unit filament.
- Converted its rounded strokes to one filled path for Home Assistant's icon
  API, matching the established Soft line implementation. The navigation and
  `calm:lights` provider share that one path in `www/calm-mobile-soft-line.js`.
- Updated the shortcut and Lights view icon references in
  `dashboards/calm_mobile.yaml` to `calm:lights`.
- Registered the same provider through the current and compatibility APIs.
- Fixed a loading-order issue observed during live QA: an icon initially
  rendered before registration could stay in HA's legacy `iron-icon` fallback.
  A bounded, once-per-element refresh uses the public `icon` property through
  an MDI icon before restoring `calm:lights`. It is scoped to Lights within the
  calm dashboard and coalesced with animation frames.

The shared visual guide and previously checked design sources in the
[design notes](../lights-design-notes.md#round-globe-with-curled-filaments)
continue to apply. The approved shape and display sizes were preserved; this
was implementation of Trevor's choice, not a new design selection.

## Verification and deployment

Read and hashed both live files before writing. Built from the live baselines
and preserved unrelated repository changes. Concurrent navigation focus styling
changed the live module during work; the guarded prepare detected that drift,
and the final loading fix was rebuilt from the newer live version.

Applied deployments:

- `f3b3da49fdb842bea885565404cbc0e7`: shared glyph and two dashboard references.
- `115a1a26bf5147dda58f5388c52a3bcf`: provider compatibility export.
- `d48ec4a1d6b04e18a7b2375dfe55029d`: scoped legacy-fallback refresh.

All passed HA validation with no Core restart or domain reload. Independent
readbacks matched the prepared hashes. Final module SHA-256 was
`87840d9259ef95015f0330519e15a6fe2d3875c62f466dcc077cf60dcb697f0d`;
the dashboard readback was
`5cf053f5f04cde1ec578f3750a390b55ef347751da2092d4d1f90523937a0d04`.
Updated the resource through the supported Resources UI and verified the final
registration `/local/calm-mobile-soft-line.js?v=17`.

Both repository and deployment YAML parsed. Semantic comparison showed only the
two requested icon references changed. JavaScript syntax, provider equivalence,
exact SVG/preview paths and the bounded refresh behavior passed focused checks.
Live Safari first reproduced the blank shortcut, then verified the selected
coil simultaneously in the tab and shortcut after the loading fix and resource
refresh. The browser briefly lost connection during this work; admin health
remained available and the frontend recovered without a task-initiated restart.

No physical lights were operated. Physical iPhone rendering remains untested.
Other custom-icon consumers observed with blank glyphs were outside this scoped
Lights fix and are not claimed repaired.
