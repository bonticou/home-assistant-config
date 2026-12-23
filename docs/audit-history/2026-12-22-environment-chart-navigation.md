# Environment chart preloading and swipe navigation

December 22, 2026 ET

Trevor requested efficient preloading and swipe navigation on the Environment
charts. Left moves 24h → 7d → 30d; right reverses it, with no endpoint wrap.
The existing timeframe buttons use the same selection path. The implementation
follows the already-tested Radon gesture direction and thresholds.

Only the opened room warms longer history. Its visible range settles first,
then one filtered, attribute-free 30-day response loads temperature and humidity
together. That response supplies both longer windows and later 24-hour views.
A successful cold room load needs at most two requests, separate from the overview's
shared sparkline request. Five-minute caches and shared covering requests avoid
duplicates during rapid range changes. Warm data remains usable if refresh
fails; failures are throttled even when older cache entries exist. A failed
long request does not suppress an independent shorter-range request.

Clipping a longer response keeps only its last state before the requested
boundary, then the actual in-range transitions. This prevents old peaks or
unavailable markers from leaking into a shorter chart. Missing data still
breaks the line; reduction retains real extrema and axes retain soft margins.

Horizontal gestures must exceed 40px and dominate vertical movement by 1.5×.
Capture belongs to the persistent room dialog, so a history rerender cannot
drop the gesture. Canceled gestures, secondary pointers, changed rooms/ranges
and disconnects clear or reject the gesture. Chart taps and captured drags do
not dismiss the sheet; backdrop dismissal checks actual dialog bounds.
`touch-action: pan-y pinch-zoom` preserves vertical scrolling and zoom.
[MDN touch-action](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/touch-action),
[pointer capture](https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture).

The shared visual guide's hierarchy and restrained-emphasis principles remain
applicable: the existing controls and styling carry the interaction, without
an extra instruction banner or focus outline. Focused detail headings and
close controls are retained through background history rerenders.

## Verification and deployment

- JS syntax and 19 Environment/Radon tests passed, including eight new tests
  for gestures, clipping, preload order, shared requests, failure isolation,
  stale-cache throttling and canceled warming.
- Recorder inventory was regenerated against current live configuration.
  Existing entity classifications and recording policy were unchanged; the
  generated inventory also caught up the two existing Vacation proxy switches.
  No database copy was available, so row counts/frequency remain unmeasured.
- Reviewed admin deployment `d52abadc3601472097dd79ae399690fa` changed only the
  Environment frontend. HA validation passed without reload or restart.
  Independent readback matched SHA-256
  `bd7a0f331e91b6c16f97fc2d9b4c75819cd25cadcd2e4fb727f2261905e94874`.
- UI-managed resource advanced to `/local/environment-overview-card.js?v=5`
  with saved readback. No raw storage changes.
- Safari pointer drags verified 24h → 7d → 30d, endpoint stop, vertical-drag
  rejection and reverse swipes through humidity ranges. Chart tap preserved
  the sheet; backdrop closed details to Environment and Escape returned Home.
  Warm ranges displayed without a loading state. Browser request counts were
  not instrumented; request-budget evidence comes from tests.

Observed Master temperature ranges were 59.9–65.7°F (24h), 59.9–67.4°F (7d)
and 57.8–70.3°F (30d). Humidity was 31.7–33.9%, 31.7–51.4% and 31.7–54.2%.
Rendered axes expanded beyond those extrema. Actual iPhone touch scrolling,
pinch zoom and narrow-client rendering remain unverified. No device actions
or household mode changes were used for QA; the temporary Safari tab was closed.

Rollback should use the guarded deployment and another resource version bump,
after checking for later drift. Preserve the Master label, compact overview,
frost and no-outline decisions from the preceding correction.
