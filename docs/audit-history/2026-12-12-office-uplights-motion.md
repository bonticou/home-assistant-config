# Office uplights motion — December 12, 2026

Trevor requested Office Uplights join the existing Office ecobee motion behavior.
Added an independent rule for `switch.office_uplights` so an already-on main light
does not block uplights and vice versa. Either existing Office motion sensor
triggers it after sunset. Kasa EP25 is on/off only: no brightness or fade command.

The uplights must be off, and the first acknowledged transition must match the
run context and original off timestamp. Shutoff requires the uninterrupted owned
on cycle and both sensors clear for 15 minutes. Unknown telemetry, manual off/on
and reload relinquish ownership. Existing main-light 20%, vacation, away and
whole-house behavior is unchanged. No physical switching was synthesized.

Reviewed Office motion and device inventory history. Preserved all existing live
rules and monolithic layout. Six production-template cases passed (due/not due,
motion, unknown, manual cycle, already off) plus remaining-time calculation;
inventory coverage passed for 181 active controls. MCP plan/deployment
`7eb9f59fbc924a388db3915c12c15243` applied with config validation ok and automation
reload completed. Readback hash:
`6962f5cbab97592a42e2183ee8f6db2ea9e240f39b7a2600b5c1317813c11d07`.
New rule is enabled. Natural Kasa acknowledgment and full quiet-cycle shutdown
remain unverified; missed acknowledgment fails safe by leaving the switch on.
Reload also releases any prior in-memory main/master lighting timers; existing
house shutdown rules remain. Roll back only through a drift-checked MCP plan.
