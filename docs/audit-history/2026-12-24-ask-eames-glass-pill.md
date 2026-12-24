# Ask Eames control — December 24, 2026

**Selected and live:** Trevor chose option 3, **Soft inset**, from the finish
comparison. The smiling message bubble and **Eames** label now replace the
top-right three dots on all six primary dashboard pages. The floating pill and
its extra bottom spacing are removed. Resource v74 is active and live Safari
checks passed, including an actual Messages opening to Eames and the preserved
dashboard context menu. Physical iPhone tap/hold acceptance remains unverified.

His supplied recipient stays in the ignored, separately deployed
`www/ask-eames-target.js`; it is not recorded here. No message was sent and no
owner desktop sign-in is required. The original artwork and prior mockups are
preserved. Earlier glass-pill decisions and checks remain below as history.

## Original glass pill implementation and design

The shared Notes resource starts one `calm-ask-eames` element across
Home, Notes, Lights, Water, Irrigation and Cellar. It removes the element on exit
from the primary dashboard and hides it in editing/embedded layouts. A 52px
glass pill displays the approved simplified green Eames and the **Ask Eames**
label at the bottom center, with safe-area clearance. Extra bottom space lets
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

## Tap handoff and thumb placement correction — December 24

Trevor's phone report supersedes any implication that the original recipient
inspection proved the actual handoff. He also requested a higher position,
"where thumb would be." The original anchor had no external target.

