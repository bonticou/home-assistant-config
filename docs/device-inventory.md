# Device Inventory

A human-readable map of the Home Assistant device model. The full audit dump is in [device-inventory-detail.md](device-inventory-detail.md); this page is the quick view.

## MTA monthly ticket — December 23 addition

The monthly train ticket is a separate Notes item named **MTA pass**. Added
four durable helpers (`input_datetime.mta_pass_expiration_date`,
`mta_pass_snooze_until`, `mta_pass_renewed_at`, and
`input_text.mta_pass_renewed_expiration_date`), three template entities,
four scripts and two automations. Renewal and snooze actions bind to the exact
ticket cycle; parking helpers and their 1-/3-month options remain separate.
The JSON includes these 13 YAML entities; baseline global totals remain dated.

## Master Evening motion — December 12

Master thermostat motion now brings the bedroom lantern and linked sconces to
20% while Evening is selected, only when the respective target is off (both
sconces must be off). Automation-owned cycles shut off after 30 minutes clear;
manual changes and Bedtime/Sleep take precedence. Both rules are deployed/enabled;
natural physical verification remains pending. See the
[implementation evidence](audit-history/2026-12-12-master-evening-motion-lighting.md).

## Office ecobee — December 11 pairing

Office ECB601 is paired locally through HomeKit Device, assigned to Office, with
11 entities plus five from its EBERS41 remote sensor. Live readings: thermostat
63.1°F / 42% RH, heating toward its existing 65°F target; remote sensor 62.4°F
and 100% battery. Motion and occupancy are exposed on both devices. Current mode
selector reads unknown; HVAC heat/action and temperature readings are usable.
No thermostat commands were made. Office motion lighting is now enabled: either
motion sensor, after sunset, Main at 20%, off after both are clear for 15 minutes,
only for an automation-owned cycle. Natural testing remains pending. See the
[lighting evidence](audit-history/2026-12-11-office-ecobee-motion-light.md).
Hallway remains unpaired;
Apple Home re-exposure is not yet configured. Base totals remain historical.

## Protect recorder migration — November 29 reconciliation

All six cameras and Casey's Closet now use **NVR G2**, with verified TLS and the
existing entity IDs. The old Bonticou Gateway HA entry is retained disabled to
avoid duplicate-ID conflicts. The scoped JSON reconciliation supersedes baseline
Protect connection ownership; global counts and unrelated baseline rows remain
historical. New connection: 363 registered / 303 enabled; 190 existing IDs moved,
173 new read-only mirrors/recorder entities appeared, and no original ID was lost.
All 15 Protect inputs used by seven existing automations are available.

HA reports all six cameras recording. Closet motion timestamp catch-up turned the
light on at 30% and the three-minute quiet branch turned it off; a fresh natural
motion edge/physical walkthrough remains a latency and physical-output check.
The existing nonempty camera areas were preserved, including Wynn's Room's prior
Front Yard assignment, without reclassifying the house. No automation YAML,
recording, retention or adoption settings changed. See the
[migration evidence](audit-history/2026-11-29-casey-closet-recorder-migration.md).

## Replacement dishwasher — November 20 notification reconciliation

Home Connect has one **Bosch SHV9PCM3N** device matching the canonical replacement.
The initial November 19 inspection found 23 registry entries (12 enabled/11
disabled). Four option entities subsequently appeared naturally; November 20
readback confirms 17 enabled entities after enabling **only**
`sensor.dishwasher_program_finished`. Ten other reminder/event rows remain disabled.
The targeted JSON records all 17 active IDs; disabled IDs are not fully inventoried.
The base snapshot/global totals below were not refreshed.

The completion sensor is an off/present/confirmed enum with no vendor timestamp.
One quiet, guarded completion automation uses it with observed run and connectivity.
A durable YAML input-text ledger keeps cycle, attempt and successful-call stamps.
Emission/reset behavior and handset receipt await the next natural cycle. No fault
alert or appliance dashboard card was added, and the Dishwasher leak tile remains
the separate Flo detector. No appliance controls were exercised. See the
[notification evidence](audit-history/2026-11-20-dishwasher-notifications.md) and
[connection history](audit-history/2026-11-19-dishwasher-connection-check.md).

## Vacation lighting plan — December 22

The popup's native On/Off rows use `switch.vacation_lighting_control` and
`switch.vacation_houseguests_control`. These derived UI controls mirror the
existing mode/guest flags and call their existing scripts, preserving cleanup
and alert handoff. They are not physical lamps or new devices and are excluded
from the physical-light inventory. Live UI reflected On/Off states after
template reload; no physical switch test was performed.

`sensor.vacation_lighting_plan` is a derived daily plan in
`helpers/vacation_lighting.yaml`, beside the preserved Vacation Activity Window
entity. It varies room order, bounded times and brightness while keeping the
same plan through refreshes/restarts. Existing physical lights and inventory
coverage are unchanged. Houseguests pauses vacation writes without switching
current lights off; the overnight foyer remains at 20% when running.
The JSON reconciliation adds this one sensor without revising historical global
totals. Recorder inventory was regenerated without a database copy; row counts
and actual write frequency remain unmeasured.

## At A Glance

- Base live snapshot: `2026-07-29T14:29:24.057042+00:00`; repository-defined entities reconciled through `2026-09-11`
- Phone migration verified live: `2026-09-27` (initial registry observation: `2026-09-26`); unrelated base inventory was not refreshed
- Scale: 237 devices, 2610 entities, 151 network clients
- Lighting: 41 light entities, 38 Lutron Caséta entities

| Thing | Count |
| --- | --- |
| Devices | 237 |
| Entities | 2610 |
| Control entities | 891 |
| Telemetry entities | 1141 |
| Network clients | 151 |
| Areas | 32 |

## Trevor's Phone Replacement — Verified

The replacement Companion phone is now named `TK iPhone 18 Pro`, with all 31 entities using stable `trevor_iphone` identifiers. The live registry was verified on September 27, 2026. The old Companion registration and all its entities have been removed.

