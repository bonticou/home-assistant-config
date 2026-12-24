# Notification detail surfaces

Notification and task details should be designed surfaces, not raw Home
Assistant entity popups. A person opening "Details" is asking what the home
knows, why it matters now, and what should happen next.

## Brief first — December 23, 2026

Trevor rejected the dense, report-like popup in his phone screenshot and asked
that the correction apply across these popups. The shared Notes sheet now opens
with a short title, one useful date, a brief explanation and the relevant action.
Avoid stock headings such as “On record,” “What happens next” and “Timeline” on
every note. Do not repeat the deadline in a paragraph, fact row and timeline.

Keep safety instructions, consequential fees and identifiers needed at the
destination in the first view. Put attribution, original owner quotes, source
check dates, extra facts and reminder mechanics under **More details**, closed
initially. This disclosure is optional; short notices do not need one. Preserve
the user's place when live data rerenders an open sheet. Use the top close
control; do not add a second full-width Close button below a non-actionable note.

Write a note for a person to read in a few seconds. Retain material uncertainty
in that brief; a short presentation must not imply a payment, filing or receipt
has been verified when it has not. Full provenance remains in the owning record.
This is the default for all Notes detail popups, including saved records,
maintenance, deadlines, routine care and live safety notices.

Trevor's placement correction: center these sheets vertically on phones as well
as larger screens. Keep safe-area margins and a viewport-bounded height; expanded
content scrolls inside the body while the title and close control stay reachable.

## Named destinations and precise states — December 23, 2026

Trevor's school-tax example exposed vague “portal” copy and generic “Open page”
buttons. Name the institution and destination: **North Castle tax bills**, **New
York biennial filing**, or **U.S. passport renewal**. A link must reach the useful
task or information; omit placeholder Notes/Home links that merely return to the
same section. A record and its calendar entry should offer the same useful route.
Keep the amount and any required lookup identifier visible and copyable. Do not
refresh a source-check date merely because wording or delivery changed.

Use **Paid**, **Filed**, the last service date, or the next deadline where those
facts are known. A future annual payment window without a recorded bill is an
**expected deadline**, not a newly verified unpaid bill. Passport/license dates
are expiration dates; a snooze pauses reminders and does not imply renewal.
Live alerts belong in Needs attention, not the calendar by their observation
timestamp. Explicitly dated action-window items may still appear in both.

Match supporting instructions to the actual condition: room-temperature alerts
must not inherit basement-humidity snooze instructions. Keyboard Tab/Shift-Tab
stay inside an open sheet; closing returns focus to the originating row without
a colored perimeter around the close control.

## Action confirmations

Use the shared [Calm confirmation sheet](../www/calm-confirmation.js) for
Home pickup completion and Notes actions. Put the action's context in a short
title and use Cancel and a named confirmation button. Keep supporting details in
the originating surface. Use the italic serif title, navy surface, and rounded
navy and pale gold buttons.
Start keyboard focus on Cancel and use quiet focus treatment. Escape and an
outside tap dismiss the confirmation. Only the explicit action submits it.
Retain the pickup date or note action the person reviewed. If the note changes
while the confirmation is open, ask them to review its current action.

See [rollout and verification](audit-history/2026-12-23-calm-action-confirmations.md).

## Core rule

Do not send reminder, task, or workflow "Details" actions to HA `more-info`
unless the surface is explicitly diagnostic. Raw entity history is for
telemetry inspection; it is not the right UX for deciding whether to plant,
clean, check, renew, snooze, or resolve something.

For Notification Center, render custom calm detail sheets inside
`www/house-notices-card.js`. Other dashboards may use designed inline panels,
browser-mod dialogs, or domain-specific custom cards, but they should follow
the same content standard.

## Shape the detail to the notice

Detail sheets should be context and content aware. Use the questions below as a
menu, not a mandatory template. The surface should answer the things a person
would naturally wonder about that specific notice, and omit sections that would
feel forced.

For actionable reminders and guardrails, consider:

- What this means: one plain-language explanation of the situation.
- Why now: the facts, dates, thresholds, or rule that triggered the notice.
- What to do: the primary action, plus useful secondary actions like snooze.
- What happens next: how Home Assistant state, future notifications, and the
  dashboard narrative change after the action.
- What will be watched afterward: the concise rule or sensor set that remains
  active.

For ambient notices, FYIs, seasonal observations, or delight, use softer
section labels and lighter content. Examples include `Good to know`, `Why it
matters`, `A small note`, `Fun fact`, `What changed`, or `Worth watching`.
These notices may have no action section at all.

If a detail view cannot answer those questions, improve the notice data before
adding more UI.

## Choose the right surface

Use a bespoke surface based on the message:

- Action and rationale: best for reminders and tasks. Use summary, compact
  facts, after-action text, and direct buttons.
- Data and trend: use a beautiful compact chart when the trend changes the
  decision. Prefer ApexCharts or a custom chart with restrained colors, clear
  units, visible thresholds, and a sensible time window.
