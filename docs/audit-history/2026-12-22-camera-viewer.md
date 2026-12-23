# Unified camera viewer

## Decision and outcome

Trevor approved the single-sheet camera mockup: matching italic title, large video,
quiet live/motion status, sound and fullscreen, recorded-event filmstrip, and
camera navigation. Implemented across all six existing camera tiles. Four bulky
popup definitions were replaced; Garage and Mechanical Room now receive the same
designed sheet. The existing camera list is a shared YAML anchor. No entities,
recording settings, access rights, retention, or physical controls changed.

The prior timeline displayed sensor last_changed values, not recorded events.
The replacement uses HA's authenticated UniFi Protect media source, verified in
the native Media browser before implementation. Camera folders are discovered
by unique normalized names, never guessed recorder/camera IDs. Missing or ambiguous
folders produce an unavailable state. Signed playback URLs and thumbnail blobs
stay in memory and are not saved in Git.

## Implementation

- `www/camera-viewer-card.js` owns the sheet; imported by the existing camera grid.
- UI-managed resource is camera-motion-grid v7; its import is camera-viewer v4.
  There is no corresponding grid resource entry in canonical configuration.yaml.
- One native HA live player per open sheet; camera change/close removes the old
  player. Muted startup, real playing state before showing Live, preview/connecting
  distinctions, sound toggle, fullscreen and Safari video fallback.
- Six newest playable events from the last 24 hours, in a horizontally scrollable
  strip with three visible. Seven-day lookup is explicit, with dates on thumbnails.
  Original upstream event names remain attributed through the accessible label.
- Authenticated thumbnail fetch; HA media-source resolution on play; return-to-live
  clears clip metadata. Async generations reject stale camera/clip responses.
- Actual off-to-on motion history, bounded to seven days with explicit end_time;
  two-minute per-camera activity and motion caches. No continuous preloading of
  six video streams. Existing grid snapshots remain unchanged.
- Navigation wraps across the configured list; horizontal swipe excludes button
  targets and preserves vertical scroll. Browser Mod retains dialog dismissal.

## Design grounding

Applied the shared VISUAL_STYLE.md and previously consulted Butterick heading/
spacing guidance: repeat existing font roles, attach title to content, use space
and thin separators instead of stacked bordered cards. The shared popup title is
italic Baskerville/Georgia, responsive 27–34px, weight 400, line-height 1.08,
tracking -.015em. Video dominates; small sans-serif status and event captions are
secondary. Implementation sizes and layout are project judgments, not expert
endorsements. Preview sample events were replaced entirely with actual Protect data.

## Verification and corrections

Six Node behavioral tests pass: event captions, real motion edges, playable-media
filtering, camera wraparound, folder identity across asynchronous navigation, and
explicit bounded motion-query end time. JS syntax and YAML parse pass. Semantic
comparison of live YAML before/after proves all non-camera dashboard content is
unchanged. No new device references require inventory additions.

Live Safari verified all six feeds reaching Live; real thumbnails and clip playback;
return to live; sound on/off label response; fullscreen and return; arrow switching;
mouse-drag swipe; six-to-one wraparound; empty 24h state and seven-day dated events.
The full camera sheet and older-date captions were visually inspected. Actual
iPhone touch, audio audibility and iOS fullscreen remain unobserved.

QA caught and corrected: HA history defaults to a one-day window without end_time;
pointer capture initially intercepted navigation button taps; some Safari players
needed a muted play attempt after creation. All six feeds played after the fix.
The native player's selected video is preferred over a hidden fallback video.

Recorder inventory regenerated (Python 3.9 UTC compatibility alias); only generation
time changed and Markdown is identical. No copied Recorder DB was available. Event
browsing is bounded by the existing Protect integration's response limits, then
six items are rendered; this is not a complete surveillance archive. Pre-existing
unrelated YAML duplicate-key warnings remain outside this scoped change.

## Deployment evidence

All deployments passed HA config validation, with no Core restart or reload:

- bd23c795ba404f33aefa4962fc8a3ab8 — viewer, shared popup definitions, module import.
- bf883d488ed140959355c1caae3ecdd8 — query end time and navigation tap correction.
- 200fbc36a3a24a30a6480be7441d507a — Safari playback and selected-video detection.
- 908dbe195ed64d1e928e64114b2940a7 — dated older events and clean return-to-live copy.

Final independent readbacks:

- Viewer: 930961ec9f438b8da90a30dc2ef06ca89c292513b5d4b4bb60b7313367389f75
- Grid: eebb25559c4d6884412bb84ad9d4912498b6347244f5a8f433e35233a1a1dba7
- Dashboard: 7ed361357847db91d77b3fd197616d309a2fb64319bcd1d00890a6d12b2ca325

Active v7 resource independently read back through Settings → Dashboards → Resources.
Unrelated dirty work and live/repository differences were preserved.