| Device | Reported hardware model | Tracker | Notify entity | Registered entities |
| --- | --- | --- | --- | --- |
| TK iPhone 18 Pro | `iPhone19,2` | `device_tracker.trevor_iphone` | `notify.trevor_iphone` | 31 |

Trevor's presence sources are the new phone and the existing `device_tracker.ipad_2`. An actionable test notification was received and its phone action callback confirmed. The separate disabled UniFi tracker `device_tracker.trevor_s_iphone_16_pro` remains a historical network record and is not used for presence.

## Master Bathroom — October 15 reconciliation

Three Lutron Diva dimmers were re-enabled and assigned to Master Bathroom:

- `light.master_bathroom_main_lights`
- `light.master_bathroom_vanity_lights`
- `light.master_bathroom_shower_lights`

The chandelier entry is a Pico remote, not a light output. Unrelated baseline records and area counts below have not been refreshed.

## Master Sconce Left — November 8 replacement

The new Lutron Diva dimmer now uses `light.master_bedroom_sconce_l`, named
Master Sconce L in Master Bedroom. The prior dimmer was held intact, then repurposed in phase two as
`light.master_bedroom_lantern`, named Master Bedroom Lantern and enabled.
The right dimmer and `light.master_bedroom_sconces` group are unchanged. Existing
paired controls and Sleep/Bedtime references therefore follow the replacement.
This is a targeted reconciliation, not a refresh of the baseline counts below.

## Master Bedroom Lantern — November 8 repurposing

The former left-sconce Diva dimmer is now the separate
`light.master_bedroom_lantern`. Bedtime brings it to 40 percent over five seconds;
Sleep / All Off and Vacation Start turn it off with a three-second fade. It joins
ordinary away-light and guarded overnight handling through existing light-domain
discovery. Its own Lantern dashboard control is separate from the paired sconces
and from the existing door-light `switch.master_lantern`. Baseline counts below
are historical and have not been recomputed.

## Area Index

| Area | Devices | Controls | Lights | Telemetry | Network |
| --- | --- | --- | --- | --- | --- |
| Attic | 1 | 0 | 0 | 8 | 0 |
| Back Stairs | 1 | 1 | 1 | 0 | 0 |
| Back Yard | 1 | 4 | 1 | 6 | 0 |
| Basement | 3 | 0 | 0 | 16 | 1 |
| Deck | 1 | 1 | 1 | 0 | 0 |
| Dining Room | 2 | 7 | 0 | 12 | 0 |
| Electrical Room | 5 | 13 | 0 | 99 | 2 |
| Exterior | 3 | 3 | 2 | 0 | 0 |
| Family Room | 8 | 33 | 3 | 26 | 3 |
| Family Room TV | 1 | 2 | 0 | 1 | 0 |
| Front Door | 1 | 3 | 0 | 7 | 0 |
| Front Foyer | 3 | 3 | 2 | 0 | 0 |
| Front Yard | 1 | 32 | 0 | 26 | 1 |
| Garage | 3 | 4 | 0 | 12 | 0 |
| Great Room Speakers | 1 | 10 | 0 | 1 | 1 |
| Kitchen | 9 | 5 | 5 | 19 | 4 |
| Kitchen Speakers | 1 | 10 | 0 | 1 | 1 |
| Master | 5 | 13 | 1 | 12 | 0 |
| Master Bathroom | 1 | 0 | 0 | 0 | 0 |
| Master Bedroom | 2 | 2 | 2 | 0 | 0 |
| Mechanical Room | 4 | 33 | 0 | 46 | 3 |
| Mudroom | 9 | 46 | 2 | 65 | 3 |
| Network Room | 1 | 0 | 0 | 5 | 0 |
| Office | 4 | 8 | 1 | 14 | 1 |
| Stairs | 1 | 1 | 1 | 0 | 0 |
| Unassigned | 144 | 348 | 11 | 523 | 58 |
| Unnamed Room | 8 | 90 | 0 | 8 | 8 |
| Upstairs Hallway | 1 | 1 | 1 | 0 | 0 |
| Vestibule | 1 | 1 | 1 | 0 | 0 |
| Wynn's Room | 5 | 14 | 3 | 5 | 1 |

## Infrastructure Hosts

| Host | Role | Hardware | Location | Integration |
| --- | --- | --- | --- | --- |
| Headless Horseman | Primary Home Assistant host and home controller | Beelink · Mini S12 Pro · Intel N100; 16 GB RAM; 512 GB SSD; wired 2.5 GbE; headless | Network Room | hassio |

## Lighting Controls

