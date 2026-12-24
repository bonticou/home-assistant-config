# Lights page design exploration

Current live design is **soft room cards with a compact scene strip** and an
unruled Schedules & settings disclosure. Trevor approved the refined preview
and requested live deployment; implementation and verification are recorded
under “Live rollout of the approved refinement” below.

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

## December 20, 2026 — applied to mobile Lights

Trevor chose Room focus in Current midnight and asked to apply it to the HA
mobile Lights page. The live page now shows four scenes, a Schedules & settings
disclosure, and ten compact room summaries. Kitchen starts expanded, followed
by Family Room, then the remaining rooms in their previous order. Tap a room
to see its lights, and tap an individual light row to show its dimmer, power,
and details. There are 36 existing control targets including four room groups.
Unavailable lights are identified separately from lights that are off.

The implementation uses the approved navy and white controls, with amber
reserved for the selected scene. Its single set of aligned room rows applies
the layout, spacing, and hierarchy principles cited above. The page title and
control labels carry the hierarchy. Schedules, Overrides and Vacation reuse
their existing controls and popup configurations. Power buttons still invoke
the same scene scripts, transition toggle, special foyer chandelier script and
switch toggle. The per-light details button opens the corresponding HA panel.

The card is in `www/lights-room-focus-card.js` and its entities are configured
on the `lights` view of `dashboards/calm_mobile.yaml`. The live Lovelace resource
mode uses UI registration. For a restore on a fresh installation, add
`/local/lights-room-focus-card.js?v=3` as a JavaScript module under
Settings → Dashboards → Resources before loading the view. Raise that version
when serving changed card code to existing clients.

Admin deployments `8cd71d1eff1644f5ba18d414f43a978f` (card) and
`6933d7e806794875b4a5b5351338adc6` (dashboard) passed both configuration checks
with byte-for-byte readback and no reload or restart. The live candidate was
built on the live baseline and the repository candidate on the working baseline.
Both YAML documents parsed, all other views matched their respective baselines,
and the three popup definitions were preserved. Inventory coverage and
JavaScript syntax passed. A stubbed service check confirmed normal and special
toggle routing, dimming, zero-brightness turn-off and unavailable guards.

Connected Safari showed the live page at desktop and approximately 320 CSS
pixels. Room expansion, the individual dimmer display, the entity details
panel, the unavailable light label and the Schedules popup were verified. No
physical lights were operated as part of verification. The iOS companion app
was not available for direct inspection.

For rollback, restore the dashboard deployment first, then remove the Lovelace
resource registration and roll back the card file. Use the guarded admin
rollback so intervening live changes are detected before any restore.

### Quieter off state

Trevor asked to replace the visible “Lights off” text in room summaries with a
quiet icon after reviewing the live page on his phone. A muted, crossed-out bulb
now sits beside the disclosure chevron when the available lights are all off.
The room name stays vertically centered when it has no visible status text.
Assistive technology still gets an off-state label, and unavailable lights keep
their explicit text. This follows the restraint and alignment principles above.

This card-only update passed Home Assistant validation and exact file readback
under deployment `767805a32ccc4ebd9c5387651e66fd9e`. The resource URL advanced
to `v=2` for fresh loads. A targeted state check covered off, partially
unavailable, on, and fully unavailable rooms. Safari confirmed the icon at
phone width, the accessible label, and the separate unavailable status on the
live dashboard.

### Mobile top bar icon concepts

Trevor asked to explore an icon upgrade for the shared HA mobile top bar and
requested mockups. The concepts compare the current six glyphs with a Clean
outline set, a Solid glyphs set, and Icons with labels. Each keeps the same six
destinations, menu positions and midnight palette. The outline and filled sets
use a watering can to make Irrigation distinct from Water. The selected tab
has an underline in every option and can be previewed on any of the six tabs.