- Timeline: use a calm visual timeline or bulleted history when sequence
  matters. Do not expose the stock HA activity/history view as the primary
  explanation.
- Education: use a short explainer with facts, care notes, and confidence
  context when the purpose is understanding.
- Diagnostics: use HA `more-info` only for raw entities, troubleshooting,
  calibration, and telemetry-focused dashboard cards where the user expects
  history/debug controls.

## Data contract

Notice items in `sensor.house_notice_timeline` may include:

- `date`: the real date the item is due, expires, should be reviewed, or should
  otherwise appear on the Upcoming timeline.
- `due_prefix`: the label for `date`, usually `Due`, `Expires`, `Review`, or
  `Check`.
- `url`: the next useful destination for the notice. Prefer the actual external
  payment, renewal, reference, or source page when that is the natural next
  step; use an internal dashboard path only when the next action really lives
  inside Home Assistant.
- `basis_date` / `basis_prefix`: supporting context, such as when reminders
  start, when the bill opens, or the prior maintenance record.
- `show_in_upcoming`: true when an action-window item should still appear in
  Upcoming by its real `date`.
- `details.summary`: calm explanation of the notice.
- `details.brief_summary`: optional authored first-view explanation; a longer
  `summary` remains available under More details. Current named tasks also have
  concise display instructions in the shared component; facts still come from
  the live item.
- `details.note`: a short qualification or safety instruction in the first view.
- `details.essential_facts`: facts that must appear before the disclosure. The
  component also retains copyable identifiers, named fees and safety warnings
  there. Do not put safety-critical information only in supporting copy.
- `details.facts`: short facts or thresholds that justify the notice. Set this
  to an empty list when a notice should not show a facts section.
  Fact entries may be strings or objects such as
  `{'label': 'DE file no.', 'value': '6672495', 'copy_value': '6672495'}`
  when the detail sheet should show a small copy control.
- `details.after_action`: what changes after the primary action.
- `details.tracking`: what the home will continue watching.
- `details.timeline`: optional concise timeline entries when history matters.

Legacy section-title fields may remain in source items but no longer create a
stack of headings. After-action copy, tracking and history are supporting detail,
unless a material warning also needs to be repeated briefly in `note`.

When details are missing, the UI may fall back to the notice narrative, due
metadata, group, and existing actions. Fallbacks are acceptable for generic
notices, but high-frequency or confusing reminders should get bespoke details.

## Deadline and action-window model

For notices with a real due date, model two concepts separately:

- Timeline date: the actual due, expiration, review, or maintenance date. This
  drives Upcoming, sorting, and the visible `Due ...` line.
- Action window: when Trevor should start doing something. This can drive push
  reminders, snoozes, and completion actions.

Needs Attention uses the current action window: include active guardrails and
items ready to be handled, even when their deadline is later. Upcoming remains
a timeline of actual due dates. The same current-cycle item may appear in both.
Keep the real due date visible and the reminder-open date as supporting context;
never substitute the opening date for the deadline.

Completion should clear the current cycle only. For recurring notices, stamp the
specific bill/month/year, tax year, document renewal window, or maintenance
cycle that was handled; do not turn off future periods. Future cycles should
continue to appear when their own due dates and action windows arrive.

## Design standards

Detail surfaces should feel like part of the calm mobile dashboard:

- mobile-first bottom sheet or focused panel
- strong title, group, and status hierarchy
- compact facts instead of dense tables
- direct actions in the sheet, not hidden in raw entity controls
- restrained colors with only meaningful severity accents
- content-sized containers that end when the content ends, with a max-height and
  internal scroll only when a detail is genuinely long
- no overlapping HA debug/history/activity content behind the sheet

If a chart is used, it should be legible at phone width, show only the series
needed for the decision, and include threshold context when a threshold caused
the notification.

## Notification Center standard

The Notification Center's `Details` action must open the custom detail sheet in
`house-notices-card`. It must not dispatch `hass-more-info` for reminder/task
items. `Open page` may navigate to the relevant dashboard, and diagnostic
entity popups may still exist elsewhere for non-task dashboard cards.

## Recent feed standard

Recent is not an action receipt log. It should help Trevor reconstruct
meaningful notices from the last couple of weeks, not list every button tap.

Hide routine action events from Recent by default, including:

- completion acknowledgements such as `Done`, `Water done`, `Mark captured`,
  `Replaced`, or similar maintenance receipts
- snoozes and notification clears
- `Opened` or `URI` actions
- low-risk inline task handling where the visible result is that the active
  notice disappears

Routine actions may still be recorded in `sensor.house_notice_history` for
context, diagnostics, or future detail timelines. To show an action in Recent,
the action/event must opt in explicitly with metadata such as `recent: true`,
`keep_recent: true`, or `history: recent`, and the reason should be audit,
safety, money movement, access/security, or another user-visible consequence
that is genuinely worth seeing later.

## Garbage and recycling card exploration — December 23, 2026