| Area | Light | Entity | Integration | Original name |
| --- | --- | --- | --- | --- |
| Unassigned | Family Room | `light.family_room` | group |  |
| Unassigned | Interior (Test) | `light.interior_test` | group |  |
| Unassigned | Kitchen | `light.kitchen` | group |  |
| Unassigned | LED | `light.u7_pro_family_room_led` | unifi |  |
| Unassigned | LED | `light.u7_pro_mesh_led` | unifi |  |
| Unassigned | LED | `light.u7_pro_mud_room_led` | unifi |  |
| Unassigned | Light | `light.ratgdo32_4536e8_light` | esphome |  |
| Unassigned | Light | `light.ratgdo32disco_c26634_light` | esphome |  |
| Unassigned | Master Bedroom Sconces | `light.master_bedroom_sconces` | group |  |
| Unassigned | Mudroom | `light.mudroom` | group |  |
| Unassigned | Wynn's Room | `light.wynn_s_room` | group |  |
| Back Stairs | light.back_stairs_back_stairs | `light.back_stairs_back_stairs` | lutron_caseta |  |
| Back Yard | Light | `light.back_patio_light` | ring |  |
| Deck | light.deck_deck_lights | `light.deck_deck_lights` | lutron_caseta |  |
| Exterior | light.exterior_deck_lights | `light.exterior_deck_lights` | lutron_caseta |  |
| Exterior | light.exterior_yard_lights | `light.exterior_yard_lights` | lutron_caseta |  |
| Family Room | light.family_room_main_lights_1 | `light.family_room_main_lights_1` | lutron_caseta |  |
| Family Room | light.family_room_main_lights_2 | `light.family_room_main_lights_2` | lutron_caseta |  |
| Family Room | light.family_room_main_lights_3 | `light.family_room_main_lights_3` | lutron_caseta |  |
| Front Foyer | light.front_foyer_ceiling_lights | `light.front_foyer_ceiling_lights` | lutron_caseta |  |
| Front Foyer | light.front_foyer_chandelier | `light.front_foyer_chandelier` | lutron_caseta |  |
| Kitchen | light.kitchen_coffee_bar | `light.kitchen_coffee_bar` | lutron_caseta |  |
| Kitchen | light.kitchen_island | `light.kitchen_island` | lutron_caseta |  |
| Kitchen | light.kitchen_main | `light.kitchen_main` | lutron_caseta |  |
| Kitchen | light.kitchen_sink_light | `light.kitchen_sink_light` | lutron_caseta |  |
| Kitchen | light.kitchen_table_lights | `light.kitchen_table_lights` | lutron_caseta |  |
| Master | Casey's closet | `light.master_casey_s_closet` | lutron_caseta | Master Casey's Closet |
| Master Bedroom | light.master_bedroom_sconce_l | `light.master_bedroom_sconce_l` | lutron_caseta |  |
| Master Bedroom | light.master_bedroom_sconce_r | `light.master_bedroom_sconce_r` | lutron_caseta |  |
| Mudroom | light.mudroom_main_lights | `light.mudroom_main_lights` | lutron_caseta |  |
| Mudroom | light.mudroom_nook_lights | `light.mudroom_nook_lights` | lutron_caseta |  |
| Office | Office Main Lights | `light.office_office_main_lights` | lutron_caseta |  |
| Stairs | light.stairs_front_stairs | `light.stairs_front_stairs` | lutron_caseta |  |
| Upstairs Hallway | light.upstairs_hallway_main_lights | `light.upstairs_hallway_main_lights` | lutron_caseta |  |
| Vestibule | light.vestibule_main_lights | `light.vestibule_main_lights` | lutron_caseta |  |
| Wynn's Room | light.wynn_s_room_ceiling_lights | `light.wynn_s_room_ceiling_lights` | lutron_caseta |  |
| Wynn's Room | light.wynn_s_room_chandelier | `light.wynn_s_room_chandelier` | lutron_caseta |  |
| Wynn's Room | Wynn's Room Closet Light | `light.wynn_s_room_wynn_s_room_closet_light` | lutron_caseta |  |

## Control Devices By Area

### Back Stairs

| Device | Integration | Main controls | Original name |
| --- | --- | --- | --- |
| Back Stairs Back Stairs | lutron_caseta | `light.back_stairs_back_stairs` |  |

### Back Yard

| Device | Integration | Main controls | Original name |
| --- | --- | --- | --- |
| Back Patio | ring | Light (`light.back_patio_light`); Volume (`number.back_patio_volume`); Siren (`siren.back_patio_siren`); Motion detection (`switch.back_patio_motion_detection`) |  |

### Deck

| Device | Integration | Main controls | Original name |
| --- | --- | --- | --- |
| Deck Deck Lights | lutron_caseta | `light.deck_deck_lights` |  |

### Dining Room

| Device | Integration | Main controls | Original name |
| --- | --- | --- | --- |
| Dining Room Thermostat | homekit_controller | Dining Room Clear Hold (`button.dining_room_clear_hold`); Dining Room Identify (`button.dining_room_identify`); Dining Room (`climate.dining_room`); Dining Room Current Mode (`select.dining_room_current_mode`); Dining Room Temperature Display Units (`select.dining_room_temperature_display_units`); +2 more | Dining Room |

### Electrical Room

| Device | Integration | Main controls | Original name |
| --- | --- | --- | --- |
| Bonticou Gateway | unifi, unifiprotect | Alarm Manager (`alarm_control_panel.electrical_room_bonticou_gateway_alarm_manager`); Port 4 power cycle (`button.bonticou_gateway_port_4_power_cycle`); Restart (`button.bonticou_gateway_restart`); Analytics enabled (`switch.bonticou_gateway_analytics_enabled`); Insights enabled (`switch.bonticou_gateway_insights_enabled`); +8 more |  |

### Exterior

| Device | Integration | Main controls | Original name |
| --- | --- | --- | --- |
| Exterior Deck Lights | lutron_caseta | `light.exterior_deck_lights` |  |
| Exterior Mud Room Stairs | lutron_caseta | `switch.exterior_mud_room_stairs` |  |
| Exterior Yard Lights | lutron_caseta | `light.exterior_yard_lights` |  |

### Family Room

| Device | Integration | Main controls | Original name |
| --- | --- | --- | --- |
| Family Room | sonos, unifi | `media_player.family_room`; Audio delay (`number.family_room_audio_delay`); Balance (`number.family_room_balance`); Bass (`number.family_room_bass`); Music surround level (`number.family_room_music_surround_level`); +15 more |  |
| Family Room Frame TV | samsungtv, unifi | `media_player.family_room_frame_tv`; `remote.family_room_frame_tv` |  |
| Family Room Main Lights 1 | lutron_caseta | `light.family_room_main_lights_1` |  |
| Family Room Main Lights 2 | lutron_caseta | `light.family_room_main_lights_2` |  |
| Family Room Main Lights 3 | lutron_caseta | `light.family_room_main_lights_3` |  |
| Smart Bridge 2 | lutron_caseta | Unassigned Smart Away (`switch.unassigned_smart_away`) |  |
| Uplight 1 | tplink, unifi | Restart (`button.uplight_restart`); Power protection (`number.uplight_power_protection`); Turn off in (`number.uplight_turn_off_in`); `switch.uplight`; Auto-off enabled (`switch.uplight_auto_off_enabled`); +2 more |  |

