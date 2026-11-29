# Casey closet: Protect recorder connection missing — November 29, 2026

## Outcome

**Current status: NVR migration completed; HA motion-to-light and quiet shutoff
verified.** Trevor's action-time confirmation was relayed by Eames for
CASEY-CLOSET-20261129. The dedicated **Home Assistant — NVR G2** key was created
once and transferred privately into HA with the verified local service account.
TLS certificate verification is enabled. All six camera entities report recording;
the closet motion, timestamp, battery and detection switch are available. The
existing automation accepted a real recent motion timestamp on reconnection,
turned the light on at 30% at 15:55:33 Eastern, and issued its three-minute quiet
shutoff at 15:58:33. This establishes timestamp catch-up and the HA command/state
path, not an independently observed new post-reconnection motion edge or a visual
inspection of the physical bulb.

The old gateway HA entry is preserved but disabled: leaving it loaded caused
confirmed duplicate-unique-ID conflicts. Reloading the new entry transferred 190
existing entity IDs automatically, including all six cameras and all 15 Protect
inputs used by seven automations. No automation YAML or recorder settings changed.
The old entry retains 210 disabled records; these are recovery/history remnants,
not 210 newly broken devices. New read-only mirrors and recorder telemetry account
for 173 additional registered entities. All 400 original IDs remain registered.

Core configuration validation passed. The 2,454 unrelated entity records and 280
unrelated device records matched the pre-migration backup exactly. Existing entity
names, areas, labels, aliases and hidden settings were preserved. Three nonempty
camera device-area assignments were copied to the new device records, including
the pre-existing Wynn's Room → Front Yard assignment; its correctness was not
reinterpreted during this repair. The dedicated key has the approved unscoped,
Never Expires access; the local user remains View Only. No recording, retention,
adoption, firmware or recorder-device settings were changed.

## Earlier checkpoints (superseded by the outcome above)

**Earlier status: service account works; dedicated key ready for action-time
confirmation.** Owner completed account creation. Local readback verifies
`bonticou-ha` / Bonticou HA, Active, Local Account Only, Protect View Only and
Control Plane View Only. Its concealed password is saved in the existing Ames
vault **Ui** item. A credential-isolated service login succeeded and read all six
cameras plus Casey's Closet, all CONNECTED. The dedicated API-key form is prepared
as **Home Assistant — NVR G2**, with the provider default Never Expires; Create
has not been pressed. The computer-use security-access rule requires confirmation
at that action, even with prior remediation authorization. HA migration is still
pending; no higher service-user role or recorder change was made.

**Earlier prepared handoff: new local service-account password and Save.** Eames
reported owner MFA completion; the authenticated local NVR dashboard was verified.
The local People inventory, with no filters selected, contains only the owner.
`bonticou-ha` is now verified absent from that local inventory. In the same Safari
session, the new-account form is prepared with username `bonticou-ha`, Local
Account Only, Custom roles, Protect View Only and Control Plane View Only. No
password was entered and Save remains disabled. Owner password entry/submission
is required by the computer-use credential rule; account creation and HA migration
are not yet completed. The API-key authorization remains in force.

**Earlier blocker: owner email MFA on the local NVR console.** Trevor subsequently
authorized the dedicated API key required for remediation even without scope
controls, with minimum necessary user privileges and no recorder/adoption changes.
The existing UniFi login was found in the scoped vault under **Ui** by website
metadata; its password was accepted at the verified local NVR hostname. Safari's
**UniFi OS** tab is awaiting the owner's six-digit email verification code.
No account/key, HA integration or device changes have been made. This latest
authorization supersedes the strict-key-scope blocker below; owner MFA is now the
specific required handoff.

**Earlier scope: strictly view-only access.** Trevor authorized the dedicated
`bonticou-ha` user for viewing across the existing UniFi consoles, excluding
new management/control rights and any API key that bypasses that restriction.
The installed HA integration requires an API key, but the inspected NVR key
form exposes no read-only scope. No qualifying key was established and nothing
was provisioned. See the final permission review below. Correction: the cloud
People list alone does **not** establish absence from the local-account store;
earlier statements that the account was absent were too strong. The prior login
failure remains verified.

**Earlier status, approximately 15:16 Eastern:** Trevor expanded the scope to
all migrated cameras and the closet. The migration is now blocked by the
missing dedicated local HA account on UNVR G2, not by the earlier scope limit.
The existing Protect credentials failed the new recorder's login; the NVR user
list shows only the owner. No integration was added and no bindings changed.
See the follow-up below for the attempted path, checks and next requirement.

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

