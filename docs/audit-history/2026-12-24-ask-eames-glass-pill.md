# Ask Eames glass pill — December 24, 2026

Trevor selected **Glass pill**, approved it on every primary dashboard page,
and requested a direct link to his existing iMessage chat with Eames. His
supplied recipient is stored in the ignored, separately deployed
`www/ask-eames-target.js`; it is not recorded here. The rejected monochrome
character is not used.

## Implementation and design

The existing Soft line module mounts one shared `calm-ask-eames` element across
Home, Notes, Lights, Water, Irrigation and Cellar. It removes the element on exit
from the primary dashboard and hides it in editing/embedded layouts. A 52px
glass pill displays the approved simplified green Eames and the **Ask Eames**
label at the bottom right, with safe-area clearance. Extra bottom space lets
the final controls scroll above it. The link uses a recipient-only `sms:` URI,
with no message body, intermediate sheet, send operation or assistant backend.

The [shared visual guide](../../../../ames/foundation/VISUAL_STYLE.md) and already
consulted heading/spacing passages informed scarce emphasis, consistent font
roles and separation from content. The selected shape, 14px label and 52px target
are project design judgments, not expert-prescribed measurements.

The portrait is packaged in `ask-eames-artwork.js` because the guarded deployment
path accepts frontend JavaScript/CSS. Its decoded image bytes equal the committed
PNG. Loading the optional launcher is isolated so a missing private target or
module cannot prevent normal navigation.

## Checks and earlier failure

An initial local fixture exposed a ShadowRoot lookup using `:scope >`, which
could fail to find the existing element and repeatedly append launchers. The
lookup now uses the unique tag directly. A fresh real-browser fixture verified
all six page transitions with exactly one launcher, the owner-supplied recipient,
no message-body parameters, and a 52px touch target. JavaScript syntax checks
pass. The private target remains ignored by Git. No real message was sent.

## Deployment and remaining verification

Reviewed deployment `84d7a8f784b64a93b56ee77a76d06a05` applied the shared module,
launcher, artwork and private target. Home Assistant configuration validation
passed; all four files were independently read back with matching hashes. There
was no domain reload or Core restart, and administrative health remained good.

The storage-managed Resources UI was observed at
`/local/calm-mobile-soft-line.js?v=17`. It still needs to be advanced to **v18**
before final live visual verification. Do not describe a file write as a completed
frontend refresh.

The local-hostname browser session lost its connection; a historical Remote UI
origin also returned a connection fallback. The current LAN address was verified
against Supervisor network information and reached the HA login form. The scoped
1Password login was rejected there. The permitted saved-browser fallback reached
the locked Passwords app, so owner sign-in is required. No credentials or network
settings were changed. An SSH-backed Core WebSocket attempt using the existing
Terminal app identity was rejected, and restricted authentication discovery was
also denied; those paths were stopped without privilege changes or auth resets.

An in-app browser is prepared on the actual HA login page. After owner sign-in,
read the current Resources row again, update only the Soft line URL to v18,
and verify the visible pill on all six pages, the last-control spacing and
the Messages destination. Actual iPhone handoff remains a separate device check.

Recovery: review current file/resource drift before using the guarded deployment
rollback. Restore the prior resource URL only with matching observations. Preserve
the private target and later independent frontend changes; no `.storage` edit,
account reset, broad reload or restart is part of this feature.