### Family Room TV

| Device | Integration | Main controls | Original name |
| --- | --- | --- | --- |
| Family Room TV | apple_tv | `media_player.family_room_tv_2`; `remote.family_room_tv` |  |

### Front Door

| Device | Integration | Main controls | Original name |
| --- | --- | --- | --- |
| Front Door | ring | Volume (`number.front_door_volume`); In-home chime (`switch.front_door_in_home_chime`); Motion detection (`switch.front_door_motion_detection`) |  |

### Front Foyer

| Device | Integration | Main controls | Original name |
| --- | --- | --- | --- |
| Front Foyer Ceiling Lights | lutron_caseta | `light.front_foyer_ceiling_lights` |  |
| Front Foyer Chandelier | lutron_caseta | `light.front_foyer_chandelier` |  |
| Front Foyer Sconces | lutron_caseta | `switch.front_foyer_sconces` |  |

### Front Yard

| Device | Integration | Main controls | Original name |
| --- | --- | --- | --- |
| Wynn's Room | unifi, unifiprotect | Restart (`button.wynn_s_room_restart`); Unadopt device (`button.wynn_s_room_unadopt_device`); Speaker (`media_player.wynn_s_room_speaker`); Infrared custom lux trigger (`number.wynn_s_room_infrared_custom_lux_trigger`); Microphone level (`number.wynn_s_room_microphone_level`); +27 more |  |

### Garage

| Device | Integration | Main controls | Original name |
| --- | --- | --- | --- |
| Garage Entry Lock | matter | Identify (`button.garage_entry_lock_identify`); `lock.garage_entry_lock`; Operating mode (`select.garage_entry_lock_operating_mode`) | Aqara Smart Lock U100 |
| Garage Garage Lights | lutron_caseta | `switch.garage_garage_lights` |  |

### Great Room Speakers

| Device | Integration | Main controls | Original name |
| --- | --- | --- | --- |
| Great Room Sonos | sonos, unifi | `media_player.great_room_speakers`; Balance (`number.great_room_speakers_balance`); Bass (`number.great_room_speakers_bass`); Treble (`number.great_room_speakers_treble`); Crossfade (`switch.great_room_speakers_crossfade`); +5 more |  |

### Kitchen

| Device | Integration | Main controls | Original name |
| --- | --- | --- | --- |
| Kitchen Coffee Bar | lutron_caseta | `light.kitchen_coffee_bar` |  |
| Kitchen Island | lutron_caseta | `light.kitchen_island` |  |
| Kitchen Main | lutron_caseta | `light.kitchen_main` |  |
| Kitchen Sink Light | lutron_caseta | `light.kitchen_sink_light` |  |
| Kitchen Table Lights | lutron_caseta | `light.kitchen_table_lights` |  |

### Kitchen Speakers

| Device | Integration | Main controls | Original name |
| --- | --- | --- | --- |
| Kitchen Sonos | sonos, unifi | `media_player.kitchen_speakers`; Balance (`number.kitchen_speakers_balance`); Bass (`number.kitchen_speakers_bass`); Treble (`number.kitchen_speakers_treble`); Crossfade (`switch.kitchen_speakers_crossfade`); +5 more |  |

### Master

| Device | Integration | Main controls | Original name |
| --- | --- | --- | --- |
| Casey's closet | lutron_caseta | Casey's closet (`light.master_casey_s_closet`) | Master Casey's Closet |
| Master Lantern | lutron_caseta | `switch.master_lantern` |  |
| Master Thermostat | homekit_controller | Master Clear Hold (`button.master_clear_hold_2`); Master Identify (`button.master_identify_2`); Master Thermostat (`climate.master_2`); Master Current Mode (`select.master_current_mode_2`); Master Temperature Display Units (`select.master_temperature_display_units_2`); +2 more | Master |
| Master Wall Remote | lutron_caseta | Unassigned Accent Lights Remote 1 Lower (`button.unassigned_accent_lights_remote_1_lower`); Unassigned Accent Lights Remote 1 Off (`button.unassigned_accent_lights_remote_1_off`); Unassigned Accent Lights Remote 1 On (`button.unassigned_accent_lights_remote_1_on`); Unassigned Accent Lights Remote 1 Raise (`button.unassigned_accent_lights_remote_1_raise`) | Unassigned Accent Lights Remote 1 |

### Master Bedroom

| Device | Integration | Main controls | Original name |
| --- | --- | --- | --- |
| Master Sconce L | lutron_caseta | `light.master_bedroom_sconce_l` |  |
| Master Sconce R | lutron_caseta | `light.master_bedroom_sconce_r` |  |

### Mechanical Room

| Device | Integration | Main controls | Original name |
| --- | --- | --- | --- |
| Flo shutoff | flo, unifi | Shutoff valve (`switch.flo_shutoff_shutoff_valve`) |  |
| Mechanical room | unifi, unifiprotect | Restart (`button.mechanical_room_restart`); Unadopt device (`button.mechanical_room_unadopt_device`); Speaker (`media_player.mechanical_room_speaker`); Infrared custom lux trigger (`number.mechanical_room_infrared_custom_lux_trigger`); Microphone level (`number.mechanical_room_microphone_level`); +27 more |  |

### Mudroom

