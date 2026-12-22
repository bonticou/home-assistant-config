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

## Editorial selection and swipe navigation

Trevor chose Editorial after reviewing three variations and the recommendation
for a large serif reading, quieter title, short average line and sans-serif
summary. Applied 68px Georgia reading (60px on narrow screens), unit/status beside
it, 25px title and concise 24-hour average. Preserved history and threshold logic.

Chart pointer gestures now share the same selection path as tabs: left advances
24h → 7d → 30d, right reverses, endpoints do not wrap. Vertical scrolling remains
native; short/vertical gestures and unrelated pointers do not change range.
Persistent-root delegation and host pointer capture survive chart-node rerenders;
cancel/lost capture/disconnect clear gesture state. Tabs have 44px minimum targets.

Three Node regression tests passed (both directions/endpoints, scroll/tap rejection,
shared tab loading path). Node syntax passed. Live Safari drag verified 24h→7d→30d
and reverse to 7d; clicking 24h returned the plot, statistics and selected tab.
Rendered screenshot confirmed serif reading, adjacent unit/status and concise copy.
Actual phone touch and narrow-screen rendering still need client verification.

Deployment 8c8e7119be8c405e9539c847aece1324 passed HA validation, no restart/reload.
Active UI-managed resource updated and read back as v9; YAML reference reconciled.
Independent final readbacks:
- Card: 6003befe0f36908f2fa99c95c78048fae9777d03489e24ed685e75961c83f756
- Config: e1129e370f3eaf95c3eefaddc2d1902b5724c17cb7ebaa57673f520e8ff1969e

## Selected-period headline correction

Trevor asked that the circled headline follow the timeframe. Headline and status
now use the same selected-period average as the lower summary. Supporting copy
identifies 24-hour/7-day/30-day average and separately shows the current reading.
Missing history yields a placeholder rather than presenting current as a period
average. Endpoint marker retains its own reading's color, independent of headline.
Four Node tests passed, including period averages/statuses and missing history.
HA validation passed; active UI resource and YAML reference are v10.
Safari verified 7-day and 30-day headline 2.6, then 24-hour 1.7, with period labels
changing and Now 1.8 retained. Actual phone-client check remains unobserved.
Deployment cf27ad60614e4fa499bd65aa61f7ad56; no reload/restart.
Card SHA256 bb8f55b7940143a7557e87d082e73b5bee8ceea70cdb28964b136d27eff973d2.
Config SHA256 5b24dd7db9844f9e2a11666adce14a458444d0cd92b97ef233d9df96e40f7acc.

## Popup typography alignment

Trevor requested restoring the large sans-serif reading and matching the Radon
title to the other popups. Reading now uses the system sans-serif at 68px (60px
on narrow screens). Title matches security-house-check-card's italic 32px
Baskerville/Georgia, 1.05 line height and -.025em tracking. This applies the shared
visual guide's consistent font-role principle; previously consulted Butterick
heading/spacing guidance remains applicable. Selected-period behavior is retained.

Deployments 04275ce1b102432c952581315c06c057 and
80eae7ea97dc4e2192a6be21604fc838 passed HA validation with no reload or restart.
Active UI resource read back as v11, matching the canonical YAML reference.
Node syntax and all four radon regression tests passed. Safari after refresh
visually verified italic title and sans-serif 1.7 reading with loaded chart.
Phone-client appearance remains unobserved.
Final card SHA256: 74e8cb5360b0a00513d86d9f755ff8a7a883b92f4dfeaf63b1aae095a7d4ca20.
Config SHA256: 1885770e9ff82c58c220c2d0e7a1d8c3a2945bf721464129be4ffe6197c365fe.

## Shared popup title correction

Trevor found the title still too small and requested Security match as well.
The earlier comparison used Security's independent 32px style, not the shared
home_somm_heading used by Casey, Lights and Generator. Both custom cards now
match that source: italic Baskerville/Georgia, weight 400, clamp(27px, 8.6vw, 34px),
1.08 line height, -.015em tracking and no synthesized font cuts. Radon header
uses the shared popup's 14px inset; its numeric reading remains sans-serif.
This corrects the previous claim of full popup conformity.
Deployments 9ca0dc2d1be64fa08fc84b0654f4a8fa and
63833c2df5164511a4cee0f0a213060c passed HA validation. Node syntax checks passed.
Resources UI read back Radon v12 and Security v2. Security has no YAML resource
entry; its existing UI-managed registration remains authoritative. Live config
drift was preserved through an exact-live copy with only the Radon version edit.
Safari screenshots verified both rendered titles without clipping; actual phone
rendering remains unobserved. No device actions or Core reload/restart occurred.

## Preload all three timeframes on opening

Trevor requested background loading of 24h, 7d and 30d so the first switch no
longer initiates a new request. The connected popup starts three bounded requests
(visible period first), caches each for the existing four-minute freshness window,
and deduplicates in-flight requests per entity/period. Loading and errors belong
to their period; background completion does not replace the selected tab. Pending
scheduling clears on disconnect. Existing ranges, buckets and statistics remain.

Six Node tests pass, including out-of-order responses, duplicate suppression,
warm-cache switches, expiry refresh and isolated failure/retry; syntax passes.
Deployment 2654264ceb794806957e0031dff76bda passed HA validation, without restart.
Active UI resource read back v13. Safari first visits to 7d and 30d showed complete
charts/statistics with no loading state in the immediate readbacks. This is not
a network latency guarantee: an immediate swipe can precede background completion.
Recorder inventory regenerated with a Python 3.9 UTC compatibility alias: only
generation time changed, Markdown unchanged; no copied database available.
Read demand is now up to three history requests per open/freshness cycle, with
no Recorder retention or entity-coverage changes. Actual phone timing unobserved.
