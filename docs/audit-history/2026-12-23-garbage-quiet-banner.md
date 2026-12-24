# Garbage and recycling Quiet banner — December 23, 2026

Latest correction: the banner now sits below the fixed navigation layer.
See the [scroll overlap fix and verification limit](2026-12-23-home-reminder-header-layer.md).

## Request and decision

Trevor supplied the existing mint Home reminder and requested new designs.
After rejecting generic concepts that missed the current project style, he
selected **1 — Quiet banner** from the revised Home-context study. This authorizes
the banner presentation and matching task details; it does not change collection
dates, the source calendar, push policy or completion semantics.

## Context and findings

Reviewed the June 11 sticky-bar audit, current Home/Notes design, shared visual
guide, operations map and administrative deployment runbooks. Live and local
banner definitions matched. The existing sticky sensor already owns normal
evening/morning admission, holiday exceptions and action availability. The
confirmed completion script stamps the specific pickup; no new helper or
automation is needed for this design.

The approved treatment is navy glass with restrained warm accents, a small
unframed recycling icon, regular operational text and separate Details and
Taken out controls. The Home greeting retains its existing Baskerville italic
role. Main-card taps cannot mutate the household model.

## Implementation

- Replaced the mint presentation with Quiet banner above the existing greeting.
- Split the authoritative narrative into a timing line and recycling summary.
  Holiday/exception messages remain complete; missing data is not shown as healthy.
- Preserved the existing pickup-date payload, confirmation and action guard.
- Added a centered, frosted Details sheet with a regular Baskerville title,
  one close control, the same timing/materials and the same confirmed completion.
- Put the pickup date, curb-return instructions, cycle explanation and named
  official source under More details. Corrected literal Markdown discovered
  during live QA to explicit HTML paragraphs, emphasis and a named link.

Applied the [shared visual guide](../../../../ames/foundation/VISUAL_STYLE.md),
reusing the checked Butterick [hierarchy](https://practicaltypography.com/headings.html)
and [spacing](https://practicaltypography.com/space-above-and-below.html) principles
and Brown's [responsive typesetting](https://alistapart.com/article/flexible-typesetting/).
Preserve established font jobs, group related text by space and keep emphasis
scarce. Exact dimensions and colors are implementation judgments.

## Checks and deployment

- Repository and deployment YAML parse successfully; ten JavaScript templates compile.
- Evening, morning, holiday-delay and unavailable-state fixtures pass.
- Parsed comparison proves the original completion action is identical and all
  unrelated dashboard data is unchanged. Existing repository/live differences
  were preserved by preparing the deployment from the exact live baseline.
- Device inventory coverage passes: 183 active control references recorded.
- Admin deployments `d4b6314251cb4c058bb2b32fd2e78da2` and
  `847a271e104a46cc9ad2dd0826fa13ef` applied successfully with real HA config
  validation and exact file readback. No reload domain or Core restart needed.
- Final dashboard SHA256:
  `b4b08b3ce4134006558f7eae765ce23f05ef8a7dcea456ed97daec646bb89eb9`.
- Connected Safari verified the new live banner, normal evening timing/materials,
  separate controls, centered frosted sheet, single close control, optional
  supporting details and Escape dismissal. Completion was not executed for QA.

Fresh Safari rendering also verified the corrected supporting paragraphs, 7:00 AM
emphasis and the functional named Official schedule link. Physical iPhone
rendering remains unverified. Future schedule/source coverage
and service facts retain their existing owners; this presentation change does
not extend the dated calendar or qualify Eames intake. Review drift before
using either administrative backup for recovery.

## Spacing feedback and compact mockups

Trevor said the deployed result had “Way too much space,” then requested mocks
before further changes. No additional live edit followed that request. The navy
palette and type roles remain; the correction concerns the oversized footprint.

The revised study compares Slim (copy beside its action), Two rows (full-width
title above timing/materials and action), and Plain row (no enclosing card).
Supporting wording is shortened while the garbage task, recycling stream and
after-4-PM timing remain visible. Item details open from the copy; completion
stays separate and confirmed. A compact sheet removes the previous large gaps.
Reused the spacing guidance above: remove accidental gaps while preserving
grouping and usable controls.

Fragment syntax passed and all three designs were inspected at 320 and 390 CSS
pixels. A narrow-width title/time wrap was corrected; Slim measures about 83 CSS
pixels high at 320, with a 44-pixel completion target and no horizontal overflow.
The compact detail opening and dismissal also worked locally. These are previews;
the deployed Quiet banner remains in place pending Trevor's next selection.

## Slim selection and icon study

Trevor selected **1 — Slim**, requested icon mockups, and directed that line 2
contain only the former line 3 text in line 2's existing color. The revised
banner therefore reads “Garbage + recycling” followed by “Glass, cans & plastic”
in warm pale yellow. Timing remains in the detail sheet. Four small unframed
line-icon alternatives are shown: Recycling loop, Simple bin, Paired bins and
Bottle + can. An icon has not been selected and no further live change was made.

Retained the existing navy palette and font roles; reused the linked spacing
and restrained-emphasis guidance. Fragment syntax passed. All icon designs were
visually inspected at phone width; final 320-pixel inspection confirms two text
lines, a 62-pixel banner, the exact existing line-2 color (239, 205, 150), a
44-pixel completion target and no horizontal overflow. Detail opening and
dismissal worked locally. Physical iPhone rendering remains unverified.

## Applied Slim with Recycling loop

Trevor selected **1 — Recycling loop** and explicitly requested application.
Replaced the large banner with the compact two-row grid, using the exact loop
path from the selected mock. The second line now contains only the recycling
materials in the existing warm color; the usual non-paper stream reads
“Glass, cans & plastic.” Paper/cardboard wording remains derived from its own
scheduled stream. Holiday/exception messages remain complete and action guards
are unchanged.

Timing and the fuller instructions stay in Details. Tightened its padding and
type spacing, and specified the header/body grid rows to remove unused rows.
The existing pickup-date completion payload and confirmation are identical;
no automation, helper or notification policy changed.

Nine JavaScript templates compile; non-paper, paper/cardboard, holiday and
unavailable fixtures pass. Repository/deployment YAML parse and structural
comparison preserve all unrelated data and existing repo/live differences.
Admin deployment `2d82490a7238469bb838fa8ba6187ed7` also includes the separately
requested [single-line Home systems subtitles](2026-12-23-home-system-subtitles.md).
Real HA config validation passed with no reload or restart. Independent live
dashboard readback matches
`06478fb7c019bc4da6ea7ecfd6c845135506c4a86b32638f1267ece945303dab`.

Fresh connected Safari verified the exact loop, two banner text lines, warm
materials, compact completion control, smaller centered Details sheet and
retained timing. Opening the banner only opens details. Completion was not
executed for QA. Physical iPhone verification remains outstanding.