| Device | Integration | Main controls | Original name |
| --- | --- | --- | --- |
| Back Stairs | ring | Volume (`number.back_stairs_volume`); Siren (`siren.back_stairs_siren`); Motion detection (`switch.back_stairs_motion_detection`) |  |
| Mud room | unifi, unifiprotect | Restart (`button.mud_room_restart`); Unadopt device (`button.mud_room_unadopt_device`); Speaker (`media_player.mud_room_speaker`); Infrared custom lux trigger (`number.mud_room_infrared_custom_lux_trigger`); Microphone level (`number.mud_room_microphone_level`); +27 more |  |
| Mudroom Door | ring | Volume (`number.mudroom_door_volume`); In-home chime (`switch.mudroom_door_in_home_chime`); Motion detection (`switch.mudroom_door_motion_detection`) |  |
| Mudroom Door Lock | matter | Identify (`button.mudroom_door_lock_identify`); `lock.mudroom_door_lock`; Operating mode (`select.mudroom_door_lock_operating_mode`) | Aqara Smart Lock U100 |
| Mudroom Main Lights | lutron_caseta | `light.mudroom_main_lights` |  |
| Mudroom Nook Lights | lutron_caseta | `light.mudroom_nook_lights` |  |
| Washer | lg_thinq | Delayed start (`number.washer_delayed_start`); Operation (`select.washer_operation`); Power (`switch.washer_power`) |  |

### Office

| Device | Integration | Main controls | Original name |
| --- | --- | --- | --- |
| Office TV | apple_tv | `media_player.office_tv`; `remote.office_tv` |  |
| Office Main Lights | lutron_caseta | `light.office_office_main_lights` |  |
| Office Thermostat | homekit_controller | Office Clear Hold (`button.office_clear_hold`); Office Identify (`button.office_identify`); Office (`climate.office`); Office Current Mode (`select.office_current_mode`); Office Temperature Display Units (`select.office_temperature_display_units`) | Office |

### Stairs

| Device | Integration | Main controls | Original name |
| --- | --- | --- | --- |
| Stairs Front Stairs | lutron_caseta | `light.stairs_front_stairs` |  |

### Unassigned

