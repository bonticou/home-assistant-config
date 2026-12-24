# Home systems subtitles stay on one line — December 23, 2026

Current rule: use brief status wording that fits naturally. Single-line
truncation is only a fallback; complete explanations belong in Details.

Trevor supplied a phone screenshot of the Security/Water pills and directed:
“None of the subtitles in this pill should go to two lines.” This applies to
all six Home systems tiles.

Reviewed the December 22 Home systems icon audit, current dashboard, shared
visual guide and deployment runbooks. The base `.tile-meta` already used
single-line truncation, but the more specific Home systems override changed it
to normal wrapping and a two-line clamp. That override explains the Security
subtitle's second line in the screenshot.

Changed the shared Home systems override to block layout, `white-space: nowrap`,
bounded width, hidden overflow and an ellipsis. Removed the two-line clamp.
Security, Water, Wine cellar, Espresso, Generator and Irrigation receive the
same rule. Fonts, icon spacing, state strings, severity colors and actions remain
unchanged; complete status strings remain available to accessibility and the
existing detail paths. This is not a change to motion/security behavior, and
the screenshot's Water NaN reading was outside this presentation request.

Followed the [shared visual guide](../../../../ames/foundation/VISUAL_STYLE.md),
retaining current type roles and checking the actual medium. User-requested
single-line treatment controls; no font shrinking or semantic shortening was
needed. Reused previously checked [responsive typesetting guidance](https://alistapart.com/article/flexible-typesetting/).

Repository and live deployment YAML parse; normalized structural comparison
proves the CSS rule is the only tile change. Scoped admin deployment
`2d82490a7238469bb838fa8ba6187ed7`, together with the approved Slim reminder,
passed the real HA configuration check and exact file verification. No domain
reload or Core restart was performed. Independent live dashboard readback:
`06478fb7c019bc4da6ea7ecfd6c845135506c4a86b32638f1267ece945303dab`.

Fresh connected Safari verified all six system subtitles on one line, including
the long Security status ending with an ellipsis. Its full pause-until string
remains in accessibility output. Physical iPhone rendering remains unverified.
Existing unrelated repository/live edits were preserved. Review current drift
before using the deployment backup for recovery.

## Correction: shorten the wording

Trevor rejected the initial truncation-only result: “No they go on to long.”
Shortened the actual tile wording while retaining full source states and detail
surfaces. All three motion-pause reasons now show **Motion paused**, with the
specific pause reason/time still in the existing Security detail. A single
entry-point problem shows **1 issue** rather than a long location description.

Wine uses **Unavailable**, **No readings**, or **Check cellar** where needed.
Generator uses **Unavailable**, **Attention**, or **Service due**. Irrigation
uses **Active** or **Unavailable** for its formerly long variants. Already-short
Water, Espresso and normal-state labels remain unchanged. Generator's full
internal status still drives its severity colors; no alert or action changed.

Sixteen focused subtitle fixtures passed. Repository/deployment YAML parsing
and structural comparison prove only four presentation templates changed.
Scoped deployment `fa224fb3d36e41698c9bdd371d1b8f86` passed real HA config
validation and exact readback, without reload or restart. Dashboard SHA256:
`5121bdcebc9d03118b5f826966edf3aa2fd9bb58e9d4db2ae3cdbd009066e472`.

Fresh Safari verified the current six concise normal-state subtitles. Security
was All secure at review; paused, problem and unavailable variants were checked
with fixtures, without changing live security state. Physical iPhone rendering
remains unverified. Earlier deployment and feedback evidence above are retained.
