# Lights page design exploration

Current direction: **Room focus**. Trevor endorsed its layout and requested
color alternatives including the current midnight palette. A final palette
and live implementation remain undecided.

## December 20, 2026 — initial concepts

Trevor supplied four phone screenshots of the existing Lights page and chose
visual design improvement rather than enabling Home Assistant's visual editor.
He then requested brainstorming, influences, multiple-choice questions and
mockups. This remains a design exploration; no concept has been selected and no
Home Assistant configuration or behavior has changed.

The current screenshots show scene buttons, separate settings chips, room
headings, two-column light cards and larger room brightness controls. On, off
and unavailable states occupy different card heights. The initial design
judgment is to strengthen room grouping, reduce repeated framing and make the
relationship between a room control and its individual lights clearer.

### Principles and their concrete use

Follow the [shared visual style guide](../../../ames/foundation/VISUAL_STYLE.md).
These sources inform the exploration; they do not endorse its specific colors,
dimensions or control choices.

| Source | Relevant principle | Application in the concepts |
| --- | --- | --- |
| [Apple — Layout](https://developer.apple.com/design/human-interface-guidelines/layout.md#visual-hierarchy) | Group related functions, align repeated content, disclose secondary controls progressively. | Room focus expands individual lights from a room summary; brightness, explicit power controls and disclosure controls have separate jobs. |
| [Vignelli — The Vignelli Canon](https://www.rit.edu/vignellicenter/sites/rit.edu.vignellicenter/files/documents/The%20Vignelli%20Canon.pdf#page=47) | Space establishes hierarchy; consistent relationships reduce fragmentation. | Use one grouped room surface rather than a separate outlined box for every light, stable metadata alignment and a restrained accent. Relevant passages: PDF pages 35 and 47. |
| [Butterick — Headings](https://practicaltypography.com/headings.html) and [Space above and below](https://practicaltypography.com/space-above-and-below.html) | Keep heading levels few; attach headings visually to their following content. | Give room names precedence over light labels; keep room-to-room gaps larger than gaps within a room. |

### Concepts presented

- **Room focus:** warm charcoal/amber in dark appearance, compact room summaries,
  an initially expanded Kitchen, room brightness and expandable individual
  controls. This is the assistant's initial recommendation, not Trevor's choice.
- **Open controls:** refined midnight blue in dark appearance, one shared
  surface per room, all demonstrated individual dimmers visible.
- **Scenes first:** familiar iPhone-style grouped surfaces, larger scenes,
  illustrative favorite controls and expandable rooms. Favorites are examples,
  not a confirmed personal preference.

All concepts follow host light/dark appearance, use the existing navigation and
scene names as context, and draw sample states from the supplied screenshots.
They show representative rooms rather than a complete proposed house inventory.
The inline preview supports local power, brightness, scene selection and room
disclosure. Scene selection demonstrates selection styling, not the real
scripts' device effects. Group brightness calculations are illustrative, not a
verified simulation of Home Assistant light-group semantics. No live connection
is present.

Multiple-choice questions are pending about the main problem, preferred mood
and amount of detail initially visible. Do not treat defaults or unanswered
choices as decisions.

### Verification

- The Visualize static fragment check passed.
- Browser inspection covered 320, 390 and 736 CSS-pixel viewports; the corresponding
  rendered product widths included 288, 358 and 390 pixels. No horizontal
  overflow was observed in the inspected views.
- Inspected all three concepts, unavailable-light labeling and narrow-label wrapping.
- Exercised room power, keyboard brightness adjustment, favorite power,
  scene selection and variant navigation; visible values and states updated.
- Browser console reported no errors during these checks. Shared variant stage
  sizing was adjusted after inspecting initial composition; final static and
  browser readback are recorded with the conversation delivery.
- These checks are browser previews, not an actual iOS Home Assistant client
  test. YAML, reload and deployment checks do not apply to this concept-only work.

Any implementation should first resolve the chosen layout and reconcile live
dashboard content with the already modified repository file, then follow the
existing deployment and actual-phone verification requirements.

## December 20, 2026 — Room focus color comparison

Trevor: “Room focus looks great but show different color themes including the
current one.” This establishes the room-first direction for continued design
exploration. It does not request deploying the mockup.

The follow-up keeps the same Room focus layout, initial sample states,
typography, spacing and interactions across five named palettes:

| Palette | Page | Room surface | Brightness accent | Direction |
| --- | --- | --- | --- | --- |
| Current midnight | `#081120` | `#181c25` | `#f9fafc` | Existing navy, neutral cards and white controls; amber selected scene |
| Warm charcoal | `#181918` | `#242624` | `#c69c54` | The original Room focus concept |
| Slate & ice | `#101923` | `#1e2b38` | `#a8cbdc` | Cool slate with pale blue controls |
| Forest & sage | `#101b17` | `#1e2d25` | `#a4bfa9` | Restrained green surfaces and sage controls |
| Soft stone | `#f2f0e9` | `#fffdf8` | `#846635` | Light stone, warm white and bronze |

The current palette uses median RGB samples from the first supplied JPEG for
the navy background, light-card surface, slider track (`#454a50`) and slider
fill. The selected-scene surface sample was `#22191c`. Other tokens are visual
approximations; this is not a live theme-file extraction or a claim of exact
color fidelity across phone displays. The original screenshot bytes were
preserved.

Reuse the checked Apple, Vignelli and Butterick passages above: retaining one
layout makes palette comparison clear, while sparse emphasis, consistent
alignment and room grouping remain the organizing rules. These palette
combinations are the assistant's design judgments. Four previews intentionally
use dark appearance and Soft stone intentionally uses light appearance so the
comparison remains visible regardless of the surrounding chat theme.

The comparison is saved separately from the initial three-layout exploration.
Its controls remain local previews. The theme picker changes the preview only;
no Home Assistant theme or dashboard has changed.

Verification: the static fragment check passed; all five palettes were visually
inspected at a 390-pixel browser viewport with matching 1300-pixel initial
comparison stages. Narrow inspection at 320 pixels found no horizontal overflow
in the inspected dark/light views. The inspected default text pairs had minimum
contrast ratios of 12.75:1 for primary text on room surfaces, 5.71:1 for secondary
text on room surfaces, and 6.42:1 for selected scene text. These measurements
cover those pairs, not a complete accessibility audit. Local power interaction,
updated off-state labels and variant navigation worked; the browser console
reported no errors. Actual iOS Home Assistant rendering remains untested.
