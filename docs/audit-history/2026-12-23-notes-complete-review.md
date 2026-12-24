# Notes section review — December 23, 2026

Trevor requested a review of every Notes subsection and click-through before
completion. His school-tax example also challenged imprecise “portal” language.
The preceding popup-density and living-record entries remain relevant; their
successful deployments did not establish comprehensive content/navigation QA.

## Findings and corrections

1. School-tax copy did not name North Castle, omitted the installment amount,
   and said a “portal extends” the printed deadline. The owning House Manager
   property-tax export now names the tax payment website, includes the existing
   checked amount and parcel lookup, and explains the weekend extension. The
   actual balance verification remains December 20; December 23 was a wording
   review and reread of the town's published weekend policy, not a new balance
   query. Three exact existing installments were reconciled and read back.
2. Generic Open page buttons and Home/Notes placeholder links obscured the next
   step. The shared renderer names destinations, supplies the same tax route
   from records and calendar, offers official passport/license renewal guidance,
   and removes task links that only looped back. NY filing retains its state fee
   and copyable public entity identifier from the existing Estate register.
3. Some detail content was empty or irrelevant: coffee said “Clean,” wine care
   inherited a general maintenance status, paused passport renewal said only
   “Snoozed,” and temperature alerts inherited basement humidity instructions.
   Current task-specific briefs and conditional supporting copy correct these.
   Master is used throughout the environment sheet.
4. Calendar included a live environment observation as a scheduled date; its
   “Further ahead” label also included near dates. The complete timeline now
   says All upcoming dates and excludes undated live alerts. Explicitly dated
   active reminders, including the separately implemented MTA pass, are retained.
5. Record rows hid Paid/Filed/service facts behind “Record saved.” These rows
   now show the meaningful known state or date. Owner-reported completion stays
   distinct from independently verified evidence; receipts are not invented.
6. Tab focus escaped the modal into HA's background controls. Tab containment,
   background-card inertness and focus return on closing correct this. Escape
   and supporting-disclosure state remain supported.
7. Unlinked property-tax fallback dates incorrectly moved weekend deadlines
   backward. North Castle's official rule extends to the next business day.
   All three timeline/summary calculations, three due sensors and two script
   expressions now agree. The existing source-backed February 1 school date
   was already correct. Unrecorded future bills are labeled expected deadlines.

8. The next Delaware deadline inherited a generic sensor status for the already
   handled prior deadline. Annual notices now keep the deadline’s cycle separate
   from that status; the tax year comes from the exact matching owning record.
   Future filing/reminder windows are explicit, and New York supplies both the
   exact business name and DOS identifier required by its actual filing page.
9. A record footer’s generic “Checked” date could imply a new source check. It
   now says “Reminder checked,” preserving the meaning of delivery verification.
   North Castle’s current electronic-check/card fees were observed December 23
   and added to the open installment in its owning record, without refreshing
   its December 20 balance-check date.

## Source and design basis

House Manager owns installment/payment facts; Estate owns entity compliance;
HA owns presentation and implemented reminders. Original documents, owner
attribution, cycle IDs, payment states and source-check dates are preserved.
No payment, filing, vendor message or completion/snooze action was performed.

Applied the shared [visual guide](/Users/ames/Projects/ames/foundation/VISUAL_STYLE.md)
and the previously read Butterick passages on headings and spacing: useful date,
brief instruction and action form the main reading order; optional provenance
and mechanics remain under More details. These are implementation judgments,
not expert endorsement of the finished interface. Useful destinations were
checked against [North Castle's tax information](https://www.northcastleny.gov/589/Tax-Payment-Information),
[State Department renewal guidance](https://travel.state.gov/en/passports/renew-replace.html)
and [NY DMV renewal guidance](https://dmv.ny.gov/driver-license/renew-a-driver-license).

## Validation and deployment

- Reviewed all four current Notes routes: overview, With Eames, Waiting on
  confirmation and the full timeline (near dates plus Spring/Summer/Autumn).
  Inspected the 20 current unique notices and all nine linked record sheets,
  expanding supporting disclosures where present. Duplicate overview/calendar
  rows share the same inspected item and renderer. Recent was empty; its quiet
  action-receipt filtering was covered by existing rendering checks.
- Followed North Castle tax bills, Delaware tax payment, New York biennial filing,
  passport renewal and the official collection-schedule PDF. Their useful pages
  opened; no forms, CAPTCHA, terms, financial actions or completion controls were
  submitted. The passport site's passive verification completed by itself.
  The wine-care link reached the bottle collection, so it was removed; the live
  browser Back route returned to the calendar correctly.
- Confirmed Escape, Tab/Shift-Tab containment and source-row focus return. Some
  native AX clicks failed or the shared Safari session changed tabs; those
  attempts were not counted as successful reviews. Direct observed controls and
  screenshots established the resulting sheets. Temporary connection loss during
  the session recovered; no cause is inferred from these UI observations.
- Inspected school tax, New York and Delaware at 390 × 844 CSS pixels in an
  isolated Safari layout fixture. Actual Jinja output/canonical record data and
  the shared component were used. Briefs, required facts, long identity labels,
  expanded content and close controls fit. This is a phone-width layout check,
  **not physical iPhone or HA companion-client verification**.
- Node syntax and rendering/escaping/action-window/focus checks passed. The 20
  receiver tests and seven actual property-tax template/script tests passed,
  including Saturday/Sunday extensions and exact paid-cycle suppression.
  Eighteen isolated NY/Northwest window/completion/availability/overdue cases
  passed. Inventory coverage confirmed all 183 active control references.
- Previously approved/deployed NY and Northwest feature hunks were still outside
  Git; they were committed as a focused dependency, including their original
  dated audits. Their existing dates, helper/script contracts and separate alert
  ownership were preserved. Unrelated lighting, dishwasher and other worktree
  changes were excluded.
- Live changes were prepared from exact observed files/hashes; concurrent MTA
  wording updates were retained. Reviewed full diffs matched the proposed hashes.
  Main deployment `f6549fc47e7a458e9a9bd870198a332e` passed HA configuration checks
  and template/script reloads. Refinement `a83d06bff68a43b484b1c3f656360caf` validated
  but returned an uncertain template reload (HTTP 502); that is retained as an
  actual failed/uncertain result. The later scoped deployment
  `443ce0fd1dba4d828767fec4fd82ea85` validated and completed its template reload.
  No Core restart was performed by these deployments.

The final footer/resource deployment `980b335ea4454c0081127ee3e0722106`
passed configuration validation with no reload or restart required. Exact live
JavaScript readback matched the workspace, and the active resource is version 68.
A fresh Safari window visibly loaded the shortened school installment explanation,
amount and payment fees, and the Delaware disclosure's **Reminder checked** footer.
The New York business-name addition was verified in the phone-width fixture and
the exact template readback; a further uninterrupted fresh-client recheck was
prevented by concurrent use of the shared Safari session. Its earlier live
destination, DOS ID and fee checks remain valid within that scope. An intermittent
reconnection message was observed; this review does not qualify connection
stability. The review tab was closed and the prior website zoom restored;
other shared windows/tabs were preserved.

Private source snapshots, hashes, scoped plans, exact readbacks and the coverage
receipt remain outside Git. No broader record mapping, unattended intake or
native Eames adoption was qualified by this UI review.