Trevor supplied a screenshot of the Home garbage/recycling bar and requested
new designs. These are proposals for discussion; no design has been selected
and no Home Assistant change or deployment is part of this exploration.

| Concept | Design decision | Tradeoff |
| --- | --- | --- |
| Refined | Keep the familiar mint surface, reduce competing bold text, and separate timing from the material list | Closest to the existing interface; recommended starting point by Ames |
| Task card | Lead with “Take the bins out” and place completion in a distinct footer | Strong action hierarchy, with a larger footprint |
| Collection list | Give household garbage and the recycling stream separate readable rows | Clearest checklist, with more vertical space |
| Quiet drawer | Let the summary expand to reveal materials and completion | Compact when closed, but adds a tap to read the recycling stream |
| Time first | Lead with the set-out time above the task | Makes timing prominent, with less emphasis on the task title |

Every concept uses the screenshot's household garbage and glass/cans/plastic
stream, after 4:00 PM tonight. Completion remains a separately labeled,
confirmed action for the current pickup. The preview clears its local reminder
after confirmation. Existing holiday exceptions, morning deadlines, future
cycles and live state remain owned by the existing implementation; these
mockups are not live schedule evidence.

Applied the [shared visual guide](../../../ames/foundation/VISUAL_STYLE.md).
[Butterick's headings guidance](https://practicaltypography.com/headings.html)
informs the smaller set of type roles and restrained bold emphasis; his
[spacing guidance](https://practicaltypography.com/space-above-and-below.html)
informs grouping the title with its materials and separating the action.
[Tim Brown's flexible typesetting](https://alistapart.com/article/flexible-typesetting/)
informs checking line length, leading and margins together at phone widths.
The specific sizes, colors and recommendation are Ames's design judgments,
not expert endorsements.

Verification: fragment syntax passed. All five concepts were visually checked
in the in-app browser at 390 CSS pixels; Refined, Task card, Collection list
and Quiet drawer were also checked at 320 CSS pixels. Drawer collapse/expand,
completion confirmation, cancel and current-pickup clearing worked locally.
Narrow-width inspection prompted keeping the time/unit together in the drawer
and reserving space for button icons. The preview follows light/dark appearance;
visual inspection used dark appearance, not the actual HA phone client.

### Trevor's feedback on these concepts

Trevor said the initial proposals seemed unaware of the current project's style.
They are not accepted designs; withdraw the initial Refined recommendation as a
project-fit judgment. The exploration over-weighted the older mint sticky bar
and did not sufficiently reflect the newer Home and Notes work.

Current implementation context is the navy liquid-glass palette, restrained
warm pale-yellow accents, Baskerville/Georgia italic section headings with
regular sans-serif operational text, compact rows and selective disclosure.
Notes from the desk connects operational reminders with Eames and owning
records; proposals must preserve that context and current-cycle completion.
Future card concepts should be assessed in that existing Home composition,
with type roles retained, rather than as isolated generic task cards. This
feedback does not select a replacement design or authorize live changes.

### Revised Home-context study

Trevor asked to see revised concepts after the context correction. The new
preview shows a bounded Home composition using the existing Good evening
Baskerville italic heading, navy glass and pale-yellow accent; it invents no
weather, device readings or extra household tasks. Quiet banner preserves the
notice's position above the greeting. Home row places the notice below it,
without a surrounding card. Compact + sheet uses a quiet card whose body opens
the designed Notes detail, with completion on a separate control. Home row is
Ames's current recommendation for discussion, not Trevor's selected design.

Reused the already-read Butterick/Brown principles linked above: retain
established type roles, reduce competing emphasis, group related content by
space and evaluate wrapping in the intended medium. Concrete palette and
heading rules come from `themes/liquid_glass.yaml`, the Home
`home_somm_heading` style and the current Notes renderer. The sheet uses a
regular Baskerville title, centered placement, a neutral close-control focus
treatment and focus return to the originating action.

All three concepts were inspected at 320 and 390 CSS pixels in the in-app
browser; the fragment has no horizontal overflow at 320. Local detail opening,
confirmation, cancel, focus return, reverse Tab wrapping and reminder clearing
were checked. Baskerville is installed locally and the greeting's computed
family matches the project stack. These are local previews, not actual iPhone
or live HA verification. No production assets, rules, helpers or state changed.

### Selected and implemented: Quiet banner

Trevor selected **1 — Quiet banner** from the revised study. The Home reminder
now uses that presentation above the greeting, with separate Details and Taken
out controls. Its centered task sheet preserves the established Notes typography,
restrained close control and optional supporting detail. The existing collection
schedule, holiday handling, push rules and confirmed current-pickup action remain
authoritative. See [implementation and live checks](audit-history/2026-12-23-garbage-quiet-banner.md).

The later approved **Slim + Recycling loop** replaces this initial banner
layout. Keep its two text lines compact: title, then the scheduled recycling
materials in warm pale yellow. Timing stays in its smaller Details sheet.
The implementation history linked above preserves both selections and checks.
