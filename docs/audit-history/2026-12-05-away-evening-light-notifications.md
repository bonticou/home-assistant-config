# Keep front-door evening lights out of away notifications

Trevor asked not to be notified about the front-door lights or the art light when both he and Casey are away. The front-door schedule identifies its two switches; the art fixture has no matching label in Home Assistant and is pending identification. The recent push counted the front-foyer sconces and the separately scheduled Front Stairs dimmer; this did not establish that the dimmer controls the art fixture.

The routine away count and names exclude the two verified front-door schedule switches. Other lights, schedules, lock and garage rules, and the explicitly requested all-lights-off button are unchanged. The private unavailable-device attributes are unchanged.

Deployment f4c91a5bac89426e8e9717a94b22cb0d passed Core config validation and completed template reload without restart. Verified the live helper hash and Recorder transition: the front-door sconces disappeared from the count while the stairs remained. Both normal away security and the unverified-presence lock fallback were confirmed on. Eleven focused tests passed. No lights were switched and no test push was sent. The admin deployment backup is available for rollback after checking for drift.

## Art Light identification

Trevor confirmed the Front Stairs dimmer controls the gallery-style light over artwork on the stairs and asked to call it Art Light. The follow-up change added exactly that existing entity to the notification exclusions and applied “Art Light” in the Lights dashboard and household lighting inventory. The underlying entity ID, evening schedule, lock and garage alerts, and explicit all-lights-off command are unchanged. The same 11 focused tests passed with the combined exclusions; a normal kitchen light still counts.
Follow-up deployment 988416cd329a4575b917142a95559862 passed Core validation and completed template-only reload; separate live file readback matched both reviewed files and both security rules remained enabled. No restart, light command, or test notification.

## Exempt only while scheduled

Trevor clarified that the three loads should count if on outside their schedules. Use each existing schedule sensor as the source of truth; only an explicit active schedule excludes its lights. Unknown or unavailable schedules do not hide an on light. Tests cover both schedules active, each separately active, both inactive, unavailable schedules, unrelated lights, and unchanged inventory. Deployment 94832ade0bae4c5ba3ab3e09a6003a6b passed Core validation, confirmed live readback, and completed template-only reload. No schedule or security automation was changed, and no light or test push was triggered.