The [Companion iOS WebKit delegate](https://github.com/home-assistant/iOS/blob/main/Sources/App/Frontend/WebView/WebViewController/WebViewController%2BWebKitDelegates.swift#L34)
sends new-window links through `openURLInBrowser`; its
[URL-opening tests](https://github.com/home-assistant/iOS/blob/main/Tests/App/Utilities/OpenURLInBrowserTests.swift)
confirm that non-web links go to the system. The anchor now uses `_blank` with
`noopener noreferrer`, retaining the exact recipient-only `sms:` destination.
This is the supported correction for the leading embedded-navigation hypothesis;
the phone's exact failure was not reproduced locally. No private bridge,
prefilled message, sending operation or account change was added.

The pill's bottom offset is now 84px plus the larger native/CSS safe-area inset,
with matching extra scroll space. At 390×844 the real-browser fixture measured
84px below the pill, an unchanged 52px target, an 18px right inset, no horizontal
overflow, exactly one launcher and 48px between the last content and pill after
scrolling. These placement measurements are implementation judgments under the
already consulted shared visual guide, not expert-prescribed dimensions.

Reviewed deployment `82a5e9c078ae442ab8f63291e1323626` applied the launcher and
its v3 import. HA validation passed with no domain reload or restart. The guarded
Notes resource update advanced v71 to v72 and independent readback confirmed it.
Live file hashes matched:

- Launcher: `c4e404037473ab79d00b9a2010bba388299c14160c597d483c6fc4a4e4051396`
- Notes module: `8a3fa4537c250143b5fc9c1b9e07daf79239ccc5392fdefb222e75d9c38cd969`

After a live Safari reload, clicking the pill produced the system prompt to open
Messages. One-time Allow launched Messages with the recipient recognized as
Eames and an empty composer. No text was entered or sent, and no persistent
Always Allow preference was chosen. The live screenshot verified the raised
position. JavaScript syntax, Notes card tests and diff whitespace checks passed.
This proves the Mac system handoff; it does not claim the corrected iPhone tap
has succeeded. Keep Trevor's next phone observation as the acceptance evidence.

## Centered, near-original height — December 24

Trevor rejected the higher placement: "Maybe the same height as before or a teeny touch
higher, but centered." The final placement uses horizontal centering and the
original `max(20px, safe area)` bottom clearance plus 8px. Matching scroll
padding was reduced. The approved glass pill, character and external Messages
link are retained. This follows the shared guide's stable alignment and
medium-specific spacing rules; the 8px adjustment is implementation judgment.

Reviewed deployment `76a15b607a7f4e2ca8665e56d15a5b7b` applied only placement,
scroll clearance and the v4 import. HA validation passed without reload or
restart. The guarded resource update and independent readback confirmed v73.
Independent live file hashes matched the launcher
`fedb99f9146100baebd64f98bf594658b050780bfe15faae1c37fb768f46234e`
and Notes module
`8926aedaa9db9e854612bcdf20efbf78115563a525240c277eea5e348b533a4d`.
Syntax and whitespace checks passed; live Safari reload and screenshot verified
one pill centered near the original lower position. The previous Mac click
test remains the handoff evidence; no new phone success is inferred.

## Small top-right Messages icon options — December 24

Trevor asked to explore a smaller, unnamed control replacing the top-right
three dots, using a cute Messages icon. This turn prepares options rather than
selecting or deploying a replacement. No live HA files or resources changed.

The conversation preview compares **Soft bubble** (a rounded outline bubble on
a glass circle), **Little smile** (a warm filled bubble with a small smile, no
surrounding badge), and **Two bubbles** (overlapping bubbles on a glass rounded
square). All three occupy the current menu position beside the house plaque,
have no visible name, and remove the bottom pill from the proposed composition.
The preview's control is inert and contains no private recipient or send action.
The local preview source is `.tmp/ask-eames-mocks/eames-header-options.html`;
it is response content, not a committed frontend module or a deployed resource.

The already consulted [shared visual guide](../../../../ames/foundation/VISUAL_STYLE.md)
informs stable header alignment, scarce emphasis, a familiar message silhouette
and real-size verification. The 24–27px marks inside 44px targets are design
judgments. The existing house palette, typography, plaque and navigation remain
recognizable around each option. A host-provided icon-size control is optional;
the default comparison works without it.

Static validation passed. Browser inspection at 320px and 736px verified the
top-right placement, icon-only controls, all three carousel transitions, 44px
targets and unclipped labels. The narrow product surface was 280px wide with
no internal horizontal overflow. No layout has been chosen and no phone
acceptance or replacement-menu behavior is claimed by these mocks.

## Text and name options — December 24

Trevor requested more ideas and allowed "Ask Eames" or similar text. The second
comparison offers **Quiet text** (plain Ask Eames), **Glass label** (a small glass
capsule), **Chat + name** (a smiling bubble beside Eames), and **Little signature**
(small ask above an italic Eames). These are new proposals; they do not establish
a selection or replace the current live pill.

The preview source is `.tmp/ask-eames-mocks/eames-text-options.html`, separate
from the earlier icon comparison. All variants keep the same top-right position,
centered house plaque and familiar page context. The shared guide's limited
emphasis and stable type roles guide the plain UI labels; Little signature
deliberately echoes the dashboard's existing serif accent rather than adding a
third font family. Label sizes and capsule measurements are design judgments.

Static validation and browser inspection passed at 320px and 736px. All four
carousel transitions rendered; the 280px-wide narrow product surface retained
44px-high targets and no label/plaque overlap. Quiet text had 21px and Glass
label 9px between target and plaque at the narrow size. The 390px-wide product
surface had no internal overflow. These are conversation-only previews, with no
private destination or live HA changes.

## Chat + name button finishes — December 24

Trevor selected the third text concept, the smiling bubble beside **Eames**,
and requested different subtle button/outline styles. This fixes the content and
placement for the next comparison; it does not choose a finish or authorize
deploying a preview.

The new conversation comparison keeps the same icon/name in four treatments:
**Fine outline** (transparent capsule with a thin neutral edge), **Frosted glass**
(softly raised translucent-looking capsule), **Soft inset** (a rounded rectangular
recess), and **Icon halo** (a small circle around the icon beside plain text).
The source is `.tmp/ask-eames-mocks/eames-button-styles.html`; earlier comparisons
are preserved. No private recipient, native-app launch or live HA mutation is
part of this preview.

The shared visual guide's restrained emphasis and stable alignment informed one
outline or material cue per treatment, consistent typography and the same header
position. The 18px icon and 12.5px label sit in a 32px visual treatment within a
44px-high effective target; these are design judgments. An optional host control
adjusts outline strength without changing the composition.

Static validation passed. Browser inspection at 320px and 736px verified all four
carousel transitions, readable labels, no plaque overlap or horizontal overflow,
and unchanged page context. At the narrow width, Icon halo's target measured
80×44px with 16px clearance from the plaque. No finish is selected yet.

## Soft inset selected and deployed — December 24

Trevor's final "3" selected **Soft inset** from the four finish previews. The
current control uses the same smiling bubble and Eames text inside a 32px-high,
10px-radius inset surface and a 44px-high effective link. Theme-derived colors,
a thin neutral edge and restrained inset shadows carry the selected device-like
feel into the real header. The shared visual guide's grouping, scarce emphasis
and alignment rules remain the source-to-decision basis; dimensions are design
judgments checked at actual size.

The launcher now mounts inside the existing toolbar action area. It removes
the old floating control/spacing and hides only the original menu trigger while
the replacement is present. Its context action opens that original HA dropdown,
anchored to the new control; edit/embedded modes and leaving the dashboard
restore the stock menu. The normal action retains the private recipient-only
`sms:` link with `_blank`, with no message body or send operation. The previous
bitmap remains available in the repo but is no longer imported by the launcher.

Reviewed deployment `0185e4c0038f45cf9584f97551ca1aa8` applied only the launcher
and its v5 import. HA configuration validation passed with no domain reload or
restart. The guarded resource update advanced v73 to v74; independent readback
confirmed v74 and these live hashes:

- Launcher: `d7b09079eae0791fd89793f1d03e5eff115da29ab7fd12888d5e7cbe7fb1eb8c`
- Notes module: `94cd38dd145f438bb0d98ad194998253b2c180f9bc965f61be577e21a417c85b`

Syntax, Notes-card regression and whitespace checks passed. The real-browser
fixture verified one header control on every page, no residual bottom spacer,
native menu restoration in edit mode and on dashboard exit, and a 32px surface
inside an 85×44px target. At 320px there was 33px between the plaque and control
and no horizontal overflow. Live Safari verified the selected appearance, one
link across Home/Notes/Lights/Water/Irrigation/Cellar, the hidden three-dot trigger,
right-click opening the original dashboard menu, and a normal click opening
Messages addressed to Eames with an empty composer. One-time Allow was used;
no persistent permission or message send occurred. Safari was returned to Home.
Health passed with no interrupted deployment recovery pending. The Mac results
do not establish physical iPhone tap or hold behavior.

Recovery: review current file/resource drift before using the guarded deployment
rollback. Restore the prior resource URL only with matching observations. Preserve
the private target and later independent frontend changes; no `.storage` edit,
account reset, broad reload or restart is part of this feature.
