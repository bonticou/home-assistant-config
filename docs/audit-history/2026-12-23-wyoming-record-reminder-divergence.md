# Wyoming filing record and desk-note divergence

**Subsequent follow-through:** Trevor authorized the living-record setup later
in this conversation. The [implementation and verified results](2026-12-23-living-record-reminders.md)
now supersede the unresolved deployment status below; the original diagnosis is
preserved as history.

## Symptom and evidence

Trevor asked why Notes from the desk still shows the Wyoming annual report as
open after Eames recorded completion. Read-only Safari inspection confirmed the
live Needs attention entry for the January 1, 2027 deadline. Its details still
say `Current status: File and pay by Jan 1`.

The owning Estate/Insurance entity-compliance register records the 2027 cycle
completed December 15, 2026, supported by the preserved payment receipt, filed
report and registry verification. Its linked successor is due January 1, 2028.
This investigation reused the checked register and its source references; it did
not reopen the originals or independently recheck the state portal. Private
source documents, identifiers and financial details remain outside this repo.

## Findings

1. Confirmed: the current-cycle reminder contradicts the owning register. This
   is a missing reconciliation, not evidence of another filing or payment due.
2. Confirmed: HA calculates this due date from
   `input_text.casey_winston_llc_wy_annual_report_paid_cycle`; the timeline and
   card continue to use that HA-derived state. The raw live helper was not read;
   the displayed due date/status and configured calculation establish the
   discrepancy without assigning an observed helper value.
3. Confirmed: the new filing hook accepts House Manager receipts and has fixed
   piano/dryer-vent reminder adapters plus display-only projections. It has no
   Estate compliance adapter. The Wyoming closure therefore has no implemented
   path into this reminder. Reconciliation of HA action receipts into House
   history also does not update Estate compliance facts.
4. Confirmed from script review: the existing Paid action takes the current HA
   due year and records the current time. Replaying it is not equivalent to
   importing the source-backed December 15 completion; repeating it after
   advancement could close a later cycle.

## Changes and checks

Documented this coverage gap in the handoff contract. No live helpers, scripts,
configuration, source records, notifications or device states were changed.
No Paid action was invoked. Read the September Wyoming reminder audit and the
December House notes discovery/deployment audits before tracing the current
timeline, template, script and filing-hook ownership.

Admin health passed: Core/API 2026.12.3, configuration access available, no
interrupted deployment recovery. Safari verified the actual desk-note row and
detail status. Documentation readback and `git diff --check` passed. No code or
configuration changed, so no reload or configuration validation was required.

## Deployment status and follow-up

Diagnosis only; the live discrepancy remains unresolved. Correct reconciliation
must target the explicit 2027 cycle, preserve the December 15 completion and
source attribution, and verify the successor deadline of January 1, 2028 plus
removal of the old Needs attention entry. An enduring connection must retain
Estate ownership, bind to a verified record revision, distinguish filed-cycle
completion from HA delivery, and be idempotent so a retry cannot advance another
year. The current House-only hook does not establish this capability.