| Device | Integration | Main controls | Original name |
| --- | --- | --- | --- |
| Aqara Hub M100 | matter | Identify (`button.aqara_hub_m100_identify`) |  |
| Aqara Smart Lock U100 | matter | Identify (`button.aqara_smart_lock_u100_identify`); `lock.aqara_smart_lock_u100`; Operating mode (`select.aqara_smart_lock_u100_operating_mode`) |  |
| Basement TV | cast | `media_player.basement_tv` |  |
| Basil and forsythias | hydrawise | Automatic watering (`switch.zone_24_automatic_watering`); Manual watering (`switch.zone_24_manual_watering`); `valve.zone_24` |  |
| Bonticou | unifi | Regenerate password (`button.bonticou_regenerate_password`); Enabled (`switch.bonticou`) |  |
| Bonticou Guest | unifi | Regenerate password (`button.bonticou_guest_regenerate_password`); Enabled (`switch.bonticou_guest`) |  |
| Casey's Closet | unifiprotect | Clear tamper (`button.casey_s_closet_clear_tamper`); Restart (`button.casey_s_closet_restart`); Unadopt device (`button.casey_s_closet_unadopt_device`); Motion sensitivity (`number.casey_s_closet_motion_sensitivity`); Mount type (`select.casey_s_closet_mount_type`); +7 more |  |
| Dining Room | sonos, unifi | `media_player.unnamed_room_3`; Balance (`number.unnamed_room_balance_8`); Bass (`number.unnamed_room_bass_8`); Treble (`number.unnamed_room_treble_8`); TV autoplay (`switch.dining_room_tv_autoplay`); +5 more |  |
| Dryer | lg_thinq | Operation (`select.dryer_operation`); Power (`switch.dryer_power`) |  |
| Family Room TV | cast | `media_player.ls03f3973` |  |
| Family Room TV | cast | `media_player.family_room_tv` |  |
| File editor | hassio | `switch.file_editor` |  |
| Fios-VHTx3 | unifi | Regenerate password (`button.fios_vhtx3_regenerate_password`); Enabled (`switch.fios_vhtx3`) |  |
| Flower Lamp | tplink, unifi | Restart (`button.flower_lamp_restart`); Power protection (`number.flower_lamp_power_protection`); Turn off in (`number.flower_lamp_turn_off_in`); `switch.flower_lamp`; Auto-off enabled (`switch.flower_lamp_auto_off_enabled`); +2 more |  |
| Front Yard | unifi, unifiprotect | Restart (`button.g6_instant_restart_2`); Unadopt device (`button.g6_instant_unadopt_device_2`); Speaker (`media_player.back_yard_speaker`); Infrared custom lux trigger (`number.back_yard_infrared_custom_lux_trigger`); Microphone level (`number.back_yard_microphone_level`); +28 more |  |
| Front door (incl. planters)  | hydrawise | Automatic watering (`switch.zone_1_automatic_watering`); Manual watering (`switch.zone_1_manual_watering`); `valve.zone_1` |  |
| Garage | unifi, unifiprotect | Restart (`button.g6_instant_restart_3`); Unadopt device (`button.g6_instant_unadopt_device_3`); Speaker (`media_player.garage_speaker`); Wide dynamic range (`number.g6_instant_wide_dynamic_range_3`); Infrared custom lux trigger (`number.garage_infrared_custom_lux_trigger`); +28 more |  |
| HACS | hacs | Pre-release (`switch.hacs_pre_release`) |  |
| Kitchen | homekit_controller | Identify (`button.rqn8_identify`) |  |
| Lower driveway | hydrawise | Automatic watering (`switch.zone_25_automatic_watering`); Manual watering (`switch.zone_25_manual_watering`); `valve.zone_25` |  |
| Matter Server | hassio | `switch.matter_server` |  |
| Mini Media Player | hacs | Pre-release (`switch.mini_media_player_pre_release`) |  |
| Move 2 (A) | sonos, unifi | `media_player.unnamed_room_5`; Balance (`number.unnamed_room_balance_10`); Bass (`number.unnamed_room_bass_10`); Treble (`number.unnamed_room_treble_10`); TV autoplay (`switch.move_2_a_tv_autoplay`); +5 more |  |
| Move 2 (B) | sonos, unifi | `media_player.unnamed_room_7`; Balance (`number.unnamed_room_balance_11`); Bass (`number.unnamed_room_bass_11`); Treble (`number.unnamed_room_treble_11`); TV autoplay (`switch.move_2_b_tv_autoplay`); +5 more |  |
| Mushroom | hacs | Pre-release (`switch.mushroom_pre_release`) |  |
| North back lawn | hydrawise | Automatic watering (`switch.zone_20_automatic_watering`); Manual watering (`switch.zone_20_manual_watering`); `valve.zone_20` |  |
| North back lawn lower | hydrawise | Automatic watering (`switch.zone_21_automatic_watering`); Manual watering (`switch.zone_21_manual_watering`); `valve.zone_21` |  |
| Office | sonos, unifi | `media_player.unnamed_room_2`; Sub gain (`number.office_sub_gain_2`); Audio delay (`number.unnamed_room_audio_delay_2`); Balance (`number.unnamed_room_balance_7`); Bass (`number.unnamed_room_bass_7`); +15 more |  |
| Peonies garden | hydrawise | Automatic watering (`switch.zone_26_automatic_watering`); Manual watering (`switch.zone_26_manual_watering`); `valve.zone_26` |  |
| Play Room | unifi, unifiprotect | Restart (`button.g6_instant_restart`); Unadopt device (`button.g6_instant_unadopt_device`); Speaker (`media_player.play_room_speaker`); Wide dynamic range (`number.g6_instant_wide_dynamic_range`); Infrared custom lux trigger (`number.play_room_infrared_custom_lux_trigger`); +28 more |  |
| Sonos Card | hacs | Pre-release (`switch.sonos_card_pre_release`) |  |
| Spotify | spotify | `media_player.spotify` | Spotify Trevor Kiv |
| Terminal & SSH | hassio | `switch.terminal_ssh` |  |
| Uplight 2 | tplink, unifi | Restart (`button.uplight_2_restart`); Power protection (`number.uplight_2_power_protection`); Turn off in (`number.uplight_2_turn_off_in`); `switch.uplight_2`; Auto-off enabled (`switch.uplight_2_auto_off_enabled`); +2 more |  |
| U7 Pro (Family Room) | unifi | Restart (`button.u7_pro_family_room_restart`); LED (`light.u7_pro_family_room_led`) |  |
| U7 Pro (Mesh) | unifi | Restart (`button.u7_pro_mesh_restart`); LED (`light.u7_pro_mesh_led`) |  |
| U7 Pro (Mud Room) | unifi | Restart (`button.u7_pro_mud_room_restart`); LED (`light.u7_pro_mud_room_led`) |  |
| U7 Pro Outdoor | unifi | Restart (`button.u7_pro_outdoor_restart`) |  |
| USW Flex 2.5G 5 | unifi | Restart (`button.usw_flex_2_5g_5_restart`); Port 1 (`switch.usw_flex_2_5g_5_port_1`); Port 2 (`switch.usw_flex_2_5g_5_port_2`); Port 3 (`switch.usw_flex_2_5g_5_port_3`); Port 4 (`switch.usw_flex_2_5g_5_port_4`); +1 more |  |
| USW-Lite-8-PoE | unifi | Restart (`button.usw_lite_8_poe_restart`) |  |
| Unnamed Room | sonos, unifi | `media_player.unnamed_room_4`; Balance (`number.unnamed_room_balance_9`); Bass (`number.unnamed_room_bass_9`); Treble (`number.unnamed_room_treble_9`); Crossfade (`switch.unnamed_room_crossfade_9`); +3 more |  |
| Upper back lawn | hydrawise | Automatic watering (`switch.zone_19_automatic_watering`); Manual watering (`switch.zone_19_manual_watering`); `valve.zone_19` |  |
| Vegetable garden | hydrawise | Automatic watering (`switch.zone_23_automatic_watering`); Manual watering (`switch.zone_23_manual_watering`); `valve.zone_23` |  |
| Zone 10 | hydrawise | Automatic watering (`switch.zone_10_automatic_watering`); Manual watering (`switch.zone_10_manual_watering`); `valve.zone_10` |  |
| Zone 11 | hydrawise | Automatic watering (`switch.zone_11_automatic_watering`); Manual watering (`switch.zone_11_manual_watering`); `valve.zone_11` |  |
| Zone 12 | hydrawise | Automatic watering (`switch.zone_12_automatic_watering`); Manual watering (`switch.zone_12_manual_watering`); `valve.zone_12` |  |
| Zone 13 | hydrawise | Automatic watering (`switch.zone_13_automatic_watering`); Manual watering (`switch.zone_13_manual_watering`); `valve.zone_13` |  |
| Zone 14 | hydrawise | Automatic watering (`switch.zone_14_automatic_watering`); Manual watering (`switch.zone_14_manual_watering`); `valve.zone_14` |  |
| Zone 15 | hydrawise | Automatic watering (`switch.zone_15_automatic_watering`); Manual watering (`switch.zone_15_manual_watering`); `valve.zone_15` |  |
| Zone 16 | hydrawise | Automatic watering (`switch.zone_16_automatic_watering`); Manual watering (`switch.zone_16_manual_watering`); `valve.zone_16` |  |
| Zone 17 | hydrawise | Automatic watering (`switch.zone_17_automatic_watering`); Manual watering (`switch.zone_17_manual_watering`); `valve.zone_17` |  |
| Zone 18 | hydrawise | Automatic watering (`switch.zone_18_automatic_watering`); Manual watering (`switch.zone_18_manual_watering`); `valve.zone_18` |  |
| Zone 2 | hydrawise | Automatic watering (`switch.zone_2_automatic_watering`); Manual watering (`switch.zone_2_manual_watering`); `valve.zone_2` |  |
| Zone 22 | hydrawise | Automatic watering (`switch.zone_22_automatic_watering`); Manual watering (`switch.zone_22_manual_watering`); `valve.zone_22` |  |
| Zone 27 | hydrawise | Automatic watering (`switch.zone_27_automatic_watering`); Manual watering (`switch.zone_27_manual_watering`); `valve.zone_27` |  |
| Zone 28 | hydrawise | Automatic watering (`switch.zone_28_automatic_watering`); Manual watering (`switch.zone_28_manual_watering`); `valve.zone_28` |  |
| Zone 29 | hydrawise | Automatic watering (`switch.zone_29_automatic_watering`); Manual watering (`switch.zone_29_manual_watering`); `valve.zone_29` |  |
| Zone 3 | hydrawise | Automatic watering (`switch.zone_3_automatic_watering`); Manual watering (`switch.zone_3_manual_watering`); `valve.zone_3` |  |
| Zone 30 | hydrawise | Automatic watering (`switch.zone_30_automatic_watering`); Manual watering (`switch.zone_30_manual_watering`); `valve.zone_30` |  |
| Zone 4 | hydrawise | Automatic watering (`switch.zone_4_automatic_watering`); Manual watering (`switch.zone_4_manual_watering`); `valve.zone_4` |  |
| Zone 5 | hydrawise | Automatic watering (`switch.zone_5_automatic_watering`); Manual watering (`switch.zone_5_manual_watering`); `valve.zone_5` |  |
| Zone 6 | hydrawise | Automatic watering (`switch.zone_6_automatic_watering`); Manual watering (`switch.zone_6_manual_watering`); `valve.zone_6` |  |
| Zone 7 | hydrawise | Automatic watering (`switch.zone_7_automatic_watering`); Manual watering (`switch.zone_7_manual_watering`); `valve.zone_7` |  |
| Zone 8 | hydrawise | Automatic watering (`switch.zone_8_automatic_watering`); Manual watering (`switch.zone_8_manual_watering`); `valve.zone_8` |  |
| Zone 9 | hydrawise | Automatic watering (`switch.zone_9_automatic_watering`); Manual watering (`switch.zone_9_manual_watering`); `valve.zone_9` |  |
| apexcharts-card | hacs | Pre-release (`switch.apexcharts_card_pre_release`) |  |
| browser_mod | hacs | Pre-release (`switch.browser_mod_pre_release`) |  |
| button-card | hacs | Pre-release (`switch.button_card_pre_release`) |  |
| card-mod | hacs | Pre-release (`switch.card_mod_pre_release`) |  |
| mini-graph-card | hacs | Pre-release (`switch.mini_graph_card_pre_release`) |  |
| ratgdo32 4536e8 | esphome, unifi | Query status (`button.ratgdo32_4536e8_query_status`); Restart (`button.ratgdo32_4536e8_restart`); Safe mode boot (`button.ratgdo32_4536e8_safe_mode_boot`); Sync (`button.ratgdo32_4536e8_sync`); Toggle door (`button.ratgdo32_4536e8_toggle_door`); +8 more |  |
| ratgdo32disco c26634 | esphome, unifi | Query openings (`button.ratgdo32disco_c26634_query_openings`); Query status (`button.ratgdo32disco_c26634_query_status`); Restart (`button.ratgdo32disco_c26634_restart`); Safe mode boot (`button.ratgdo32disco_c26634_safe_mode_boot`); Sync (`button.ratgdo32disco_c26634_sync`); +13 more |  |
| visionOS & iOS 26 Liquid Glass Theme | hacs | Pre-release (`switch.visionos_ios_26_liquid_glass_theme_pre_release`) |  |

