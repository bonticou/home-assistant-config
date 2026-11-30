# Master bathroom independent 30-minute light shutoff

Trevor requested an unconditional 30-minute continuous-on shutoff, without motion detection. Added one enabled automation targeting only the existing Main, Vanity, and Shower lights, evaluated independently. Turning a light off resets its clock; changing brightness does not. The minute guard catches lights already on across a reload, using HA's observed state age. No other rooms, scenes, inputs, or security logic were changed.

Live configuration uses a monolithic automations file, unlike this repo. Applied only the new entry to the exact live file using the admin bridge (rollback deployment 66d84bcf4cd04176a94071872d9a8cff). The configuration check passed, automation reload completed without restart, and live inventory returned the new entity enabled. Physical shutoff had not yet been observed at deployment.
