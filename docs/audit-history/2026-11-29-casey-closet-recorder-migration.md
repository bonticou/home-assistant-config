# Casey closet: Protect recorder connection missing — November 29, 2026

## Outcome

The closet sensor is working on UNVR G2, but Home Assistant still binds it to
the former Bonticou Gateway Protect connection. No replacement live HA sensor
was verified. A Casey-only YAML remap would therefore be speculative and would
not repair the missing recorder connection. No live changes were made.

Trevor authorized a fix through Eames, reference CASEY-CLOSET-20261129, with an
explicit stop boundary for shared integration repairs affecting other devices.
That boundary is reached: the next repair is a shared Protect connection task.

## Evidence

Read-only checks around 14:53–15:00 Eastern:

- Admin MCP health: Core/API 2026.9.2, configuration access available, no pending
  deployment recovery. Native MCP exposure does not include the closet; its
  no-match response is not evidence that the registered entity is absent.
- HA Template and device UI: `binary_sensor.casey_s_closet_motion` is unavailable;
  its config entry is titled Bonticou Gateway. The device's connected-via link
  and Visit destination also point to the old gateway. Last-motion, motion
  detection and battery signals are unavailable. Registered firmware is 1.2.0.
- `light.master_casey_s_closet` is available and off. No physical light command
  was sent; availability alone does not prove physical command delivery.
- HA Protect integration UI shows one configured hub, Bonticou Gateway, with
  the closet, six cameras and gateway device (8 devices / 400 entities total).
  NVR-G2 appears separately under **Discovered**, with **Add**, not as a
  configured hub. There is no verified UNVR G2 entity to substitute in YAML.
- Authenticated UNVR G2 Protect UI shows Casey's Closet online, USL Motion,
  battery 93%, firmware 1.3.0, uptime three days, connected through USL Gateway.
  Physical MAC and Protect device identifier match HA's registered sensor.
  Exact identifiers and private console URLs are deliberately omitted here.
- Protect Sensor Manager reports closet **Motion 21 minutes ago**. Thus recent
  motion exists at the new recorder while HA's motion input is unavailable.
- Both closet automations are enabled. The 14:53:00 main trace ran its minute
  timestamp watchdog but rejected the non-fresh motion input; no light action
  followed. The retained 09:05 stale-recovery trace had no usable Protect
  timestamp, a helper dated November 21 at 08:07:28 Eastern, and stopped at the
  unavailable motion-detection-switch guard. No recovery toggle was executed.

## Historical comparison and findings

The [September feed investigation](2026-09-10-casey-closet-delayed-protect-feed.md)
and [post-update follow-up](2026-09-11-casey-closet-after-core-update.md) documented
delayed then restored event delivery, with separate Lutron reliability concerns.
Today's evidence identifies a different concrete break: the recorder now hosting
the same physical sensor has not been configured in HA. It does not establish a
new battery, sensitivity, physical sensor or Lutron failure. Preserve the older
command-delivery uncertainty for post-repair verification.

## Proposed next scope and impact

Authorize connecting HA's UniFi Protect integration to UNVR G2 using existing
authorized local access, then reconcile the resulting registry before changing
any automation. The configured old hub also owns Front Yard, Garage, Mechanical
room, Mud room, Play Room and Wynn's Room cameras. Adding/reconfiguring a recorder
can register or reload those devices and create duplicate/entity-name conflicts;
it is not a Casey-only binding edit. No old entry deletion is proposed without
verified ownership and a separate reviewed recovery path.

After the recorder connection is established, verify the closet's exact physical
identity and available motion/timestamp/detection entities. Preserve existing
entity IDs where supported; otherwise prepare the smallest reviewed change to
the two Casey automations, retaining all timing, brightness, retries, guards and
the Lutron target. Follow the deployment runbook, update inventory if bindings
change, and observe a natural motion event and light response. Physical walk-through
verification remains pending. No reset, re-adoption, credentials, security changes,
integration reload or broader camera repair was attempted in this assignment.

## Checks and deployment status

This is a diagnostic record only. Live states, device identity, integration
ownership and Protect motion were read back in the existing authenticated UI;
admin health and retained traces supplied supporting evidence. No YAML/config
mutation or deployment occurred, so no configuration reload/check was needed.
Documentation diff and whitespace checked before the focused commit. Unrelated
worktree changes were preserved. The repair remains blocked on the explicitly
excluded shared integration scope, not on missing admin MCP access.
