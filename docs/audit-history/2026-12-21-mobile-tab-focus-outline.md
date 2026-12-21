# Mobile tab focus outline

December 21, 2026 ET

Trevor supplied an iPhone screenshot showing a thick rectangular outline
around the selected Wine tab. At a phone-width Safari layout, using the left
arrow from Wine reproduced the same rectangle on Irrigation. The installed
Web Awesome tab styles draw it from `--wa-focus-ring` on keyboard-visible
focus. The custom amber icon pill is a separate selection indicator.

The Soft line module overrides the outline token on focused mobile dashboard
tabs and underlines the focused label. The underline retains feedback for
keyboard navigation with a smaller visual footprint. This applies the shared
visual guide's restraint principle to focus styling.
[Butterick on rules and borders](https://practicaltypography.com/rules-and-borders.html)

Admin deployment `18d1a1d7ea064df0a64f3433885a7350` passed Home Assistant
validation and exact readback. The Lovelace resource advanced to `v=6`.
After refresh, Safari at approximately 384 CSS pixels moved keyboard focus
from Irrigation to Wine and displayed the underline and amber pill. At
approximately 320 CSS pixels a pointer click selected Alerts with its amber
pill. The iPhone companion app was unavailable for direct inspection.

For rollback, use the guarded deployment rollback and advance the resource
version again to avoid cached frontend code.
