# Quiet vacation status

Trevor selected the first, single-line idea after rejecting the bright vacation
banner. Replaced only that card with a six-pixel status dot and regular-weight
13px status text on a transparent background. Current phase supplies Morning
glow, Daylight watch, Evening presence, Late glow or Night watch. Missing or
unavailable phase data explicitly says Status unavailable with a neutral dot.
The existing vacation-on visibility condition and tap-to-details action remain.
Added explicit phase-sensor updates; no lighting or notification behavior changed.

Applied the shared visual guide and previously reviewed Butterick headings and
spacing principles (https://practicaltypography.com/headings.html and
https://practicaltypography.com/space-above-and-below.html): restrained emphasis,
one text hierarchy and space rather than a colored container. Exact sizes and
colors are implementation judgments. User selected the preview, not an expert.

Compared the original card across HEAD, worktree and live; all matched. Deployment
used the exact live dashboard with only the scoped replacement, preserving unrelated
repository/live differences. YAML parsed; HA config validation passed. Desktop
Safari verified the final green dot and Vacation · Daylight watch text without
the banner. A CSS circle replaced the icon after visual QA showed the tiny icon
was not rendering visibly. Actual phone presentation and natural phase transitions
were not observed. Existing detail action configuration was preserved.

Final deployment: ea24621ea30b4a73a81107a82cf60a77. No reload or restart.
Independent live readback SHA256:
5b85d0c07996eba3c0095ecf0277f85713985716a15c83ddf4fc53e3392b5a8a.
