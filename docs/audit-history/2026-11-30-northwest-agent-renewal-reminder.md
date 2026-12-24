# Northwest registered-agent renewal reminder

## Scope and evidence

Trevor requested a Home Assistant Notification Center item alongside a separately
scheduled personal reminder. The verified service term ends November 30, 2027.
The review window opens November 16, 2027. This is not a Wyoming annual report,
and no future term, price, or automatic renewal was established.

## Local changes

- Added a one-time Business admin item to the existing Notification Center
  timeline and its standard 365-day Upcoming horizon. The card becomes
  actionable on November 16 while preserving November 30 as the actual term
  end. It enters Needs Attention on the term-end date if not marked reviewed.
- Reused the shared business-admin reminders control. The guarded Mark reviewed
  action writes only this cycle's local timestamp and dismisses the item. It
  cannot renew, cancel, or pay for the service.
- Added no Home Assistant push sender or automation; the separately scheduled
  reminder remains the only direct alert.
- Kept source invoices, billing details, account data, and private record IDs
  outside the Home Assistant repository.

## Verification

YAML syntax parsing passed for configuration and scripts. A focused render of
the added Jinja template passed nine cases covering the visibility horizon,
opening date, actual term-end date, overdue persistence, enablement, and
completion without annual rollover. The inventory coverage check found all
181 active control references represented. Git diff whitespace checks passed.

## Deployment status and follow-up

Prepared locally only. The documented administrative MCP health call fails
before SSH because the configured Home Assistant hostname does not resolve.
The documented authenticated browser/File Editor fallback was not available in
the current tool surface. No live files were read or written, and no restart
or reload was attempted.

Once the established access path is available, reconcile live file hashes
before preparing and validating a scoped deployment. In addition to template
and script reloads, verify the new input-text helper is loaded through a
supported live action. The admin deploy helper does not list input-text reload
in its allowlist; template/script reloads alone are not sufficient proof.
If a supported helper reload cannot be verified, obtain explicit coordination
for any necessary restart rather than claiming the action works. Confirm the
dashboard shows the actual date, and verify the helper/script without
triggering a real notification or dismissing the live reminder early.

### Live follow-up

The original failure was in the restricted execution context. An approved
local-network call to the same pinned administrative MCP authenticated and
returned healthy. Live configuration and script baselines differed from the
repository; the scoped additions were merged into the live baselines, not
deployed as whole repository copies. The reviewed preview contained only
the Northwest reminder changes.

Deployment `590e29b76fb440cea8b1a62c6526e168` applied. The Home Assistant
configuration check reported OK; script and template reloads completed.
Independent file reads verified both exact deployed hashes and the reminder
content. No restart, push test, or early dismissal was performed. The
Notification Center definition and templates are live; authenticated visual
readback was not available. The Mark reviewed button fails closed until the
new input-text helper is loaded; no helper reload or functional test of that
button is claimed. Its first actionable date is November 16, 2027.


### December 23 Notes review

The live calendar entry, brief, supporting disclosure and actual deadline were inspected in Safari during the complete Notes review. The future completion control was not activated. The previously deployed feature is now committed as a focused dependency of that review; no new payment, filing, renewal or push behavior was introduced. See [the full review](2026-12-23-notes-complete-review.md) for current presentation and verification limits.
