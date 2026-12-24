# Occasional garage activity during vacation

December 23, 2026 ET

Trevor authorized the garage light to come on sporadically for short periods
during vacation. The existing daily Vacation Lighting Plan now includes zero,
one or occasionally two evening garage visits. Early-night profiles are quieter.
Independent date-seeded draws vary starts, retaining every existing room's seed
and timing. Plan schema is version 3; the original v2 seed prefix is preserved.

Visits are admitted only after sunset, before wind-down, while vacation is on,
Houseguests is confirmed off and neither household member is detected home.
The first visit is 65–135 minutes before that day's wind-down; an occasional
second is 8–35 minutes before it, at least 30 minutes apart. Daylight visits are
skipped. Each start is admitted for one minute, and a light already on is left
alone. Missed visits are not replayed after a late refresh or restart.

The existing **Lights — Garage Light Auto-Off** automation remains the cleanup
owner. It switches off after five quiet minutes and retains its real camera,
motion and vehicle-activity guards; this is not a hard cutoff during activity.
Vacation adds only a main garage switch-on, with no new off command, delayed
job, opener command or helper. Admission runs before the other room services,
so a slow dimmer cannot consume its short start window. Normal start/return,
guest pause, overnight glow and other room behavior remain in place.

Away-light exclusions cover only the garage's six-minute planned visit window
(one minute of admission plus normal five-minute quiet cleanup), then expire.
The existing shared physical inventory and explicit all-lights-off action still
include the garage. Door, lock, motion and other security checks are unchanged.

## Evidence and rollout

- Compared current live configuration to the prior
  [vacation plan](2026-12-22-vacation-lighting-design-review.md). Live garage
  cleanup and vacation sync automations were enabled, and their local/live
  definitions matched. Permanent garage rules were preserved; the retired
  temporary delivery alert was not revived.
- The sync's existing state trigger includes attribute-only changes. This
  observes the minute-based garage start flag without adding a polling rule.
  [Home Assistant state-trigger reference](https://www.home-assistant.io/triggers/state/).
- All 16 vacation tests passed, including 120 stable daily plans, bounded and
  varied zero/one/two visit counts, no repeat-on, six-minute exclusion expiry,
  guest/return/daylight/availability guards and real-activity cleanup guards.
  All eight away-light/action tests passed. Inventory coverage remained valid
  for 183 active control references. YAML and diff checks passed.
- Initial reviewed deployment `3f3448cd9fed407fa5285850a232a8ce` changed only
  the vacation helper, the garage's scoped away exclusion and the vacation
  apply script. HA validation plus script/template reloads passed.
- Follow-up reviewed deployment `2e7e760517b84982a2dfe1654c8763ad` moved the
  same garage admission before potentially slow room services. Validation and
  script reload passed. Neither deployment restarted Core or changed an
  automation definition.
- Independent final readback matched all three candidates. A natural apply
  trace read the December 23 version-3 plan with a garage start at 8:19 pm.
  That time had already passed at deployment; no catch-up light command was
  issued. No physical action was forced for QA. A future natural garage on/off
  cycle remains unobserved.

Final SHA-256 values:

- Vacation helper: `4fc34ce85bdd00f03a81b73acb61bf6220952d82e285dfd40c06759b98d11ef2`
- Lighting inventory helper: `41f0e0155c23717e606e98243529f80fc113cdd095747213e10a65a5193b050d`
- Scripts: `679eea6a71ceae676defd6769ab099471fa5d29c407f29bf2b31a628f9344e08`

Unrelated live and worktree changes were preserved. Roll back with the guarded
deployment mechanism only after checking later drift; retain the established
garage cleanup and security owners.
