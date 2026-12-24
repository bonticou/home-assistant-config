# Calm action confirmations

December 23, 2026 ET

Trevor's phone screenshot showed the Home pickup confirmation using a generic
heading, bright blue OK and a perimeter focus outline. The Home banner and its
detail sheet shared the same stock button-card confirmation. Notes actions
used a separate browser prompt. Those were the two stock action confirmations
found in the Calm dashboard. The Security panel already had an inline guard.

The shared sheet uses a centered navy surface, frosted backdrop, italic
Baskerville heading, neutral Cancel and pale gold action. The pickup says
“Pickup taken out?” with “Mark taken out” to confirm. Notes uses the action's
label and the note title. The copy and styling apply the shared visual guide
and Butterick's [heading](https://practicaltypography.com/headings.html) and
[spacing](https://practicaltypography.com/space-above-and-below.html) guidance
for restrained emphasis and grouping. Cancel receives initial focus with
text-based keyboard feedback. Escape and outside dismissal resolve as Cancel.

The pickup action retains the date selected when tapped and requires a valid
date before calling the existing completion script. Notes rechecks the shown
action against its current timeline before calling the same service with the
same data and target. This protects against an action changing while the new
sheet is open. Appointment, payment, reminder, and security automation logic
was outside the frontend rollout.

## Deployment and verification

Reviewed deployment `af3de85d786a4ea4975aa27c702063c5` added the shared
module, Notes integration and resource version, and replaced the pickup
prompt. The first live check found that the nested button-card eagerly
evaluated its JavaScript configuration and opened the confirmation on load.
The sheet was canceled without writing a completion. Reviewed follow-up
`afd8b330abf840a09c790073ceff41c5` routed both pickup buttons through the
existing Browser Mod click event. Both deployments passed HA validation and
exact file readback. The Notes resource was advanced to v69 through the
hash-guarded resource tool and independently read back.

JavaScript syntax, dashboard and configuration YAML, device inventory coverage
and existing Notes checks passed. The browser fixture at 320 pixels verified
44-pixel buttons, default Cancel focus, Escape and keyboard navigation. Mocked
acceptance used the selected date, preserved the Notes service payload and
rejected a changed Notes action. Live Safari verified that Home loaded without
a prompt, each of the two pickup buttons opened the new sheet, and Cancel or
Escape returned to its origin. The live Notes pickup action opened the same
sheet and Escape returned to the note. Live completion actions and physical
iPhone rendering were not exercised.

For scoped recovery, reconcile current dashboard and Notes resource drift
before rollback. The earlier dashboard state in the first deployment had the
load-time prompt, so do not restore it as the long-term fallback.

## Compact confirmation follow-up

Trevor asked for an italic serif title, branded buttons, and no body copy. His
screenshot showed the stock blue OK dialog. The live dashboard already pointed
both pickup buttons at the branded sheet when checked. The app session that
produced the screenshot could not be inspected.

The pickup asks “Pickup taken out?” and offers Cancel and Mark taken out. Notes
uses the note title and the original action label. Both use the Baskerville
italic heading and matching 44-pixel navy and pale gold buttons. Moving context
into the heading keeps one point of emphasis and groups the decision with its
controls. Cancel starts with a subtle neutral fill when focused.

Reviewed deployment `f28220291f324d27a8c22302a2af5735` passed Home Assistant
validation and exact file readback. The shared module is v2 and both the
configured and registered Notes resource were read back at v70. A 320-pixel
fixture verified the compact layout, cancellation and the mock Notes action
payload. In a fresh live Safari tab, Home pickup and Notes both showed the title
and two buttons only. Escape returned to the originating view without
submitting. Physical iPhone rendering was not checked.
