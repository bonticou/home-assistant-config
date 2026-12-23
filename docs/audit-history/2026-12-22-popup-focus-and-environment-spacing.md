# Popup focus and Environment spacing

December 22, 2026 ET

Trevor rejected the gold close-button focus box and blue focused-dialog
perimeter in Environment. He specified **Master**, with no “Bedroom,” and
crossed out the gap, divider and Temperature & humidity heading between the
conditions summary and room list. These are current display decisions;
sensor identities and automation terminology remain stable.

The earlier [mobile tab correction](2026-12-21-mobile-tab-focus-outline.md)
established an underline instead of a focus rectangle. Environment now
suppresses the browser's focused-dialog outline and uses the same approach
for text controls, with a neutral fill for keyboard-focused icon controls.
Opening either Environment sheet focuses its heading instead of highlighting
the close button. Native dialog semantics, Escape and close controls remain.
The same authored focus-outline rules were replaced in the camera grid/viewer,
House check, Lights, Radon and Wine disclosure components. This does not
claim control over every third-party Home Assistant diagnostic dialog.

Removed the extra Environment heading, section border and top padding. The
summary now leads directly into aligned column labels and room rows. Master
also replaces the old display names in thermostat headings, the legacy sensor
popup, the lighting room list and the window-air sentence. Internal entity
IDs and the window-air lookup key are unchanged.

The shared visual guide's scarce-emphasis and grouping rules apply here.
Previously reviewed [Butterick heading guidance](https://practicaltypography.com/headings.html)
supports removing a redundant level; [spacing guidance](https://practicaltypography.com/space-above-and-below.html)
supports closing the accidental gap. [MDN focus-visible guidance](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:focus-visible)
supports replacing the indicator while retaining keyboard feedback. These
sources inform the implementation; Trevor's explicit appearance choices control.

## Deployment and verification

Reviewed admin deployment `7ecc09c04eb74aa68809bfae8b55d166` applied nine scoped
frontend/dashboard/resource files from exact live baselines. HA validation
passed, with no domain reload or restart. Seven JS syntax checks, YAML parsing
of both candidates and all 17 existing Environment/camera/radon tests passed.

UI-managed resource readback confirmed Environment v4, camera grid v8 (viewer
import v5), Lights v4, House check v3, Radon v14 and Wine disclosure v2. YAML
resource versions for Radon/Wine were kept consistent. No raw storage edits.

Independent live readback matched all seven frontend candidates and the
configuration candidate. Dashboard later drifted only in the concurrent
thermostat glass/settings work; comparison confirmed all five intended label
changes remain and no concurrent changes were overwritten.

Safari verified the compact overview, Master row/detail heading, absence of
the gold/blue outlines, neutral keyboard focus on Close, keyboard room opening,
Escape from room detail back to overview and X dismissal to Home. Physical
iPhone rendering remains unverified. The QA tab was closed; household modes,
lights and security controls were not exercised.

Recovery: use the guarded deployment rollback only after checking later drift,
then advance affected resource versions again. Preserve concurrent thermostat
changes and the user's current display decisions.

## Vacation status line spacing follow-up

Trevor requested the same small gap above Vacation as above Indoor conditions.
The Casey/status-button stack explicitly suppressed its inter-card gap, while
the Home systems stack retained the standard gap. Changed only that status
stack's gap from 0 to 8 px, preserving the compact line itself and its actions.
This follows the shared visual guide's consistent rhythm and grouping rules.

Both local and deployment dashboard YAML parsed successfully. Deployment
`4a725ca727bc4e65bb5028f00dac391e` applied the single-line change from the exact
live baseline with valid configuration, no reload and no restart. Independent
live readback matched the prepared hash. Safari inspection compared both status
lines in the narrow layout and confirmed the matching small gap. Normal zoom
was restored and the temporary review window closed. Physical iPhone rendering
was not checked; unrelated repository and live changes were preserved.
