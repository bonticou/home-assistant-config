# Ask Eames glass pill — December 24, 2026

Trevor selected **Glass pill**, approved it on every primary dashboard page,
and requested a direct link to his existing iMessage chat with Eames. His
supplied recipient is stored in the ignored, separately deployed
`www/ask-eames-target.js`; it is not recorded here. The rejected monochrome
character is not used. **Complete:** the shared resource is active at v71 and
the pill was verified in live Safari on all six pages. No owner desktop sign-in
is required. Physical iPhone conversation handoff remains untested.

## Implementation and design

The shared Notes resource starts one `calm-ask-eames` element across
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

## Deployment and activation

Reviewed deployment `84d7a8f784b64a93b56ee77a76d06a05` applied the shared module,
launcher, artwork and private target. Home Assistant configuration validation
passed; all four files were independently read back with matching hashes. There
was no domain reload or agent-initiated Core restart; administrative health
passed at that point.

The initial boot depended on refreshing the Soft line resource from v17 to v18.
That approach is superseded. Follow-up deployment
`c405416725c744419510639076d433f9` moved startup into the globally loaded Notes
resource, made the launcher own its navigation lifecycle and spacing, and restored
Soft line to its previous implementation. The existing fixed `records_frontend`
admin operation advanced Notes from v70 to v71 with an exact live-file hash
guard. The Soft line resource stays at v17. No admin capability expansion,
notification-helper reload or Core configuration change is needed.

The follow-up passed HA configuration validation. Independent live readback
matched all five deployed frontend files, including the ignored target:

| Public frontend file | SHA-256 |
| --- | --- |
| `www/ask-eames-launcher.js` | `62937ad2316e366708dfbcab706d29685adb9507211601258601cb5472667b36` |
| `www/house-notices-card.js` | `39e5707c6029cafdf673f3a52fce5221e0f8b550f5d2ce3282f260101a838e99` |
| `www/calm-mobile-soft-line.js` | `87840d9259ef95015f0330519e15a6fe2d3875c62f466dcc077cf60dcb697f0d` |
| `www/ask-eames-artwork.js` | `e861b44795152a2902856521c6438ba05fa7c3317246e7f39dfd0e47e5b03a60` |

The revised local browser fixture loaded both actual shared resources. All six
pages retained exactly one launcher; edit mode hid it, leaving the dashboard
removed it, and returning restored it. At a 384px viewport the 52px target and
last control had 34px clearance after scrolling, with no overflow. The recipient
matched Trevor's supplied value and had no message body. Notes card tests and
JavaScript syntax checks passed. These are local browser checks, not live HA or
physical-iPhone verification.

**Activation verified:** after Core recovered, a read-only check still returned
v70. The guarded update then returned v71 with `resource_changed: true`; an
independent read returned v71 unchanged. The notification helper was not reloaded.
HA health passed with no interrupted deployment recovery pending.

The original authenticated Safari session reconnected without a new login.
After reloading Home, live Safari displayed one **Ask Eames** link with the
correct `sms:` recipient. It remained present while navigating Notes, Lights,
Water, Irrigation and Cellar. Screenshots verified the selected glass pill and
green character; scrolling Cellar to the end left its final content clearly
above the pill. Safari was returned to Home, and the temporary sign-in and local
verification tabs were closed. No message was sent or iPhone handoff claimed.

## Access correction and Core recovery

The local-hostname browser session lost its connection; a historical Remote UI
origin also returned a connection fallback. The current LAN address was verified
against Supervisor network information and reached the HA login form. The scoped
1Password login was rejected there. The permitted saved-browser fallback reached
the locked Passwords app. Asking Trevor to sign in at the Mac was an incorrect
dependency: he is away and expects the existing administrative connection to
carry this work. The manual handoff was cancelled. No credentials or network
settings were changed. An SSH-backed Core WebSocket attempt using the existing
Terminal app identity was rejected, and restricted authentication discovery was
also denied; those paths were stopped without privilege changes or auth resets.

Supervisor logs identify missed Core API responses at 08:30 ET and an automatic
watchdog restart at 08:32:47 ET. A later health check returned HTTP 502; both
fresh direct and proxied WebSocket handshakes had timed out. This matches the
documented [Core-stall failure family](../home-assistant-availability-investigation.md),
but does not establish its underlying cause. Integration reconnect warnings
alone do not prove causation. The agent did not restart Core or alter the helper.
Supervisor reported Core running again at 08:36:56 ET. The existing admin API then
completed the resource update and readback above, followed by live Safari checks.
The earlier sign-in dependency is closed; no owner desktop action is outstanding.
The recurring stall's underlying cause remains outside this feature's scope.

Recovery: review current file/resource drift before using the guarded deployment
rollback. Restore the prior resource URL only with matching observations. Preserve
the private target and later independent frontend changes; no `.storage` edit,
account reset, broad reload or restart is part of this feature.
