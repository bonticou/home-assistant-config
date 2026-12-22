# Espresso maintenance panel — December 22, 2026

Trevor rejected the Profitec GO popup's appearance in a phone screenshot. The
boxed three-column table was cramped inside a larger decorative panel, task
labels were abbreviated, and the close control floated outside the panel.

Replaced only this popup in the live dashboard and repository with two stacked
maintenance sections: Water backflush and Cafiza clean. Due dates have a clear
primary role; last completion dates are secondary. The panel uses the newer
dashboard's quiet solid surface and in-panel 44-pixel close control. Full-width
rules separate tasks without boxing every date. Next-year dates include the
year, and missing/invalid values render explicit missing-record text.

## Design basis

Applied the shared [visual guide](/Users/ames/Projects/ames/foundation/VISUAL_STYLE.md).
Read Butterick's [headings](https://practicaltypography.com/headings.html) and
[space above and below](https://practicaltypography.com/space-above-and-below.html):
use fewer levels, restrained emphasis and spacing that connects labels to their
content. The concrete choice here is one inherited font family, a modest title,
task headings, warm due dates and quieter history. These are implementation
judgments, not expert endorsement of these exact sizes or colors.

## Scope and validation

- Compared current live dashboard against the repository before editing. The
  original popup matched. Built the deployment from the live file so unrelated
  working-tree differences were not deployed.
- Preserved the existing due/action conditions and completion/snooze service
  calls byte-for-byte. No maintenance dates, schedules, notification policies,
  helpers or automation behavior changed.
- YAML parsing and production JavaScript rendering checks passed, including
  December/January dates, missing records and invalid calendar dates.
- Reviewed scoped administrative deployment diffs; HA configuration validation
  passed. No Core restart or domain reload was needed.
- Live Safari rendering verified both tasks and dates, full-width separators,
  readable hierarchy and working close control. Initial visual QA revealed an
  inherited custom-field sizing issue; subsequent scoped layout corrections
  were deployed and inspected. Final panel is 360 CSS pixels maximum, with
  viewport-bounded width. This desktop rendering is not an actual phone-client
  verification; phone recheck remains a limitation.
- No completion or snooze action was clicked for testing. Current clean state
  hides those controls; their configuration was preserved, not behavior-tested.

Final deployment: `4fe11fbed7e84152b5029ab615c72c29`. Independent exact file
readback matched SHA-256
`95d5ee99e73c2400fed3443f4ccc7836954d68fe93fea310bfd92cef87acf068`.
Changes are deployed. Reopen the popup after refreshing the dashboard to load
the updated layout. Preserve unrelated dirty files and hunks.