## Follow-up: isolated-path review and expanded migration authorization

Eames relayed Trevor's further instructions under the same reference: first
investigate a genuinely isolated addition, then **“Fix all”** and **“all the
cameras need to be brought over too.”** The latter supersedes the Casey-only
limit. Preserve entity names/IDs and automation dependencies; do not change
recorder settings, retention or adoption, perform destructive cleanup, or
broaden account permissions without approval. No outbound message was sent.

### Baseline and supported-path findings

- Saved private baseline extracts of all 400 Protect entity records and eight
  device records, including unique IDs, HA IDs, ownership and customizations.
  Captured exact references in seven live automations: Wynn noise detection,
  latest camera motion, both closet rules, Wynn quiet-off, garage auto-off and
  away-motion security. Substring-only matches were excluded.
- HA's template helper returned 317 Protect entities, all `unavailable` before
  setup. The registry has 80 disabled entries; three additional registry entries
  were not returned by the helper. Do not equate this with 400 active failures.
- Saved the configuration-entry, entity-registry, device-registry and live
  automation originals in a private, mode-0600 backup on the HA host. Credential
  data remains there; no credential-bearing backup was copied into Git.
- Read the official source tagged for the reported Core 2026.9.2 version.
  This is version-matched upstream source, **not a byte comparison with installed
  Python files**, which the available admin interface does not expose. The
  installed setup UI independently confirms full/local-user and limited/API-key
  connection modes, and no per-device selection before authentication.
