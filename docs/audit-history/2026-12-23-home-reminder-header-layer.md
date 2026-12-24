# Home reminder scrolling over navigation

December 23, 2026 ET

Trevor's phone screenshot showed the Garbage + recycling banner covering the
house plaque and navigation labels during scrolling. Reproduced the same
overlap in the live Safari Home view at a narrow, zoomed layout: scrolling
down 0.2 page placed the banner over the tabs.

The banner's authored `z-index: 8` put it above Home Assistant's fixed header
layer (`z-index: 4` in the [upstream hui-root styles](https://github.com/home-assistant/frontend/blob/dev/src/panels/lovelace/hui-root.ts)).
Lowered only the banner to `z-index: 1`, keeping it below navigation. The
selected Slim layout, its sticky position, spacing, details opening and
confirmed Taken out action are unchanged. No helper, reminder policy or
completion stamp changed.

This applies the shared visual guide's hierarchy rule to the moving interface:
navigation remains the stable top layer. It reuses the prior banner's checked
typographic hierarchy/spacing reasoning; no new visual treatment was introduced.
See the [selected banner and controls](2026-12-23-garbage-quiet-banner.md).

YAML parsing and a full parsed comparison proved the single style value was
the only dashboard change, preserving all unrelated live/repository differences.
Reviewed admin deployment `618a8667e89e4b568b2e8ccd02ab4fd3` passed HA validation
without reload or Core restart. Independent readback matched SHA-256
`407080b4df99ec4bc81d09fd4456db33750306ce96b1354997ae2bd19b05f53a`.

The pre-fix overlap was visually reproduced. Post-deployment Safari views lost
their HA connection and a fresh Resources view also reported unable to connect;
admin health still passed. Therefore final rendered scroll verification and
the physical iPhone result remain open. No network, credential, browser-resource
or household state change was made to work around that failure. Recheck after
the browser connection returns; do not raise the banner above the fixed header
or rework unrelated styles merely because the old view remains on screen.