### Unnamed Room

| Device | Integration | Main controls | Original name |
| --- | --- | --- | --- |
| Master | sonos, unifi | `media_player.unnamed_room_master`; Balance (`number.unnamed_room_balance_2`); Bass (`number.unnamed_room_bass_2`); Sub gain (`number.unnamed_room_master_sub_gain`); Treble (`number.unnamed_room_treble_2`); +7 more |  |
| Master Sonos | sonos, unifi | `media_player.unnamed_room`; Sub gain (`number.master_sonos_sub_gain`); Audio delay (`number.unnamed_room_audio_delay`); Balance (`number.unnamed_room_balance`); Bass (`number.unnamed_room_bass`); +14 more |  |
| Office | sonos, unifi | `media_player.unnamed_room_6`; Audio delay (`number.office_audio_delay`); Music surround level (`number.office_music_surround_level`); Sub gain (`number.office_sub_gain`); Surround level (`number.office_surround_level`); +13 more |  |
| Office 2 | sonos, unifi | `media_player.unnamed_room_unnamed_room`; Balance (`number.unnamed_room_unnamed_room_balance`); Bass (`number.unnamed_room_unnamed_room_bass`); Treble (`number.unnamed_room_unnamed_room_treble`); Crossfade (`switch.unnamed_room_unnamed_room_crossfade`); +5 more |  |
| Office 3 | sonos, unifi | `media_player.unnamed_room_unnamed_room_2`; Balance (`number.unnamed_room_unnamed_room_balance_2`); Bass (`number.unnamed_room_unnamed_room_bass_2`); Treble (`number.unnamed_room_unnamed_room_treble_2`); Crossfade (`switch.unnamed_room_unnamed_room_crossfade_2`); +5 more |  |
| Unnamed Room | sonos, unifi | Balance (`number.unnamed_room_balance_3`); Bass (`number.unnamed_room_bass_3`); Treble (`number.unnamed_room_treble_3`); Crossfade (`switch.unnamed_room_crossfade_3`); Loudness (`switch.unnamed_room_loudness_3`); +2 more |  |
| Unnamed Room | sonos, unifi | Balance (`number.unnamed_room_balance_5`); Bass (`number.unnamed_room_bass_5`); Treble (`number.unnamed_room_treble_5`); Crossfade (`switch.unnamed_room_crossfade_5`); Loudness (`switch.unnamed_room_loudness_5`); +2 more |  |
| Unnamed Room | sonos, unifi | Balance (`number.unnamed_room_balance_4`); Bass (`number.unnamed_room_bass_4`); Treble (`number.unnamed_room_treble_4`); Crossfade (`switch.unnamed_room_crossfade_4`); Loudness (`switch.unnamed_room_loudness_4`); +2 more |  |

