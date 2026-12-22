# Radon panel refinement

Trevor asked to elevate his existing custom radon popup, retaining its chart as
the starting point. Replaced the bright icon/summary treatment with a serif Radon
heading, clearly identified Basement/Airthings source, regular-weight current
reading, quiet status dot, understated horizon tabs and three aligned statistics.
Reduced trace and endpoint weight, softened grid/threshold colors, removed axis
label pills, increased left plot inset, and narrowed the desktop panel to 460px.
The chart remains the main visual; phone width remains viewport bounded.

Design follows the shared VISUAL_STYLE.md and previously reviewed Butterick
headings/spacing guidance: restrained hierarchy, inherited sans-serif for readings
and controls, a serif only for the title, space and fine rules for grouping.
The concrete colors, weights and sizes are design judgments. No new health
classification, action threshold, notification, sensor or automation was added.

## Verification and deployment

- Live custom-card source matched repository before editing. Preserved delayed
  history loading from the June UI-hardening work.
- Node syntax check passed. Function comparisons verified history retrieval,
  conversion/current point, bucketing, summary statistics, smoothing and horizon
  definitions unchanged. Production rendering ran for all three horizons and a
  missing current sensor with no invalid numeric markup.
- Kept 30-minute / 4-hour / 12-hour buckets for 24h / 7d / 30d. Bounds still expand
  with data. Historical interpolation/statistical semantics were not reworked.
- Initial Safari refresh still displayed old source. Active resource registration
  is UI-managed, already v7, despite YAML recording v6. The YAML resource reload
  action explicitly rejected reload for this configuration mode. Updated only the
  existing radon resource in the supported Resources UI to v8; readback confirmed.
  Reconciled the YAML resource reference to v8 without changing other config.
- Live Safari then showed the redesigned panel and loaded real histories for all
  horizons. Observed 24h average/min/max 1.7/1.5/2.0, 7d 2.6/1.6/4.5 and 30d
  2.6/1.3/5.0 pCi/L. Thirty-day chart visibly crossed the preserved color bands.
  Verified closing the panel and returned to the default 24h selection.
- HA validation passed for each deployment, with no Core restart. Exact live
  readbacks matched the final hashes below. No raw-history export/min-max audit,
  font-file inspection or actual updated phone-client rendering was performed.
  Existing smooth interpolation and sample-based averages remain unchanged.

Card deployment: b931c769a4404bf1a1fbd136e51532fa.
Card SHA256: f0bb00032111162497ce540f10d01d2fea41fad1b0c2248ee9686993a7e369de.
Final YAML reference deployment: 05eb334cad4c485594902b21457c2f03.
Config SHA256: 0b70f16ec9c6092684fb02c3e47c886d7d65689a53f01261231aff9d1746276a.
The UI resource change is separately verified in the Resources table, not inferred
from the YAML write. Refresh the client to load v8 before judging phone appearance.
