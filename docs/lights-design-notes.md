# Lights page design exploration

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