[Apple's tab bar guidance](https://developer.apple.com/design/human-interface-guidelines/tab-bars.md#best-practices)
informed the short labels and the filled comparison. Vignelli's principles of
consistent relationships and restrained emphasis informed icon sizing and the
single selection indicator. The preview uses existing [Material Design Icons](https://pictogrammers.com/library/mdi/)
from version 7.4.47. The choice of glyphs and how to fit them into this top bar
are design proposals. The label layout is a separate option from swapping icons
in Home Assistant's native tabs.

The mockup passed the static check. Browser inspection at 320 and 390 pixels
covered the labeled and unlabeled options, selection, and tab overflow. The
narrow layout scrolls by complete tabs so Irrigation and Wine stay readable.
Trevor has yet to select a concept for the live dashboard.

### Original midnight icon families

Trevor asked for original design work and several icon families to compare.
The follow-up draws all 18 navigation glyphs from scratch. House objects uses
familiar fixtures, including a table lamp and a sprinkler. Soft line uses
rounded contours, a bulb and a sprout. Cutout uses compact silhouettes and
negative space for details. The same amber selection treatment and midnight
palette keep the comparison focused on the shapes.

The concept moves the page title and app controls to their own row. This leaves
the full width for six equally placed navigation targets with visible labels.
Apply the shared guide's alignment and restrained emphasis principles and the
previously checked [Apple tab guidance](https://developer.apple.com/design/human-interface-guidelines/tab-bars.md#best-practices)
on short labels and limited overflow. The icon artwork and header arrangement
are original design choices for the mockup.

The fragment check passed. Browser inspection at 320 and 390 CSS pixels
confirmed all six tabs fit with their labels. Switching families and selecting
Irrigation or Lights updated the preview.

Trevor selected **Soft line**, the second original family, and later asked to
apply it with a larger, centered plaque derived from the house sign.

### Soft line and the house plaque

Trevor supplied a photo of the house sign, asked for a minimalist classic
mark, and then placed it above the six tabs. The original drawing uses the
sign’s raised serif numerals, clipped frame, dark green and brass. At its
62 × 39 CSS-pixel display size the frame and numerals stay easy to read.
The original Soft line house remains the Home destination icon. This uses the
shared guide’s hierarchy and restraint rules to give the mark its own space
and keep the selected tab easy to identify.

The live module is `www/calm-mobile-soft-line.js`. Register
`/local/calm-mobile-soft-line.js?v=7` as a JavaScript module under
Settings → Dashboards → Resources after restoring the file on a new instance.
It decorates the native six tabs on `/calm-mobile`, preserving their labels
for assistive technology, tab navigation and the dashboard menu. The narrow
layout centers the plaque above a full-width row with six visible labels.
The existing YAML icons are the fallback. To undo the whole Soft line change,
remove the resource registration, refresh the dashboard and use the guarded
admin rollback for the module if needed.

Admin deployment `b94eec69719a4804b0174ea9e6061709` passed configuration
validation and exact file readback. Safari at approximately 320 CSS pixels
confirmed the six labels, centered plaque and amber selection. Wine and Lights
navigation and the dashboard menu were tested on the live dashboard. The
matching preview fit all six labels at a 320-pixel viewport. The companion app
itself was unavailable for direct inspection.

### Replica study

Trevor reviewed the small centered mark and asked to get the numerals right
first, then to hone the plaque as a faithful replica of the sign. The new study
uses the private reference photo for the contours of the open 4 and raised flag
and bowl of the 5. It restores the sign's layered green molding, four slotted
brass screws and two lines of serif capitals. The numeral outlines are drawn
from the sign. Georgia supplies the inscription shapes, adjusted to the
sign's apparent cap heights and spacing.

The original sign is the visual authority. The checked Vignelli and Butterick
principles support preserving the sign's hierarchy and the space around its
lettering. The private, front-facing study was inspected at full size and at
phone width. Its close-up shows the same numeral paths as the full plaque.

### Monochrome block logo options

Trevor asked for three monochrome translations, then specified that the casting's
molding should form the block logo and the mockup should omit the upper-left
menu glyph. All three marks use the original **45** outlines from the replica.
Stepped frame uses two nested rails with clipped outer corners. Corner bevel
retains the outer rail and shows the inset at the corners. Molded rails extends
the top and bottom beyond a recessed panel, like a small architectural frame.

The shared guide's restraint and alignment rules keep the logo in one cool
neutral, with its moldings doing the work of the original color and relief.
The three treatments are shown centered above the Soft line tabs at the same
62-pixel width, with an enlargement for inspecting the molding. Browser checks
at 320 and 390 pixels confirmed the marks fit and stay centered with the menu
glyph omitted.

### Live Stepped frame

Trevor chose Stepped frame and asked to remove the upper-left menu icon. The
mobile header uses the selected two-rail molding and the traced 45 at
62 × 37 CSS pixels in cool silver. The narrow layout hides the left menu
button. The right dashboard menu and the six labeled tabs remain available.

Admin deployment `a8dff8c955b34496a02a72cd19d67163` passed Home Assistant
validation and exact file readback. The resource advanced to `v=2`. At about
320 CSS pixels, live Safari showed the centered plaque, all six labels and
the right menu, with the left button absent. Navigation from Lights to Wine
and back passed. Direct inspection in the iOS companion app was unavailable.
To restore the preceding mark, use the guarded rollback for this deployment
and increment the resource version to load the restored module.

Trevor also asked to use the 45 on the iPhone app's opening screen. The iOS
companion app bundles its launch image in the app and shows it before the
dashboard loads. Replacing it requires a custom app build.
[Home Assistant iOS launch storyboard](https://github.com/home-assistant/iOS/blob/main/Sources/App/Resources/Base.lproj/LaunchScreen.storyboard)

### Frosted menu and larger plaque

Trevor reported that the dashboard was visible through the three-dot menu and
asked for blur confined to the box. The native dropdown uses the theme's
translucent card color by default. The shared header module now gives its
menu surface a 16-pixel backdrop blur and a 78% midnight tint, with an opaque
fallback. The border uses the theme divider color and the highlighted row
keeps the menu text and icons readable. The blur is on the dropdown's menu
part, leaving the rows sharp and the dashboard outside the menu clear.
Butterick's guidance on restrained borders supports using the tinted surface
and a quiet edge to separate the menu from the page.
[Rules and borders](https://practicaltypography.com/rules-and-borders.html)

Trevor also asked for a slightly larger sign that takes up about the same
overall space. The Stepped frame uses a 68 × 41 CSS-pixel box within the
existing header row, using the space around the 45 for the larger drawing.

Admin deployments `6f26daa6e61046b5afdd9695da38da48`,
`512ce317fc5f49d7b6d4b676bffda2a5`, and
`0b08591ff3c24e0fa7f0cb19878864b6` passed configuration validation and exact
file readback. The final resource is `v=5`. Live Safari at about 384 CSS pixels
showed the Home dashboard blurred through the menu and sharp outside it.
All six menu items fit, keyboard focus moved between them, and Escape closed
the menu. At about 320 CSS pixels the larger plaque fit above all six tabs
on Lights. The iPhone companion app was unavailable for direct inspection.
The theme colors give an estimated 8.47:1 label contrast over a white
backdrop, or 6.62:1 in the focused row. Rolling back the last deployment and
incrementing the resource version restores the opaque menu.

## December 21, 2026 — Home overview concepts

Trevor asked to harmonize the Home greeting, weather, shortcut strip and six
system summaries with the new mobile design. The three previews use the
Current midnight palette, existing Soft line tabs and centered Stepped frame.
They use the states in the supplied screenshot. Main and Bedroom identify the
two temperature shortcuts in the concepts.

- **Quiet tiles** keeps the two-column scan pattern, uses the Lights card
  treatment for status, gives weather a soft blue surface, and groups the
  shortcuts into a shared strip. This is the closest match to Lights.
- **Status list** puts system names and readings on consistent left and right
  edges. A single surface groups all six systems, and weather sits directly
  below the greeting.
- **Priority cards** gives Security and Water more room and larger readings.
  Weather sits alongside the greeting, and the other systems use compact tiles.

The comparison uses [Vignelli's guidance on white space and alignment](https://www.rit.edu/vignellicenter/sites/rit.edu.vignellicenter/files/documents/The%20Vignelli%20Canon.pdf#page=47)
for grouping and [Butterick's guidance on borders](https://practicaltypography.com/rules-and-borders.html)
for quieter boundaries. Security and Water are a proposed emphasis, pending
Trevor's choice. The thermostat readings and photo-derived statuses are preview
content. The view is a concept and has not been deployed.

The fragment passed its static check. Browser review at 320, 390 and 736 CSS
pixels covered all six statuses, carousel navigation, label fit and horizontal
overflow for each alternative. Preview-only card-corner adjustments use the
host design controls where available.

### Quiet tiles refinement

Trevor favored Quiet tiles. He asked to restore the weather phrase “A
[descriptor] [time of day] at Chestnut Ridge,” keep each temperature and
its label on one line, restore state colors, and explore icon refinements.
The mockup uses “An overcast morning at Chestnut Ridge” with a separate
humidity reading. The earlier “Main” label was shorthand for the Main Floor
climate view. Its Home reading uses the downstairs temperature sensor, and
the bedroom reading represents the Master Bedroom thermostat.

The three temperature treatments share the Quiet tiles layout. Labeled pair
uses two side-by-side name-and-value cells. Icon chips uses a house
thermometer and bed alongside their readings in the shortcut strip. Climate
rows gives each zone a full-width row and uses the radiator to indicate
heating. The espresso glyph has a clearer cup and handle. The security
shield changes from a check to an exclamation in the attention example.

The example selector switches from the screenshot's reassuring green
statuses and neutral winterized irrigation to a red door-open status and
an amber generator warning. The example preserves the familiar presence,
lighting and heating colors. The warning text and shield shape carry the
meaning alongside color. The earlier Vignelli and Butterick passages still
apply to the aligned temperatures and restrained borders. The warning
colors and the lighter tile tints are proposals for the preview.

The fragment passed its static check. Browser checks at 320, 390 and 736 CSS
pixels verified the layout fit, all three temperature treatments, and both
example states. The normal, neutral, red and amber inks each have at least
6.16:1 contrast against their respective tile backgrounds. These are local
mockup states. The live Home dashboard has not been changed.

### Current Home design direction

Trevor chose **Icon chips**, the second Quiet tiles refinement, as the
working direction for now. It places the main-floor and bedroom temperatures
beside their icons in the single shortcut strip. The selected preview also
includes the Chestnut Ridge weather phrase and the state colors.

Trevor asked to apply the styling first, ahead of changing the weather
source. The live Home overview uses the five-cell Icon chips strip, the
Chestnut Ridge phrase, and six color-coded system cards with a shared heading.
The weather entity and popup actions stayed in place for this pass.

The style deployments were `0275b8e9fb2c4ac1a73ec4d34efbe050`,
`6e141ee575b7444a9bab66529b6d0d9a`, and
`d8e6381e00a548b6bd278c9590c14560`. Home Assistant validated each one and
the live file readback matched. Safari at roughly 320 CSS pixels showed
both temperatures on one row and the unbroken Chestnut Ridge name. The
Lights quick panel opened. A final live readback confirmed the House systems
heading is part of the same grid as the six cards.

### Tempest weather readings

After verifying the style, switched the Home weather card's outdoor
temperature, humidity, and wind to the existing local WeatherFlow sensors.
The forecast entity supplies the sky phrase and opens the forecast details.
Home Assistant has no WeatherFlow weather entity from the local station.
Unavailable measurements are omitted or labeled as unavailable. The wind
reading still appears only above the equivalent of 15 mph.
[Local WeatherFlow sensors](https://www.home-assistant.io/integrations/weatherflow/#sensors)

Deployment `fd8607aedfa84941b5e1095b33bcf310` passed Home Assistant
validation and exact file readback. The live card showed 41° and 61%
humidity, matching the rounded Tempest readings from Developer Tools, with
the partly cloudy morning phrase still visible. The forecast details and
other dashboard cards were preserved. Inventory coverage passed.

### Home section heading alignment

Trevor marked the extra left inset and space above House systems and Cameras
in the iPhone app. The grid's native title was rendering with its default
padding. House systems now uses a Mushroom heading in the same stack as its
six cards. Cameras and Environment share the heading style. The labels use
the greeting's 4-pixel left inset, with 8 pixels of top padding and 17-pixel
type. This follows the shared guide's common left edge and keeps headings
visually close to their content.
[Butterick on space above and below](https://practicaltypography.com/space-above-and-below.html)

Deployment `9166fe352c0943acab65ee3e7323e763` passed configuration validation
and exact file readback. Safari verification included House systems at about
480 CSS pixels and Cameras at about 384 CSS pixels. The six system cards and
their actions match the preceding configuration.

### Chestnut Ridge weather layouts

Trevor asked for more room in the Chestnut Ridge status box and marked the
space beside the morning greeting for possible weather icons and temperature.
Three preview layouts retain the existing midnight header, shortcut strip
and system cards.

- **Beside greeting** uses the right side for a partly cloudy icon and the
  outdoor temperature. The box has a full-width weather sentence and a
  second line about wind and humidity.
- **Outdoor strip** fits the outdoor temperature and humidity in one quiet
  group beside the greeting. The box carries the weather sentence and wind.
- **Morning brief** puts the weather icon beside the greeting, then gives the
  box a narrative area and a separate row for temperature, humidity and wind.

The shared left edge and separate text roles apply
[Vignelli's white-space guidance](https://www.rit.edu/vignellicenter/sites/rit.vignellicenter/files/documents/The%20Vignelli%20Canon.pdf#page=47)
and the earlier [Butterick spacing guidance](https://practicaltypography.com/space-above-and-below.html).
The mockups use sample readings. A displayed light breeze is a design
example. The live card currently shows wind only above its configured
threshold.

The fragment passed its static check. Browser checks at 320, 360, 390 and
736 CSS pixels covered all three layouts, the fit of the greeting and
readings, the weather sentence and the stable carousel height.

Trevor selected **Beside greeting**, the first preview. Its weather icon and
Tempest temperature sit beside the greeting, and the Chestnut Ridge message
and supporting readings have the full width of the box. This is the selected
design for the next Home weather revision.

### Greeting typography from Somm

Trevor specified the Somm serif in the Wine tab and asked to see greeting
styles in the conversation. The comparison uses the Baskerville Regular and
Italic faces embedded in the live Somm guest menu. Classic uses Regular at a
moderate size, Italic uses the cuvée face, and Display gives Regular more
scale. Each preview keeps the same Beside greeting composition, with the
serif used for the greeting and the existing sans used for live readings.
That division follows [Butterick's guidance on consistent roles for each
face](https://practicaltypography.com/mixing-fonts.html).

The font metadata and character maps confirmed both faces cover all four
greeting strings. The fragment passed its static check. Browser review at
320, 390 and 736 CSS pixels compared all three treatments. “Good morning”
fits on one line beside the temperature at 320 pixels in all three.

### Live Somm greeting and weather

Trevor chose Italic and approved “Feels like” in the supporting line. Home
uses the system Baskerville Italic face for its greeting, matching the Somm
cuvée face. The sky icon and outdoor temperature sit beside it. The weather
box gives “A partly cloudy morning at Chestnut Ridge” and the other daypart
phrases the full text width. Tempest supplies the temperature, feels-like and
humidity. The forecast entity supplies sky conditions and opens the existing
weather popup from either surface. Missing measurements are omitted.

Deployment `8959f2b6159e4166a97c9035c832482e` passed Home Assistant
validation and exact file readback. Local YAML comparison isolated the
change to the greeting and weather cards, and device inventory coverage
passed. Safari verification at approximately 320 and 384 CSS pixels showed
the italic greeting beside 42°, with “Feels like 42° · 61% humidity” beneath
the Chestnut Ridge phrase. Both weather taps opened the forecast.

### Cameras section concepts

Trevor liked the camera grid and asked for mockups that carry forward the
Chestnut Ridge weather card's visual language. The comparison uses the same
six camera views and the same Garage event across the three designs.

- **Status card** matches the weather card's midnight gradient, 18-pixel
  corners and two-line hierarchy. The location leads and the elapsed time
  sits below it. Camera names sit at a consistent edge over a fade.
- **Motion tile** brings the last motion event into its camera's caption.
  The grid keeps all six positions stable. A door event with no matching
  tile would still need a section-level status line.
- **Featured** gives the latest camera more space, with its location and
  elapsed time in a weather-style caption. The other five remain in the
  grid. The feature's position would change as new events arrive.

The copy hierarchy and common alignment follow the shared style guide and
[Butterick's spacing guidance](https://practicaltypography.com/space-above-and-below.html).
The carousel passed its static check and all six previews and captions fit
in each variant across 320-, 390- and 736-pixel browser viewports. The camera
layouts are proposals.

Trevor selected **Status card** and asked for the camera images to stay clear
of a fade. The live layout puts every name below its preview. The six frames
use the native Picture Entity card with the full image contained in a 16:9
preview. Room names and their photos share one tap target. The motion card
uses the same background, border, radius and text styles as the weather
card. It leads with the location and gives elapsed time its own line.

Deployment `60269d7e51164086a98392a65c7a1767` installed the status and grid.
Live Safari inspection found that the native footer styling still shaded the
bottom of the previews. Deployment `1cbb433caf464bad877e76fd0ea700c7`
gave the caption its own strip with a more specific rule. Home Assistant
validation and exact readback passed for both deployments. Safari at
approximately 320 and 384 CSS pixels showed edge-to-edge camera previews
above their captions and confirmed that tapping the Front Yard caption
opened its camera. YAML checks preserved the six camera targets and actions.

Trevor also requested original motion icon ideas. **Viewfinder** frames a
moving point, **Radar sweep** shows a sensor ping, and **Motion trail** uses
short lines and a directional mark. Their rounded strokes follow the Soft
line icons in the navigation. All three fit at their intended 25-pixel size
in a 320-pixel browser viewport. The icon designs remain proposals.

Trevor rejected those three directions and supplied a close-up of a ball
with horizontal speed lines. The new drawing follows that silhouette with
an open circle, two tangent strokes and three short trailing lines. Rounded
ends match Soft line. The drawing uses subdued silver for an elapsed event
and teal during active motion. The preview passed the static check and
both states fit at a 25-pixel icon size in a 320-pixel browser viewport.

Trevor chose orange for active motion and asked for a closer trace. The
revised drawing follows the reference's four horizontal levels, including
the break in the lower middle line and the shorter bottom tangent. The
active stroke is orange (`#ff9a36`) and the elapsed stroke is silver.
Browser review confirmed both treatments at 25 pixels on a 320-pixel
viewport. The orange accent is reserved for active motion.

### Live pale-gold accents and motion icon

Trevor approved the traced icon, marked the clash between the Home tab and
the sun, and asked for the paler yellow across the dashboard and on the
motion icon. The active tab's existing `#efcd96` is the shared accent in
`liquid_glass`. Amber and yellow badges, icons, and chart accents use that
gold at their existing levels of emphasis. The camera card uses the traced
mark with the shared gold during active motion and a quieter gold for elapsed
events. Red, green and orange status colors keep their existing meanings.
The common accent follows the shared guide's restrained emphasis and
consistent roles for repeated signals.

Deployment `fb765f54aca2431f8bc536d8aa61d798` passed Home Assistant validation
and exact readback of all six files. The palette took effect after a frontend
theme reload. The Soft line, Room focus, notification and radon resources
were refreshed as `v=7`, `v=3`, `v=47` and `v=7`, respectively. Safari at
approximately 320 and 384 CSS pixels showed the sun matching the Home tab,
the traced elapsed-motion icon, the Lights view, the Alerts active pill and
the Wine status icon. The camera event remained elapsed during inspection.

Trevor confirmed that an hour-old event should register as elapsed at a
glance. Deployment `87bdd10ee6654480976939c56dec1312` restored silver
(`#b7c1d0`) for elapsed motion and kept pale gold for active motion. Home
Assistant validation and exact readback passed, and Safari at about 384 CSS
pixels showed the hour-old Garage event in silver.

### Casey popup concepts

The Casey chip opens a presence summary, contact shortcuts and a 24-hour
router history. The current “last checked” caption reads the Home Assistant
entity's `last_updated` timestamp. The concepts show the reported transition
time and name home Wi-Fi as the source. The Find My shortcut opens its
People list. The mockups use only example data from Trevor's screenshot.

**Quick check** prioritizes current presence and puts history behind a
disclosure. **Activity** shows the day as a proportionate home/away strip
with labeled transitions. **Contact** gives Call, Text and Find My the
first row of attention. Opaque midnight surfaces, restrained emphasis and
grouped actions follow the shared visual style guide and
[Butterick's spacing guidance](https://practicaltypography.com/space-above-and-below.html).
Browser checks at 320 and 390 pixels covered layout, history disclosure,
local shortcut feedback and reopening the sheet. These are design proposals.

Trevor selected **Quick check**. The sheet leads with Casey's reported
home or away state and when the router reported the change. It keeps Call,
Text and Find My visible and places the 24-hour history under a disclosure.
Trevor also asked for the proportionate home/away timeline to stay visible
above that disclosure. The revised Quick check preview has the labeled bar
above **History details**. Both fit when expanded at 320 CSS pixels.
Trevor confirmed Quick check with clock markers. The preview positions
Noon, 6 PM, Midnight and 6 AM at their times in the rolling window, with
Now at the right edge. Browser checks confirmed legibility at 320 pixels.

Trevor moved “Last 24 hours” to the disclosure and removed the duplicate
heading above the timeline. The approved Quick check sheet is live via
deployment `3e0ee80c813b45c8912d4cc0114018d1` and the Casey resource `v=6`.
The rolling timeline places local-time marks where there is room and shows
gaps in recorded presence. Home Assistant validation, exact file readback,
local timeline checks and the phone-width Safari disclosure check passed.
The three original shortcut destinations were verified in the YAML.

Trevor chose the floating presentation of the existing Lights popup as the
reference for Casey. The revised sheet has a mild 6-pixel backdrop frost,
one floating close button, and the title “Where is Casey?” using the same
Baskerville Italic header as the Home greeting. The expanded history uses
a narrow status column and left-aligned time ranges. This brings the related
labels together and gives repeated times one shared edge, following the shared
visual style guide.

Admin deployments `02e0078039df42568c771bf7e9321350`,
`b284f0ff1212415db4f7fe8a1c66ff6c` (timeline resource `v=7`),
`586456dc615e4394a3835187adcd19f6` and `46ac65ea689444d6bcffb17d4dad5eaa`
passed validation and exact readback. The final Safari check at about 384 CSS
pixels showed the floating panel, frost, italic title, one close button and
aligned history. Expanding the list, scrolling and closing the popup worked.

Trevor asked for the Casey popup to sit nearer the middle of the page.
Deployment `c0b91998b4d14a288b5a23d1c748c548` centers the card and floating
close button together in the available height, with scrolling when the
expanded history needs more room. Configuration validation and exact
readback passed. Safari verified centering in a taller view, accessible
history rows on a shorter phone-width view, and the close button.

Trevor refined the placement so the popup starts about a third of the way
down the screen. The dismissal mockups compare a close icon inside the
header, a Done button below the history, and tapping the frosted backdrop.
The inset control keeps dismissal visible near the title and leaves the
timeline and disclosure grouped together. All three previews opened and
dismissed in a 320 CSS pixel browser viewport.

Trevor chose the inset close button and tap-outside dismissal. The deployed
popup starts a third of the way down on a typical phone viewport and moves
up on shorter screens. The status card uses a 48-pixel minimum row height,
and Find My shares the Call and Text styling. The inset button keeps a
44-pixel target. Following the shared visual guide's grouping principle,
the status and its timestamp stay together in a shorter card.

[Browser Mod's classic style](https://github.com/thomasloven/hass-browser_mod/blob/master/documentation/styles.md#vertically-centered-style-centered)
preserves a working backdrop. The dialog width matches the visible card so
taps right beside the panel reach the backdrop. Final deployment
`42555eb77f344407a2e8fd5b9d1d293f` passed HA validation and exact file readback.
Safari at 390 × 740 verified the resting position, matching shortcut colors,
expanded history, backdrop taps above and beside the card, and the inset
close button.

### Casey borders

The Casey panel and status card now use the Home weather card's midnight
outline. The three shortcuts use a lower-contrast outline, keeping the
presence card ahead of the actions in the reading order. The transparent
dialog leaves rounding to the visible panel so one corner shape defines
its edge. Deployment `79764b5e02164a3291283bbaef4c6e45` passed HA validation
and exact file readback. Safari at 390 × 740 showed the continuous panel
outline and verified both backdrop and inset-button dismissal.

### Tempest weather popup concepts

Trevor asked for weather popup designs driven by Tempest. The current Home
headline already uses Tempest for temperature, feels-like and humidity.
The existing popup starts with a daily forecast and uses the generic weather
entity for its current-condition summary. The proposed data path is local
Tempest station observations for current readings and Tempest's forecast
service for sky conditions and hourly and daily forecasts. Home Assistant
documents these as distinct [local](https://www.home-assistant.io/integrations/weatherflow/)
and [cloud](https://www.home-assistant.io/integrations/weatherflow_cloud/)
integrations. [Tempest's forecast schema](https://weatherflow.github.io/Tempest/api/swagger/)
includes hourly rain probability and daily highs and lows. The live entity
mapping and forecast availability still need confirmation if a concept is
selected. For any later official warnings feature,
[National Weather Service alerts](https://www.weather.gov/documentation/services-web-alerts)
have a specific role independent of the Tempest forecast.

Daily briefing gives current conditions and the next meaningful change the
top of the popup. Rain window leads with hourly probability and keeps the
actual station reading below it. Station view leads with measurements and
puts secondary readings behind a disclosure. The shared visual guide's
spacing and type-role principles keep aligned readings in the existing sans
face and reserve Baskerville Italic for the title. Pale gold marks the sky
icon and cool blue marks rain. The previews use sample readings. At 320 and
390 CSS pixels the mockups fit, and browser checks exercised hourly selection,
station disclosure and dismissal. The weather popup has not been changed live.

Trevor leaned toward Daily briefing with an expandable rain chart. The
combined preview makes the rain headline itself the disclosure and opens
the hourly Tempest probabilities directly beneath it. The afternoon row
shows sky conditions and temperatures, so the chart owns rain percentages.
This follows the shared visual guide's principle of keeping related details
next to their heading and reserving emphasis for the weather change. The
preview starts collapsed, uses the same sample data as the earlier concepts,
and was checked at 320 and 390 CSS pixels for expansion, narrowing and
selection of an hourly bar. This is a design preview.

### Live weather briefing and matching Casey disclosure

Trevor approved deployment and asked to use the same down chevron on
Casey's Last 24 hours row. Both disclosures use a right-aligned chevron
that turns upward while open. The weather chart starts collapsed and sits
directly beneath the forecast headline when opened. The hourly strip
prioritizes conditions and temperature, and the daily rows align highs and
lows. The popup uses the existing Home weather targets and the same serif
title, inset close button, frosted backdrop and quiet outline as Casey.

The live entity list showed the local Tempest station sensors and no Tempest
forecast entity. Current temperature, feels-like and humidity come from those
station sensors. The existing Met.no entity supplies sky conditions and the
hourly and daily outlook, and the popup labels that source. Met.no supplied
hourly precipitation in inches in the live check. The disclosure renders
probabilities when the chosen provider supplies them and amounts when it
supplies those instead. [WeatherFlow Cloud](https://www.home-assistant.io/integrations/weatherflow_cloud/)
would supply a Tempest forecast entity if connected later.

Deployments `4a284492bb9e46649da06a441fdb7fc0` and
`0fdde63f5e7442b68dcbd5ae401c51ad` passed HA validation and exact file
readback. The dashboard resources list uses the weather module at `v=1`
and Casey timeline at `v=8`. Resolved YAML comparison preserved every
card outside the two approved popups. JavaScript checks exercised probability,
amount and missing-data formatting. Safari at 390 and 320 CSS pixels verified
the live forecast, selectable hours, reachable daily rows and dismissal.
Casey's chevron and history disclosure were verified at 390 CSS pixels.

December 24, 2026. Trevor chose “Hourly rain, inches” for the expanded chart.
The heading spells out the unit alongside the measured quantity and keeps its
existing placement above the bars, following the shared guide's grouping rule.
Deployment `5b242ca5e7954a72bcc169a95e471094` passed HA validation and exact
file readback. Updated the registered weather module to `v=2` and verified
the new heading in the expanded live chart in Safari.

### Casey status typography and padding

Trevor flagged the heavy Away label and the timestamp against the edge.
The card uses a 17-pixel regular-weight status, an evenly padded two-line
group, and wrapping for the timestamp when needed. Following the shared
guide's hierarchy rule, the serif title remains the strongest text. The
padding belongs to the existing tile content so it doesn't stack with the
Mushroom default. Deployment `1ebf51b358a14ff59951020e1b28790b` passed HA
validation and exact file readback. Safari checks at 390 and 320 pixels
showed the balanced card, and confirmed that history expands and the popup
closes.

Trevor renamed the Find My shortcut to Location. It opens the same Find My
destination. Deployment `703f0db9e7bf4b039653da7c9bf3a2f1` passed HA validation
and exact file readback. Safari showed Location alongside Call and Text.

Trevor changed Casey’s displayed Away status to **Not home**. The same label
appears in the timeline legend and Last 24 hours rows. Deployment
`ea6ba5a5d9844a86b5d3566724fd35d2` passed configuration validation and
uses `/local/casey-presence-timeline-card.js?v=9`. Safari at 390 CSS pixels
confirmed the current status, legend and expanded history alignment.

### Lights quick popup concepts

Trevor asked to mock up the Home shortcut's four lighting scenes. The
concepts use the Casey popup's midnight panel, inset close button and mild
frost. The serif title replaces the old icon and subtitle. Four tiles keeps
the original scene positions. Scene list aligns names and descriptions
along one edge. Evening first makes that scene easier to hit and separates
All off from the other scene choices. The comparison applies the shared
visual guide's grouping and restraint principles. All three layouts fit at
320 CSS pixels, and preview scene selection and close/reopen were checked.

Trevor approved Evening first. The live popup uses a full-width Evening
scene, paired TV and Bedtime tiles, and a separate All off row. The four
scene service targets matched the prior YAML after resolving aliases.
Deployment `53c9870b3c8b4b959b38c6c58f0616a4` passed HA validation and exact
readback. Safari at 390 CSS pixels verified the layout, quiet borders,
inset close and backdrop dismissal. The scene scripts were not run in QA.

Trevor switched the live popup to Scene list. Evening, TV, Bedtime and
All off use full-width rows with aligned labels and quiet separators.
Deployment `5026fe0318c540f7b65cede3501bcf92` passed HA validation and
exact readback. Safari at 390 CSS pixels verified the four rows and
backdrop dismissal. The four existing scene targets were checked in YAML.

### Main Floor thermostat popup concepts

Trevor specified that the Main Floor popup should retain the Ecobee
influence. Thermostat glance keeps the large, centered current reading and
labels it as the floor average. Side by side compares the reading and
target and opens with the room sensors visible. Both use the established
midnight panel, one inset close button, and restrained color. Following
the shared visual guide's hierarchy and grouping principles, equipment
activity and humidity share a quiet line, while Kitchen's control-sensor
role appears with its reading. At 320 CSS pixels both mockups fit with
their disclosures expanded, and simulated target adjustment worked.

Trevor declined both initial thermostat layouts and asked for a stronger
design pass. Thermostat face treats the popup as an appliance, with one
large current reading and direct target controls beneath it. Temperature
rail shows the gap from the floor average to the target on a labeled
scale. Room readings brings the Kitchen control sensor and Dining Room
readings forward in a table with aligned temperatures and humidity. The
shared guide's hierarchy and alignment principles distinguish measurements,
equipment activity, and controls without stacking framed surfaces.
Browser checks at 320 CSS pixels covered layout, room disclosure, simulated
target changes, and dismissal. These are design proposals.

Trevor chose Thermostat face and asked to build smarter Ecobee controls,
including whole-house Vacation. [Climate notes](climate-notes.md) owns the
verified capability baseline and the proposed hold and Vacation behavior.

### Cellar navigation labels

Trevor renamed the Wine tab to Cellar and the Home tile to Wine cellar.
Both lead to the existing `wine` view. Deployment
`a7e8f9a67d0f434d935bf316fe3ca213` passed configuration validation and
file verification. The resource registry uses `/local/calm-mobile-soft-line.js?v=8`.
Safari at 390 CSS pixels confirmed both labels fit the existing layout.
The Home tile opened the Cellar view during the live check.

Trevor matched the Wine cellar tile to the Cellar tab’s wine glass. Both
use the same outline path, with the tile retaining its status colors.
Deployment `e19eb3aa0bcc4b8190245f7a2b4805e5` passed validation. Safari at
390 CSS pixels confirmed both icons and the tile’s navigation with
`/local/calm-mobile-soft-line.js?v=11`.

### Camera tile motion times

Trevor asked for each camera’s latest motion time in regular weight, aligned
right. The names and times share a caption below each unshaded 16:9 picture.
The compact elapsed label uses the most recent recorded motion or person
detection for that camera. The grid reads seven days of existing binary-sensor
history in one request and updates for new detections. Unavailable history
does not produce a timestamp. Camera actions still open the same viewers.

Deployments `3f1161267ab649d2a79f5b7e8a703d47`,
`3afb856e2544419e9f44819c660e5dd8`, and
`7b4868dc40a94d19b3ce068c590b865d` passed live file and configuration checks.
The first browser check exposed the History API’s default one-day window.
The corrected request sends both bounds and is served through the resource
`/local/camera-motion-grid.js?v=2`. Safari at 390 CSS pixels confirmed all
six captions and image framing. The Front Yard tile opened its camera popup.

Trevor shortened elapsed captions to forms such as `13 min`, `2 hr`, and
`3 days`. Deployment `91eb0a2b7d8d4d67a43754c0348db02b` passed config
validation. Safari at 390 CSS pixels confirmed the captions with
`/local/camera-motion-grid.js?v=3`.

### Security popup concepts

Quiet list puts each entry’s status next to its name and reveals its action
on demand. House check prioritizes a consolidated verdict and groups entry
actions in a disclosure. By entrance keeps explicit controls visible in
Garage and Mudroom groups. All three give away motion alerts their own row.
Using the shared visual style guide and Butterick’s rules on headings,
emphasis and borders, the designs use the existing serif title, reserve
color for meaningful states, and group with spacing and quiet rules.
Carousel navigation and a simulated garage confirmation passed in the
standalone preview. These are proposals for the existing Security popup.

Trevor asked to see House check with both control groups always visible,
without disclosure chevrons. He clarified that the stepped outlines should
be pale green when secure and pale red when an entry needs attention. The
plaque face stays midnight and the traced 45 stays ivory in both states.
Text names the condition and affected entry. The preview’s entry
confirmation and away-motion controls change sample states locally.

Casey’s garage uses a simplified trace of the bucking horse from
[Ford’s trademark specimen](https://tsdr.uspto.gov/img/90356221/large).
Trevor’s garage uses the standalone
[Tesla T vector](https://commons.wikimedia.org/wiki/File:Tesla_T_symbol.svg).
The marks replace the matching generic garage icons and share a 17-pixel
box. Browser checks at 320 and 390 CSS pixels confirmed the two outlines,
both garage marks and unclipped controls.

Trevor shortened the garage button labels to **Open Bronco** and
**Open Tesla**. In the preview, the verb changes to **Close** when the
corresponding door is open. The confirmation still names the physical garage.

Trevor approved rollout of the expanded Security popup. Deployments
`bf002a126dda4d85b96186f730df345f` and `7f57c3bc73264befaaa011f76c687e89`
passed configuration validation. The live resource is
`/local/security-house-check-card.js?v=1`. Safari at 390 CSS pixels confirmed
the green outlined plaque, both expanded control groups, the vehicle marks,
the confirmation and cancellation flow, and dismissal by tapping outside.
No garage, lock, or motion-alert command was sent during verification.
The card confirms unlocks as shown in the approved design. It routes closing
through the existing guarded script and hazard popup, and rechecks the
requested direction if a door changes during confirmation. Mocked checks
covered changed state, hazard active or unavailable, and lock routing.

### Generator badge

Trevor supplied the squared G with a tapered underline for Generator. The
trace keeps both shapes in the existing status color on the Home tile and
the pop-up. Deployment `3b681ee18e6f4334be7ec1913bc0e486` passed validation
and Safari showed both icons using `/local/calm-mobile-soft-line.js?v=9`.

Trevor requested slightly more negative space. The trace now has lighter
outer edges, a more open G, and a slightly thinner underline with more
separation. Deployment `9ed1dbf40f544ffb8bb092d21783c6b0` passed validation.
Safari at 390 CSS pixels showed both icons with resource version 10.

### Home Security icon options

Trevor asked for more personality in the Security tile. Shield & sword,
Knight’s visor, and Gatehouse use the Soft line family’s rounded strokes
and preserve the readable status line. The shared visual guide’s restraint
principle keeps the same silhouette in both states and uses color and text
to signal an issue. All six examples were inspected at 360 CSS pixels.

Trevor asked for a stronger second pass. Visored helm, Watchdog, and Iron
key use filled shapes with a few open details. The project’s actual-size
verification rule led to 20-pixel tile samples alongside larger proofs.
The 390-pixel browser preview showed both status colors, and the
320-pixel layout check confirmed all six captions fit.

Trevor dropped Visored helm and asked to explore Watchdog and Iron key.
Shepherd, Hound, and Head-on distinguish the dogs by ear and head shape.
Round bow, Clover bow, and Diamond bow distinguish the keys by the handle
silhouette. The same 20-pixel tile proof and larger reference show which
details survive at dashboard size. The browser showed all six at 390
pixels, and the status toggle and caption fit passed at 320 pixels.

Trevor asked for more shepherd variations. Alert profile uses a squared
muzzle and tall ears, Long coat uses a fuller neck silhouette, and
Standing watch uses the whole dog. The shared guide’s size and contrast
principles informed the solid shapes and 20-pixel proofs. Browser checks
covered all three at 390 pixels and confirmed the alert state at 320 pixels.

Trevor chose Clover bow for the Home Security tile. The live tile uses the
same 20-pixel shape from the approved preview and applies its existing
secure, warning, and alert colors. Deployment
`f570f500ebe44f469b45602bfe9e2e30` passed validation. Safari at 390 CSS
pixels showed the key on Home and verified the tile opens Security.

## December 22, 2026 — Espresso icon ideas

Trevor requested new espresso icon ideas. The local comparison in
`.tmp/ha-home-design/espresso-icon-ideas.html` contains **Portafilter**,
**Demitasse**, **Compact machine** and **Coffee bean**, each in the existing
Espresso / Clean tile. The proposed line icons use the current green status ink
and calm card treatment. Demitasse is the assistant's recommendation for its
readability at phone size; no option has been selected or deployed.

The [shared visual style guide](../../../ames/foundation/VISUAL_STYLE.md) and
[Butterick's restrained-border guidance](https://practicaltypography.com/rules-and-borders.html)
inform the preserved spacing, single subtle card boundary and limited emphasis.
The icon drawings and recommendation are design judgments, not expert endorsements.
Static validation passed. In-app browser screenshots covered all four variants;
a 320-pixel viewport check confirmed the Portafilter tile fits without horizontal
overflow. Carousel navigation passed. Physical iPhone rendering and live Home
Assistant changes are outside this concept review.

### More cup, machine and bean variations

Trevor asked for more versions of the original options two through four:
Demitasse, Compact machine and Coffee bean. The separate comparison in
`.tmp/ha-home-design/espresso-icon-refinements.html` preserves the first preview
and adds nine drawings: Low, Round and Glass demitasse; Minimal, Gauge and Lever
machine; Organic bean, Solid bean and Bean pair. No selection or live change
follows from the exploration.

The same checked shared-style and Butterick passages above apply: preserve the
card hierarchy and restrained border, with shape as the variable. Static checks
passed, all nine shapes were visually reviewed in the in-app browser, and
carousel navigation worked. Checks at 390 and 320 pixels found no horizontal
overflow; the solid bean's filled silhouette and contrasting seam were verified
at 320 pixels. The phone-size previews remain separate from physical iPhone QA.

### Coffee bean shapes

Trevor initially selected Low demitasse, then asked to explore different bean
forms before the icon change was applied. No deployment plan was prepared or
applied. The new comparison in `.tmp/ha-home-design/espresso-bean-shapes.html`
shows Slender bean, Round bean, Plump bean, Split bean, Bean duo and Bean trio.
These are visual silhouette names, not claims to identify botanical varieties.
The outline and filled versions preserve the existing Espresso tile and status
color; the earlier shared-style reasoning continues to apply.

Static validation passed. All six shapes and carousel navigation were reviewed
in the in-app browser at 390 pixels; the 320-pixel check showed the Bean trio
without horizontal overflow or clipped tile content. No live Home Assistant
configuration was changed. The final espresso icon choice remains open.

### Low demitasse and Home systems rollout

Trevor confirmed Low demitasse, option one from the nine-design refinement,
following the bean exploration. He also requested all six system icons about
10% larger, text shifted slightly right, and the name Home systems.

The live dashboard now uses the approved cup paths with a 1.7-unit rounded
stroke, scales each system icon wrapper by 1.1, and increases only these tiles'
icon-to-text gap from 8 to 12 pixels. The Home systems heading is live. The
shared visual style and checked Butterick passage above inform the preserved
hierarchy and restrained border; the exact scale and gap implement Trevor's
current preference. Existing actions, status text and colors were preserved.

Deployment `c038dc4cf68a4fd2a52b2db2559d7667` passed Home Assistant validation
and exact live readback. Refreshed desktop Safari showed all six icons and the
new heading. The approved cup paths, six state/color cases and scoped spacing
were checked locally. Mobile-client verification remains separate. See the
[implementation evidence](audit-history/2026-12-22-home-systems-icons.md).

Trevor then requested another 10% enlargement. The current system icon scale is
`1.21` (10% above `1.1`, or 21% above the original), with the same 12-pixel text
gap. Deployment `d1c168eb6f164779a826dcb4ecf5f56c` passed validation and exact
readback. A fresh desktop Safari tab confirmed the enlarged icons fit cleanly.

Trevor requested the Home systems Water drop match the top Water tab. The tile
now uses that tab's exact Soft line path, including its inner water line, with
the current tile sizing, status colors and spacing. This reuses the established
icon vocabulary. Deployment `555e170dbac442e78e5dd1de41931b57` passed validation
and exact live readback; a fresh desktop Safari tab verified the visual match.

## December 22, 2026 — Vacation lighting popup concepts

Trevor requested quieter mockups for the crowded Vacation sheet and a review
of its purpose and actual automation behavior. **Quiet summary** is the
assistant's recommendation; **Night plan** and **Rooms first** expose the same
plan through time or room scope. None has been selected or deployed.

The concepts separate enabled mode from current routine, replace solar-degree
telemetry with ordinary language, and make ending an explicit confirmed action.
The plan and room details disclose on request. Existing Home status styling,
requested vacation pushes, intentional-light alert exclusions and return/Wynn
protection remain controlling. Potential staggered room activity, guest pause,
manual arrival handoff and more accurate dawn behavior/copy are proposals.

The [behavior review and design evidence](audit-history/2026-12-22-vacation-lighting-design-review.md)
retain the live-source boundaries, phase table, open preference questions and
source-to-decision reasoning. The shared visual guide, Butterick headings/space
and Brown flexible-typesetting passages informed restrained emphasis, grouping
and actual-size checks. The uncommitted inline preview is
`.tmp/ha-home-design/vacation-lighting-concepts.html`. Static validation and in-app
browser checks at 390 and 320 CSS pixels passed for the inspected layouts and
local interactions; physical iPhone and live HA behavior remain untested.

### Selected Night plan and varied activity

Trevor selected **Night plan**, with quiet left-side icons, especially sunrise
and sunset. He confirmed both natural occupancy activity and the overnight glow,
and a houseguest pause. He additionally requested small daily timing variation
and several coherent formulations with more sophisticated randomness. These are
authorized decisions, superseding the open preference questions above.

The implementation uses a stable date-seeded plan with weighted household
patterns, a shared early/late pace, independently varied room starts and ends,
short room changes and bounded clock/solar windows. Houseguests pauses further
lighting changes without darkening an occupied house; switching it off resumes
the current plan. The selected timeline uses subdued sunset/moon/lamp/sunrise
icons, actual planned times for tonight and ordinary state language. The same
checked Butterick and Brown passages above inform hierarchy and real-size QA.
Implementation and live verification status are tracked in the vacation review.

### Phone correction: established typography, frost and closing

Trevor requested removal of the duplicate title above the sheet, the regular
italic heading at the shared popup scale, a common left edge for icons/time
labels, frost and the other popups' closing behavior. Vacation now uses the
existing Baskerville/Georgia italic heading rules and shared inset close button,
with a translucent dark glass surface and mild backdrop frost. Enabled sits
inside the status inset, leaving the title and close button room.

The guide's font-role and alignment principles, together with the previously
checked Butterick passages, inform the correction. The user's current frost
choice supersedes the initial opaque surface. HA validation and exact live
readback passed. Safari verified appearance and closing with X, outside tap
and Escape; updated physical iPhone rendering remains unverified. See the
[implementation evidence](audit-history/2026-12-22-vacation-lighting-design-review.md#phone-feedback-shared-popup-styling-and-dismissal).

### Purposeful tag and grouped switches

Trevor found Enabled detached and the lower controls unfinished. He requested a
subtle aligned tag, clean On/Off toggles and purposeful grouping. Enabled now
sits next to the phase as a quiet outline tag. Vacation lighting and Houseguests
share one compact native control group, replacing the loose return caption and
Start/End links. Their switches call the existing scripts through two derived
template controls, preserving cleanup and guest behavior.

The shared guide's grouping/alignment rules and previously checked Butterick
passages inform the placement and restrained emphasis. HA validation, template
reload, exact readback and live Safari checks passed; no physical mode toggle
was used for QA. Updated phone rendering remains unverified. The
[implementation record](audit-history/2026-12-22-vacation-lighting-design-review.md#purposeful-status-and-onoff-controls)
retains the decision, source boundaries and checks.

## December 23, 2026 — Light bulb icon alternatives

Trevor requested other light bulb ideas. The comparison in
`.tmp/ha-home-design/light-bulb-options.html` offers Round globe, Classic bulb,
Edison bulb, Solid bulb, Radiant bulb and Loop filament. Each is shown at
24 pixels for the top tabs and 16 pixels in a Lights shortcut, using the
existing neutral and warm lighting colors. No option has been selected or
deployed; the previews perform no Home Assistant actions.

The [shared visual style guide](../../../ames/foundation/VISUAL_STYLE.md) and
previously checked [Butterick border guidance](https://practicaltypography.com/rules-and-borders.html)
inform the quiet grouping, restrained emphasis and realistic icon-size proofs.
The drawings are design proposals. Static validation passed; all six shapes
and carousel navigation were reviewed in the in-app browser at 390 pixels,
and the 320-pixel check showed the paired proofs without horizontal overflow.
Physical iPhone and live HA presentation remain separate checks.

### Round globe with curled filaments

Trevor favored the first outline, Round globe, and requested a few versions
with curls. The comparison in `.tmp/ha-home-design/curled-bulb-options.html`
retains that exact shell and base while varying the interior: Single curl,
Twin curls, Loose coil and Heart curl. The 24-pixel tab and 16-pixel shortcut
proofs keep the existing neutral and warm colors. The interior starts at a
lighter 1.35-unit stroke to leave the curls open at small sizes.

The earlier shared-style reasoning still applies: preserve the chosen outline,
keep emphasis restrained and judge detail at actual display size. Static checks
passed. All four curl variants and carousel navigation were visually reviewed
in the in-app browser at 390 pixels; the 320-pixel layout check found no
horizontal overflow. No curl treatment has been selected or deployed, and no
Home Assistant configuration or device state changed.

Trevor selected **Loose coil**, option three, for the top Lights tab and the
Home shortcut. Both now share `calm:lights` and the same filled path, derived
from the exact approved SVG in `www/icons/lights-loose-coil.svg`. Existing
shortcut actions and state colors remain. The current Soft line resource is
`/local/calm-mobile-soft-line.js?v=17`.

Live QA caught a custom-icon loading-order fallback that left the shortcut
blank. A scoped, once-per-element refresh through the public icon property
resolved it. Syntax, source-path, provider and YAML semantic checks passed;
HA validation and exact readbacks passed, and Safari showed the selected coil
in both places together. Physical iPhone rendering remains untested. The
[deployment and diagnostic evidence](audit-history/2026-12-23-loose-coil-lights-icon.md)
records the guarded deployments and preserved concurrent focus styling.


## Lights page refinement concepts after the Notes redesign

Trevor requested small visual updates and ideas, not deployment. Read-only live
Safari inspection confirmed Room focus still uses a heavy sans-serif title,
four large scene tiles, a Schedules & settings disclosure and rounded room
cards. The existing room organization and explicit device controls remain the
basis of the proposals. The newly selected Loose coil icon is retained.

The conversation preview `lights-page-refinements.html` in this thread's
visualization directory compares **Soft cards**, **Open rows** and **Scene
strip**. Soft cards is closest to the existing layout; Open rows is the
assistant's recommendation for continuity with Notes and Environment; Scene
strip reduces the scene area to one row. All use the established italic
Baskerville page heading, quiet Vacation stripe beneath scenes, aligned status
text and progressively disclosed room controls. The first six rooms and sample
states are shown. Office uplights are labeled intentionally unplugged, retaining
Trevor's prior context. No option has been selected.

The shared visual guide and the checked [Butterick heading
passage](https://practicaltypography.com/headings.html) and [spacing
passage](https://practicaltypography.com/space-above-and-below.html) inform fewer
competing levels, lighter emphasis and closer grouping. The italic page title
follows Trevor's existing house identity; it is not attributed to Butterick's
preference for bold headings. Type and controls reuse the existing font roles.

Static fragment checks passed. Native Safari reviewed all three variants at
390px product width and a narrow, approximately 288px product width using 300%
zoom. Room expansion, local brightness/power feedback, scene selection, variant
navigation and opening/closing settings were exercised. The final change only
hides redundant Off text beside an off room. The in-app browser was unavailable;
physical iPhone presentation is unverified. Preview actions are local only. No
live light, scene, schedule, dashboard configuration or frontend file changed.

### Preserve the useful light-state cues

Trevor corrected the concepts for losing good existing elements, specifically
the off-light icons. The updated conversation preview
`lights-page-refinements-restored-cues.html` restores the original
`mdi:lightbulb-off-outline` beside each off room's chevron in all three variants.
On counts, brightness and availability remain visible. An unavailable room is
not represented as off; when available lights are off but another light is
unavailable, both conditions remain legible. Visual refinement must preserve
these useful distinctions and their familiar placement.

The existing `www/lights-room-focus-card.js` supplied the placement and state
semantics. Static fragment validation passed. Native Safari verified all three
variants, including narrow rendering and local simulated on/off transitions;
the partially unavailable state retained its warning and appropriate off icon.
No live HA state or configuration changed. The preview remains illustrative,
with six sample rooms rather than a full functional dashboard replica.

### Selected combination: soft cards and a scene strip

Trevor chose option one's soft room cards with the compact scene strip and
requested a better Schedules & settings dropdown. The updated conversation
preview `lights-soft-cards-scene-strip.html` combines those treatments and keeps
the restored off icons, on counts, brightness and unavailable distinctions.

Schedules & settings is a full-width disclosure below the Vacation stripe,
above Rooms. It expands in place into three calm, labeled rows: Schedules
(Door, stairs & foyer), Overrides (Guest and sleep holds), and Vacation lighting.
The rows retain the existing three destinations from the current dashboard
configuration. The preview starts expanded to show the proposed treatment;
collapsing it restores the compact page. Detail destinations are illustrative,
not an implemented replacement for their existing controls.

The shared guide and previously checked Butterick spacing and border passages
inform the aligned text, restrained separators and close grouping within the
disclosure. The chosen soft room surfaces and compact scenes follow Trevor's
selection. Static validation passed; Safari verified expanded/collapsed layout,
all three destinations, Escape return and narrow rendering at approximately
288px product width. Physical iPhone presentation remains unverified. No live
HA configuration or device behavior changed.

Trevor rejected the horizontal rules framing Schedules & settings. The revised
`lights-quiet-settings.html` preview removes both outer rules and the expanded
menu's row dividers, grouping by alignment and spacing instead. The preview
starts collapsed and keeps the icon, label, chevron and existing destinations.
This follows the shared guide's selective-emphasis rule and Trevor's explicit
correction. Static validation and Safari review of both states passed; this is
a preview-only correction, with no live deployment.

### Live rollout of the approved refinement

Trevor: “Looks good. Make this the live lights page.” Applied the approved
`lights-quiet-settings.html` treatment to `www/lights-room-focus-card.js`:
italic house heading, four-part scene strip, soft room surfaces, restrained
gold dimmers, retained off icons and unruled Schedules & settings disclosure.
The Vacation stripe reads the same existing phase sensor as Home, appears only
while Vacation is enabled, and opens the existing Vacation popup. Unknown
phase data remains explicit instead of implying an active routine.

The three settings rows reuse the exact configured popup actions. Their
destinations and controls remain owned by the existing dashboard YAML. A
nonmatching settings configuration falls back to its original embedded card.
All configured rooms, group and individual controls, explicit power buttons,
special chandelier routing, unavailable distinctions and initial Kitchen
expansion are retained. No dashboard YAML, automations, scripts, helpers or
physical light states were changed by this rollout.

The live card matched the repository baseline before editing. Admin deployment
`e8d1252b36f34f69b64951dae4ac80fa` passed HA validation and independent exact
readback, with no reload or Core restart. Before SHA-256:
`5ed68c314461a8b059c30c0c1a54cd36c35cb34f526965bdcdb60c29f9c64867`;
after: `324f655b3d0d5215e6b5a375be331f86f34e4be912a1ae12b4c7b7c0966b0848`.
The supported Resources UI updated `/local/lights-room-focus-card.js?v=4` to
`/local/lights-room-focus-card.js?v=5` and showed the saved registration.

JavaScript syntax, whitespace checks and all five focused Node tests passed:
popup routing without device calls, unknown-settings fallback, Vacation state
truthfulness, on/off/unavailable summaries and preserved light service routing.
Device inventory coverage passed with 183 active references. Live Safari at
phone-like width verified the scene strip, typography, collapsed and expanded
settings, all three real popups, room disclosure, individual brightness/power/
details controls, off icons and on/unavailable summaries. No physical lighting
action was used for QA. Physical iPhone presentation remains unverified.

Safari briefly lost its LAN connection during resource verification; existing
Home and Resources sessions also showed reconnecting while admin health stayed
available. The browser connection recovered without a task-initiated restart,
after which the resource update and live visual checks completed. No network or
security settings were changed. The shared guide and source-to-design reasoning
above continue to apply. Rollback uses the guarded deployment backup followed
by a fresh frontend resource version for the restored bytes.
