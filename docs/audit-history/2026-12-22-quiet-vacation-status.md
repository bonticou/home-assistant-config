# Quiet vacation status

Trevor selected the first, single-line idea after rejecting the bright vacation
banner. Replaced only that card with a six-pixel status dot and regular-weight
13px status text on a transparent background. Current phase supplies Morning
glow, Daylight watch, Evening presence, Late glow or Night watch. Missing or
unavailable phase data explicitly says Status unavailable with a neutral dot.
The existing vacation-on visibility condition and tap-to-details action remain.
Added explicit phase-sensor updates; no lighting or notification behavior changed.

Applied the shared visual guide and previously reviewed Butterick headings and
spacing principles (https://practicaltypography.com/headings.html and
https://practicaltypography.com/space-above-and-below.html): restrained emphasis,
one text hierarchy and space rather than a colored container. Exact sizes and
colors are implementation judgments. User selected the preview, not an expert.

Compared the original card across HEAD, worktree and live; all matched. Deployment
used the exact live dashboard with only the scoped replacement, preserving unrelated
repository/live differences. YAML parsed; HA config validation passed. Desktop
Safari verified the final green dot and Vacation · Daylight watch text without
the banner. A CSS circle replaced the icon after visual QA showed the tiny icon
was not rendering visibly. Actual phone presentation and natural phase transitions
were not observed. Existing detail action configuration was preserved.

Final deployment: ea24621ea30b4a73a81107a82cf60a77. No reload or restart.
Independent live readback SHA256:
5b85d0c07996eba3c0095ecf0277f85713985716a15c83ddf4fc53e3392b5a8a.

## Placement and spacing follow-up

Trevor requested less padding, placement directly beneath the Casey/Lights bar,
and a faint horizontal line from the text to the right edge, centered vertically.
Grouped the unchanged chips bar and conditional status in one vertical stack so
masonry cannot separate them. Reduced the row from 44px to 24px minimum height,
with 2px vertical padding and zero stack gap. Added a 1px muted green rule in the
remaining grid width, centered on the text. Kept all existing state labels/actions.
YAML parsing and semantic comparison verified the chips and other cards unchanged.
HA validation and exact live readback passed; no reload or restart was required.
Deployment: d6aba505e9a341c59ae39a356573e099.
Live SHA256: e23889a1b3e32d09e3293723352eac4c731173beda85a1c68788f3b24a6780e4.
Safari reload remained on the HA loading screen during this follow-up, so final
rendered placement/line verification is pending; file readback and validation are
confirmed. No mode or device was changed to test presentation.

## Selected Fine rule refinement

Trevor rejected the earlier phone appearance as insufficiently subtle/classic,
then selected Fine rule (first of three new concepts). Applied the preview's 11px
regular sans-serif text, 18px leading, 3px muted warm dot, 8px gaps/inset, zero
vertical padding, and softer neutral trailing rule. Phase descriptions remain
explicit; dot color is now a consistent decorative accent as shown in the chosen
preview. Existing placement, visibility and actions remain unchanged.

Original scoped block matched HEAD, worktree and live before editing. YAML parsed;
reviewed diff contained only status styling; HA validation passed without reload
or restart. Safari rendered the smaller dot/text and centered trailing rule directly
beneath the chips bar. Actual updated phone rendering remains unverified.
Independent readback matched 14889390a6a7baa01d64d6daf544c9f7c417e0d64818a05cde77791c32e10277.
Deployment: 9826274179e740b5bb5e2fb665e3c55f. Source principles remain those above:
subordinate emphasis and close grouping, with exact treatment selected by Trevor.
