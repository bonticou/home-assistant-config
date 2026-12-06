# Keep front-door evening lights out of away notifications

Trevor asked not to be notified about the front-door lights or the art light when both he and Casey are away. The front-door schedule identifies its two switches; the art fixture has no matching label in Home Assistant and is pending identification. The recent push counted the front-foyer sconces and the separately scheduled Front Stairs dimmer; this did not establish that the dimmer controls the art fixture.

The routine away count and names exclude the two verified front-door schedule switches. Other lights, schedules, lock and garage rules, and the explicitly requested all-lights-off button are unchanged. The private unavailable-device attributes are unchanged.

Deployment f4c91a5bac89426e8e9717a94b22cb0d passed Core config validation and completed template reload without restart. Verified the live helper hash and Recorder transition: the front-door sconces disappeared from the count while the stairs remained. Both normal away security and the unverified-presence lock fallback were confirmed on. Eleven focused tests passed. No lights were switched and no test push was sent. The admin deployment backup is available for rollback after checking for drift.
