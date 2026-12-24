# Intermittent navigation underline — December 23, 2026

Trevor supplied a phone screenshot showing a short gold line below Home that
appeared only sometimes. The line was the authored mobile tab `:focus-visible`
label underline in the Soft line frontend module. It was separate from the
selected icon's gold pill. The [December 21 focus correction](2026-12-21-mobile-tab-focus-outline.md)
introduced that underline deliberately; this newer user correction supersedes
the mobile-navigation underline choice.

Replaced the label underline with a restrained neutral fill inside the existing
icon area for keyboard-visible focus. The gold selection styling, focus-ring
suppression, labels, navigation actions and desktop layout remain unchanged.
This follows the [shared visual guide](../../../../ames/foundation/VISUAL_STYLE.md):
keep emphasis scarce and put related feedback inside the existing group.
The fill value is an implementation judgment. Other text-control focus styles
are outside this navigation-only change.

JavaScript syntax checks passed. The first deployment preparation detected a
concurrent live module change and refused the stale baseline. Read the new live
hash and reapplied only the focus CSS, preserving the concurrent icon work.
Reviewed deployment `dd14f1f876544d6ba724ff1dfbfe499a` passed Home Assistant
configuration validation and exact write verification, with no Core restart or
domain reload. Independent live SHA-256 readback matched
`dd90ad1f2b13d93093ad33e4ad57a7bffe356b7dea9fac62a70293fdd669c742`.

The native Resources UI saved `/local/calm-mobile-soft-line.js?v=16`. A fresh
Safari tab at a phone-width layout verified keyboard Right/Left navigation
between Home and Notes: both selected labels stayed unlined and the focused
icon retained visible neutral fill. Pointer selection of Notes and Home also
showed no underline and preserved the gold pill. Normal 100% zoom was restored.
No household control or reminder completion action was invoked.

Updated physical iPhone rendering remains unverified. A fresh local tab first
failed to connect; the existing authenticated shell supplied resource management
and a later fresh duplicate supplied the successful visual checks. No credential
or network changes were needed.

For recovery, check subsequent module drift before guarded rollback and advance
the Resources version again. Preserve any later icon/label work; do not restore
the whole module from an older unrelated baseline.