### Upstairs Hallway

| Device | Integration | Main controls | Original name |
| --- | --- | --- | --- |
| Upstairs Hallway Main Lights | lutron_caseta | `light.upstairs_hallway_main_lights` |  |

### Vestibule

| Device | Integration | Main controls | Original name |
| --- | --- | --- | --- |
| Vestibule Main Lights | lutron_caseta | `light.vestibule_main_lights` |  |

### Wynn's Room

| Device | Integration | Main controls | Original name |
| --- | --- | --- | --- |
| Wynn Ecobee Sensor | homekit_controller | Wynn Room Identify (`button.wynn_room_identify`) | Wynn Room |
| Wynn Sonos | sonos, unifi | `media_player.wynn_s_room`; Balance (`number.wynn_s_room_balance`); Bass (`number.wynn_s_room_bass`); Treble (`number.wynn_s_room_treble`); Crossfade (`switch.wynn_s_room_crossfade`); +5 more |  |
| Wynn's Room Ceiling Lights | lutron_caseta | `light.wynn_s_room_ceiling_lights` |  |
| Wynn's Room Chandelier | lutron_caseta | `light.wynn_s_room_chandelier` |  |
| Wynn's Room Closet Light | lutron_caseta | `light.wynn_s_room_wynn_s_room_closet_light` |  |

## Files

| File | Use |
| --- | --- |
| [device-inventory-detail.md](device-inventory-detail.md) | Full per-device audit view |
| [device-inventory.json](device-inventory.json) | Structured inventory for scripts and checks |

## Irrigation notification helper

`input_text.irrigation_last_connectivity_alert_key` stores the session or scheduled-cycle key after a connection warning, so reloads do not repeat the same warning. Added and loaded on 2026-09-11.

## Office Uplights — October 18 reconciliation

Added the TP-Link EP25 Office Uplights and its registry entities, assigned to Office. Its main control is `switch.office_uplights`. Included in Lights, All Off, away lighting alerts, and overnight checks. Bedtime and normal Evening retain existing office behavior. Vacation simulation includes both Office Main and Uplights during its active windows, with cleanup at window end and when vacation ends.

The separately discovered Family Room Uplight was also added to HA and inventoried; it is not the Office plug and received no new lighting rules. This is a targeted reconciliation, not a full inventory refresh.

## Generac — October 19 reconciliation

Connected Generac Generator (G0072610) through the HACS Generac MobileLink integration. Added 26 registry entities; this is a targeted update, not a full refresh. Login is retained only by the integration. Enabled notification rules and exact previews are in `docs/generac-notifications.md`.

## Main-floor spread retirement — October 26, 2026

The Main Floor Temp Spread, Main Floor Temp Spread High and Main Floor Sensor
Spread Watch records are historical, unavailable registry remnants. Their live
YAML definitions are absent; the stale repository definitions have now been
removed. Both Kitchen and Dining Room temperature/humidity sensors remain live.
See [retirement evidence](audit-history/2026-10-26-main-floor-spread-retirement.md).

## Dining Room disagreement retirement — October 31, 2026

Both Dining Room Ecobee temperature/humidity disagreement template entities are
now unloaded historical registry entries. Physical SensorPush and Ecobee readings,
threshold alerts, averages and HVAC are preserved. See
[corrective deployment](audit-history/2026-10-31-dining-disagreement-retirement.md).

## Deck dimmer replacement — November 4, 2026

Lutron refresh discovered Deck Deck Lights 1; the old Deck Deck Lights was no longer provided. The replacement now retains `light.deck_deck_lights`, the Deck area and prior name, available/off. The retired entity is preserved disabled as `light.deck_deck_lights_retired_20261104`. The second dimmer remains `light.exterior_deck_lights`; its integration-provided display name refreshed to Deck Deck Lights 2. This is targeted reconciliation, not a new full inventory census.

## Dehumidifier Kasa connection - November 8, 2026

Added owner-identified EP25 hardware 2.6; verified `switch.dehumidifier` and
`sensor.dehumidifier_current_consumption`, on and about 450 W. No relay commands
or humidity automation. Only these two exact IDs reconciled; not a full census.
See [connection evidence](audit-history/2026-11-08-dehumidifier-kasa-connection.md).

## Away-light coverage — November 18, 2026

The [shared inventory](../helpers/household_lighting.yaml) covers 42 verified
physical endpoints: 33 lights and nine lighting switches. Detection and the
notification's explicit shutoff use that same mapping. Group aliases, equipment
LEDs and non-light/security/appliance switches are excluded. New Lutron physical
light entities are automatically included; other new lighting requires the
[onboarding checklist](lighting-onboarding.md), including verification of both
paths. This targeted reconciliation is not a full live registry refresh.

Flower Lamp (`switch.flower_lamp`), Master door lantern (`switch.master_lantern`)
and Uplight 1 (`switch.uplight`) were unavailable during the review. They remain
unresolved inventory members, not silently removed. The door lantern is distinct
from `light.master_bedroom_lantern`; all three saved uplight devices are distinct.
`switch.great_room_uplights` is an alias and is replaced by its physical endpoints
in this inventory. No light was toggled to verify coverage.

## House records projection

`sensor.house_records` is a restored, event-triggered template sensor from
`helpers/templates/80-house-records.yaml`. The live source-bound piano projection
and reminder readback were verified during House notes implementation. It is a
display projection, not another physical device or a new device census.

### Living record reminder helper · December 23, 2026

`input_text.property_tax_last_notified_dates` preserves daily send stamps for the three property-tax installments across reloads/restarts. It is an HA helper, not a physical device. Source-backed cycle status remains in the owning House record.