- The [configuration flow](https://raw.githubusercontent.com/home-assistant/core/2026.9.2/homeassistant/components/unifiprotect/config_flow.py)
  rejects a different recorder identity during reconfiguration. The
  [entity implementation](https://raw.githubusercontent.com/home-assistant/core/2026.9.2/homeassistant/components/unifiprotect/entity.py)
  uses physical MAC plus entity key, not recorder identity, for unique IDs.
  The [entity registry](https://raw.githubusercontent.com/home-assistant/core/2026.9.2/homeassistant/helpers/entity_registry.py)
  can update an existing matching entity's owning config entry during creation.
  A new recorder connection is therefore not guaranteed to be isolated from
  old camera bindings. Preserving IDs must be verified after registration.
- The installed API-key-only setup explicitly supports cameras, lights and the
  alarm manager; it does not supply the closet motion entities. Neither it nor
  the [full setup implementation](https://raw.githubusercontent.com/home-assistant/core/2026.9.2/homeassistant/components/unifiprotect/__init__.py)
  established an already-authorized sensor-only path. The later expanded scope
  permits migration of all seven physical devices, subject to access limits.

### Credential attempt and exact blocker

The required scoped 1Password preflight passed for the Ames vault. No UniFi item
was found. The saved Home Assistant login was rejected at the verified local HA
address; no password was changed or saved. The existing authenticated HA origin
subsequently recovered, allowing the supported integration setup UI to be used.

The old Protect entry already contains a dedicated local username, password and
API key. These were transferred in memory to the discovered UNVR G2 setup form,
without printing or saving their values. Verification started enabled. The HA
discovery flow itself tried the verified direct-domain route and then its local-IP
fallback; no persistent SSL setting was changed. Both login endpoints returned
HTTP 499, surfaced as **Failed to connect**. No repeated credential guesses were
made. This failure alone does not prove the precise credential error.

The authenticated UNVR G2 **People** page then showed only the owner and no
dedicated HA local account. Together with the failed existing login, this makes
the missing local account the actionable blocker. The failed setup form was
closed. Provisioning a local integration account/API key on the new recorder
would create security-sensitive access and requires the approval explicitly
reserved by the current instructions. No such account or key was created.

### Verification and narrow next step

After the failed attempt, byte comparisons against the on-host baseline show
**core.config_entries, core.entity_registry, core.device_registry and
automations.yaml unchanged**. Admin config check returned `ok`. There was no
deployment, integration reload, Core restart, recorder mutation, camera adoption,
entity remapping or physical device command. No motion/light success is claimed.

The narrow next step is owner-approved provisioning of a dedicated local HA
integration account on UNVR G2 and its required API key, scoped to the intended
Protect devices and matching only the permissions needed for the existing
integration behavior. Credential creation must use the applicable secure owner
handoff; do not send credentials through chat. Once available, resume the existing
full-feature setup, compare the saved unique-ID/HA-ID mappings and automation
references, and verify all seven devices plus a natural closet motion/light trace.
Leave the old gateway entry and recorder settings untouched until a separately
verified need arises. A physically unplugged camera may remain offline; it must
be distinguished from a failed migration at that stage.

## View-only permission review — subsequent instruction

Trevor, through Eames, explicitly authorized viewing access for `bonticou-ha`
across UniFi, preserving prior authorized permissions. The instruction excludes
new Full Management, Super Admin, write/device control, owner-credential sharing
and cloud exposure, and specifically prohibits supplying an API key that grants
more than viewing. This supersedes any earlier proposal for broader privileges.

### What was inspected, without saving

- UNVR G2 Add Person supports **Local Only**, username/password and **Custom**
  admin privileges. Its app categories are Management & People and Protect.
  Staged the non-secret username and inspected these role choices; no password
  was entered and Add Person was not submitted.
- Management & People **View** displays People, Updates and Storage as View,
  with Console and Backup unchecked. Protect **View** displays Devices,
  Recordings, System Settings, Find Anything, Alarms, Case Manager, Sensors and
  System Logs as View and Recording Settings unchecked, but **Live Video Feed
  is labeled Edit**. The meaning/effective rights of that Edit label were not
  validated, so the preset was not assumed to satisfy the strict constraint.
- Protect **Custom** exposes All devices (9) versus Specify, Livestream,
  Livestream Audio, PTZ Control, Playback, Playback Audio, Playback Download,
  Delete Footage, Edit Device Settings and Remove Device. It also has application
  permissions for Alarm Manager, Find Anything and Case Manager. This can
  distinguish camera viewing from explicit PTZ/settings/deletion, but full
  sensor-view coverage and effective permissions still need account readback.
- The NVR's integration list reports **API Key (0)**. Its Create New API Key
  form offers Name, Description and Expiry only: no permission scope, read-only
  option, device restriction or account selector. The form was canceled without
  creating anything. No key or owner credential was supplied to HA.
- The gateway's cloud People view lists four people and supports Management &
  People, Network and Protect. It did not show the service username. No existing
  user, role or gateway permission was changed.

### Evidence limits and compatibility

The [current HA documentation](https://www.home-assistant.io/integrations/unifiprotect/)
states that both connection modes require an API key, that key creation requires
an administrator, and that a less-privileged local user can limit private-API
entities. The installed 2026.9.2 setup form independently requires an API key.
The current documentation lists newer API-only sensor support; do not substitute
it for the older installed form/source's capabilities.

The integration code owner's [permission discussion](https://github.com/home-assistant/core/issues/149762)
describes the lack of restricted/read-only keys in August 2025. That is dated
supporting evidence, not an effective-permission test of this NVR. Today's
unscoped creation form offers no demonstrated way to meet the strict key limit.
No write request was made to test permissions and no broad key was created as
an experiment. Consequently a compliant HA credential set is **not established**;
a view-only local role alone is not sufficient evidence that the required API
key is also view-only.

The same HA documentation directs local-user creation through the local console
portal rather than the cloud/app People view. Therefore the earlier cloud-list
observation cannot conclusively establish whether `bonticou-ha` exists locally.
The correct finding is that the stored login failed on UNVR G2 and no working
local account was verified. Any provisioning must first check local-console
identity to avoid replacing/resetting an existing account.

### Status and next requirement

No account, password, key, role, integration or device settings were created or
changed. Unsaved account and key forms were closed. Account provisioning and HA
migration both remain incomplete; no motion/light verification is claimed.

For account-only work, verify the local-console account list, then prepare
explicit viewing permissions with PTZ, device editing, deletion and management
excluded. A new password's entry and submission require owner handoff under the
computer-use credential rule; this is separate from Trevor's business approval.
Do not reset the old account or downgrade any existing role without authority.
For HA migration, first establish a provider-supported read-only API key or
another supported path that does not grant writes. If that cannot be established,
report the incompatibility instead of supplying an owner/admin key or weakening
the requested boundary. No network proxy, custom integration, upgrade, or extra
service was authorized or installed as a workaround.

## Expanded remediation permission and local-console handoff

Eames relayed Trevor's explicit **“You have whatever permission is needed to
remediate this”** after the unscoped-key limitation was explained. The scoped
implementation remains a dedicated local service user and dedicated NVR API key,
minimum required permissions, preservation of old HA entries/IDs and backups,
and no recording, retention, adoption or unrelated account changes. This permits
the required API key; it is not a mandate for routine Super Admin.

Opened the NVR's already-observed direct hostname over HTTPS. It loaded the
local UniFi OS login without a certificate warning. The scoped 1Password
preflight again passed. Browser fallback exposed only provider choices; the
native Passwords provider was locked. Before concluding credentials were absent,
expanded the metadata match from product-name titles to the authorized service's
website domains. This found the existing **Ui** item in the Ames vault. Earlier
statements that no UniFi vault item existed were incomplete title-only searches
and are corrected by this result.

Transferred that selected item's existing login in memory to the verified local
console form; no secret values were printed, stored in work files or saved in
the browser. The console accepted the password and displayed **Enter Email
Verification Code**, with six code fields and a masked owner-email destination.
No code was retrieved or bypass attempted. The applicable credential workflow
reserves human MFA for the owner. The local-console account inventory therefore
remains unverified until this step is completed.

Prepared handoff: in Safari, open the **UniFi OS** tab showing **NVR G2** and
enter the six-digit UniFi email code directly into that page. Do not send the
password or code through chat. Once authenticated, resume local account inspection,
reuse/provision the dedicated service account, create only the necessary dedicated
key, then reconcile HA entities by physical identity and verify camera availability
and natural closet motion/light traces. No new permission question is needed for
the already-authorized remediation scope, though credential creation still follows
the applicable owner-entry requirement if a new password is needed.

Admin health remained healthy with no pending deployment recovery. This follow-up
made no HA/config/registry mutation and no UniFi settings mutation. The prepared
backups and mapping baseline remain the starting point for deployment.

## Local account verified and creation form prepared

Eames reported completing the waiting MFA challenge using the owner's provided
code. Verified the local HTTPS NVR G2 Protect dashboard in the same Safari tab;
no further login or code was requested. The dashboard reports Protect 7.3.74 and
UniFi OS 6.0.19. No version, retention or recording settings were changed.

Opened the local console's People page. It shows one Native/Active owner and
no service user, with no permission/source/status filters selected. This local
evidence now supports the account-absence finding that the earlier cloud view
could not establish.

Prepared, but did not submit, Add New Person:

| Field | Prepared value |
| --- | --- |
| Account type | Admin category, to expose application roles; not Full Access |
| Local Account Only | Checked |
| Username | `bonticou-ha` |
| Role | Custom |
| Protect | View Only |
| Control Plane | View Only |
| Password | Empty; owner entry required |

The installed local UI differs from the cloud UI and explicitly labels both
application roles View Only. No Full Access or Super Admin was selected. These
are unsaved form values, not verified effective account permissions. The Save
button is disabled until the required password is entered.

The computer-use rule for new authentication credentials requires the owner to
perform password entry, confirmation and submission. Trevor's business approval
is already sufficient; this handoff is not another permission request. The ready
UI is Safari's local **Dashboard | NVR G2** tab, Add New Person form. Enter a strong
password and Save, retaining it securely in an Ames-vault service-account item for
authorized HA setup; do not send the password through chat. After owner completion,
read back the saved role/account, obtain the dedicated API key already authorized,
and continue HA registry reconciliation and device/trace verification. No key was
created prematurely while the service account remained unsaved.

No HA, recorder, device, adoption or persistent UniFi account changes were made
in this step. The authenticated local session and prepared form remain ready.

## Saved account verified; dedicated key staged

After Trevor's Done message, local console readback verified the saved active
account, display name Bonticou HA and username `bonticou-ha`, Local Account Only,
with View Only for Protect and Control Plane. The saved role appears as the
View Only preset rather than Custom; its displayed per-application permissions
match the prepared viewing levels. No role change was made in this step.

The scoped 1Password preflight passed. Fresh inspection of the selected **Ui**
item's field metadata found the newly added concealed field labeled
`bonticou-ha`; no new separate item was necessary. Retrieved that one field in
memory and tested the service account through the verified local HTTPS login
and read-only Protect bootstrap endpoint. Login returned HTTP 200. The account
is not owner; its camera permissions are read/readmedia/readlive and its sensor
permission is read. Provider defaults also include self-user management and
live-view creation; it has no camera/sensor write permission in the returned
effective list. No write/device-action request was sent.

The service account sees six cameras—Front Yard, Garage, Mechanical room, Wynn's
Room, Mud room and Play Room—and Casey's Closet USL Motion. All seven report
CONNECTED. This establishes service-account access, not HA integration success,
stream playback or natural motion-to-light behavior. No HA entity IDs have yet
been migrated and the existing closet recovery controls are not claimed to work
with a read-only local account.

The local NVR Integrations page still shows API Key (0). Prepared its Create New
API Key form with name **Home Assistant — NVR G2**, a migration-specific
description and the provider default **Never Expires**. No scope control exists.
The broad key necessity was already authorized, but the computer-use tool's
security-sensitive-access category requires confirmation at the final action.
The form remains ready at **Create**; no key was generated or disclosed. After
confirmation, keep the generated value in memory for the HA setup form and use
approved credential storage; never put it in audit text, tool output or Git.

No HA/configuration deployment or recorder/device setting changes occurred in
this follow-up. Existing backups, physical-identity mappings and seven automation
dependency baselines remain available for reconciliation after connection.

## Completed migration and verification — approximately 15:51–16:00 Eastern

- Verified the API-key inventory was empty immediately before creation. Created
  exactly one key with the approved name; the final inventory shows that one key
  and Never expiry. The value was read from the one-time display into memory,
  pasted only into HA's API-key field and cleared from working variables. The
  display was dismissed; no secret was written to Git or shown in the handoff.
- Scoped 1Password preflight and current Ui-item retrieval supplied only the
  existing local service password. Browser password saving was declined. HA
  stores its integration credentials normally; the key was not added to the
  read-only CLI vault through a permission expansion.
- HA setup reported success for NVR G2 using local-user plus API-key mode and
  verified TLS. Registry/config-entry readback confirms one new NVR entry, not
  the temporary duplicate rows seen during frontend initialization.
- Initial setup generated duplicate entity errors because the unavailable old
  entities were still loaded. Disabled only the old Protect HA entry through its
  normal UI, retained its credentials/devices/registries, and reloaded the NVR
  entry. Source-reviewed registry behavior cleared config-entry disable flags
  on transferred entities. No raw storage mutation or Core restart was used.
- New connection: 363 registered entities, 303 enabled and 60 integration-disabled.
  Old retained connection: 210 records, 181 config-entry-disabled and 29 already
  integration-disabled. All 400 original entity IDs still exist; 190 moved to the
  NVR. None of the seven dependent automation definitions needed remapping.
- All six existing camera IDs report recording: Front Yard, Garage, Mechanical
  room, Mud room, Play Room and Wynn's Room. This verifies HA state availability,
  not camera frame playback or recorder-retention integrity.
- All 15 exact Protect references across the seven affected automations returned
  usable states, including baby-cry, motion/person/vehicle, closet motion timestamp
  and its motion-detection switch. No synthetic detections or test notifications
  were sent and no camera/sensor control was exercised manually.
- The 15:54:42 real closet motion timestamp became available at 15:55:33. The
  normal timestamp branch stamped its durable helper, found the light off,
  called light.turn_on at 30%, and observed it on after the first attempt. No
  Lutron recovery reload or failure alert was needed. At 15:58:33 the quiet branch
  completed light.turn_off with the existing two-second transition. The concurrent
  light-recovered trigger was skipped by the existing single-run mode, not a
  failure of the motion action.
- During initial setup, the UI briefly disconnected and logs showed broad device
  timeouts. It recovered without intervention; admin health then reported normal
  API access/no recovery journal and real config validation returned ok. Do not
  attribute every coincident integration timeout to this migration without more
  evidence.
- Live automations.yaml compared byte-for-byte equal to its pre-migration backup.
  No YAML deployment plan was needed. Raw full recovery files remain privately
  on HA; sanitized inventory reconciliation and this audit are the durable repo
  evidence. The unrelated dirty AGENTS.md and scratch/unrelated audit files were
  preserved.

### Remaining verification limits

A new natural post-reconnection motion edge and physical walkthrough remain useful
for latency/physical-light confirmation. The observed event was caught up during
reload, so do not claim instant streaming delivery from that trace alone. Disabled
old-entry records should remain until separately authorized cleanup; re-enabling
that entry can recreate duplicate-ID conflicts. The prior delayed-feed/Lutron
history remains relevant if symptoms recur. Do not broaden the service-user role
or change recorder settings as preventive cleanup.

### Final readback and repository checks

- Final Template readback: all 15 dependent inputs still usable, closet last-motion
  timestamp unchanged, and closet light **off** after the quiet shutoff.
- Unrelated config-entry comparison found only Ring token and Generac refresh-token
  fields plus their modified timestamps changed, consistent with runtime credential
  refresh; values were not printed or copied to the report. All other unrelated
  entry fields matched. Old Protect remains disabled; new NVR enabled with TLS.
- Targeted inventory JSON parses; inventory coverage check passed for all 181 active
  control references. The reconciliation explicitly leaves unrelated/global base
  counts historical. No secret/private host identifiers are included in that record.
- Read back the outcome, inventory summary and index; focused Git whitespace checks
  passed. No automation YAML change, Core restart or recorder configuration change
  was required.
